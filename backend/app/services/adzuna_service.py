import httpx
from datetime import datetime
from typing import List, Optional
from ..core.config import get_settings

settings = get_settings()

ADZUNA_BASE = "https://api.adzuna.com/v1/api/jobs"

# Supported Adzuna country codes
COUNTRY_CODES = {
    "us": "us",
    "gb": "gb",
    "uk": "gb",
    "in": "in",
    "india": "in",
    "ca": "ca",
    "canada": "ca",
    "au": "au",
    "australia": "au",
    "de": "de",
    "germany": "de",
    "sg": "sg",
    "singapore": "sg",
    "nz": "nz",
    "fr": "fr",
    "france": "fr",
    "nl": "nl",
    "za": "za",
    "br": "br",
    "mx": "mx",
    "at": "at",
    "be": "be",
    "ch": "ch",
    "it": "it",
    "pl": "pl",
    "ru": "ru",
}


def _normalize_job(raw: dict, source: str = "adzuna") -> dict:
    salary_min = raw.get("salary_min") or None
    salary_max = raw.get("salary_max") or None

    posted_raw = raw.get("created") or raw.get("date")
    posted_at = None
    if posted_raw:
        try:
            posted_at = datetime.fromisoformat(posted_raw.replace("Z", "+00:00"))
        except Exception:
            posted_at = None

    description = raw.get("description", "") or raw.get("snippet", "")
    location_obj = raw.get("location", {})
    location_str = location_obj.get("display_name") if isinstance(location_obj, dict) else str(location_obj)

    return {
        "external_id": f"adzuna_{raw.get('id', '')}",
        "title": raw.get("title", "Unknown"),
        "company": (
            raw.get("company", {}).get("display_name", "Unknown")
            if isinstance(raw.get("company"), dict)
            else str(raw.get("company", "Unknown"))
        ),
        "location": location_str or "Remote",
        "salary_min": float(salary_min) if salary_min else None,
        "salary_max": float(salary_max) if salary_max else None,
        "job_type": raw.get("contract_type"),
        "experience_level": None,
        "description": description,
        "required_skills": [],
        "apply_url": raw.get("redirect_url", raw.get("apply_url", "#")),
        "posted_at": posted_at,
        "source": source,
        "fetched_at": datetime.utcnow(),
    }


async def fetch_adzuna_jobs(
    keywords: str,
    country: str = "us",
    city: Optional[str] = None,
    page: int = 1,
    results_per_page: int = 20,
) -> List[dict]:
    if not settings.adzuna_app_id or not settings.adzuna_api_key:
        return []

    # Resolve country code
    resolved = COUNTRY_CODES.get(country.lower().strip(), "us")
    url = f"{ADZUNA_BASE}/{resolved}/search/{page}"

    params = {
        "app_id": settings.adzuna_app_id,
        "app_key": settings.adzuna_api_key,
        "results_per_page": results_per_page,
        "what": keywords,
        "content-type": "application/json",
    }

    # Add city-level where filter if provided and not "remote"
    if city and city.lower() not in ("remote", "anywhere", "all", ""):
        params["where"] = city

    async with httpx.AsyncClient(timeout=15.0) as client:
        try:
            resp = await client.get(url, params=params)
            resp.raise_for_status()
            data = resp.json()
            results = data.get("results", [])
            return [_normalize_job(r) for r in results]
        except httpx.HTTPError as e:
            print(f"Adzuna fetch error ({resolved}): {e}")
            return []
