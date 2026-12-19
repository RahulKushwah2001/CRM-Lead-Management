"""Employee endpoints. Leads are assigned to employees."""
import re

from bson import ObjectId
from fastapi import APIRouter, HTTPException, Response, status

from ..database import get_db
from ..models import EmployeeCreate, EmployeeOut

router = APIRouter(prefix="/api/employees", tags=["employees"])


@router.get("", response_model=list[EmployeeOut])
async def list_employees():
    db = get_db()
    employees = await db.employees.find({}).sort("name", 1).to_list()
    out = []
    for e in employees:
        count = await db.leads.count_documents({"assigned_to": str(e["_id"])})
        out.append(EmployeeOut(id=str(e["_id"]), name=e["name"], lead_count=count))
    return out


@router.post("", response_model=EmployeeOut, status_code=status.HTTP_201_CREATED)
async def create_employee(payload: EmployeeCreate):
    db = get_db()
    exists = await db.employees.find_one(
        {"name": {"$regex": f"^{re.escape(payload.name)}$", "$options": "i"}}
    )
    if exists:
        raise HTTPException(status.HTTP_409_CONFLICT, f"{payload.name} is already on the team")
    result = await db.employees.insert_one({"name": payload.name})
    return EmployeeOut(id=str(result.inserted_id), name=payload.name, lead_count=0)


@router.delete("/{employee_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_employee(employee_id: str):
    """Remove an employee. Their leads become unassigned."""
    if not ObjectId.is_valid(employee_id):
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Employee not found")
    db = get_db()
    result = await db.employees.delete_one({"_id": ObjectId(employee_id)})
    if result.deleted_count == 0:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Employee not found")
    await db.leads.update_many({"assigned_to": employee_id}, {"$set": {"assigned_to": None}})
    return Response(status_code=status.HTTP_204_NO_CONTENT)
