from fastapi import APIRouter, HTTPException, Depends
from typing import List
from bson import ObjectId
from datetime import datetime
from ..api.auth import get_current_user
from ..core.database import get_db
from ..models.application import ApplicationCreate, ApplicationOut

router = APIRouter(prefix="/applications", tags=["applications"])


@router.post("/", response_model=ApplicationOut, status_code=201)
async def save_application(
    body: ApplicationCreate,
    current_user: dict = Depends(get_current_user),
):
    db = get_db()
    user_id = str(current_user["_id"])
    try:
        job_oid = ObjectId(body.job_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid job_id")

    existing = await db.applications.find_one({"user_id": user_id, "job_id": body.job_id})
    if existing:
        await db.applications.update_one(
            {"_id": existing["_id"]}, {"$set": {"status": body.status}}
        )
        existing["status"] = body.status
        return _serialize(existing)

    doc = {
        "user_id": user_id,
        "job_id": body.job_id,
        "status": body.status,
        "match_score": None,
        "reasoning": None,
        "applied_at": datetime.utcnow(),
    }
    result = await db.applications.insert_one(doc)
    doc["_id"] = result.inserted_id
    return _serialize(doc)


@router.get("/", response_model=List[ApplicationOut])
async def list_applications(current_user: dict = Depends(get_current_user)):
    db = get_db()
    cursor = db.applications.find({"user_id": str(current_user["_id"])}).sort("applied_at", -1)
    docs = await cursor.to_list(length=100)
    return [_serialize(d) for d in docs]


@router.delete("/{app_id}", status_code=204)
async def delete_application(app_id: str, current_user: dict = Depends(get_current_user)):
    db = get_db()
    try:
        oid = ObjectId(app_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid ID")
    result = await db.applications.delete_one(
        {"_id": oid, "user_id": str(current_user["_id"])}
    )
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Application not found")


def _serialize(doc: dict) -> ApplicationOut:
    return ApplicationOut(
        id=str(doc["_id"]),
        user_id=doc["user_id"],
        job_id=doc["job_id"],
        status=doc["status"],
        match_score=doc.get("match_score"),
        reasoning=doc.get("reasoning"),
        applied_at=doc["applied_at"],
    )
