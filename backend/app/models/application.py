from pydantic import BaseModel
from typing import Optional, Literal
from datetime import datetime


class ApplicationCreate(BaseModel):
    job_id: str
    status: Literal["applied", "saved", "matched"] = "saved"


class ApplicationOut(BaseModel):
    id: str
    user_id: str
    job_id: str
    status: str
    match_score: Optional[int] = None
    reasoning: Optional[str] = None
    applied_at: datetime
