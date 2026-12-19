"""MongoDB connection (PyMongo's native async client)."""
import os

from dotenv import load_dotenv
from pymongo import AsyncMongoClient

load_dotenv()

MONGODB_URI = os.getenv("MONGODB_URI", "mongodb://localhost:27017")
MONGODB_DB = os.getenv("MONGODB_DB", "crm_leads")

_client: AsyncMongoClient | None = None


async def connect() -> None:
    """Open the connection and create indexes. Called once at startup."""
    global _client
    _client = AsyncMongoClient(MONGODB_URI, tz_aware=True)  # dates come back as UTC, serialized with a Z
    db = _client[MONGODB_DB]
    await db.leads.create_index("created_at")
    await db.leads.create_index("status")
    await db.leads.create_index("assigned_to")
    await db.leads.create_index("email")


async def close() -> None:
    global _client
    if _client is not None:
        await _client.close()
        _client = None


def get_db():
    if _client is None:
        raise RuntimeError("Database is not connected")
    return _client[MONGODB_DB]
