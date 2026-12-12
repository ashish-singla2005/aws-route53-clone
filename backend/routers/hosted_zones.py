
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from typing import List

from database import get_db
from models import HostedZone
from schemas import HostedZoneCreate, HostedZoneUpdate, HostedZoneResponse

router = APIRouter(
    prefix="/hosted-zones",
    tags=["Hosted Zones"]
)


@router.post("/", response_model=HostedZoneResponse)
def create_zone(zone: HostedZoneCreate, db: Session = Depends(get_db)):
    new_zone = HostedZone(
        name=zone.name,
        description=zone.description,
        zone_type=zone.zone_type
    )

    db.add(new_zone)

    try:
        db.commit()
        db.refresh(new_zone)
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Hosted Zone already exists"
        )

    return new_zone


@router.get("/", response_model=List[HostedZoneResponse])
def get_zones(search: str = "", db: Session = Depends(get_db)):
    query = db.query(HostedZone)

    if search:
        query = query.filter(HostedZone.name.contains(search))

    return query.order_by(HostedZone.id.desc()).all()


@router.get("/{zone_id}", response_model=HostedZoneResponse)
def get_zone(zone_id: int, db: Session = Depends(get_db)):
    zone = db.query(HostedZone).filter(
        HostedZone.id == zone_id
    ).first()

    if not zone:
        raise HTTPException(status_code=404, detail="Hosted Zone not found")

    return zone


@router.put("/{zone_id}", response_model=HostedZoneResponse)
def update_zone(
    zone_id: int,
    data: HostedZoneUpdate,
    db: Session = Depends(get_db)
):
    zone = db.query(HostedZone).filter(
        HostedZone.id == zone_id
    ).first()

    if not zone:
        raise HTTPException(status_code=404, detail="Hosted Zone not found")

    for key, value in data.model_dump(exclude_unset=True).items():
        setattr(zone, key, value)

    try:
        db.commit()
        db.refresh(zone)
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Hosted Zone name already exists"
        )

    return zone


@router.delete("/{zone_id}")
def delete_zone(zone_id: int, db: Session = Depends(get_db)):
    zone = db.query(HostedZone).filter(
        HostedZone.id == zone_id
    ).first()

    if not zone:
        raise HTTPException(status_code=404, detail="Hosted Zone not found")

    db.delete(zone)
    db.commit()

    return {"message": "Hosted Zone deleted successfully"}
