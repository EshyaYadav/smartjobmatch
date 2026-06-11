from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime


class Job(BaseModel):
    id: str
    external_id: str
    title: str
    company: str
    location: str
    salary_min: Optional[float] = None
    salary_max: Optional[float] = None
    job_type: Optional[str] = None
    experience_level: Optional[str] = None
    description: str
    required_skills: List[str] = []
    apply_url: str
    posted_at: Optional[datetime] = None
    source: str
    fetched_at: datetime


class MatchResult(BaseModel):
    job: Job
    match_score: int
    matching_skills: List[str]
    missing_skills: List[str]
    reasoning: str


class JobFilters(BaseModel):
    keywords: Optional[str] = None
    location: Optional[str] = None
    min_salary: Optional[float] = None
    job_type: Optional[str] = None
    min_match_score: Optional[int] = None
