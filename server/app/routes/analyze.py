from typing import Literal

from fastapi import APIRouter, Depends, File, Form, Header, HTTPException, Query, UploadFile, status
from sqlalchemy import desc, func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import get_settings
from app.database import get_db
from app.models import ResumeAnalysis
from app.schemas import (
    AnalysisResponse,
    DeleteResponse,
    HistoryItem,
    HistoryListResponse,
)
from app.services.llm_service import analyze_with_fallback
from app.services.pdf_parser import (
    PDFParseError,
    compute_input_hash,
    extract_text_from_pdf,
)

router = APIRouter(prefix="/api", tags=["Resume Analysis"])


def _normalize_client_id(x_client_id: str | None) -> str | None:
    cleaned = (x_client_id or "").strip()[:64]
    return cleaned or None


def _to_analysis_response(
    record: ResumeAnalysis,
    *,
    cache_hit: bool = False,
) -> AnalysisResponse:
    data = record.analysis_json or {}
    return AnalysisResponse(
        id=record.id,
        file_name=record.file_name,
        job_role=record.job_role,
        analysis_mode=data.get("analysis_mode", "jd_match"),
        input_hash=record.input_hash,
        ats_score=record.ats_score,
        score_breakdown=data["score_breakdown"],
        matched_skills=data.get("matched_skills", []),
        missing_keywords=data.get("missing_keywords", []),
        section_audit=data.get("section_audit", []),
        bullet_rewrites=data.get("bullet_rewrites", []),
        provider_used="cache" if cache_hit else record.provider_used,
        cached_from=record.provider_used if cache_hit else None,
        cache_hit=cache_hit,
        created_at=record.created_at,
    )


@router.get("/health")
async def health_check() -> dict[str, str]:
    return {"status": "ok"}


@router.post("/analyze", response_model=AnalysisResponse)
async def analyze_resume(
    file: UploadFile | None = File(default=None),
    resume_text_input: str = Form("", alias="resume_text"),
    job_description: str = Form(""),
    job_role: str = Form(""),
    mode: Literal["jd_match", "general_audit"] = Form("jd_match"),
    track: str = Form(""),
    x_client_id: str | None = Header(default=None, alias="X-Client-Id"),
    db: AsyncSession = Depends(get_db),
) -> AnalysisResponse:
    settings = get_settings()
    client_id = _normalize_client_id(x_client_id)

    # Validate JD / Focus note by mode
    jd_clean = (job_description or "").strip()
    track_clean = (track or "").strip()[:100]
    if mode == "jd_match":
        if len(jd_clean) < settings.min_jd_chars:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail=f"Job description must be at least {settings.min_jd_chars} characters.",
            )
        role_clean = (job_role or "").strip()[:150] or "Target Role"
    else:
        role_clean = (job_role or "").strip()[:150] or track_clean or "General CV Audit"

    if len(jd_clean) > settings.max_jd_chars:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"Input must not exceed {settings.max_jd_chars} characters.",
        )

    # Extract resume text from uploaded PDF or pasted text
    pasted_clean = (resume_text_input or "").strip()
    if file is not None and (file.filename or "").strip():
        file_name = (file.filename or "resume.pdf").strip()[:255]
        if not file_name.lower().endswith(".pdf"):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Only PDF files (.pdf) are supported.",
            )

        pdf_bytes = await file.read(settings.max_upload_bytes + 1)
        if len(pdf_bytes) > settings.max_upload_bytes:
            raise HTTPException(
                status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
                detail="File size exceeds the 5 MB limit.",
            )

        try:
            resume_text = extract_text_from_pdf(pdf_bytes, min_chars=settings.min_resume_chars)
        except PDFParseError as exc:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail=str(exc),
            ) from exc
    elif pasted_clean:
        if len(pasted_clean) < settings.min_resume_chars:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail=f"Pasted resume text must be at least {settings.min_resume_chars} characters.",
            )
        file_name = "pasted_resume.txt"
        resume_text = pasted_clean[:20000]
    else:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Please upload a PDF resume or paste your resume text.",
        )

    # SHA-256 cache lookup (scoped per client_id + mode + track)
    input_hash = compute_input_hash(
        resume_text,
        jd_clean,
        mode=mode,
        track=track_clean,
    )
    if client_id is not None:
        existing_result = await db.execute(
            select(ResumeAnalysis).where(
                ResumeAnalysis.client_id == client_id,
                ResumeAnalysis.input_hash == input_hash,
            )
        )
        existing = existing_result.scalar_one_or_none()
        if existing is not None:
            return _to_analysis_response(existing, cache_hit=True)

    # Cache miss -> Multi-LLM fallback chain
    analysis_dict, provider_used = await analyze_with_fallback(
        resume_text=resume_text,
        job_description=jd_clean,
        job_role=role_clean,
        mode=mode,
        track=track_clean,
    )
    analysis_dict["analysis_mode"] = mode

    record = ResumeAnalysis(
        client_id=client_id,
        input_hash=input_hash,
        file_name=file_name,
        job_role=role_clean,
        ats_score=analysis_dict["ats_score"],
        analysis_json=analysis_dict,
        provider_used=provider_used,
    )
    db.add(record)

    try:
        await db.commit()
        await db.refresh(record)
        return _to_analysis_response(record, cache_hit=False)
    except IntegrityError:
        # Handle concurrent identical requests racing to insert the same (client_id, input_hash)
        await db.rollback()
        if client_id is not None:
            winner_result = await db.execute(
                select(ResumeAnalysis).where(
                    ResumeAnalysis.client_id == client_id,
                    ResumeAnalysis.input_hash == input_hash,
                )
            )
            winner = winner_result.scalar_one_or_none()
            if winner is not None:
                return _to_analysis_response(winner, cache_hit=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to save analysis report. Please try again.",
        )


