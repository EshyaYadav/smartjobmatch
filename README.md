# SmartJobMatch

AI-powered job matching app — resume upload karo, ranked job results pao with skill-level match scores.

**Tech Stack:** FastAPI (Python 3.11) · React + Vite + TypeScript · Tailwind CSS · MongoDB Atlas · Groq AI (Llama 3.3 70B) · Adzuna API

---

## Project Structure

```
smartjobmatch/
├── backend/
│   ├── app/
│   │   ├── api/            auth.py · resume.py · jobs.py · applications.py
│   │   ├── core/           config.py · security.py · database.py
│   │   ├── models/         user.py · resume.py · job.py · application.py
│   │   ├── services/       groq_service.py · adzuna_service.py · resume_parser.py
│   │   └── main.py
│   ├── requirements.txt
│   └── .env.example        ← saare keys already filled hain
└── frontend/
    ├── src/
    │   ├── components/     FilterPanel · JobCard · MatchOverlay · ScoreBadge
    │   ├── pages/          Landing · Auth · Upload · Dashboard
    │   ├── lib/            api.ts · types.ts · auth.ts
    │   ├── App.tsx
    │   └── index.css
    ├── package.json
    ├── tailwind.config.js
    └── vite.config.ts
```

---

## Features

- **Resume Upload** — PDF, DOCX, TXT support. Groq AI se structured parsing.
- **AI Job Matching** — Adzuna se live jobs fetch, Groq se 0-100 match score.
- **Location Filter** — 8 countries (🇺🇸🇬🇧🇮🇳🇨🇦🇦🇺🇩🇪🇸🇬🇳🇱) + city-level filter.
- **Job Type Filter** — Full-time, Part-time, Contract, Permanent, **Internship**.
- **Match Score Filter** — 0 / 40 / 60 / 70 / 85+ presets.
- **Match Overlay** — Matching skills vs missing skills side-by-side.

---

# WINDOWS SETUP (Step-by-Step)

## STEP 1 — Python 3.11 install karo

> **Important:** Python 3.14 kaam nahi karega. Sirf **Python 3.11** ya **3.12** use karo.

1. Yahan jao: https://www.python.org/downloads/release/python-3119/
2. `Windows installer (64-bit)` download karo
3. Install karte waqt **"Add Python to PATH"** ✅ check karo
4. Verify karo:
   ```cmd
   py -3.11 --version
   ```
   Output aana chahiye: `Python 3.11.x`

---

## STEP 2 — Node.js install karo (agar nahi hai)

1. https://nodejs.org se **LTS version** download karo
2. Install karo (default settings)
3. Verify karo:
   ```cmd
   node --version
   npm --version
   ```

---

## STEP 3 — Project extract karo

ZIP file ko kisi folder mein extract karo, jaise:
```
C:\Users\YourName\Desktop\smartjobmatch\
```

---

## STEP 4 — Backend Setup

**Ek naya Command Prompt kholo** (CMD, PowerShell nahi)

```cmd
cd C:\Users\YourName\Desktop\smartjobmatch\backend
```

### 4a. Virtual Environment banao

```cmd
py -3.11 -m venv venv
```

> ⚠️ `venv` folder backend folder ke andar banega. Isko delete mat karna.

### 4b. Virtual Environment activate karo

```cmd
venv\Scripts\activate
```

Activate hone ke baad prompt aisa dikhega:
```
(venv) C:\...\backend>
```

> ⚠️ Agar error aaye `"venv\Scripts\activate" is not recognized`:
> ```cmd
> .\venv\Scripts\activate
> ```

### 4c. Dependencies install karo

```cmd
pip install -r requirements.txt
```

> Yeh 2-3 minute lagega. Saari packages download hongi. Koi Rust/Cargo error nahi aayega Python 3.11 mein.

### 4d. .env file banao

```cmd
copy .env.example .env
```

`.env` file already configured hai — koi changes karne ki zarurat nahi:
```
GROQ_API_KEY=...
ADZUNA_APP_ID=....
ADZUNA_API_KEY=....
MONGODB_URI=...
JWT_SECRET=...
```

