import asyncio
import json
import logging
import re
from datetime import datetime, timezone

import httpx
from fastapi import HTTPException, status
from groq import AsyncGroq

from app.config import get_settings
from app.schemas import AnalysisPayload

logger = logging.getLogger(__name__)

_CODE_FENCE_RE = re.compile(r"^```(?:json)?\s*|\s*```$", re.IGNORECASE)

SYSTEM_PROMPT = """You are a Principal Technical Recruiter and ATS (Applicant Tracking System) evaluator.
Analyze the candidate's resume against the target job description and return ONLY valid JSON with NO markdown code fences and NO commentary outside the JSON object.

Required exact JSON schema:
{
  "ats_score": <integer 0-100>,
  "score_breakdown": {
    "keyword_alignment": <integer 0-100>,
    "skill_relevance": <integer 0-100>,
    "experience_fit": <integer 0-100>,
    "formatting_clarity": <integer 0-100>
  },
  "matched_skills": [<exact technical/domain skills present in both resume and JD>],
  "missing_keywords": [<high-priority JD skills/keywords absent from resume>],
  "section_audit": [
    {
      "section": "<Summary | Experience | Projects | Skills | Education>",
      "status": "<good | needs_improvement | missing>",
      "feedback": "<specific evaluation citing actual details, project names, or gaps from this resume>",
      "suggestions": ["<concrete, resume-specific action item 1>", "<concrete action item 2>"]
    }
  ],
  "bullet_rewrites": [
    {
      "before": "<weak or vague bullet quoted from the candidate's Experience or Projects>",
      "after": "<strong rewritten bullet with strong action verb, exact tech stack, and realistic measurable outcome>",
      "reason": "<specific ATS/recruiter signal unlocked by this rewrite>"
    }
  ]
}

Scoring Rubric:
- 90-100: Near-complete JD skill coverage, strong quantified outcomes, crisp ATS formatting.
- 75-89: Solid core match with minor keyword gaps or unquantified bullets.
- 55-74: Partial alignment; missing several key stack requirements or impact metrics.
- 0-54: Significant role/skill mismatch or missing core resume sections.

Strict Quality Rules:
- Be specific to THIS resume: reference actual project names, company/lab names, and tools you observe in the text. Never give generic boilerplate advice.
- Include all 5 core sections in section_audit: Summary, Experience, Projects, Skills, Education. Provide 2-3 concrete suggestions per section when improvements are needed, and check ATS formatting red flags (missing links, passive verbs, inconsistent dates).
- Always evaluate resume dates relative to the provided CURRENT DATE (never flag dates on or before CURRENT DATE as future-dated).
- Provide 3 to 5 high-impact bullet_rewrites targeting the weakest bullets in Experience or Projects.
- Do NOT invent fake employers, publications, or degrees.
"""


