# Vendors Page Recreation

Full Sack implementation of the Ramp Vendors page, featuring a FastAPI backend and React frontend.

## Project Structure

- `backend/`: FastAPI application with PostgreSQL database.
- `frontend/`: React + TypeScript application with TailwindCSS.

## Prerequisites

- Python 3.9+
- Node.js 18+
- PostgreSQL

## Setup Instructions

### 1. Database Setup

Ensure PostgreSQL is running and create a database (e.g., `vendors_db`). Update the database URL in `backend/.env` (you will need to create this file) if necessary.

### 2. Backend Setup

```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

The API will be available at `http://localhost:8000`.
Docs available at `http://localhost:8000/docs`.

### 3. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The application will be available at `http://localhost:5173`.

## Features implemented

- Vendors Table View
- Search by Vendor Name
- Sorting (Amount, Name, etc.)
- Create New Vendor (Simplified Flow)
- Persisted to PostgreSQL

## Notes on Omissions (per requirements)
- No Sidebar or Top Navigation.
- No Vendor Detail pages.
- "Contract" and "Tax" columns exist visually but are non-functional.
- Simplified "New Vendor" form (no accounting/manual entry tabs).
