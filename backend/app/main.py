"""CRM Lead Management API.

Run from the backend folder:  uvicorn app.main:app --reload
Interactive docs:             http://localhost:8000/docs
"""
import os
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from . import database
from .routes import dashboard, employees, leads


@asynccontextmanager
async def lifespan(app: FastAPI):
    await database.connect()
    yield
    await database.close()


app = FastAPI(title="CRM Lead Management API", version="1.0.0", lifespan=lifespan)

origins = [o.strip() for o in os.getenv("CORS_ORIGINS", "http://localhost:5173").split(",") if o.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(leads.router)
app.include_router(employees.router)
app.include_router(dashboard.router)


@app.get("/api/health", tags=["health"])
async def health():
    return {"status": "ok"}
