import csv
import io
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from fastapi.responses import StreamingResponse
from sqlalchemy import or_
from sqlalchemy.orm import Session, joinedload

from ..config import DEFAULT_LOW_STOCK_THRESHOLD
from ..database import get_db
from ..models import Admin, Inventory, Product
from ..schemas import (
    DefaultThresholdUpdate,
    InventoryItemOut,
    InventorySummaryOut,
    InventoryUpdate,
)
from ..security import get_current_admin

router = APIRouter(prefix="/api/inventory", tags=["Inventory"])


def _serialize_inventory(inv: Inventory) -> InventoryItemOut:
    p = inv.product
    return InventoryItemOut(
        inventory_id=inv.id,
        product_id=p.id,
        product_name=p.name,
        sku=p.sku,
        category_id=p.category_id,
        category_name=p.category.name if p.category else "Uncategorized",
        image_url=p.image_url,
        price=float(p.price),
        product_status=p.status,
        stock_quantity=inv.stock_quantity,
        reserved_quantity=inv.reserved_quantity,
        available_stock=inv.available_stock,
        min_stock_threshold=inv.min_stock_threshold,
        stock_status=inv.stock_status,
        updated_at=inv.updated_at,
    )


@router.get("", response_model=InventorySummaryOut)
def list_inventory(
    search: Optional[str] = Query(default=None),
    stock_status: Optional[str] = Query(default=None),
    db: Session = Depends(get_db),
    _admin: Admin = Depends(get_current_admin),
):
    query = (
        db.query(Inventory)
        .join(Product, Inventory.product_id == Product.id)
        .options(joinedload(Inventory.product).joinedload(Product.category))
    )

    all_records = query.order_by(Product.id.desc()).all()

    total_stock_units = sum(r.stock_quantity for r in all_records)
    total_available_units = sum(r.available_stock for r in all_records)
    in_stock_count = sum(1 for r in all_records if r.stock_status == "In Stock")
    low_stock_count = sum(1 for r in all_records if r.stock_status == "Low Stock")
    out_of_stock_count = sum(1 for r in all_records if r.stock_status == "Out of Stock")

    filtered = all_records
    if search:
        s = search.strip().lower()
        filtered = [
            r
            for r in filtered
            if s in r.product.name.lower()
            or s in r.product.sku.lower()
            or (r.product.category and s in r.product.category.name.lower())
        ]
    if stock_status and stock_status != "All":
        if stock_status == "Alerts":
            filtered = [r for r in filtered if r.stock_status in ("Low Stock", "Out of Stock")]
        else:
            filtered = [r for r in filtered if r.stock_status == stock_status]

    return InventorySummaryOut(
        total_products=len(all_records),
        total_stock_units=total_stock_units,
        total_available_units=total_available_units,
        in_stock_count=in_stock_count,
        low_stock_count=low_stock_count,
        out_of_stock_count=out_of_stock_count,
        default_threshold=DEFAULT_LOW_STOCK_THRESHOLD,
        items=[_serialize_inventory(r) for r in filtered],
    )


@router.get("/low-stock", response_model=list[InventoryItemOut])
def get_low_stock_items(
    db: Session = Depends(get_db),
    _admin: Admin = Depends(get_current_admin),
):
    records = (
        db.query(Inventory)
        .join(Product, Inventory.product_id == Product.id)
        .options(joinedload(Inventory.product).joinedload(Product.category))
        .all()
    )
    alerts = [r for r in records if r.stock_status in ("Low Stock", "Out of Stock")]
    alerts.sort(key=lambda r: (r.available_stock, r.product.name.lower()))
    return [_serialize_inventory(r) for r in alerts]


@router.patch("/settings/threshold")
def update_default_threshold(
    payload: DefaultThresholdUpdate,
    db: Session = Depends(get_db),
    _admin: Admin = Depends(get_current_admin),
):
    updated_count = 0
    if payload.apply_to_existing:
        records = db.query(Inventory).all()
        for record in records:
            record.min_stock_threshold = payload.min_stock_threshold
            updated_count += 1
        db.commit()
    return {
        "min_stock_threshold": payload.min_stock_threshold,
        "updated_records": updated_count,
        "message": f"Minimum stock threshold updated to {payload.min_stock_threshold} for {updated_count} product(s).",
    }


@router.patch("/{product_id}", response_model=InventoryItemOut)
def update_inventory(
    product_id: int,
    payload: InventoryUpdate,
    db: Session = Depends(get_db),
    _admin: Admin = Depends(get_current_admin),
):
    inv = (
        db.query(Inventory)
        .options(joinedload(Inventory.product).joinedload(Product.category))
        .filter(Inventory.product_id == product_id)
        .first()
    )
    if not inv:
        raise HTTPException(status_code=404, detail="Inventory record not found for this product.")

    data = payload.model_dump(exclude_unset=True)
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
    db.refresh(inv)
    reloaded = (
        db.query(Inventory)
        .options(joinedload(Inventory.product).joinedload(Product.category))
        .filter(Inventory.id == inv.id)
        .first()
    )
    return _serialize_inventory(reloaded)


@router.get("/export-csv")
def export_inventory_csv(
    db: Session = Depends(get_db),
    _admin: Admin = Depends(get_current_admin),
):
    records = (
        db.query(Inventory)
        .join(Product, Inventory.product_id == Product.id)
        .options(joinedload(Inventory.product).joinedload(Product.category))
        .order_by(Product.id.asc())
        .all()
    )
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow([
        "Product ID",
        "Product Name",
        "SKU",
        "Category",
        "Price",
        "Total Stock",
        "Reserved",
        "Available Stock",
        "Min Threshold",
        "Status",
    ])
    for r in records:
        writer.writerow([
            r.product.id,
            r.product.name,
            r.product.sku,
            r.product.category.name if r.product.category else "Uncategorized",
            f"{float(r.product.price):.2f}",
            r.stock_quantity,
            r.reserved_quantity,
            r.available_stock,
            r.min_stock_threshold,
            r.stock_status,
        ])
    output.seek(0)
    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=storepro_inventory.csv"},
    )
