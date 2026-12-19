"""Lead endpoints: create, list with search/filter, read, update, delete."""
import re
from datetime import datetime, timezone
from typing import Literal, Optional

from bson import ObjectId
from fastapi import APIRouter, HTTPException, Query, Response, status
from pymongo import ReturnDocument

from ..database import get_db
from ..models import LeadCreate, LeadOut, LeadSource, LeadStatus, LeadUpdate

router = APIRouter(prefix="/api/leads", tags=["leads"])


def _object_id(value: str, what: str = "Lead") -> ObjectId:
    if not ObjectId.is_valid(value):
        raise HTTPException(status.HTTP_404_NOT_FOUND, f"{what} not found")
    return ObjectId(value)


async def _employee_names() -> dict[str, str]:
    return {str(e["_id"]): e["name"] async for e in get_db().employees.find({})}


def _to_out(doc: dict, names: dict[str, str]) -> LeadOut:
    assigned = doc.get("assigned_to")
    return LeadOut(
        id=str(doc["_id"]),
        name=doc["name"],
        phone=doc["phone"],
        email=doc["email"],
        source=doc["source"],
        status=doc["status"],
        assigned_to=assigned if assigned in names else None,
        assigned_to_name=names.get(assigned) if assigned else None,
        created_at=doc["created_at"],
    )


async def _ensure_employee_exists(employee_id: Optional[str]) -> None:
    if employee_id is None:
        return
    if not ObjectId.is_valid(employee_id) or not await get_db().employees.find_one(
        {"_id": ObjectId(employee_id)}
    ):
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, "Assigned employee does not exist")


async def _ensure_email_free(email: str, ignore_id: Optional[ObjectId] = None) -> None:
    query: dict = {"email": email}
    if ignore_id is not None:
        query["_id"] = {"$ne": ignore_id}
    if await get_db().leads.find_one(query):
        raise HTTPException(status.HTTP_409_CONFLICT, "A lead with this email already exists")


@router.post("", response_model=LeadOut, status_code=status.HTTP_201_CREATED)
async def create_lead(payload: LeadCreate):
    data = payload.model_dump(mode="json")
    data["email"] = data["email"].lower()
    await _ensure_employee_exists(data["assigned_to"])
    await _ensure_email_free(data["email"])
    data["created_at"] = datetime.now(timezone.utc)
    result = await get_db().leads.insert_one(data)
    data["_id"] = result.inserted_id
    return _to_out(data, await _employee_names())


@router.get("", response_model=list[LeadOut])
async def list_leads(
    search: Optional[str] = None,
    status_filter: Optional[LeadStatus] = Query(default=None, alias="status"),
    source: Optional[LeadSource] = None,
    assigned_to: Optional[str] = None,
    sort: Literal["newest", "oldest", "name"] = "newest",
):
    """Search matches name, email or phone. `assigned_to` is an employee id or "unassigned"."""
    query: dict = {}
    if status_filter:
        query["status"] = status_filter.value
    if source:
        query["source"] = source.value
    if assigned_to == "unassigned":
        query["assigned_to"] = None  # matches null and missing
    elif assigned_to:
        query["assigned_to"] = assigned_to
    if search and search.strip():
        rx = {"$regex": re.escape(search.strip()), "$options": "i"}
        query["$or"] = [{"name": rx}, {"email": rx}, {"phone": rx}]

    sort_by = {"newest": ("created_at", -1), "oldest": ("created_at", 1), "name": ("name", 1)}[sort]
    cursor = get_db().leads.find(query).sort(*sort_by)
    docs = await cursor.to_list()
    names = await _employee_names()
    return [_to_out(d, names) for d in docs]


@router.get("/{lead_id}", response_model=LeadOut)
async def get_lead(lead_id: str):
    doc = await get_db().leads.find_one({"_id": _object_id(lead_id)})
    if not doc:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Lead not found")
    return _to_out(doc, await _employee_names())


@router.patch("/{lead_id}", response_model=LeadOut)
async def update_lead(lead_id: str, payload: LeadUpdate):
    oid = _object_id(lead_id)
    changes = payload.model_dump(mode="json", exclude_unset=True)
    for required in ("name", "phone", "email", "source", "status"):
        if required in changes and changes[required] is None:
            raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, f"{required} cannot be empty")
    if not changes:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, "No changes provided")
    if "email" in changes:
        changes["email"] = changes["email"].lower()
        await _ensure_email_free(changes["email"], ignore_id=oid)
    if "assigned_to" in changes:
        await _ensure_employee_exists(changes["assigned_to"])

    doc = await get_db().leads.find_one_and_update(
        {"_id": oid}, {"$set": changes}, return_document=ReturnDocument.AFTER
    )
    if not doc:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Lead not found")
    return _to_out(doc, await _employee_names())


@router.delete("/{lead_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_lead(lead_id: str):
    result = await get_db().leads.delete_one({"_id": _object_id(lead_id)})
    if result.deleted_count == 0:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Lead not found")
    return Response(status_code=status.HTTP_204_NO_CONTENT)