### 4e. Backend server start karo

```cmd
uvicorn app.main:app --reload --port 8000
```

**Success output:**
```
INFO:     Uvicorn running on http://127.0.0.1:8000 (Press CTRL+C to quit)
INFO:     Application startup complete.
```

Browser mein verify karo: http://localhost:8000/api/health
→ `{"status":"ok","service":"SmartJobMatch API"}`

---

## STEP 5 — Frontend Setup

**Doosra naya Command Prompt kholo** (backend wala band mat karo)

```cmd
cd C:\Users\YourName\Desktop\smartjobmatch\frontend
```

### 5a. npm packages install karo

```cmd
npm install
```

### 5b. Frontend start karo

```cmd
npm run dev
```

**Success output:**
```
  VITE v6.x.x  ready in xxx ms
  ➜  Local:   http://localhost:5173/
```

---

## STEP 6 — App Use Karo

Browser mein kholo: **http://localhost:5173**

### First time flow:
1. **Sign Up** → `/auth?mode=signup` — naam, email, password daalo
2. **Resume Upload** → `/upload` — PDF ya DOCX upload karo
3. **Dashboard** → `/dashboard` — filters set karo, "Search jobs" dabao

---

## Filters Usage

| Filter | Kya karta hai |
|--------|---------------|
| **Keywords** | Job title ya skill search (e.g. "react developer") |
| **Country** | 🇺🇸🇬🇧🇮🇳🇨🇦🇦🇺🇩🇪🇸🇬🇳🇱 — Adzuna se us country ke jobs |
| **City** | Country select karne ke baad city chips aate hain |
| **Min Match Score** | 0=all, 40=decent, 60=good, 70=strong, 85=excellent |
| **Job Type** | Full-time / Part-time / Contract / Permanent / **Internship** |

---

## Troubleshooting (Windows)

### Problem: `py -3.11` not found
```cmd
:: Python version check
python --version

:: Agar 3.14 dikhaye, to full path use karo:
"C:\Python311\python.exe" -m venv venv
```

### Problem: `venv\Scripts\activate` not recognized
```cmd
:: Backslash use karo, forward slash nahi
venv\Scripts\activate

:: Ya yeh try karo:
.\venv\Scripts\activate
```

### Problem: `pydantic-core` build fail (Rust error)
→ Python 3.14 use ho raha hai. Python 3.11 install karo (Step 1).

### Problem: MongoDB connection error
→ MongoDB Atlas → Network Access → Add IP: **0.0.0.0/0** (allow all)

### Problem: Jobs nahi aa rahe
→ Backend terminal check karo. Adzuna keys `.env` mein sahi honi chahiye.

### Problem: CORS error browser mein
→ Backend port 8000 pe run ho raha hai verify karo.
→ Frontend `vite.config.ts` mein proxy `localhost:8000` pe set hai.

### Problem: `npm install` mein error
→ Node.js version check: `node --version` → v18+ hona chahiye.

---

## Dono Servers Ek Saath Chalaane Ka Tarika

**Terminal 1 — Backend:**
```cmd
cd smartjobmatch\backend
venv\Scripts\activate
uvicorn app.main:app --reload --port 8000
```

**Terminal 2 — Frontend:**
```cmd
cd smartjobmatch\frontend
npm run dev
```

Dono terminals khule rakhna. Kisi ek band hua toh app kaam nahi karega.

---

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/auth/signup` | Account banao |
| POST | `/api/auth/login` | Login, JWT milega |
| GET | `/api/auth/me` | Current user info |
| POST | `/api/resume/upload` | Resume upload (PDF/DOCX/TXT) |
| GET | `/api/resume/me` | Latest parsed resume |
| GET | `/api/jobs/search` | Jobs fetch + AI match score |
| POST | `/api/applications/` | Job save/apply |
| GET | `/api/applications/` | Saved jobs list |
| DELETE | `/api/applications/{id}` | Job remove |

Interactive API docs: http://localhost:8000/docs

---

