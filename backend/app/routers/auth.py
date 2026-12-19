from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Admin
from ..schemas import AdminOut, LoginRequest, LoginResponse, RegisterRequest
from ..security import create_access_token, get_current_admin, hash_password, verify_password

router = APIRouter(prefix="/api/auth", tags=["Authentication"])


@router.post("/register", response_model=LoginResponse, status_code=status.HTTP_201_CREATED)
def register(payload: RegisterRequest, db: Session = Depends(get_db)):
    existing = db.query(Admin).filter(Admin.email == payload.email).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists.",
        )

    admin = Admin(
        full_name=payload.full_name,
        email=payload.email,
        password_hash=hash_password(payload.password),
        role="admin",
        is_active=True,
        last_login_at=datetime.now(timezone.utc),
    )
    db.add(admin)
    db.commit()
    db.refresh(admin)

    token, expires_in = create_access_token(
        admin_id=admin.id,
        email=admin.email,
        remember_me=False,
    )
    return LoginResponse(
        access_token=token,
        expires_in=expires_in,
        admin=AdminOut.model_validate(admin),
    )


@router.post("/login", response_model=LoginResponse)
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    admin = db.query(Admin).filter(Admin.email == payload.email).first()
    if not admin or not verify_password(payload.password, admin.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )
    if not admin.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This admin account is disabled.",
        )

    admin.last_login_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(admin)

    token, expires_in = create_access_token(
        admin_id=admin.id,
        email=admin.email,
        remember_me=payload.remember_me,
    )
    return LoginResponse(
        access_token=token,
        expires_in=expires_in,
        admin=AdminOut.model_validate(admin),
    )


@router.post("/logout")
def logout(current_admin: Admin = Depends(get_current_admin)):
    # Stateless JWT logout: client removes token; endpoint verifies active session and confirms sign-out.
    return {"message": f"Signed out {current_admin.email} successfully."}


@router.get("/me", response_model=AdminOut)
def get_me(current_admin: Admin = Depends(get_current_admin)):
    return AdminOut.model_validate(current_admin)
