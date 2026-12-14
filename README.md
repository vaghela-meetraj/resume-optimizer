<div align="center">

# Resume Optimizer

A skill-gap analysis and portfolio coaching web app for software and technical roles.

[![Python 3.14](https://img.shields.io/badge/python-3.14-blue.svg)](https://www.python.org/)
[![Flask 3.1](https://img.shields.io/badge/backend-Flask%203.1-green.svg)](https://flask.palletsprojects.com/)
[![React + Vite](https://img.shields.io/badge/frontend-React%20%2B%20Vite-61dafb.svg)](https://react.dev/)

**[Try the Live App → resume-optimizer-one-gold.vercel.app](https://resume-optimizer-one-gold.vercel.app)**

<br />

<img src="docs/screenshots/home.png" alt="Resume Optimizer Home" width="820" />

</div>

Parses a resume (PDF, DOCX, or pasted text) against a job description, computes a weighted technical skill match score, orders missing skills into a prerequisite learning roadmap, and suggests portfolio projects via a multi-provider LLM fallback chain.

---

## Interface Overview

<table>
  <tr>
    <td align="center" width="50%">
      <img src="docs/screenshots/analyze.png" alt="Analyze Workspace" />
      <sub><strong>Analyze Workspace</strong> — PDF, DOCX, pasted text, and sample demo</sub>
    </td>
    <td align="center" width="50%">
      <img src="docs/screenshots/features.png" alt="Features Overview" />
      <sub><strong>Features</strong> — ATS scoring, skill-gap guide, and roadmap</sub>
    </td>
  </tr>
</table>

<details>
  <summary><strong>Match Report &amp; Mobile Views</strong> (click to expand)</summary>
  <br />
  <div align="center">
    <p><strong>Match Report</strong> — Weighted score, matched/missing skills, topological roadmap, and project ideas</p>
    <img src="docs/screenshots/results.png" alt="Match Report" width="760" />
    <br /><br />
    <p><strong>Mobile Layout</strong> — Responsive navigation and single-column flow</p>
    <img src="docs/screenshots/mobile.png" alt="Mobile Home" width="260" />
  </div>
</details>

---

## Core Capabilities

### 1. Deterministic Skill Extraction
- **Dictionary & Boundary Matching:** Combines pre-compiled boundary regexes with `spaCy`'s blank English `PhraseMatcher` against [data/skills.json](data/skills.json) (159 canonical technical skills and 299 aliases) without external model weight downloads.
- **Collision Avoidance:** Boundary lookarounds prevent substring false matches (e.g., `Java` inside `JavaScript`, `C` inside `C++`), disambiguate short/ambiguous tokens (`Go`, `C`, `R`, `SOLID`), and preserve trailing punctuation handling.

### 2. Section-Aware Weighted Scoring
- **Requirement Weighting:** Distinguishes *Requirements / Minimum Qualifications* (base weight `1.0`) from *Preferred / Nice to Have* sections (base weight `0.5`), plus repetition weighting up to `1.5`.
- **SQL Dialect Credit:** Specific relational databases (`PostgreSQL`, `MySQL`, etc.) satisfy generic `SQL` requirements with full credit; `SQL` satisfies specific engine requirements with partial credit (`0.5`).
- **Semantic Tie-Breaker:** Adds up to `+5%` from TF-IDF n-gram cosine similarity (`scikit-learn`).

### 3. Multi-Provider LLM Project Recommendations
- **Fallback Chain:** Queries configured providers in order (**Groq → OpenRouter → Google Gemini**) with per-provider HTTP timeouts, 60-second cooldowns on HTTP `429` responses, and a daily call budget.
- **Validation & Retry:** Validates generated project ideas with Pydantic and custom structural checks, running a single corrective retry when formatting rules fail.
- **Offline Fallback & Caching:** Falls back to the curated local project library ([data/projects/](data/projects/)) and static templates when remote providers are unavailable or unconfigured. Caches results in memory by SHA-256 hash of `(missing_skills, matched_skills, jd_keywords, role_level, prompt_version)`.

### 4. Topological Learning Roadmap
- Resolves missing skill prerequisites from [data/resources.json](data/resources.json) using Kahn's topological sorting algorithm so foundational skills (`Linux`, `Git`, `Docker`, `SQL`) precede dependent tools (`Kubernetes`, `CI/CD`, `PostgreSQL`).
- Prioritizes skills by dependent-skill count and attaches curated official documentation links.

### 5. Defensive Document Ingestion
- Supports digital PDFs (`pypdf`), Word documents (`.docx` via `python-docx`), and raw pasted text.
- Enforces a 5 MB upload ceiling (`MAX_CONTENT_LENGTH`), 50,000-character text cap (`MAX_TEXT_LENGTH`), magic-byte checks (`%PDF-`, `PK` + `word/document.xml`), uncompressed DOCX size limits (20 MB XML / 50 MB archive), encrypted/scanned PDF rejection, and a 10-page PDF ceiling.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend (Vercel)** | React 19, React Router 7, Vite 6, Tailwind CSS 3 |
| **Backend (Render)** | Python 3.14, Flask 3.1.3, Gunicorn 27.0.1, Flask-Cors 6.0.5, Flask-Limiter 4.1.1, Flask-Caching 2.4.1 |
| **NLP & Scoring** | spaCy 3.8.13 (`PhraseMatcher`), scikit-learn 1.9.0 (`TfidfVectorizer`) |
| **Document Parsing** | pypdf 7.1.0, python-docx 1.2.0 |
| **LLM & Validation** | OpenAI SDK 3.51.0 (Groq / OpenRouter), google-genai 2.16.0 (Gemini), Pydantic 2.14.3 |

---

## Repository Structure

```text
├── app/
│   ├── __init__.py          # Flask app factory, ProxyFix, CORS, security headers, JSON error handlers
│   ├── config.py            # Environment configuration loader
│   ├── extensions.py        # Shared Flask-Caching and Flask-Limiter instances
│   ├── routes.py            # HTTP routes (/, /analyze, /health, /api/cache/clear)
│   ├── llm/                 # Multi-provider LLM chain, adapters, parser, validator, cache
│   └── services/            # NLP extraction, PDF/DOCX parsing, scoring, roadmap, projects
├── data/
│   ├── projects/            # Curated offline portfolio project library
│   ├── resources.json       # Skill prerequisites and documentation links
│   └── skills.json          # Canonical technical skills and aliases
├── docs/
│   └── screenshots/         # UI screenshots (desktop and mobile)
├── eval/                    # Labeled JDs, sample resumes, and F1 evaluation runner
├── frontend/                # React + Vite + Tailwind CSS SPA for Vercel
│   ├── public/              # Static assets (logo, og-preview.png)
│   ├── src/                 # Pages (Home, Features, HowItWorks, Analyze, Results), components, API client
│   └── vercel.json          # SPA rewrites and security headers
├── tests/                   # Automated unit and integration tests
├── .env.example             # Environment variable template
├── .python-version          # Python runtime version for Render
├── Procfile                 # Gunicorn process command
├── render.yaml              # Render Web Service blueprint
├── requirements.txt         # Pinned Python dependencies
└── run.py                   # Local development server entry point
```

---

## Local Development

### 1. Backend Setup
```bash
git clone https://github.com/vaghela-meetraj/resume-optimizer.git
cd resume-optimizer

python3 -m venv .venv
source .venv/bin/activate        # Windows: .\.venv\Scripts\Activate.ps1
pip install -r requirements.txt

cp .env.example .env
# Add API keys in .env (optional; offline curated projects activate if omitted)

python run.py
```
The Flask API runs on `http://127.0.0.1:5001`.

### 2. Frontend Setup (React)
```bash
npm install --prefix frontend
npm run dev --prefix frontend
```
The Vite dev server runs on `http://localhost:8008` and proxies `/analyze` and `/health` requests to `http://127.0.0.1:5001`.

---

## Deployment (Render + Vercel)

- **Backend (Render):** Use [render.yaml](render.yaml) / [Procfile](Procfile) (`gunicorn -w 1 --threads 8 --timeout 90 -b 0.0.0.0:$PORT run:app`). Configure `SECRET_KEY`, `CACHE_ADMIN_TOKEN`, `FRONTEND_ORIGIN`, `APP_URL`, and LLM provider keys in Render environment variables. Single-worker (`-w 1`) keeps RAM within Render's 512 MB tier and preserves in-memory cache/rate-limit consistency.
- **Frontend (Vercel):** Set **Root Directory** to `frontend` and configure `VITE_API_BASE_URL` to point to your Render service URL.

---

## Testing & Evaluation

Run the backend test suite:
```bash
python -m pytest
```

Run the NLP extraction benchmark against labeled test data:
```bash
python eval/run_eval.py
```

Build the React production bundle:
```bash
npm run build --prefix frontend
```

---

## REST API Reference

| Endpoint | Method | Auth / Rate Limit | Description |
| :--- | :--- | :--- | :--- |
| `/` | `GET` | None | Returns API service status JSON. |
| `/analyze` | `POST` | `10 per min` per IP | Accepts `resume` (PDF/DOCX) or `resume_text`, plus `job_desc`. Returns match score, skills, roadmap, and project ideas. |
| `/health` | `GET` | None | Returns service health, NLP readiness, and configured LLM providers. |
| `/api/cache/clear` | `POST` | `X-Admin-Token` header | Clears the in-memory project recommendation cache (disabled unless `CACHE_ADMIN_TOKEN` is set). |

---

## Security & Privacy

- **In-Memory Processing:** Uploaded files are read strictly into `io.BytesIO` buffers in RAM and are never written to disk or stored in a database.
- **PII Isolation:** Names, phone numbers, email addresses, home addresses, and raw resume text are never sent to external LLM providers or written to logs. Only extracted canonical technical skills, inferred seniority level, and a 650-character redacted job-description snippet (with emails/phones scrubbed and XML tags stripped) are used for project generation.
- **API & Proxy Hardening:** Uses Werkzeug `ProxyFix` for per-IP rate limiting behind reverse proxies, strict `FRONTEND_ORIGIN` CORS, structured JSON error responses (`400`, `404`, `405`, `413`, `429`, `500`), and standard security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`).
