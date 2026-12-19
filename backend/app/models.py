"""Request and response schemas."""
import re
from datetime import datetime
from enum import Enum
from typing import Optional

from pydantic import BaseModel, EmailStr, Field, field_validator


class LeadStatus(str, Enum):
    NEW = "New"
    FOLLOW_UP = "Follow-up"
    INTERESTED = "Interested"
    CONVERTED = "Converted"


class LeadSource(str, Enum):
    WEBSITE = "Website"
    REFERRAL = "Referral"
    SOCIAL = "Social media"
    COLD_CALL = "Cold call"
    WALK_IN = "Walk-in"
    EVENT = "Event"
    OTHER = "Other"


_PHONE_CHARS = re.compile(r"^[\d\s+\-()]+$")


def _strip(value):
    return value.strip() if isinstance(value, str) else value


def _check_phone(value):
    if value is None:
        return value
    value = value.strip()
    digits = re.sub(r"\D", "", value)
    if not _PHONE_CHARS.match(value) or not 7 <= len(digits) <= 15:
        raise ValueError("Phone number must have 7 to 15 digits")
    return value


class LeadCreate(BaseModel):
    name: str = Field(min_length=1, max_length=80)
    phone: str
    email: EmailStr
    source: LeadSource
    status: LeadStatus = LeadStatus.NEW
    assigned_to: Optional[str] = None  # employee id

    strip_name = field_validator("name", mode="before")(_strip)
    validate_phone = field_validator("phone")(_check_phone)


class LeadUpdate(BaseModel):
    """Partial update: send only the fields that change."""

    name: Optional[str] = Field(default=None, min_length=1, max_length=80)
    phone: Optional[str] = None
    email: Optional[EmailStr] = None
    source: Optional[LeadSource] = None
    status: Optional[LeadStatus] = None
    assigned_to: Optional[str] = None  # send null to unassign

    strip_name = field_validator("name", mode="before")(_strip)
    validate_phone = field_validator("phone")(_check_phone)


class LeadOut(BaseModel):
    id: str
    name: str
    phone: str
    email: str
    source: str
    status: str
    assigned_to: Optional[str] = None
    assigned_to_name: Optional[str] = None
    created_at: datetime


class EmployeeCreate(BaseModel):
    name: str = Field(min_length=1, max_length=60)

    strip_name = field_validator("name", mode="before")(_strip)


class EmployeeOut(BaseModel):
    id: str
    name: str
    lead_count: int = 0
