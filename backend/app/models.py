from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, ForeignKey, Table
from sqlalchemy.orm import relationship
from datetime import datetime
from .database import Base

# Association table for multi-owner support
vendor_owners = Table('vendor_owners', Base.metadata,
    Column('vendor_id', Integer, ForeignKey('vendors.id'), primary_key=True),
    Column('owner_id', Integer, ForeignKey('owners.id'), primary_key=True)
)

class Owner(Base):
    __tablename__ = "owners"
    
    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String, nullable=False)
    avatar_url = Column(String, nullable=True) # For the user circle icons
    
    vendors = relationship("Vendor", secondary=vendor_owners, back_populates="owners")

class Department(Base):
    __tablename__ = "departments"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False) # Removed unique=True to allow multiple depts with same name
    external_id = Column(String, nullable=True) # To store UUID from JSON
    managing_external_firm = Column(String, nullable=True)
    users_count = Column(Integer, default=0)
    
    vendors = relationship("Vendor", back_populates="department")

class Category(Base):
    __tablename__ = "categories"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False) # Removed unique=True to allow flexibility
    external_id = Column(Integer, nullable=True) # To store ID from JSON (int)
    
    vendors = relationship("Vendor", back_populates="category")

class Entity(Base):
    __tablename__ = "entities"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False, unique=True) # e.g. "Ramp Business Corp"
    
    vendors = relationship("Vendor", back_populates="entity")

class Vendor(Base):
    __tablename__ = "vendors"

    id = Column(Integer, primary_key=True, index=True)
    
    # Core Identity
    vendor_name = Column(String, nullable=False, index=True)
    description = Column(String, nullable=True)
    external_id = Column(String, nullable=True)
    
    # Relations
    # owner_id = Column(Integer, ForeignKey("owners.id"), nullable=True) # Deprecated
    owners = relationship("Owner", secondary=vendor_owners, back_populates="vendors")
    
    department_id = Column(Integer, ForeignKey("departments.id"), nullable=True)
    department = relationship("Department", back_populates="vendors")
    
    category_id = Column(Integer, ForeignKey("categories.id"), nullable=True) # Subtitle in table
    category = relationship("Category", back_populates="vendors")
    
    entity_id = Column(Integer, ForeignKey("entities.id"), nullable=True) # "Default entity" dropdown
    entity = relationship("Entity", back_populates="vendors")
    
    # Contact (Flat fields as form shows simplified single contact)
    contact_first_name = Column(String, nullable=True)
    contact_last_name = Column(String, nullable=True)
    contact_email = Column(String, nullable=True)
    contact_phone = Column(String, nullable=True)
    contact_type = Column(String, nullable=True)
    contact_notes = Column(String, nullable=True)
    
    # Categorization & Location
    location = Column(String, nullable=True) # "Boston", "San Francisco"
    country = Column(String, nullable=True)
    state = Column(String, nullable=True)
    
    # Financials (visualized in table)
    spend_365_days = Column(Float, default=0.0)
    spend_30_days = Column(Float, default=0.0)
    
    # Payment Details
    payment_type = Column(String, nullable=True) # "Card", "ACH"
    bank_name = Column(String, nullable=True) 
    bank_account_no = Column(String, nullable=True)
    net_payment_terms = Column(String, nullable=True)
    
    # Status & Flags
    status = Column(String, default="active")
    contract_on_file = Column(Boolean, default=False)
    
    # Custom Fields from Screenshots
    soc_reports = Column(String, nullable=True) # URL
    coi = Column(String, nullable=True) # URL
    company_website = Column(String, nullable=True) # URL
    service_based_vendor = Column(Boolean, default=False)
    coi_expiration_date = Column(DateTime, nullable=True)
    vendor_rating = Column(Integer, nullable=True) # 1-10
    
    # Tax & 1099
    tax_verification_status = Column(String, default="Unverified", nullable=True) # "Verified", "Unverified", "Pending"
    is_1099_eligible_2024 = Column(Boolean, default=False)
    is_1099_eligible_2025 = Column(Boolean, default=False)
    tax_form_status = Column(String, nullable=True) # "W-9", "W-8BEN", etc. or "Collected"

    
    # Accounting Fields
    accounting_client_reference = Column(String, nullable=True)
    accounting_category = Column(String, nullable=True)
    accounting_tax_code = Column(String, nullable=True)
    accounting_department = Column(String, nullable=True) # Distinct from internal department
    accounting_class = Column(String, nullable=True)
    billable = Column(Boolean, default=False)
    
    # Meta
    created_at = Column(DateTime, default=datetime.utcnow)
