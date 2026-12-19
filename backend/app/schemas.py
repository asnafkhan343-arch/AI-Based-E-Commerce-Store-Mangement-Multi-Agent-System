from datetime import datetime
from typing import Literal, Optional
from pydantic import BaseModel, Field, field_validator, model_validator
import re

EMAIL_REGEX = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
ProductStatus = Literal["Active", "Draft", "Inactive"]


# ----------------- Auth -----------------
class LoginRequest(BaseModel):
    email: str = Field(min_length=5, max_length=180)
    password: str = Field(min_length=6, max_length=128)
    remember_me: bool = False

    @field_validator("email")
    @classmethod
    def validate_email(cls, value: str) -> str:
        cleaned = value.strip().lower()
        if not EMAIL_REGEX.match(cleaned):
            raise ValueError("Please enter a valid email address.")
        return cleaned


class RegisterRequest(BaseModel):
    full_name: str = Field(min_length=2, max_length=120)
    email: str = Field(min_length=5, max_length=180)
    password: str = Field(min_length=8, max_length=128)
    confirm_password: str = Field(min_length=8, max_length=128)

    @field_validator("full_name")
    @classmethod
    def clean_full_name(cls, value: str) -> str:
        cleaned = value.strip()
        if len(cleaned) < 2:
            raise ValueError("Full name must be at least 2 characters.")
        return cleaned

    @field_validator("email")
    @classmethod
    def validate_email(cls, value: str) -> str:
        cleaned = value.strip().lower()
        if not EMAIL_REGEX.match(cleaned):
            raise ValueError("Please enter a valid email address.")
        return cleaned

    @field_validator("password")
    @classmethod
    def validate_password_strength(cls, value: str) -> str:
        if not any(ch.isalpha() for ch in value) or not any(ch.isdigit() for ch in value):
            raise ValueError("Password must include at least one letter and one number.")
        return value

    @model_validator(mode="after")
    def check_passwords_match(self):
        if self.password != self.confirm_password:
            raise ValueError("Passwords do not match.")
        return self


class AdminOut(BaseModel):
    id: int
    full_name: str
    email: str
    role: str
    is_active: bool
    last_login_at: Optional[datetime] = None
    created_at: datetime

    model_config = {"from_attributes": True}


class LoginResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    expires_in: int
    admin: AdminOut


# ----------------- Categories -----------------
class CategoryCreate(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    description: Optional[str] = Field(default=None, max_length=255)

    @field_validator("name")
    @classmethod
    def clean_name(cls, value: str) -> str:
        return value.strip()


class CategoryOut(BaseModel):
    id: int
    name: str
    description: Optional[str] = None
    product_count: int = 0
    created_at: datetime


# ----------------- Products -----------------
class ProductCreate(BaseModel):
    name: str = Field(min_length=2, max_length=160)
    sku: str = Field(min_length=2, max_length=80)
    description: Optional[str] = Field(default="", max_length=2000)
    category_id: int = Field(gt=0)
    price: float = Field(ge=0, le=99999999)
    stock_quantity: int = Field(ge=0, le=1000000)
    reserved_quantity: int = Field(default=0, ge=0, le=1000000)
    min_stock_threshold: int = Field(default=10, ge=0, le=100000)
    image_url: Optional[str] = Field(default=None, max_length=500)
    status: ProductStatus = "Active"

    @field_validator("name", "sku")
    @classmethod
    def strip_text(cls, value: str) -> str:
        return value.strip()

    @field_validator("sku")
    @classmethod
    def uppercase_sku(cls, value: str) -> str:
        return value.strip().upper()

    @model_validator(mode="after")
    def check_reserved_le_stock(self):
        if self.reserved_quantity > self.stock_quantity:
            raise ValueError("Reserved quantity cannot exceed total stock quantity.")
        return self


class ProductUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=2, max_length=160)
    sku: Optional[str] = Field(default=None, min_length=2, max_length=80)
    description: Optional[str] = Field(default=None, max_length=2000)
    category_id: Optional[int] = Field(default=None, gt=0)
    price: Optional[float] = Field(default=None, ge=0, le=99999999)
    stock_quantity: Optional[int] = Field(default=None, ge=0, le=1000000)
    reserved_quantity: Optional[int] = Field(default=None, ge=0, le=1000000)
    min_stock_threshold: Optional[int] = Field(default=None, ge=0, le=100000)
    image_url: Optional[str] = Field(default=None, max_length=500)
    status: Optional[ProductStatus] = None

    @field_validator("sku")
    @classmethod
    def uppercase_optional_sku(cls, value: Optional[str]) -> Optional[str]:
        return value.strip().upper() if value is not None else None


class ProductOut(BaseModel):
    id: int
    name: str
    sku: str
    description: Optional[str] = ""
    category_id: int
    category_name: str
    price: float
    image_url: Optional[str] = None
    status: str
    stock_quantity: int
    reserved_quantity: int
    available_stock: int
    min_stock_threshold: int
    stock_status: str
    created_at: datetime
    updated_at: datetime


class ProductListResponse(BaseModel):
    items: list[ProductOut]
    total: int
    page: int
    page_size: int
    total_pages: int


# ----------------- Inventory -----------------
class InventoryUpdate(BaseModel):
    stock_quantity: Optional[int] = Field(default=None, ge=0, le=1000000)
    reserved_quantity: Optional[int] = Field(default=None, ge=0, le=1000000)
    min_stock_threshold: Optional[int] = Field(default=None, ge=0, le=100000)


class DefaultThresholdUpdate(BaseModel):
    min_stock_threshold: int = Field(ge=0, le=100000)
    apply_to_existing: bool = True


class InventoryItemOut(BaseModel):
    inventory_id: int
    product_id: int
    product_name: str
    sku: str
    category_id: int
    category_name: str
    image_url: Optional[str] = None
    price: float
    product_status: str
    stock_quantity: int
    reserved_quantity: int
    available_stock: int
    min_stock_threshold: int
    stock_status: str
    updated_at: datetime


class InventorySummaryOut(BaseModel):
    total_products: int
    total_stock_units: int
    total_available_units: int
    in_stock_count: int
    low_stock_count: int
    out_of_stock_count: int
    default_threshold: int
    items: list[InventoryItemOut]
