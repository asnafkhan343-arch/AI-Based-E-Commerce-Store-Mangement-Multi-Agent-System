import math
import uuid
from decimal import Decimal
from pathlib import Path
from typing import Optional

from fastapi import APIRouter, Depends, File, HTTPException, Query, UploadFile, status
from sqlalchemy import or_
from sqlalchemy.orm import Session, joinedload

from ..config import UPLOAD_DIR
from ..database import get_db
from ..models import Admin, Category, Inventory, Product
from ..schemas import ProductCreate, ProductListResponse, ProductOut, ProductUpdate
from ..security import get_current_admin

router = APIRouter(prefix="/api/products", tags=["Products"])

ALLOWED_IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp", ".gif"}
MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024  # 5 MB


def serialize_product(product: Product) -> ProductOut:
    inv = product.inventory
    stock_qty = inv.stock_quantity if inv else 0
    reserved_qty = inv.reserved_quantity if inv else 0
    threshold = inv.min_stock_threshold if inv else 0
    available = inv.available_stock if inv else 0
    stock_status = inv.stock_status if inv else "Out of Stock"
    return ProductOut(
        id=product.id,
        name=product.name,
        sku=product.sku,
        description=product.description or "",
        category_id=product.category_id,
        category_name=product.category.name if product.category else "Uncategorized",
        price=float(product.price),
        image_url=product.image_url,
        status=product.status,
        stock_quantity=stock_qty,
        reserved_quantity=reserved_qty,
        available_stock=available,
        min_stock_threshold=threshold,
        stock_status=stock_status,
        created_at=product.created_at,
        updated_at=product.updated_at,
    )


@router.get("", response_model=ProductListResponse)
def list_products(
    search: Optional[str] = Query(default=None),
    category_id: Optional[int] = Query(default=None),
    product_status: Optional[str] = Query(default=None, alias="status"),
    stock_filter: Optional[str] = Query(default=None),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=10, ge=1, le=100),
    db: Session = Depends(get_db),
    _admin: Admin = Depends(get_current_admin),
):
    query = (
        db.query(Product)
        .options(joinedload(Product.category), joinedload(Product.inventory))
        .outerjoin(Inventory, Inventory.product_id == Product.id)
    )

    if search:
        pattern = f"%{search.strip()}%"
        query = query.filter(
            or_(
                Product.name.ilike(pattern),
                Product.sku.ilike(pattern),
                Product.description.ilike(pattern),
            )
        )
    if category_id is not None:
        query = query.filter(Product.category_id == category_id)
    if product_status and product_status != "All":
        query = query.filter(Product.status == product_status)

    all_products = query.order_by(Product.id.desc()).all()

    if stock_filter and stock_filter != "All":
        all_products = [
            p
            for p in all_products
            if (p.inventory.stock_status if p.inventory else "Out of Stock") == stock_filter
        ]

    total = len(all_products)
    total_pages = max(1, math.ceil(total / page_size))
    start = (page - 1) * page_size
    end = start + page_size
    page_items = [serialize_product(p) for p in all_products[start:end]]

    return ProductListResponse(
        items=page_items,
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages,
    )


@router.get("/{product_id}", response_model=ProductOut)
def get_product(
    product_id: int,
    db: Session = Depends(get_db),
    _admin: Admin = Depends(get_current_admin),
):
    product = (
        db.query(Product)
        .options(joinedload(Product.category), joinedload(Product.inventory))
        .filter(Product.id == product_id)
        .first()
    )
    if not product:
        raise HTTPException(status_code=404, detail="Product not found.")
    return serialize_product(product)


@router.post("/upload-image")
async def upload_product_image(
    file: UploadFile = File(...),
    _admin: Admin = Depends(get_current_admin),
):
    if not file.filename:
        raise HTTPException(status_code=400, detail="No file selected.")
    ext = Path(file.filename).suffix.lower()
    if ext not in ALLOWED_IMAGE_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail="Unsupported image format. Please upload JPG, PNG, WEBP, or GIF.",
        )

    content = await file.read()
    if len(content) > MAX_IMAGE_SIZE_BYTES:
        raise HTTPException(status_code=400, detail="Image file must be 5 MB or smaller.")

    filename = f"{uuid.uuid4().hex}{ext}"
    dest = UPLOAD_DIR / filename
    dest.write_bytes(content)

    return {"image_url": f"/uploads/{filename}", "filename": filename}


