"""Dashboard numbers: total leads, converted leads and breakdowns."""
from fastapi import APIRouter

from ..database import get_db
from ..models import LeadSource, LeadStatus

router = APIRouter(prefix="/api/dashboard", tags=["dashboard"])


async def _group_counts(field: str) -> dict:
    cursor = await get_db().leads.aggregate([{"$group": {"_id": f"${field}", "count": {"$sum": 1}}}])
    return {row["_id"]: row["count"] for row in await cursor.to_list()}


@router.get("")
async def get_dashboard():
    db = get_db()
    total = await db.leads.count_documents({})
    converted = await db.leads.count_documents({"status": LeadStatus.CONVERTED.value})
    unassigned = await db.leads.count_documents({"assigned_to": None})

    status_counts = await _group_counts("status")
    source_counts = await _group_counts("source")
    by_status = {s.value: status_counts.get(s.value, 0) for s in LeadStatus}
    by_source = {s.value: source_counts.get(s.value, 0) for s in LeadSource}

    cursor = await db.leads.aggregate(
        [
            {
                "$group": {
                    "_id": "$assigned_to",
                    "count": {"$sum": 1},
                    "converted": {"$sum": {"$cond": [{"$eq": ["$status", "Converted"]}, 1, 0]}},
                }
            }
        ]
    )
    per_employee = {row["_id"]: row for row in await cursor.to_list()}
    by_employee = []
    async for e in db.employees.find({}).sort("name", 1):
        row = per_employee.get(str(e["_id"]), {})
        by_employee.append(
            {
                "id": str(e["_id"]),
                "name": e["name"],
                "total": row.get("count", 0),
                "converted": row.get("converted", 0),
            }
        )

    return {
        "total_leads": total,
        "converted_leads": converted,
        "conversion_rate": round(converted / total * 100, 1) if total else 0,
        "unassigned_leads": unassigned,
        "by_status": by_status,
        "by_source": by_source,
        "by_employee": by_employee,
    }
