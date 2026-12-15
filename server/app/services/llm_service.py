import asyncio
import json
import logging
import re

import httpx
from fastapi import HTTPException, status
from groq import AsyncGroq

from app.config import get_settings
from app.schemas import AnalysisPayload

logger = logging.getLogger(__name__)

_CODE_FENCE_RE = re.compile(r"^```(?:json)?\s*|\s*```$", re.IGNORECASE)

SYSTEM_PROMPT = """You are an expert technical recruiter and ATS (Applicant Tracking System) evaluator.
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
  "matched_skills": [<concise skill strings present in both resume and JD>],
  "missing_keywords": [<important JD skills/keywords absent from resume>],
  "section_audit": [
    {
      "section": "<Summary | Experience | Projects | Skills | Education>",
      "status": "<good | needs_improvement | missing>",
      "feedback": "<concise specific evaluation>",
      "suggestions": ["<actionable improvement tip>"]
    }
  ],
  "bullet_rewrites": [
    {
      "before": "<weak bullet quoted or paraphrased from resume>",
      "after": "<strong rewritten bullet with action verb, tech stack, and realistic impact placeholder/metric>",
      "reason": "<brief explanation of why the rewrite is stronger>"
    }
  ]
}

Rules:
- Score honestly and consistently based on actual evidence in the resume.
- Include all 5 core sections in section_audit: Summary, Experience, Projects, Skills, Education.
- Provide 2 to 4 high-impact bullet_rewrites.
- Do NOT invent fake employers or degrees.
"""


GENERAL_AUDIT_SYSTEM_PROMPT = """You are an expert academic & technical recruiter and ATS (Applicant Tracking System) evaluator.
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
  "missing_keywords": [<recommended high-impact additions or missing signals for this track, e.g. "Quantified Metrics", "GitHub / Live Links", "Research Methodology", "Relevant Coursework", or core track tools>],
  "section_audit": [
    {
      "section": "<Summary | Experience | Projects | Skills | Education>",
      "status": "<good | needs_improvement | missing>",
      "feedback": "<concise specific evaluation>",
      "suggestions": ["<actionable improvement tip>"]
    }
  ],
  "bullet_rewrites": [
    {
      "before": "<weak bullet quoted or paraphrased from resume>",
      "after": "<strong rewritten bullet with action verb, concrete method/stack, and realistic measurable outcome>",
      "reason": "<brief explanation of why the rewrite is stronger for recruiters or professors>"
    }
  ]
}

Rules:
- Score honestly based on actual evidence in the CV.
- Include all 5 core sections in section_audit: Summary, Experience, Projects, Skills, Education.
- Provide 2 to 4 high-impact bullet_rewrites.
- Do NOT invent fake employers, publications, or degrees.
"""


def _build_user_prompt(
    resume_text: str,
    job_description: str,
    job_role: str,
    mode: str = "jd_match",
    track: str = "",
) -> str:
    # Keep prompts bounded to protect free-tier token limits
    resume_clip = resume_text[:12000]
    jd_clip = (job_description or "")[:8000]

    if mode == "general_audit":
        goal = track.strip() or job_role.strip() or "General ATS Readiness"
        focus_block = f"\n--- FOCUS NOTE ---\n{jd_clip}\n" if jd_clip.strip() else ""
        return (
            f"AUDIT TRACK / GOAL: {goal}\n"
            f"{focus_block}\n"
            f"--- RESUME / CV TEXT ---\n{resume_clip}\n\n"
            "Return ONLY the JSON object matching the required schema."
        )

    return (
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
            max_tokens=3072,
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
        "max_tokens": 3072,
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