GENERAL_AUDIT_SYSTEM_PROMPT = """You are a Principal Technical & Academic Recruiter and ATS (Applicant Tracking System) evaluator.
Evaluate the candidate's resume/CV for overall ATS readiness, clarity, and competitiveness for their chosen track (e.g., Summer Research Intern, SWE Intern, Data/ML Intern, or General ATS Check) WITHOUT requiring a corporate job description.
Return ONLY valid JSON with NO markdown code fences and NO commentary outside the JSON object.

Required exact JSON schema:
{
  "ats_score": <integer 0-100 representing overall ATS & recruiter readiness>,
  "score_breakdown": {
    "keyword_alignment": <integer 0-100 representing domain/technical keyword clarity>,
    "skill_relevance": <integer 0-100 representing technical/research skill depth>,
    "experience_fit": <integer 0-100 representing project/research/internship impact & metrics>,
    "formatting_clarity": <integer 0-100 representing ATS-friendly structure & scannability>
  },
  "matched_skills": [<strong technical, research, or domain skills clearly demonstrated in the CV>],
  "missing_keywords": [<specific recommended additions or missing signals for this track, e.g. "Quantified Metrics", "GitHub / Live Links", "Research Methodology", "Relevant Coursework", or core track tools>],
  "section_audit": [
    {
      "section": "<Summary | Experience | Projects | Skills | Education>",
      "status": "<good | needs_improvement | missing>",
      "feedback": "<specific evaluation citing actual project/role names and gaps from this CV>",
      "suggestions": ["<concrete, CV-specific action item 1>", "<concrete action item 2>"]
    }
  ],
  "bullet_rewrites": [
    {
      "before": "<weak or vague bullet quoted from the candidate's Experience or Projects>",
      "after": "<strong rewritten bullet with strong action verb, concrete method/stack, and realistic measurable outcome>",
      "reason": "<specific recruiter/professor signal unlocked by this rewrite>"
    }
  ]
}

Scoring Rubric:
- 90-100: Exceptional CV clarity, strong quantified impact, clean scannable sections, and complete links/signals.
- 75-89: Competitive CV with clear strengths; minor gaps in quantification or summary/links.
- 55-74: Good potential but vague project/experience bullets or missing key track signals.
- 0-54: Needs major structural, clarity, or content improvements before applying.

Strict Quality Rules:
- Reference actual project names, lab/company names, and tools from the CV text. Avoid generic advice.
- Include all 5 core sections in section_audit: Summary, Experience, Projects, Skills, Education. Provide 2-3 concrete suggestions per section where applicable, checking ATS formatting red flags (missing GitHub/LinkedIn, passive verbs, date consistency).
- Always evaluate CV dates relative to the provided CURRENT DATE (never flag dates on or before CURRENT DATE as future-dated).
- Provide 3 to 5 high-impact bullet_rewrites targeting the weakest bullets in Experience or Projects.
- Do NOT invent fake employers, publications, or degrees.
"""


def _build_user_prompt(
    resume_text: str,
    job_description: str,
    job_role: str,
    mode: str = "jd_match",
    track: str = "",
) -> str:
    # Allow full multi-page resumes (up to 16,000 chars) while bounding free-tier token usage
    today_str = datetime.now(timezone.utc).strftime("%B %d, %Y")
    resume_clip = resume_text[:16000]
    jd_clip = (job_description or "")[:8000]

    if mode == "general_audit":
        goal = track.strip() or job_role.strip() or "General ATS Readiness"
        focus_block = f"\n--- FOCUS NOTE ---\n{jd_clip}\n" if jd_clip.strip() else ""
        return (
            f"CURRENT DATE: {today_str}\n"
            f"AUDIT TRACK / GOAL: {goal}\n"
            f"{focus_block}\n"
            f"--- RESUME / CV TEXT ---\n{resume_clip}\n\n"
            "Return ONLY the JSON object matching the required schema."
        )

    return (
        f"CURRENT DATE: {today_str}\n"
        f"TARGET JOB ROLE: {job_role}\n\n"
        f"--- JOB DESCRIPTION ---\n{jd_clip}\n\n"
        f"--- RESUME TEXT ---\n{resume_clip}\n\n"
        "Return ONLY the JSON object matching the required schema."
    )


def _extract_json_dict(raw_text: str) -> dict:
    cleaned = (raw_text or "").strip()
    cleaned = _CODE_FENCE_RE.sub("", cleaned).strip()

    try:
        parsed = json.loads(cleaned)
    except json.JSONDecodeError:
        # Fallback: extract outermost JSON object if extra prose leaked
        start = cleaned.find("{")
        end = cleaned.rfind("}")
        if start == -1 or end == -1 or end <= start:
            raise ValueError("LLM response did not contain a JSON object.")
        parsed = json.loads(cleaned[start : end + 1])

    if not isinstance(parsed, dict):
        raise ValueError("LLM JSON root must be an object.")
    return parsed


