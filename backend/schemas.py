
from pydantic import BaseModel, ConfigDict
from typing import Optional
from datetime import datetime


class HostedZoneCreate(BaseModel):
    name: str
    description: Optional[str] = None
    zone_type: str = "Public"


class HostedZoneUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    zone_type: Optional[str] = None


class HostedZoneResponse(BaseModel):
    id: int
    name: str
    description: Optional[str]
    zone_type: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)

from typing import Literal

DNSRecordType = Literal[
    "A", "AAAA", "CNAME", "TXT", "MX",
    "NS", "PTR", "SRV", "CAA"
]


class DNSRecordCreate(BaseModel):
    name: str
    record_type: DNSRecordType
    ttl: int = 300
    value: str


class DNSRecordUpdate(BaseModel):
    name: Optional[str] = None
    record_type: Optional[DNSRecordType] = None
    ttl: Optional[int] = None
    value: Optional[str] = None


class DNSRecordResponse(BaseModel):
    id: int
    hosted_zone_id: int
    name: str
    record_type: str
    ttl: int
    value: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