@router.get("/history", response_model=HistoryListResponse)
async def list_history(
    limit: int = Query(default=20, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
    x_client_id: str | None = Header(default=None, alias="X-Client-Id"),
    db: AsyncSession = Depends(get_db),
) -> HistoryListResponse:
    client_id = _normalize_client_id(x_client_id)
    if client_id is None:
        return HistoryListResponse(items=[], total=0, limit=limit, offset=offset)

    total_result = await db.execute(
        select(func.count(ResumeAnalysis.id)).where(ResumeAnalysis.client_id == client_id)
    )
    total = int(total_result.scalar() or 0)

    items_result = await db.execute(
        select(
            ResumeAnalysis.id,
            ResumeAnalysis.file_name,
            ResumeAnalysis.job_role,
            ResumeAnalysis.ats_score,
            ResumeAnalysis.provider_used,
            ResumeAnalysis.created_at,
        )
        .where(ResumeAnalysis.client_id == client_id)
        .order_by(desc(ResumeAnalysis.created_at))
        .offset(offset)
        .limit(limit)
    )
    rows = items_result.all()
    items = [
        HistoryItem(
            id=row.id,
            file_name=row.file_name,
            job_role=row.job_role,
            ats_score=row.ats_score,
            provider_used=row.provider_used,
            created_at=row.created_at,
        )
        for row in rows
    ]

    return HistoryListResponse(items=items, total=total, limit=limit, offset=offset)


@router.get("/history/{analysis_id}", response_model=AnalysisResponse)
async def get_history_item(
    analysis_id: int,
    x_client_id: str | None = Header(default=None, alias="X-Client-Id"),
    db: AsyncSession = Depends(get_db),
) -> AnalysisResponse:
    client_id = _normalize_client_id(x_client_id)
    if client_id is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Analysis report not found.",
        )

    result = await db.execute(
        select(ResumeAnalysis).where(
            ResumeAnalysis.id == analysis_id,
            ResumeAnalysis.client_id == client_id,
        )
    )
    record = result.scalar_one_or_none()
    if record is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Analysis report not found.",
        )
    return _to_analysis_response(record, cache_hit=False)


@router.delete("/history/{analysis_id}", response_model=DeleteResponse)
async def delete_history_item(
    analysis_id: int,
    x_client_id: str | None = Header(default=None, alias="X-Client-Id"),
    db: AsyncSession = Depends(get_db),
) -> DeleteResponse:
    client_id = _normalize_client_id(x_client_id)
    if client_id is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Analysis report not found.",
        )

    result = await db.execute(
        select(ResumeAnalysis).where(
            ResumeAnalysis.id == analysis_id,
            ResumeAnalysis.client_id == client_id,
        )
    )
    record = result.scalar_one_or_none()
    if record is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Analysis report not found.",
        )

    await db.delete(record)
    await db.commit()
    return DeleteResponse(deleted=True, id=analysis_id)
