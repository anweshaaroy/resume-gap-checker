# Resume Gap Checker

**AI Resume Analyzer & ATS Matcher** — A full-stack AI web application that evaluates PDF resumes against target job descriptions or runs standalone CV audits for internships and research applications.

[![Live Demo](https://img.shields.io/badge/Live%20App-Vercel-black?style=flat-square&logo=vercel)](https://resume-gap-checker.vercel.app)
[![Backend API](https://img.shields.io/badge/API%20Docs-Render-46E3B7?style=flat-square&logo=render)](https://resume-gap-checker-n96c.onrender.com/docs)
[![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=flat-square&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React%2018-20232A?style=flat-square&logo=react&logoColor=61DAFB)](https://react.dev/)
[![PostgreSQL](https://img.shields.io/badge/Neon%20PostgreSQL-4169E1?style=flat-square&logo=postgresql&logoColor=white)](https://neon.tech/)

- **Live App:** https://resume-gap-checker.vercel.app
- **API Swagger Docs:** https://resume-gap-checker-n96c.onrender.com/docs *(free-tier Render instance may take ~30s to wake up on first request)*

---

## Key Features

- **Dual-Mode ATS Studio:**
  - **Match a Job (JD):** Compare your PDF resume against a specific job description with a live JD quality meter.
  - **General CV / Intern Audit:** Standalone ATS & recruiter readiness audit with 1-click presets (`Summer Research Intern`, `SWE / Tech Intern`, `Data / ML Intern`, `General ATS Check`) — no corporate job description required.
- **ATS Score & Category Breakdown:** 0–100 circular gauge with sub-scores for Keyword Alignment/Clarity, Skills Alignment, Experience Impact, and Formatting.
- **Skill Gap & Strengths Detection:** Color-coded pills for matched skills/strengths and missing keywords/recommended additions with one-click copy.
- **Section-by-Section Audit & Quick Win Plan:** Structured feedback across Summary, Experience, Projects, Skills, and Education plus prioritized action steps.
- **Before / After Bullet Rewriter:** Action-verb and impact-driven bullet rewrites with reasoning notes and one-click copy.
- **SHA-256 Request Caching:** Normalizes resume + JD/track inputs to a deterministic `SHA-256` hash in PostgreSQL to serve repeat evaluations in milliseconds.
- **Multi-LLM Auto-Fallback:** Automatically fails over from **Groq** to **Google Gemini (`gemini-2.5-flash`)** to **OpenRouter (`:free`)** on rate limits or provider errors.
- **Evaluation History & Export:** Searchable, sortable history with KPI summary cards, role score comparison bars, inline delete confirmation, **Markdown (`.md`) export**, and **Print / Save PDF**.

---

## System Architecture

```mermaid
flowchart TD
    A["React + Vite Frontend\n(Vercel)"] -->|POST /api/analyze| B["FastAPI + PyMuPDF\n(Render — In-Memory Extraction)"]
    B --> C["Text Normalization + SHA-256 Hash"]
    C --> D{"Neon PostgreSQL Cache\nUNIQUE(input_hash)"}
    D -->|Cache Hit| E["Instant Cached JSON\n(provider_used='cache')"]
    D -->|Cache Miss| F["Primary: Groq API"]
    F -->|429 / Error| G["Backup 1: Google Gemini"]
    G -->|429 / Error| H["Backup 2: OpenRouter (:free)"]
    F -->|Valid JSON| I["Persist to Neon PostgreSQL"]
    G -->|Valid JSON| I
    H -->|Valid JSON| I
    I --> A
    E --> A
```

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| **Frontend** | React 18, Vite, Tailwind CSS, Lucide Icons (hosted on **Vercel**) |
| **Backend** | Python 3.12, FastAPI, Uvicorn, Pydantic v2 (hosted on **Render**) |
| **PDF Parsing** | PyMuPDF (`pymupdf`) — in-memory text extraction (zero file retention) |
| **Database** | Neon PostgreSQL + Async SQLAlchemy (`asyncpg`) |
| **AI Providers** | Groq API, Google Gemini (`google-genai`), OpenRouter (`httpx`) |

---

## API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Service health check |
| `POST` | `/api/analyze` | Parse PDF, check SHA-256 cache, run Multi-LLM analysis, persist report |
| `GET` | `/api/history` | Paginated summary list of saved evaluations |
| `GET` | `/api/history/{id}` | Retrieve full saved evaluation report |
| `DELETE` | `/api/history/{id}` | Delete a saved evaluation |

---

## Local Development

### 1. Backend (`server/`)
```bash
cd server
python -m venv .venv

# Windows PowerShell:
.\.venv\Scripts\Activate.ps1
# macOS / Linux:
# source .venv/bin/activate

pip install -r requirements.txt
cp .env.example .env
```
Add your `DATABASE_URL` (Neon PostgreSQL) and at least one AI key (`GROQ_API_KEY`, `GEMINI_API_KEY`, `OPENROUTER_API_KEY`) to `server/.env`, then start the API:
```bash
uvicorn app.main:app --reload --port 8000
```

### 2. Frontend (`client/`)
```bash
cd client
npm install
npm run dev
```
Open `http://localhost:5173`. Vite proxies `/api` requests to `http://localhost:8000` (and automatically falls back to an offline Demo Mode if the backend is stopped).

---

## Project Structure

```text
resume-gap-checker/
├── client/                  # React + Vite + Tailwind frontend
│   └── src/
│       ├── components/      # Header, ResumeUploader, ScoreGauge, SkillGapCard, SectionAudit, BulletRewriter, HistoryView, AnalysisLoader
│       ├── data/            # Synthetic demo fixtures & track presets
│       ├── pages/           # Dashboard
│       └── services/        # API client & Markdown export
└── server/                  # FastAPI + Async SQLAlchemy backend
    └── app/
        ├── routes/          # /api/analyze, /api/history, /api/health
        ├── services/        # PyMuPDF parser, SHA-256 hashing, Multi-LLM fallback
        ├── config.py
        ├── database.py
        ├── models.py
        └── schemas.py
```
