import hashlib
import re
import unicodedata

import pymupdf


class PDFParseError(ValueError):
    """Raised when an uploaded PDF cannot be read or contains insufficient text."""


_CONTROL_CHARS_RE = re.compile(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]")
_WHITESPACE_RE = re.compile(r"\s+")


def is_pdf_magic_bytes(data: bytes) -> bool:
    return data.startswith(b"%PDF-")


def extract_text_from_pdf(pdf_bytes: bytes, min_chars: int = 50) -> str:
    """Extract clean readable text from an in-memory PDF using PyMuPDF."""
    if not pdf_bytes or not is_pdf_magic_bytes(pdf_bytes):
        raise PDFParseError("Invalid PDF file. Please upload a genuine .pdf document.")

    try:
        doc = pymupdf.open(stream=pdf_bytes, filetype="pdf")
    except Exception as exc:
        raise PDFParseError("Could not open the uploaded PDF. The file may be corrupted.") from exc

    try:
        if doc.is_encrypted:
            raise PDFParseError("Encrypted/password-protected PDFs are not supported.")

        pages_text: list[str] = []
        for page in doc:
            # Extract text blocks to preserve logical section/column boundaries cleanly
            blocks = page.get_text("blocks")
            text_blocks = [
                b[4].strip()
                for b in sorted(blocks, key=lambda blk: (round(blk[1], 1), round(blk[0], 1)))
                if len(b) >= 5 and isinstance(b[4], str) and b[4].strip()
            ]
            if text_blocks:
                pages_text.append("\n".join(text_blocks))
            else:
                fallback_text = page.get_text("text", sort=True).strip()
                if fallback_text:
                    pages_text.append(fallback_text)
    finally:
        doc.close()

    combined = "\n\n".join(pages_text).strip()
    cleaned = _CONTROL_CHARS_RE.sub("", combined)

    if len(cleaned) < min_chars:
        raise PDFParseError(
            "Not enough selectable text found in the PDF. Please avoid scanned/image-only resumes."
        )

    return cleaned


def normalize_for_hash(text: str) -> str:
    """Canonical normalization so minor spacing/casing differences share the same cache key."""
    nfkc = unicodedata.normalize("NFKC", text or "")
    no_ctrl = _CONTROL_CHARS_RE.sub(" ", nfkc)
    lowered = no_ctrl.lower()
    return _WHITESPACE_RE.sub(" ", lowered).strip()


def compute_input_hash(
    resume_text: str,
    job_description: str = "",
    *,
    mode: str = "jd_match",
    track: str = "",
) -> str:
    """Deterministic 64-char SHA-256 hex digest isolated by analysis mode."""
    resume_norm = normalize_for_hash(resume_text)
    jd_norm = normalize_for_hash(job_description)

    if mode == "general_audit":
        track_norm = normalize_for_hash(track or "general")
        payload = f"general_audit\n---\n{track_norm}\n---\n{resume_norm}\n---\n{jd_norm}".encode("utf-8")
    else:
        payload = f"{resume_norm}\n---\n{jd_norm}".encode("utf-8")

    return hashlib.sha256(payload).hexdigest()