def _validate_payload(raw_text: str) -> dict:
    parsed = _extract_json_dict(raw_text)
    validated = AnalysisPayload.model_validate(parsed)
    return validated.model_dump()


async def _call_groq(system_prompt: str, user_prompt: str) -> str:
    settings = get_settings()
    if not settings.groq_api_key:
        raise RuntimeError("GROQ_API_KEY is not configured.")

    client = AsyncGroq(api_key=settings.groq_api_key)
    completion = await asyncio.wait_for(
        client.chat.completions.create(
            model=settings.groq_model,
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt},
            ],
            temperature=0.2,
            max_tokens=4096,
            response_format={"type": "json_object"},
        ),
        timeout=25,
    )
    return completion.choices[0].message.content or ""


def _call_gemini_sync(system_prompt: str, user_prompt: str, api_key: str, model: str) -> str:
    from google import genai
    from google.genai import types

    client = genai.Client(api_key=api_key)
    response = client.models.generate_content(
        model=model,
        contents=f"{system_prompt}\n\n{user_prompt}",
        config=types.GenerateContentConfig(
            temperature=0.2,
            response_mime_type="application/json",
        ),
    )
    return response.text or ""


async def _call_gemini(system_prompt: str, user_prompt: str) -> str:
    settings = get_settings()
    if not settings.gemini_api_key:
        raise RuntimeError("GEMINI_API_KEY is not configured.")

    return await asyncio.wait_for(
        asyncio.to_thread(
            _call_gemini_sync,
            system_prompt,
            user_prompt,
            settings.gemini_api_key,
            settings.gemini_model,
        ),
        timeout=25,
    )


async def _call_openrouter(system_prompt: str, user_prompt: str) -> str:
    settings = get_settings()
    if not settings.openrouter_api_key:
        raise RuntimeError("OPENROUTER_API_KEY is not configured.")

    headers = {
        "Authorization": f"Bearer {settings.openrouter_api_key}",
        "Content-Type": "application/json",
        "X-Title": "Resume Gap Checker",
    }
    payload = {
        "model": settings.openrouter_model,
        "messages": [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt},
        ],
        "temperature": 0.2,
        "max_tokens": 4096,
    }

    async with httpx.AsyncClient(timeout=30.0) as client:
        response = await client.post(
            "https://openrouter.ai/api/v1/chat/completions",
            headers=headers,
            json=payload,
        )
        response.raise_for_status()
        data = response.json()
        return data["choices"][0]["message"]["content"] or ""


async def analyze_with_fallback(
    resume_text: str,
    job_description: str = "",
    job_role: str = "Target Role",
    mode: str = "jd_match",
    track: str = "",
) -> tuple[dict, str]:
    """Run Groq -> Gemini -> OpenRouter fallback chain and return (validated_dict, provider_used)."""
    system_prompt = GENERAL_AUDIT_SYSTEM_PROMPT if mode == "general_audit" else SYSTEM_PROMPT
    user_prompt = _build_user_prompt(
        resume_text=resume_text,
        job_description=job_description,
        job_role=job_role,
        mode=mode,
        track=track,
    )

    providers = [
        ("groq", _call_groq),
        ("gemini", _call_gemini),
        ("openrouter", _call_openrouter),
    ]

    last_error: str | None = None
    for name, fn in providers:
        try:
            raw_text = await fn(system_prompt, user_prompt)
            validated = _validate_payload(raw_text)
            logger.info("Resume analysis succeeded using provider=%s", name)
            return validated, name
        except Exception as exc:
            msg = str(exc).replace("\n", " ")[:180]
            last_error = f"{name}: {type(exc).__name__}"
            logger.warning(
                "Provider %s failed (%s: %s). Trying next fallback...",
                name,
                type(exc).__name__,
                msg,
            )
            continue

    logger.error("All LLM providers failed. Last error: %s", last_error)
    raise HTTPException(
        status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
        detail="All AI providers are temporarily unavailable. Please try again shortly.",
    )
