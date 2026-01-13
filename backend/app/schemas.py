from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

# --- Base Models ---
class OwnerBase(BaseModel):
    full_name: str
    avatar_url: Optional[str] = None

class DepartmentBase(BaseModel):
    name: str
    external_id: Optional[str] = None
    managing_external_firm: Optional[str] = None
    users_count: int = 0

class CategoryBase(BaseModel):
    name: str
    external_id: Optional[int] = None

class EntityBase(BaseModel):
    name: str

# --- Response Models (with ID) ---
class Owner(OwnerBase):
    id: int
    class Config:
        from_attributes = True

class Department(DepartmentBase):
    id: int
    class Config:
        from_attributes = True
        
class Category(CategoryBase):
    id: int
    class Config:
        from_attributes = True

class Entity(EntityBase):
    id: int
    class Config:
        from_attributes = True

# Response Model Aliases
DepartmentResponse = Department
CategoryResponse = Category
EntityResponse = Entity

# --- Vendor Schemas ---

class VendorBase(BaseModel):
    vendor_name: str
    description: Optional[str] = None
    external_id: Optional[str] = None
    
    location: Optional[str] = None
    country: Optional[str] = None
    state: Optional[str] = None
    
    # Financials
    spend_365_days: Optional[float] = 0.0
    spend_30_days: Optional[float] = 0.0
    
    # Payment
    payment_type: Optional[str] = None
    bank_name: Optional[str] = None
    bank_account_no: Optional[str] = None
    net_payment_terms: Optional[str] = None
    
    # Flags
    status: Optional[str] = "active"
    contract_on_file: bool = False

    # Custom Fields
    soc_reports: Optional[str] = None
    coi: Optional[str] = None
    company_website: Optional[str] = None
    service_based_vendor: bool = False
    coi_expiration_date: Optional[datetime] = None
    vendor_rating: Optional[int] = None

    # Tax & 1099
    tax_verification_status: Optional[str] = "Unverified"
    is_1099_eligible_2024: bool = False
    is_1099_eligible_2025: bool = False
    tax_form_status: Optional[str] = None
    
    # Accounting Fields
    accounting_client_reference: Optional[str] = None
    accounting_category: Optional[str] = None
    accounting_tax_code: Optional[str] = None
    accounting_department: Optional[str] = None
    accounting_class: Optional[str] = None
    billable: bool = False
    
    # Contact
    contact_first_name: Optional[str] = None
    contact_last_name: Optional[str] = None
    contact_email: Optional[str] = None
    contact_phone: Optional[str] = None
    contact_type: Optional[str] = None
    contact_notes: Optional[str] = None

    # Relationship IDs (for creation/update)
    owner_ids: Optional[List[int]] = []
    department_id: Optional[int] = None
    category_id: Optional[int] = None
    entity_id: Optional[int] = None

class VendorCreate(VendorBase):
    pass

class VendorUpdate(BaseModel):
    """Schema for updating vendors - all fields optional for partial updates"""
    vendor_name: Optional[str] = None
    description: Optional[str] = None
    external_id: Optional[str] = None
    location: Optional[str] = None
    country: Optional[str] = None
    state: Optional[str] = None
    spend_365_days: Optional[float] = None
    spend_30_days: Optional[float] = None
    payment_type: Optional[str] = None
    bank_name: Optional[str] = None
    bank_account_no: Optional[str] = None
    net_payment_terms: Optional[str] = None
    status: Optional[str] = None
    contract_on_file: Optional[bool] = None
    soc_reports: Optional[str] = None
    coi: Optional[str] = None
    company_website: Optional[str] = None
    service_based_vendor: Optional[bool] = None
    coi_expiration_date: Optional[datetime] = None
    vendor_rating: Optional[int] = None
    tax_verification_status: Optional[str] = None
    is_1099_eligible_2024: Optional[bool] = None
    is_1099_eligible_2025: Optional[bool] = None
    tax_form_status: Optional[str] = None
    accounting_client_reference: Optional[str] = None
    accounting_category: Optional[str] = None
    accounting_tax_code: Optional[str] = None
    accounting_department: Optional[str] = None
    accounting_class: Optional[str] = None
    billable: Optional[bool] = None
    contact_first_name: Optional[str] = None
    contact_last_name: Optional[str] = None
    contact_email: Optional[str] = None
    contact_phone: Optional[str] = None
    contact_type: Optional[str] = None
    contact_notes: Optional[str] = None
    owner_ids: Optional[List[int]] = None
    department_id: Optional[int] = None
    category_id: Optional[int] = None
    entity_id: Optional[int] = None
    tax_details: Optional[str] = None


class VendorResponse(VendorBase):
    id: int
    created_at: datetime
    
    # Nested objects for display
    owners: Optional[List[Owner]] = []
    department: Optional[Department] = None
    category: Optional[Category] = None
    entity: Optional[Entity] = None

    class Config:
        from_attributes = True

class VendorPaginatedResponse(BaseModel):
    total: int
    items: List[VendorResponse]
