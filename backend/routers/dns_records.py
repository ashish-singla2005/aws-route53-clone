import json
from fastapi import APIRouter, Depends, HTTPException, Query, File, UploadFile ,Body
from sqlalchemy.orm import Session
from typing import List, Optional
from fastapi.responses import StreamingResponse
from datetime import datetime
import io
from auth import get_current_active_user
from database import get_db
from models import HostedZone, DNSRecord
from schemas import DNSRecordCreate, DNSRecordUpdate, DNSRecordResponse, DNSRecordListResponse

router = APIRouter(
    prefix="/hosted-zones/{zone_id}/records",
    tags=["DNS Records"],
    dependencies=[Depends(get_current_active_user)]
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

    return zone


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


@router.get("/", response_model=DNSRecordListResponse)
def get_records(
    zone_id: int,
    search: Optional[str] = None,
    record_type: Optional[str] = None,
    page: int = Query(1, ge=1),
    limit: int = Query(5, ge=1, le=100),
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

    total = query.count()
    records = query.order_by(DNSRecord.id.desc()).offset((page - 1) * limit).limit(limit).all()

    return {"records": records, "total": total, "page": page, "limit": limit}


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


@router.post("/bulk-delete")
def bulk_delete_records(
    zone_id: int,
    record_ids: List[int] = Body(...),
    db: Session = Depends(get_db)
):
    check_zone(zone_id, db)

    deleted_count = 0
    for record_id in record_ids:
        record = db.query(DNSRecord).filter(
            DNSRecord.id == record_id,
            DNSRecord.hosted_zone_id == zone_id
        ).first()
        if record:
            db.delete(record)
            deleted_count += 1

    db.commit()

    return {"message": f"Deleted {deleted_count} records successfully", "deleted_count": deleted_count}


@router.get("/export/csv")
def export_records_csv(
    zone_id: int,
    db: Session = Depends(get_db)
):
    zone = check_zone(zone_id, db)

    records = db.query(DNSRecord).filter(
        DNSRecord.hosted_zone_id == zone_id
    ).order_by(DNSRecord.id.desc()).all()

    csv_content = "name,record_type,ttl,value\n"
    for record in records:
        csv_content += f'"{record.name}","{record.record_type}",{record.ttl},"{record.value}"\n'

    return StreamingResponse(
        io.StringIO(csv_content),
        media_type="text/csv",
        headers={"Content-Disposition": f'attachment; filename="{zone.name}-records.csv"'}
    )


@router.get("/export/json")
def export_records_json(
    zone_id: int,
    db: Session = Depends(get_db)
):
    zone = check_zone(zone_id, db)

    records = db.query(DNSRecord).filter(
        DNSRecord.hosted_zone_id == zone_id
    ).order_by(DNSRecord.id.desc()).all()

    json_data = {
        "zone_name": zone.name,
        "zone_type": zone.zone_type,
        "exported_at": datetime.utcnow().isoformat(),
        "records": [
            {
                "name": r.name,
                "type": r.record_type,
                "ttl": r.ttl,
                "value": r.value
            }
            for r in records
        ]
    }

    return StreamingResponse(
        io.StringIO(json.dumps(json_data, indent=2)),
        media_type="application/json",
        headers={"Content-Disposition": f'attachment; filename="{zone.name}-records.json"'}
    )


@router.post("/import/bind")
async def import_bind_zone(
    zone_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    zone = check_zone(zone_id, db)

    if not file.filename or not file.filename.endswith(('.zone', '.bind', '.txt')):
        raise HTTPException(
            status_code=400,
            detail="Invalid file format. Expected .zone, .bind, or .txt file"
        )

    content = await file.read()
    text = content.decode('utf-8')

    lines = text.split('\n')
    current_origin = zone.name.rstrip('.') + '.'
    ttl_default = 300
    imported = 0
    errors = []

    for line_num, line in enumerate(lines, 1):
        line = line.strip()

        if not line or line.startswith(';'):
            continue

        if line.startswith('$ORIGIN'):
            parts = line.split()
            if len(parts) >= 2:
                current_origin = parts[1]
            continue

        if line.startswith('$TTL'):
            parts = line.split()
            if len(parts) >= 2:
                try:
                    ttl_default = int(parts[1])
                except ValueError:
                    pass
            continue

        parts = line.split()
        if len(parts) < 4:
            continue

        name = parts[0]
        ttl = ttl_default
        record_class = 'IN'
        record_type = ''
        value = ''

        idx = 1
        if parts[idx].isdigit():
            ttl = int(parts[idx])
            idx += 1

        if parts[idx] in ('IN', 'CH', 'HS'):
            record_class = parts[idx]
            idx += 1

        if idx < len(parts):
            record_type = parts[idx].upper()
            idx += 1

        if idx < len(parts):
            value = ' '.join(parts[idx:])

        if name == '@':
            name = zone.name
        elif not name.endswith('.'):
            name = f"{name}.{current_origin}".rstrip('.')

        if value.endswith('.'):
            value = value.rstrip('.')

        valid_types = ['A', 'AAAA', 'CNAME', 'TXT', 'MX', 'NS', 'PTR', 'SRV', 'CAA']
        if record_type not in valid_types:
            errors.append(f"Line {line_num}: Unsupported record type {record_type}")
            continue

        try:
            new_record = DNSRecord(
                hosted_zone_id=zone_id,
                name=name,
                record_type=record_type,
                ttl=ttl,
                value=value
            )
            db.add(new_record)
            imported += 1
        except Exception as e:
            errors.append(f"Line {line_num}: {str(e)}")

    db.commit()

    return {
        "message": f"Imported {imported} records from BIND zone file",
        "imported": imported,
        "errors": errors
    }


@router.post("/import/csv")
async def import_csv_records(
    zone_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    zone = check_zone(zone_id, db)

    if not file.filename or not file.filename.endswith('.csv'):
        raise HTTPException(
            status_code=400,
            detail="Invalid file format. Expected .csv file"
        )

    content = await file.read()
    text = content.decode('utf-8')

    lines = text.strip().split('\n')
    if len(lines) < 2:
        raise HTTPException(status_code=400, detail="CSV file has no records")

    headers = [h.strip().lower() for h in lines[0].split(',')]
    required = ['name', 'record_type', 'ttl', 'value']

    for req in required:
        if req not in headers:
            raise HTTPException(
                status_code=400,
                detail=f"Missing required column: {req}"
            )

    name_idx = headers.index('name')
    type_idx = headers.index('record_type')
    ttl_idx = headers.index('ttl')
    value_idx = headers.index('value')

    imported = 0
    errors = []

    for line_num, line in enumerate(lines[1:], 2):
        parts = [p.strip().strip('"') for p in line.split(',')]
        if len(parts) < 4:
            continue

        try:
            name = parts[name_idx]
            record_type = parts[type_idx].upper()
            ttl = int(parts[ttl_idx])
            value = parts[value_idx]

            if not name or not record_type or not value:
                errors.append(f"Line {line_num}: Missing required fields")
                continue

            if ttl <= 0:
                errors.append(f"Line {line_num}: TTL must be positive")
                continue

            valid_types = ['A', 'AAAA', 'CNAME', 'TXT', 'MX', 'NS', 'PTR', 'SRV', 'CAA']
            if record_type not in valid_types:
                errors.append(f"Line {line_num}: Invalid record type {record_type}")
                continue

            new_record = DNSRecord(
                hosted_zone_id=zone_id,
                name=name,
                record_type=record_type,
                ttl=ttl,
                value=value
            )
            db.add(new_record)
            imported += 1
        except Exception as e:
            errors.append(f"Line {line_num}: {str(e)}")

    db.commit()

    return {
        "message": f"Imported {imported} records from CSV",
        "imported": imported,
        "errors": errors
    }