@router.post("", response_model=ProductOut, status_code=status.HTTP_201_CREATED)
def create_product(
    payload: ProductCreate,
    db: Session = Depends(get_db),
    _admin: Admin = Depends(get_current_admin),
):
    category = db.get(Category, payload.category_id)
    if not category:
        raise HTTPException(status_code=404, detail="Selected category does not exist.")

    existing_sku = db.query(Product).filter(Product.sku == payload.sku).first()
    if existing_sku:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"A product with SKU '{payload.sku}' already exists.",
        )

    product = Product(
        category_id=payload.category_id,
        name=payload.name,
        sku=payload.sku,
        description=payload.description or "",
        price=Decimal(str(round(payload.price, 2))),
        image_url=payload.image_url.strip() if payload.image_url else None,
        status=payload.status,
    )
    db.add(product)
    db.flush()

    inventory = Inventory(
        product_id=product.id,
        stock_quantity=payload.stock_quantity,
        reserved_quantity=payload.reserved_quantity,
        min_stock_threshold=payload.min_stock_threshold,
    )
    db.add(inventory)
    db.commit()

    created = (
        db.query(Product)
        .options(joinedload(Product.category), joinedload(Product.inventory))
        .filter(Product.id == product.id)
        .first()
    )
    return serialize_product(created)


@router.put("/{product_id}", response_model=ProductOut)
@router.patch("/{product_id}", response_model=ProductOut)
def update_product(
    product_id: int,
    payload: ProductUpdate,
    db: Session = Depends(get_db),
    _admin: Admin = Depends(get_current_admin),
):
    product = (
        db.query(Product)
        .options(joinedload(Product.category), joinedload(Product.inventory))
        .filter(Product.id == product_id)
        .first()
    )
    if not product:
        raise HTTPException(status_code=404, detail="Product not found.")

    data = payload.model_dump(exclude_unset=True)

    if "category_id" in data and data["category_id"] is not None:
        if not db.get(Category, data["category_id"]):
            raise HTTPException(status_code=404, detail="Selected category does not exist.")
        product.category_id = data["category_id"]

    if "sku" in data and data["sku"] is not None and data["sku"] != product.sku:
        if db.query(Product).filter(Product.sku == data["sku"], Product.id != product_id).first():
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail=f"A product with SKU '{data['sku']}' already exists.",
            )
        product.sku = data["sku"]

    if "name" in data and data["name"] is not None:
        product.name = data["name"].strip()
    if "description" in data:
        product.description = data["description"] or ""
    if "price" in data and data["price"] is not None:
        product.price = Decimal(str(round(data["price"], 2)))
    if "image_url" in data:
        product.image_url = data["image_url"].strip() if data["image_url"] else None
    if "status" in data and data["status"] is not None:
        product.status = data["status"]

    # Sync linked inventory record
    inv = product.inventory
    if inv is None:
        inv = Inventory(product_id=product.id, stock_quantity=0, reserved_quantity=0, min_stock_threshold=10)
        db.add(inv)
        product.inventory = inv

    new_stock = data["stock_quantity"] if "stock_quantity" in data and data["stock_quantity"] is not None else inv.stock_quantity
    new_reserved = data["reserved_quantity"] if "reserved_quantity" in data and data["reserved_quantity"] is not None else inv.reserved_quantity
    if new_reserved > new_stock:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Reserved quantity cannot exceed total stock quantity.",
        )
    inv.stock_quantity = new_stock
    inv.reserved_quantity = new_reserved
    if "min_stock_threshold" in data and data["min_stock_threshold"] is not None:
        inv.min_stock_threshold = data["min_stock_threshold"]

    db.commit()
    db.refresh(product)
    reloaded = (
        db.query(Product)
        .options(joinedload(Product.category), joinedload(Product.inventory))
        .filter(Product.id == product.id)
        .first()
    )
    return serialize_product(reloaded)


@router.delete("/{product_id}", status_code=status.HTTP_200_OK)
def delete_product(
    product_id: int,
    db: Session = Depends(get_db),
    _admin: Admin = Depends(get_current_admin),
):
    product = db.get(Product, product_id)
    if not product:
        raise HTTPException(status_code=404, detail="Product not found.")
    product_name = product.name
    db.delete(product)
    db.commit()
    return {"message": f"Product '{product_name}' deleted successfully."}
