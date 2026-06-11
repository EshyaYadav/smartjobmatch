from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime


class ParsedResume(BaseModel):
    skills: List[str] = []
    experience: List[dict] = []
    education: List[dict] = []
    job_titles: List[str] = []
    years_of_experience: Optional[int] = None
    location_preference: Optional[str] = None
    summary: Optional[str] = None


class ResumeOut(BaseModel):
    id: str
    user_id: str
    raw_text: str
    parsed_data: ParsedResume
    uploaded_at: datetime
    filename: str
