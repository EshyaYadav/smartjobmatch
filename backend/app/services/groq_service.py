import json
import re
from typing import Optional
from groq import AsyncGroq
from ..core.config import get_settings

settings = get_settings()

_client: Optional[AsyncGroq] = None

MODEL = "llama-3.3-70b-versatile"


def get_client() -> AsyncGroq:
    global _client
    if _client is None:
        _client = AsyncGroq(api_key=settings.groq_api_key)
    return _client


PARSE_PROMPT = """You are a precise resume parser. Extract structured data from the resume text below.
Return ONLY valid JSON — no explanation, no markdown fences, no extra text.

{{
  "skills": ["list of technical and soft skills"],
  "experience": [{{"title": "Job Title", "company": "Company", "duration": "duration", "description": "brief"}}],
  "education": [{{"degree": "Degree", "institution": "School", "year": "year"}}],
  "job_titles": ["most recent and relevant job titles"],
  "years_of_experience": <integer or null>,
  "location_preference": "<city/remote/null>",
  "summary": "One precise sentence describing this candidate's profile"
}}

Resume:
{resume_text}"""

MATCH_PROMPT = """Compare this candidate resume with the job description.
Return ONLY valid JSON — no markdown, no explanation, no extra text.

{{
  "match_score": <integer 0-100>,
  "matching_skills": ["skills the candidate has that match the job"],
  "missing_skills": ["skills required by the job but not in the resume"],
  "reasoning": "Direct, 1-2 sentence technical explanation of gap or alignment."
}}

Candidate Profile:
{parsed_resume}

Job Description:
{job_description}"""


def _extract_json(text: str) -> dict:
    text = text.strip()
    match = re.search(r"```(?:json)?\s*([\s\S]+?)\s*```", text)
    if match:
        text = match.group(1)
    start = text.find("{")
    end = text.rfind("}") + 1
    if start >= 0 and end > start:
        text = text[start:end]
    return json.loads(text)


async def parse_resume(resume_text: str) -> dict:
    client = get_client()
    response = await client.chat.completions.create(
        model=MODEL,
        messages=[{
            "role": "user",
            "content": PARSE_PROMPT.format(resume_text=resume_text[:8000])
        }],
        max_tokens=2048,
        temperature=0.1,
    )
    raw = response.choices[0].message.content or ""
    return _extract_json(raw)


async def score_match(parsed_resume: dict, job_description: str) -> dict:
    client = get_client()
    response = await client.chat.completions.create(
        model=MODEL,
        messages=[{
            "role": "user",
            "content": MATCH_PROMPT.format(
                parsed_resume=json.dumps(parsed_resume, indent=2),
                job_description=job_description[:4000]
            )
        }],
        max_tokens=1024,
        temperature=0.1,
    )
    raw = response.choices[0].message.content or ""
    return _extract_json(raw)


def keyword_prefilter(parsed_resume: dict, job_description: str) -> int:
    skills = [s.lower() for s in parsed_resume.get("skills", [])]
    job_lower = job_description.lower()
    hits = sum(1 for skill in skills if skill in job_lower)
    if not skills:
        return 50
    return min(100, int((hits / len(skills)) * 150))
