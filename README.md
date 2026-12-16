<div align="center">

<img src="./docs/banner.svg" alt="Resume Gap Checker Banner" width="100%" />

<br />

# 📄 Resume Gap Checker

**AI Resume Analyzer, JD Matcher & Standalone CV Audit Portal**

[![Live Demo](https://img.shields.io/badge/%F0%9F%9A%80_Live_Demo-resume--gap--checker.vercel.app-C2410C?style=for-the-badge&logo=vercel&logoColor=white)](https://resume-gap-checker.vercel.app)

[![React](https://img.shields.io/badge/React-18.3-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-6.0-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Python](https://img.shields.io/badge/Python-3.12-3776AB?style=flat-square&logo=python&logoColor=white)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115+-009688?style=flat-square&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![PostgreSQL](https://img.shields.io/badge/Neon-PostgreSQL-4169E1?style=flat-square&logo=postgresql&logoColor=white)](https://neon.tech/)
[![PyMuPDF](https://img.shields.io/badge/PyMuPDF-In--Memory-1C1917?style=flat-square)](https://pymupdf.readthedocs.io/)

A full-stack AI ATS Studio that parses PDF resumes in memory, caches evaluations via deterministic `SHA-256` hashes in PostgreSQL, and runs an automatic Multi-LLM fallback chain (`Groq → Google Gemini → OpenRouter`) to deliver ATS scores, skill gaps, section audits, and Before/After bullet rewrites.

</div>

---

## 🌍 Overview

**Resume Gap Checker** evaluates resumes against Applicant Tracking Systems (ATS) and recruiter expectations in two ways:
- **Match a Job (JD):** Compare a PDF resume directly against a target job description.
- **General CV / Intern Audit:** Run a standalone ATS readiness check (with 1-click presets such as *Summer Research Intern*, *SWE / Tech Intern*, *Data / ML Intern*, or *General ATS Check*) without needing a formal job description.

---

## ✨ Key Features

| Feature | Description |
| :--- | :--- |
| **Dual-Mode ATS Studio** | Switch seamlessly between **Match a Job (JD)** and **General CV / Intern Audit** |
| **In-Memory PDF Parsing** | Extracts multi-page text using `pymupdf` without saving uploaded files to disk |
| **SHA-256 Request Caching** | Normalizes text (`NFKC`, lowercase, whitespace) and caches results in PostgreSQL for instant repeat hits |
| **Multi-LLM Auto-Fallback** | Automatically fails over from **Groq** → **Google Gemini** → **OpenRouter (`:free`)** on rate limits or timeouts |
| **ATS Score & Breakdown** | 0–100 circular gauge with sub-scores for Keyword Alignment/Clarity, Skills Alignment, Experience Impact, and Formatting |
| **Skill Gap & Strengths** | Color-coded pills for Matched Skills / Detected Strengths and Missing Keywords / Recommended Additions with one-click copy |
| **Section Audit & Quick Wins** | Audits Summary, Experience, Projects, Skills, and Education alongside a prioritized **Quick Win Action Plan** |
| **Before / After Bullet Rewriter** | Side-by-side bullet rewrites with reasoning notes, one-click Copy, and **Copy All** |
| **History & Multi-Format Export** | Searchable, sortable history with KPI cards, Role Score Comparison bars, **Markdown (`.md`)**, and **Print / Save PDF** |
| **Offline Demo Mode** | Graceful `localStorage`-backed Demo Mode when the backend is offline |

---

## 🏗️ Architecture

```text
+-----------------------------------------------------------------------+
|                    Client Layer (React 18 + Vite 6)                   |
|   Segmented Navbar (Analyze | Report | History)                       |
|   Split-Screen Studio  -->  POST /api/analyze (multipart/form-data)   |
+-----------------------------------+-----------------------------------+
                                    |  /api (Vite Proxy / CORS)
                                    v
+-----------------------------------------------------------------------+
|              Server Layer (Python 3.12 + FastAPI + Uvicorn)           |
|              routes/analyze.py  (Validation & CRUD)                   |
+---------+-------------------------+-------------------------+---------+
          |                         |                         |
          v                         v                         v
+-------------------+     +-------------------+     +-------------------+
|   pdf_parser.py   | --> |   models.py (DB)  | --> |   llm_service.py  |
| PyMuPDF in-memory |     |  Neon PostgreSQL  |     | Groq -> Gemini -> |
| NFKC + SHA-256    |     |  UNIQUE(hash)     |     | OpenRouter (:free)|
+-------------------+     +-------------------+     +-------------------+
```

---

## 🧩 Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React 18, Vite 6, Tailwind CSS 3.4, Lucide Icons |
| **Backend** | Python 3.12, FastAPI, Uvicorn, Pydantic v2 |
| **PDF Parsing** | PyMuPDF (`pymupdf`) — in-memory extraction |
| **Database** | Neon PostgreSQL + Async SQLAlchemy (`asyncpg`) |
| **AI Providers** | Groq API, Google Gemini (`google-genai`), OpenRouter (`httpx`) |

---

## 📡 API Reference

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Service health check |
| `POST` | `/api/analyze` | Parse PDF, check `SHA-256` cache, run Multi-LLM analysis, save report |
| `GET` | `/api/history` | Paginated summary list of saved evaluations |
| `GET` | `/api/history/{id}` | Retrieve full saved evaluation report |
| `DELETE` | `/api/history/{id}` | Delete a saved evaluation |

---

## 🚀 Getting Started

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

Add your `DATABASE_URL` and AI provider keys (`GROQ_API_KEY`, `GEMINI_API_KEY`, `OPENROUTER_API_KEY`) to `server/.env`, then start the server:

```bash
uvicorn app.main:app --reload --port 8000
```

### 2. Frontend (`client/`)

```bash
cd client
npm install
npm run dev
```

Open **`http://localhost:5173`** in your browser.

---

## 🛡️ Security & Privacy

- **Zero Disk Retention:** Uploaded PDFs are parsed in memory and discarded immediately after text extraction.
- **Server-Side Secrets:** API keys and database URLs stay strictly in `server/.env` (excluded by `.gitignore`) and are never bundled into `client/`.
- **Strict Schema Validation:** Every LLM output is validated against Pydantic schemas before persistence.

---

## 📁 Project Structure

```text
resume-gap-checker/
├── docs/banner.svg              # README header banner
├── client/                      # React + Vite + Tailwind frontend
│   └── src/
│       ├── components/          # Header, ResumeUploader, AnalysisLoader, ScoreGauge, SkillGapCard, SectionAudit, BulletRewriter, HistoryView
│       ├── data/                # Synthetic demo fixtures & track presets
│       ├── pages/               # Dashboard
│       └── services/            # API client, offline Demo Mode & Markdown export
├── server/                      # FastAPI + Async SQLAlchemy backend
│   └── app/
│       ├── routes/              # /api/analyze, /api/history, /api/health
│       ├── services/            # PyMuPDF parser, SHA-256 hashing & Multi-LLM fallback
│       ├── config.py
│       ├── database.py
│       ├── models.py
│       └── schemas.py
└── README.md
```
