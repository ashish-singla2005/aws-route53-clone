import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from database import engine, Base
import models
from routers.hosted_zones import router as hosted_zones_router
from routers.dns_records import router as dns_records_router
from routers.auth import router as auth_router
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Route53 Clone API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
    os.getenv("FRONTEND_URL", "http://localhost:3000"),
    "http://localhost:3000"
],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(hosted_zones_router)
app.include_router(dns_records_router)

@app.get("/")
def home():
    return {"message": "Welcome to Route53 Clone API"}


@app.get("/health")
def health():
    return {"status": "Backend is running"}


@app.get("/database")
def database_status():
    return {"message": "SQLite database connected successfully"}
