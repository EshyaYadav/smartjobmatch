from fastapi import APIRouter, HTTPException, Depends, Query
from typing import List, Optional
from bson import ObjectId
from ..api.auth import get_current_user
from ..core.database import get_db
from ..services.adzuna_service import fetch_adzuna_jobs
from ..services.groq_service import score_match, keyword_prefilter
from ..models.job import MatchResult, Job
from ..core.config import get_settings
from datetime import datetime

router = APIRouter(prefix="/jobs", tags=["jobs"])
settings = get_settings()


def _doc_to_job(doc: dict) -> Job:
    return Job(
        id=str(doc["_id"]),
        external_id=doc["external_id"],
        title=doc["title"],
        company=doc["company"],
        location=doc["location"],
        salary_min=doc.get("salary_min"),
        salary_max=doc.get("salary_max"),
        job_type=doc.get("job_type"),
        experience_level=doc.get("experience_level"),
        description=doc.get("description", ""),
        required_skills=doc.get("required_skills", []),
        apply_url=doc["apply_url"],
        posted_at=doc.get("posted_at"),
        source=doc.get("source", "adzuna"),
        fetched_at=doc.get("fetched_at", datetime.utcnow()),
    )


@router.get("/search", response_model=List[MatchResult])
async def search_and_match(
    keywords: Optional[str] = Query(None),
    country: str = Query("us"),
    city: Optional[str] = Query(None),
    job_type: Optional[str] = Query(None),
    min_score: int = Query(0, ge=0, le=100),
    limit: int = Query(20, ge=1, le=50),
    current_user: dict = Depends(get_current_user),
):
    db = get_db()

    resume_doc = await db.resumes.find_one(
        {"user_id": str(current_user["_id"])},
        sort=[("uploaded_at", -1)]
    )
    if not resume_doc:
        raise HTTPException(status_code=404, detail="Upload your resume first to see matches.")

    parsed_data = resume_doc.get("parsed_data", {})

    # Build search keywords — prepend "internship" if that type is selected
    search_keywords = keywords or ""
    if job_type == "internship" and "internship" not in search_keywords.lower():
        search_keywords = f"internship {search_keywords}".strip()

    if not search_keywords and parsed_data.get("job_titles"):
        search_keywords = " ".join(parsed_data["job_titles"][:2])
        if job_type == "internship":
            search_keywords = f"internship {search_keywords}"
    if not search_keywords and parsed_data.get("skills"):
        search_keywords = " ".join(parsed_data["skills"][:5])
    if not search_keywords:
        search_keywords = "software engineer"

    fresh_jobs = await fetch_adzuna_jobs(
        keywords=search_keywords,
        country=country,
        city=city,
        results_per_page=min(limit * 2, 40),
    )

    for job_data in fresh_jobs:
        await db.jobs.update_one(
            {"external_id": job_data["external_id"]},
            {"$set": job_data},
            upsert=True,
        )

    # Query only fresh jobs from this search (by external_id)
    fresh_ids = [j["external_id"] for j in fresh_jobs]
    if fresh_ids:
        cursor = db.jobs.find({"external_id": {"$in": fresh_ids}})
    else:
        cursor = db.jobs.find({}).sort("fetched_at", -1).limit(limit * 2)

    job_docs = await cursor.to_list(length=limit * 2)

    results: List[MatchResult] = []
    for doc in job_docs:
        description = doc.get("description", "")
        title_lower = doc.get("title", "").lower()

        # Apply job_type filter
        if job_type and job_type != "internship":
            doc_type = (doc.get("job_type") or "").lower().replace("_", " ")
            filter_type = job_type.lower().replace("_", " ")
            if doc_type and filter_type not in doc_type:
                continue
        if job_type == "internship":
            if "intern" not in title_lower and "intern" not in description.lower():
                continue

        prefilter_score = keyword_prefilter(parsed_data, description)

        if settings.groq_api_key and prefilter_score >= 15:
            try:
                match_data = await score_match(parsed_data, description)
            except Exception:
                match_data = _fallback_match(parsed_data, description, prefilter_score)
        else:
            match_data = _fallback_match(parsed_data, description, prefilter_score)

        score = match_data.get("match_score", prefilter_score)
        if score < min_score:
            continue

        results.append(MatchResult(
            job=_doc_to_job(doc),
            match_score=score,
            matching_skills=match_data.get("matching_skills", []),
            missing_skills=match_data.get("missing_skills", []),
            reasoning=match_data.get("reasoning", ""),
        ))

        if len(results) >= limit:
            break

    results.sort(key=lambda x: x.match_score, reverse=True)
    return results


@router.get("/{job_id}", response_model=Job)
async def get_job(job_id: str, current_user: dict = Depends(get_current_user)):
    db = get_db()
    try:
        doc = await db.jobs.find_one({"_id": ObjectId(job_id)})
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid job ID")
    if not doc:
        raise HTTPException(status_code=404, detail="Job not found")
    return _doc_to_job(doc)


def _fallback_match(parsed_data: dict, description: str, prefilter_score: int) -> dict:
    skills = parsed_data.get("skills", [])
    desc_lower = description.lower()
    matching = [s for s in skills if s.lower() in desc_lower]
    missing = [s for s in skills if s.lower() not in desc_lower][:5]
    return {
        "match_score": prefilter_score,
        "matching_skills": matching[:8],
        "missing_skills": missing[:5],
        "reasoning": "Keyword-based match. Set GROQ_API_KEY for AI-powered scoring.",
    }
