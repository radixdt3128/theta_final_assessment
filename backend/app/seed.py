from sqlalchemy.orm import Session
from .database import SessionLocal, engine, Base
from . import models
import random
import json
import os
from .constants import NET_PAYMENT_TERMS, ACCOUNTING_CATEGORIES, TAX_CODES, ACCOUNTING_DEPARTMENTS, ACCOUNTING_CLASSES

def create_seed_data():
    Base.metadata.drop_all(bind=engine) # Drop all to ensure schema updates apply
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    
    print("Seeding data...")

    # ... (Owners, Departments, Categories, Entities logic remains same or is skipped in this replace block for brevity if not changed) ...
    # We will just target the variable definitions to replace them.

    # 1. Owners
    owners = [
        models.Owner(full_name="Dana Alhasawi", avatar_url="https://i.pravatar.cc/150?u=dana"),
        models.Owner(full_name="Kevin Malone", avatar_url="https://i.pravatar.cc/150?u=kevin"),
        models.Owner(full_name="John Doe", avatar_url="https://i.pravatar.cc/150?u=john"),
    ]
    for o in owners:
        db.add(o)
    db.commit()
    
    # ... (Departments/Categories/Entities loading logic omitted here as it's unchanged) ...
    
    # 2. Departments from JSON
    try:
        json_path = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "docs", "departments.json")
        with open(json_path, 'r') as f:
            depts_data = json.load(f)
            
        for d in depts_data:
            dept = models.Department(
                name=d["department_name"],
                external_id=d.get("id"),
                users_count=d.get("users_count", 0),
                managing_external_firm=d.get("managing_external_firm")
            )
            db.add(dept)
    except Exception as e:
        print(f"Error loading departments.json: {e}")
    db.commit()

    # 3. Categories from JSON
    try:
        json_path = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "docs", "categories.json")
        with open(json_path, 'r') as f:
            cats_data = json.load(f)
            
        for c in cats_data:
            cat = models.Category(
                name=c["name"],
                external_id=c["id"]
            )
            db.add(cat)
    except Exception as e:
        print(f"Error loading categories.json: {e}")
    db.commit()

    # 4. Entities
    entities = [
        models.Entity(name="Solutions Inc."),
        models.Entity(name="Solutions Inc. - West Coast Division"),
    ]
    for e in entities:
        db.add(e)
    db.commit()

    # Refresh to gets IDs
    owners = db.query(models.Owner).all()
    departments = db.query(models.Department).all()
    categories = db.query(models.Category).all()
    entities = db.query(models.Entity).all()

    # 5. Vendors
    base_names = [
        "LinkedIn", "Workgrounds INC", "Airbnb", "Delta", "Pearmill", "Uber", 
        "Hyatt Union Square New York", "Giants suites", "Goody", "JetBrains",
        "Slack", "Zoom", "AWS", "Google Cloud", "Stripe", "Figma", "Notion",
        "Salesforce", "Atlassian", "HubSpot", "Twilio", "SendGrid", "Datadog",
        "Vercel", "Netlify", "Heroku", "DigitalOcean", "Linode", "La Pecora Bianca",
        "Postman", "Intercom", "Amplitude", "Mixpanel", "Segment", "Twilio", "AdRoll",
        "OpenAI", "Anthropic", "Mistral", "Cohere", "Pinecone", "WandB", "HuggingFace"
    ]

    vendor_names = []
    for i in range(100):
        base = random.choice(base_names)
        vendor_names.append(f"{base} #{i+1}" if i >= len(base_names) else base)

    statuses = ["active", "active", "active", "inactive"] 
    payment_types = ["Card", "ACH", "Check", "Card", "Card"]
    countries = ["United States of America", "Canada", "United Kingdom"]
    states = ["NY", "CA", "MA", "TX", "FL"]

    for i, name in enumerate(vendor_names):
        # Edge cases: 20% no owner, 20% no department
        owner = random.choice(owners) if random.random() > 0.2 else None
        dept = random.choice(departments) if departments and random.random() > 0.2 else None
        cat = random.choice(categories)
        entity = random.choice(entities)
        
        # Random financials
        spend_365 = round(random.uniform(500.0, 100000.0), 2)
        spend_30 = round(random.uniform(0.0, 10000.0), 2) if random.random() > 0.4 else 0.0
        
        # Pick random accounting category
        ac = random.choice(ACCOUNTING_CATEGORIES)
        ac_str = f"{ac['name']} {ac['code']}" if ac['code'] else ac['name']

        vendor = models.Vendor(
            vendor_name=name,
            description=random.choice(["Software subscription", "Business expense", "Marketing services", "Cloud Infrastructure", None]),
            owner_id=owner.id if owner else None,
            department_id=dept.id if dept else None,
            category_id=cat.id,
            entity_id=entity.id,
            
            # Location
            location=random.choice(["Boston", "San Francisco", "Austin", "London", "Toronto", "Chicago"]),
            country=random.choice(countries),
            state=random.choice(states) if random.random() > 0.2 else None,
            
            # Financials
            spend_365_days=spend_365,
            spend_30_days=spend_30,
            
            # Payment
            payment_type=random.choice(payment_types),
            bank_name="Wells Fargo" if random.random() > 0.5 else "Chase",
            bank_account_no=f"**** {random.randint(1000, 9999)}",
            net_payment_terms=random.choice(NET_PAYMENT_TERMS),
            
            # Status
            status=random.choice(statuses),
            contract_on_file=random.choice([True, False]),
            contact_first_name=random.choice(["Jane", "Bob", "Alice", "Charlie", "Diana"]),
            contact_last_name=random.choice(["Doe", "Smith", "Johnson", "Williams"]),
            
            # Custom Fields
            soc_reports="https://example.com/soc" if random.random() > 0.8 else None,
            company_website=f"https://www.{name.lower().replace(' ', '').replace('#', '')}.com",
            service_based_vendor=random.choice([True, False]),
            vendor_rating=random.randint(1, 10),
            
            # Tax & 1099
            tax_verification_status=random.choice(["Verified", "Unverified", "Pending", "-"]),
            is_1099_eligible_2024=random.choice([True, False]),
            is_1099_eligible_2025=random.choice([True, False]),
            tax_form_status=random.choice(["W-9", "W-8BEN", "Collected", None]),
            
            # Accounting
            accounting_client_reference=f"REF-{random.randint(10000, 99999)}",
            accounting_category=ac_str,
            accounting_tax_code=random.choice(TAX_CODES) if random.random() > 0.5 else None,
            accounting_department=random.choice(ACCOUNTING_DEPARTMENTS) if random.random() > 0.5 else None,
            accounting_class=random.choice(ACCOUNTING_CLASSES) if random.random() > 0.5 else None,
            billable=random.choice([True, False])
        )
        db.add(vendor)
    
    db.commit()
    print("Seed data created successfully.")
    db.close()

if __name__ == "__main__":
    create_seed_data()
