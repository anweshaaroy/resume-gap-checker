from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator


def _clamp_score(value: int | float) -> int:
    return max(0, min(100, int(round(value))))


class ScoreBreakdown(BaseModel):
    keyword_alignment: int = Field(..., ge=0, le=100)
    skill_relevance: int = Field(..., ge=0, le=100)
    experience_fit: int = Field(..., ge=0, le=100)
    formatting_clarity: int = Field(..., ge=0, le=100)

    @field_validator(
        "keyword_alignment",
        "skill_relevance",
        "experience_fit",
        "formatting_clarity",
        mode="before",
    )
    @classmethod
    def clamp_scores(cls, v):
        if isinstance(v, (int, float)):
            return _clamp_score(v)
        return v


class SectionAuditItem(BaseModel):
    section: str = Field(..., min_length=1, max_length=100)
    status: Literal["good", "needs_improvement", "missing"] = "needs_improvement"
    feedback: str = Field(..., min_length=1)
    suggestions: list[str] = Field(default_factory=list)


class BulletRewriteItem(BaseModel):
    before: str = Field(..., min_length=1)
    after: str = Field(..., min_length=1)
    reason: str = Field(..., min_length=1)


class AnalysisPayload(BaseModel):
    """Strict schema validated against every LLM provider's JSON output."""

    ats_score: int = Field(..., ge=0, le=100)
    score_breakdown: ScoreBreakdown
    matched_skills: list[str] = Field(default_factory=list)
    missing_keywords: list[str] = Field(default_factory=list)
    section_audit: list[SectionAuditItem] = Field(default_factory=list)
    bullet_rewrites: list[BulletRewriteItem] = Field(default_factory=list)

    @field_validator("ats_score", mode="before")
    @classmethod
    def clamp_ats_score(cls, v):
        if isinstance(v, (int, float)):
            return _clamp_score(v)
        return v


class AnalysisResponse(AnalysisPayload):
    model_config = ConfigDict(from_attributes=True)

    id: int
    file_name: str
    job_role: str
    analysis_mode: Literal["jd_match", "general_audit"] = "jd_match"
    input_hash: str
    provider_used: str
    cached_from: str | None = None
    cache_hit: bool = False
    created_at: datetime


class HistoryItem(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    file_name: str
    job_role: str
    ats_score: int
    provider_used: str
    created_at: datetime


class HistoryListResponse(BaseModel):
    items: list[HistoryItem]
    total: int
    limit: int
    offset: int


class DeleteResponse(BaseModel):
    deleted: bool
    id: int
