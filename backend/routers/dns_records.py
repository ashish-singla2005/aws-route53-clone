
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional

from database import get_db
from models import HostedZone, DNSRecord
from schemas import DNSRecordCreate, DNSRecordUpdate, DNSRecordResponse

router = APIRouter(
    prefix="/hosted-zones/{zone_id}/records",
    tags=["DNS Records"]
)


def check_zone(zone_id: int, db: Session):
    zone = db.query(HostedZone).filter(
        HostedZone.id == zone_id
    ).first()

    if not zone:
        raise HTTPException(
            status_code=404,
            detail="Hosted Zone not found"
        )


@router.post("/", response_model=DNSRecordResponse)
def create_record(
    zone_id: int,
    record: DNSRecordCreate,
    db: Session = Depends(get_db)
):
    check_zone(zone_id, db)

    if record.ttl <= 0:
        raise HTTPException(
            status_code=400,
            detail="TTL must be greater than zero"
        )

    new_record = DNSRecord(
        hosted_zone_id=zone_id,
        name=record.name,
        record_type=record.record_type,
        ttl=record.ttl,
        value=record.value
    )

    db.add(new_record)
    db.commit()
    db.refresh(new_record)

    return new_record


@router.get("/", response_model=List[DNSRecordResponse])
def get_records(
    zone_id: int,
    search: Optional[str] = None,
    record_type: Optional[str] = None,
    db: Session = Depends(get_db)
):
    check_zone(zone_id, db)

    query = db.query(DNSRecord).filter(
        DNSRecord.hosted_zone_id == zone_id
    )

    if search:
        query = query.filter(
            DNSRecord.name.contains(search)
        )

    if record_type:
        query = query.filter(
            DNSRecord.record_type == record_type.upper()
        )

    return query.order_by(DNSRecord.id.desc()).all()


@router.get("/{record_id}", response_model=DNSRecordResponse)
def get_record(
    zone_id: int,
    record_id: int,
    db: Session = Depends(get_db)
):
    check_zone(zone_id, db)

    record = db.query(DNSRecord).filter(
        DNSRecord.id == record_id,
        DNSRecord.hosted_zone_id == zone_id
    ).first()

    if not record:
        raise HTTPException(
            status_code=404,
            detail="DNS Record not found"
        )

    return record


@router.put("/{record_id}", response_model=DNSRecordResponse)
def update_record(
    zone_id: int,
    record_id: int,
    data: DNSRecordUpdate,
    db: Session = Depends(get_db)
):
    check_zone(zone_id, db)

    record = db.query(DNSRecord).filter(
        DNSRecord.id == record_id,
        DNSRecord.hosted_zone_id == zone_id
    ).first()

    if not record:
        raise HTTPException(
            status_code=404,
            detail="DNS Record not found"
        )

    updates = data.model_dump(exclude_unset=True)

    if "ttl" in updates and updates["ttl"] <= 0:
        raise HTTPException(
            status_code=400,
            detail="TTL must be greater than zero"
        )

    for key, value in updates.items():
        setattr(record, key, value)

    db.commit()
    db.refresh(record)

    return record


@router.delete("/{record_id}")
def delete_record(
    zone_id: int,
    record_id: int,
    db: Session = Depends(get_db)
):
    check_zone(zone_id, db)

    record = db.query(DNSRecord).filter(
        DNSRecord.id == record_id,
        DNSRecord.hosted_zone_id == zone_id
    ).first()

    if not record:
        raise HTTPException(
            status_code=404,
            detail="DNS Record not found"
        )

    db.delete(record)
    db.commit()

    return {"message": "DNS Record deleted successfully"}
