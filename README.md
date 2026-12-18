<div align="center">

<img src="./docs/banner.svg" alt="Resume Gap Checker Banner" width="100%" />

<br />

# 📄 Resume Gap Checker

**AI Resume Analyzer, JD Matcher & Standalone Resume Audit Studio**

[![Live Demo](https://img.shields.io/badge/%F0%9F%9A%80_Live_Demo-resume--gap--checker.vercel.app-C2410C?style=for-the-badge&logo=vercel&logoColor=white)](https://resume-gap-checker.vercel.app)

[![React](https://img.shields.io/badge/React-18.3-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-6.0-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Python](https://img.shields.io/badge/Python-3.12-3776AB?style=flat-square&logo=python&logoColor=white)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115+-009688?style=flat-square&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![PostgreSQL](https://img.shields.io/badge/Neon-PostgreSQL-4169E1?style=flat-square&logo=postgresql&logoColor=white)](https://neon.tech/)
[![PyMuPDF](https://img.shields.io/badge/PyMuPDF-In--Memory-1C1917?style=flat-square)](https://pymupdf.readthedocs.io/)

A full-stack AI ATS Studio that evaluates PDF or pasted resumes, caches evaluations via deterministic `SHA-256` hashes in Neon PostgreSQL, isolates visitor history per browser (`X-Client-Id`), and runs an automatic Multi-LLM fallback chain (`Groq → Google Gemini → OpenRouter`).

</div>

---

## 🌍 Overview

**Resume Gap Checker** helps candidates and students measure how well their resume aligns with Applicant Tracking Systems (ATS) and recruiter expectations across two dedicated workflows:
- **Match a Job:** Compare a resume directly against a specific Job Description with a live JD quality meter.
- **Resume Audit:** Run a standalone ATS & recruiter readiness audit (with 1-click presets such as *Summer Research Intern*, *SWE / Tech Intern*, *Data / ML Intern*, and *General ATS Check*) without needing a formal job posting.

---

## ✨ Key Features

| Feature | Description |
| :--- | :--- |
| **Dual-Mode ATS Studio** | Switch seamlessly between **Match a Job** and **Resume Audit** |
| **PDF Upload & Paste Text** | Upload a PDF (≤ 5 MB, parsed in memory via `pymupdf`) or paste raw resume text for instant iteration |
| **SHA-256 Request Caching** | Normalizes text (`NFKC`, lowercase, whitespace collapse) and caches results per `(client_id, input_hash)` in PostgreSQL |
| **Multi-LLM Auto-Fallback** | Automatically fails over from **Groq** → **Google Gemini (`gemini-2.5-flash`)** → **OpenRouter (`:free`)** on rate limits or timeouts |
| **Live Synced Score Simulator** | Animated 0–100 gradient ATS ring gauge that updates live as you check off missing keywords/additions |
| **Interactive Quick Win Plan** | Balanced 6-card Section Audit where clicking any Quick Win step smoothly scrolls to and highlights the target section |
| **Metric-Highlighted Rewrites** | Side-by-side **Before vs. After** bullet rewrites with highlighted impact numbers, reasoning notes, Copy, and **Copy All** |
| **Per-Browser Privacy (`X-Client-Id`)** | Zero-login anonymous browser isolation ensures visitors only see and manage their own saved evaluations |
| **History & Multi-Format Export** | Searchable, sortable history with KPI cards, Role Score Comparison bars, **Markdown (`.md`)**, and **Print / Save PDF** |
| **Offline Demo Mode** | Graceful `localStorage`-backed Demo Mode when the backend server is offline |

---

## 🔍 Analysis Modes

| Mode | Inputs | Best For |
| :--- | :--- | :--- |
| **💼 Match a Job** | PDF or Pasted Text + Job Description *(Role optional)* | Targeted job applications & keyword gap analysis |
| **🎓 Resume Audit** | PDF or Pasted Text *(Track preset & Focus Note optional)* | Internships, research applications, and standalone CV health checks |

---

## 📱 Responsive Design

| Device | Experience |
| :--- | :--- |
| **Mobile (`320px+`)** | Dedicated 2-row header with visible brand title, 2×2 report tabs, compact 3-column KPI strip, and touch-friendly wrapped pills |
| **Tablet (`640px+`)** | Centered workspace, 2-column Skill Gap & Section Audit cards, and 2-column History grid |
| **Desktop (`1024px+`)** | Balanced 12-column Split-Screen Upload Studio, full-width Hero ATS Gauge Strip, and 3-column History grid |

---

## 🏗️ Architecture

```text
+-----------------------------------------------------------------------+
|                    Client Layer (React 18 + Vite 6)                   |
|   Responsive Segmented Navbar (Analyze | Report | History)            |
|   Split-Screen Studio  -->  POST /api/analyze (X-Client-Id)           |
|   Live Score Simulator & Tabbed Report  <--  Offline Demo Fallback    |
+-----------------------------------+-----------------------------------+
                                    |  /api (Vite Proxy / CORS)
                                    v
+-----------------------------------------------------------------------+
|              Server Layer (Python 3.12 + FastAPI + Uvicorn)           |
|              routes/analyze.py  (Validation & Scoped CRUD)            |
+---------+-------------------------+-------------------------+---------+
          |                         |                         |
          v                         v                         v
+-------------------+     +-------------------+     +-------------------+
|   pdf_parser.py   | --> |   models.py (DB)  | --> |   llm_service.py  |
| PyMuPDF in-memory |     |  Neon PostgreSQL  |     | Groq -> Gemini -> |
| NFKC + SHA-256    |     | (client_id, hash) |     | OpenRouter (:free)|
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

All `/api` endpoints accept an `X-Client-Id` header (automatically managed by the frontend) to isolate visitor data without requiring login:

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Service health check (`{ "status": "ok" }`) |
| `POST` | `/api/analyze` | Parse PDF/text, check `SHA-256` cache, run Multi-LLM analysis, save report |
| `GET` | `/api/history` | Paginated summary list of the visitor's saved evaluations |
| `GET` | `/api/history/{id}` | Retrieve full saved evaluation report (`404` if missing or unauthorized) |
| `DELETE` | `/api/history/{id}` | Delete a visitor's saved evaluation (`404` if missing or unauthorized) |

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
- **Per-Visitor Isolation (`X-Client-Id`):** Every browser session receives an anonymous ID; list, read, cache, and delete operations are strictly scoped to that `client_id`.
- **Server-Side Secrets:** API keys and database URLs stay strictly in `server/.env` (excluded by `.gitignore`) and are never bundled into `client/`.
- **Strict Output Validation:** Every LLM response is validated against Pydantic v2 schemas (`AnalysisPayload`) before persistence.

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
│       └── services/            # API client (X-Client-Id), Demo Mode & Markdown export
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
