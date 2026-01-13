from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from typing import List, Optional
import csv
import io
from .. import models, schemas, database
import traceback
import json

router = APIRouter(
    prefix="/vendors",
    tags=["vendors"],
)

# Dependency
def get_db():
    db = database.SessionLocal()
    try:
        yield db
    finally:
        db.close()

@router.get("/", response_model=schemas.VendorPaginatedResponse)
def get_vendors(
    skip: int = 0,
    limit: int = 50,
    search: Optional[str] = None,
    sort_by: Optional[str] = None,
    sort_order: str = "asc",
    group_by: Optional[str] = None,
    db: Session = Depends(get_db)
):
    try:
        query = db.query(models.Vendor)
        
        # Apply Grouping (if present)
        if group_by:
            try:
                group_configs = json.loads(group_by)
                for config in group_configs:
                    gb_field = config.get("group_by")
                    gb_order = config.get("sort_order", "ASC").lower()
                    
                    if gb_field == "DEPARTMENT":
                        query = query.outerjoin(models.Vendor.department)
                        col = models.Department.name
                        query = query.order_by(col.desc() if gb_order == "desc" else col.asc())
            except Exception as e:
                print(f"Error parsing group_by: {e}")
                traceback.print_exc()

        # Search
        if search:
            search_term = f"%{search}%"
            query = query.filter(models.Vendor.vendor_name.ilike(search_term))
            
        total = query.count()

        # Sorting
        if sort_by:
            # Handle sorting by department name specially
            if sort_by == "department":
                query = query.outerjoin(models.Vendor.department)
                column = models.Department.name
                query = query.order_by(column.desc() if sort_order == "desc" else column.asc())
            elif sort_by == "owner":
                # For many-to-many, we'll sort by the first owner name if exists
                query = query.outerjoin(models.Vendor.owners)
                column = models.Owner.full_name
                query = query.order_by(column.desc() if sort_order == "desc" else column.asc())
            elif hasattr(models.Vendor, sort_by):
                column = getattr(models.Vendor, sort_by)
                # Ensure we only sort by columns, not relationships
                from sqlalchemy.orm import RelationshipProperty
                if not isinstance(column.property, RelationshipProperty):
                    if sort_order == "desc":
                        query = query.order_by(column.desc())
                    else:
                        query = query.order_by(column.asc())
        
        vendors = query.offset(skip).limit(limit).all()
        return {"total": total, "items": vendors}
    except Exception as e:
        print(f"CRITICAL ERROR in get_vendors: {e}")
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/export")
def export_vendors(db: Session = Depends(get_db)):
    vendors = db.query(models.Vendor).all()
    
    output = io.StringIO()
    writer = csv.writer(output)
    
    # Header
    writer.writerow([
        "Vendor Name", "Description", "Owner", "Department", 
        "Spend (365 Days)", "Spend (30 Days)", "Status", 
        "Payment Type", "Created At"
    ])
    
    # Data
    for vendor in vendors:
        owners_str = ", ".join([o.full_name for o in vendor.owners])
        writer.writerow([
            vendor.vendor_name,
            vendor.description or "",
            owners_str,
            vendor.department.name if vendor.department else "",
            vendor.spend_365_days,
            vendor.spend_30_days,
            vendor.status,
            vendor.payment_type or "",
            vendor.created_at.strftime("%Y-%m-%d %H:%M:%S") if vendor.created_at else ""
        ])
    
    output.seek(0)
    
    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=vendors_export.csv"}
    )

@router.post("/", response_model=schemas.VendorResponse)
def create_vendor(vendor: schemas.VendorCreate, db: Session = Depends(get_db)):
    data = vendor.dict()
    owner_ids = data.pop('owner_ids', [])
    
    db_vendor = models.Vendor(**data)
    
    if owner_ids:
        owners = db.query(models.Owner).filter(models.Owner.id.in_(owner_ids)).all()
        db_vendor.owners = owners
        
    db.add(db_vendor)
    db.commit()
    db.refresh(db_vendor)
    return db_vendor

@router.put("/{vendor_id}", response_model=schemas.VendorResponse)
def update_vendor(vendor_id: int, vendor: schemas.VendorUpdate, db: Session = Depends(get_db)):
    db_vendor = db.query(models.Vendor).filter(models.Vendor.id == vendor_id).first()
    if not db_vendor:
        raise HTTPException(status_code=404, detail="Vendor not found")
    
    update_data = vendor.dict(exclude_unset=True)
    owner_ids = update_data.pop('owner_ids', None)
    
    if owner_ids is not None:
        owners = db.query(models.Owner).filter(models.Owner.id.in_(owner_ids)).all()
        db_vendor.owners = owners

    for key, value in update_data.items():
        setattr(db_vendor, key, value)
        
    db.commit()
    db.refresh(db_vendor)
    return db_vendor


@router.delete("/{vendor_id}")
def delete_vendor(vendor_id: int, db: Session = Depends(get_db)):
    db_vendor = db.query(models.Vendor).filter(models.Vendor.id == vendor_id).first()
    if not db_vendor:
        raise HTTPException(status_code=404, detail="Vendor not found")
    
    db.delete(db_vendor)
    db.commit()
    return {"message": "Vendor deleted successfully"}

@router.patch("/{vendor_id}", response_model=schemas.VendorResponse)
def patch_vendor(vendor_id: int, vendor: schemas.VendorUpdate, db: Session = Depends(get_db)):
    """Partial update endpoint - same as PUT but semantically correct for partial updates"""
    db_vendor = db.query(models.Vendor).filter(models.Vendor.id == vendor_id).first()
    if not db_vendor:
        raise HTTPException(status_code=404, detail="Vendor not found")
    
    update_data = vendor.dict(exclude_unset=True)
    owner_ids = update_data.pop('owner_ids', None)
    
    if owner_ids is not None:
        owners = db.query(models.Owner).filter(models.Owner.id.in_(owner_ids)).all()
        db_vendor.owners = owners

    for key, value in update_data.items():
        setattr(db_vendor, key, value)
        
    db.commit()
    db.refresh(db_vendor)
    return db_vendor


# Auxiliary endpoints for dropdowns
@router.get("/departments", response_model=List[schemas.DepartmentResponse])
def get_departments(db: Session = Depends(get_db)):
    return db.query(models.Department).all()

@router.get("/categories", response_model=List[schemas.CategoryResponse])
def get_categories(db: Session = Depends(get_db)):
    return db.query(models.Category).all()

@router.get("/entities", response_model=List[schemas.EntityResponse])
def get_entities(db: Session = Depends(get_db)):
    return db.query(models.Entity).all()

@router.get("/owners", response_model=List[schemas.Owner])
def get_owners(db: Session = Depends(get_db)):
    return db.query(models.Owner).all()

# Constants driven endpoints
@router.get("/accounting-categories")
def get_accounting_categories():
    from ..constants import ACCOUNTING_CATEGORIES
    return ACCOUNTING_CATEGORIES

@router.get("/payment-terms")
def get_payment_terms():
    from ..constants import NET_PAYMENT_TERMS
    return NET_PAYMENT_TERMS

@router.get("/tax-codes")
def get_tax_codes():
    from ..constants import TAX_CODES
    return TAX_CODES

@router.get("/accounting-departments")
def get_accounting_departments():
    from ..constants import ACCOUNTING_DEPARTMENTS
    return ACCOUNTING_DEPARTMENTS

@router.get("/accounting-classes")
def get_accounting_classes():
    from ..constants import ACCOUNTING_CLASSES
    return ACCOUNTING_CLASSES
