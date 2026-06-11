from fastapi import APIRouter, HTTPException, Depends, UploadFile, File
from datetime import datetime
from bson import ObjectId
from ..api.auth import get_current_user
from ..core.database import get_db
from ..services.resume_parser import extract_text
from ..services.groq_service import parse_resume
from ..models.resume import ResumeOut, ParsedResume
from ..core.config import get_settings

router = APIRouter(prefix="/resume", tags=["resume"])
settings = get_settings()

MAX_FILE_SIZE = 10 * 1024 * 1024  # 10MB
ALLOWED_TYPES = {"application/pdf", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "text/plain"}
ALLOWED_EXTENSIONS = {".pdf", ".docx", ".doc", ".txt"}


@router.post("/upload", response_model=ResumeOut, status_code=201)
async def upload_resume(
    file: UploadFile = File(...),
    current_user: dict = Depends(get_current_user),
):
    filename = file.filename or "resume.pdf"
    ext = "." + filename.rsplit(".", 1)[-1].lower() if "." in filename else ""
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(status_code=400, detail=f"Unsupported file type. Allowed: PDF, DOCX, TXT")

    content = await file.read()
    if len(content) > MAX_FILE_SIZE:
        raise HTTPException(status_code=400, detail="File too large (max 10MB)")

    raw_text = extract_text(content, filename)
    if not raw_text or len(raw_text.strip()) < 50:
        raise HTTPException(status_code=422, detail="Could not extract text from the file")

    if settings.groq_api_key:
        try:
            parsed_raw = await parse_resume(raw_text)
        except Exception as e:
            parsed_raw = _fallback_parse(raw_text)
    else:
        parsed_raw = _fallback_parse(raw_text)

    parsed = ParsedResume(**{k: parsed_raw.get(k) for k in ParsedResume.model_fields if k in parsed_raw})

    db = get_db()
    user_id = str(current_user["_id"])

    doc = {
        "user_id": user_id,
        "filename": filename,
        "raw_text": raw_text,
        "parsed_data": parsed.model_dump(),
        "uploaded_at": datetime.utcnow(),
    }
    result = await db.resumes.insert_one(doc)
    await db.users.update_one(
        {"_id": current_user["_id"]},
        {"$set": {"profile_complete": True}}
    )

    return ResumeOut(
        id=str(result.inserted_id),
        user_id=user_id,
        raw_text=raw_text[:500] + "..." if len(raw_text) > 500 else raw_text,
        parsed_data=parsed,
        uploaded_at=doc["uploaded_at"],
        filename=filename,
    )


@router.get("/me", response_model=ResumeOut)
async def get_my_resume(current_user: dict = Depends(get_current_user)):
    db = get_db()
    resume = await db.resumes.find_one(
        {"user_id": str(current_user["_id"])},
        sort=[("uploaded_at", -1)]
    )
    if not resume:
        raise HTTPException(status_code=404, detail="No resume found. Upload one first.")
    parsed = ParsedResume(**resume["parsed_data"])
    return ResumeOut(
        id=str(resume["_id"]),
        user_id=resume["user_id"],
        raw_text=resume["raw_text"][:500] + "...",
        parsed_data=parsed,
        uploaded_at=resume["uploaded_at"],
        filename=resume.get("filename", "resume"),
    )


def _fallback_parse(text: str) -> dict:
    import re
    skills_keywords = [
        "python", "javascript", "typescript", "react", "node", "java", "c++", "sql",
        "aws", "docker", "kubernetes", "git", "fastapi", "django", "postgresql",
        "mongodb", "redis", "machine learning", "deep learning", "tensorflow",
    ]
    found_skills = [s for s in skills_keywords if s.lower() in text.lower()]
    year_match = re.findall(r'\b(20\d{2})\b', text)
    years = None
    if len(year_match) >= 2:
        years_list = [int(y) for y in year_match]
        years = max(years_list) - min(years_list)
    return {
        "skills": found_skills,
        "experience": [],
        "education": [],
        "job_titles": [],
        "years_of_experience": years,
        "location_preference": None,
        "summary": "Resume uploaded — set GROQ_API_KEY to enable AI parsing.",
    }
