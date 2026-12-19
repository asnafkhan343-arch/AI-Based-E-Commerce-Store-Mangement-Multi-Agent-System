from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy import text

from .config import CORS_ORIGINS, IS_FALLBACK_SQLITE, UPLOAD_DIR
from .database import Base, SessionLocal, engine, get_database_dialect
from .routers import (
    agents_router,
    auth_router,
    categories_router,
    dashboard_router,
    inventory_router,
    products_router,
)
from .seed import seed_database


@asynccontextmanager
async def lifespan(_app: FastAPI):
    # Create tables if missing and seed initial sample records if database is empty.
    Base.metadata.create_all(bind=engine)
    with SessionLocal() as db:
        seed_database(db)
    yield


app = FastAPI(
    title="StorePro AI — E-Commerce Store Management Multi-Agent System API",
    description=(
        "First 20–25% FYP Mid-Term Backend: Admin Authentication, Product Management, "
        "Basic Inventory Management, and modular Multi-Agent AI architecture stubs."
    ),
    version="0.2.5",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Serve uploaded product images
app.mount("/uploads", StaticFiles(directory=str(UPLOAD_DIR)), name="uploads")

# Register modular API routers
app.include_router(auth_router)
app.include_router(dashboard_router)
app.include_router(categories_router)
app.include_router(products_router)
app.include_router(inventory_router)
app.include_router(agents_router)


@app.get("/health", tags=["System"])
def health_check():
    db_ok = False
    error_detail = None
    try:
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
            db_ok = True
    except Exception as exc:
        error_detail = str(exc)

    return {
        "status": "ok" if db_ok else "degraded",
        "service": "storepro-ai-api",
        "version": "0.2.5",
        "milestone": "Mid-Term (20-25%)",
        "database_connected": db_ok,
        "database_engine": get_database_dialect(),
        "using_sqlite_fallback": IS_FALLBACK_SQLITE,
        "error": error_detail,
    }


@app.get("/", tags=["System"])
def root():
    return {
        "message": "StorePro AI FastAPI backend is running.",
        "docs": "/docs",
        "health": "/health",
    }
