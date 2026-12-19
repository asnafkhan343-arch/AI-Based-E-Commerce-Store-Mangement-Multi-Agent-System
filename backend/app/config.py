import os
from pathlib import Path
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env")

DATABASE_URL = os.getenv("DATABASE_URL", "").strip()
if not DATABASE_URL:
    sqlite_path = (BASE_DIR / "storepro_dev.db").as_posix()
    DATABASE_URL = f"sqlite:///{sqlite_path}"
    IS_FALLBACK_SQLITE = True
else:
    IS_FALLBACK_SQLITE = DATABASE_URL.startswith("sqlite")

JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY", "dev-only-secret-change-in-env-file-storepro-ai")
JWT_ALGORITHM = "HS256"
JWT_EXPIRE_MINUTES = int(os.getenv("JWT_EXPIRE_MINUTES", "480"))

DEFAULT_LOW_STOCK_THRESHOLD = max(0, int(os.getenv("DEFAULT_LOW_STOCK_THRESHOLD", "10")))

CORS_ORIGINS = [
    origin.strip()
    for origin in os.getenv(
        "CORS_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173",
    ).split(",")
    if origin.strip()
]

UPLOAD_DIR = BASE_DIR / "uploads"
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
