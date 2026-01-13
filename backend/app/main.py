from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .routers import vendors
from .database import engine, Base

# Create tables on startup (for simplicity in this task)
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Ramp Vendors API")

# Configure CORS
origins = [
    "http://localhost:5173",
    "http://localhost:3000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(vendors.router)

@app.get("/")
def read_root():
    return {"message": "Welcome to the Vendors API"}
