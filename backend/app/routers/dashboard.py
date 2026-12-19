from collections import defaultdict
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session, joinedload

from ..database import get_database_dialect, get_db
from ..models import Admin, Inventory, Product
from ..security import get_current_admin

router = APIRouter(prefix="/api/dashboard", tags=["Dashboard"])


@router.get("/summary")
def dashboard_summary(
    db: Session = Depends(get_db),
    _admin: Admin = Depends(get_current_admin),
):
    products = (
        db.query(Product)
        .options(joinedload(Product.category), joinedload(Product.inventory))
        .order_by(Product.id.desc())
        .all()
    )

    total_products = len(products)
    active_products = sum(1 for p in products if p.status == "Active")

    total_stock_units = 0
    total_available_units = 0
    inventory_value = 0.0
    low_stock_items = []

    category_map: dict[str, dict] = defaultdict(
        lambda: {"category": "", "products": 0, "stock_units": 0, "available_units": 0}
    )

    for p in products:
        inv = p.inventory
        stock_qty = inv.stock_quantity if inv else 0
        reserved_qty = inv.reserved_quantity if inv else 0
        available = inv.available_stock if inv else 0
        threshold = inv.min_stock_threshold if inv else 0
        stock_status = inv.stock_status if inv else "Out of Stock"
        cat_name = p.category.name if p.category else "Uncategorized"

        total_stock_units += stock_qty
        total_available_units += available
        inventory_value += float(p.price) * stock_qty

        bucket = category_map[cat_name]
        bucket["category"] = cat_name
        bucket["products"] += 1
        bucket["stock_units"] += stock_qty
        bucket["available_units"] += available

        if stock_status in ("Low Stock", "Out of Stock"):
            low_stock_items.append({
                "product_id": p.id,
                "name": p.name,
                "sku": p.sku,
                "category_name": cat_name,
                "image_url": p.image_url,
                "stock_quantity": stock_qty,
                "reserved_quantity": reserved_qty,
                "available_stock": available,
                "min_stock_threshold": threshold,
                "stock_status": stock_status,
            })

    low_stock_items.sort(key=lambda item: (item["available_stock"], item["name"].lower()))

    recent_products = [
        {
            "id": p.id,
            "name": p.name,
            "sku": p.sku,
            "category_name": p.category.name if p.category else "Uncategorized",
            "price": float(p.price),
            "image_url": p.image_url,
            "status": p.status,
            "available_stock": p.inventory.available_stock if p.inventory else 0,
            "stock_status": p.inventory.stock_status if p.inventory else "Out of Stock",
            "created_at": p.created_at,
        }
        for p in products[:5]
    ]

    stock_by_category = sorted(category_map.values(), key=lambda x: x["stock_units"], reverse=True)

    return {
        "database_engine": get_database_dialect(),
        "total_products": total_products,
        "active_products": active_products,
        "total_stock_units": total_stock_units,
        "total_available_units": total_available_units,
        "inventory_value": round(inventory_value, 2),
        "low_stock_count": len(low_stock_items),
        # Honest Phase 2 placeholders (NO fabricated orders or revenue)
        "orders_module": {"implemented": False, "label": "Phase 2", "total_orders": None},
        "revenue_module": {"implemented": False, "label": "Phase 2", "total_revenue": None},
        "recent_products": recent_products,
        "low_stock_alerts": low_stock_items[:6],
        "stock_by_category": stock_by_category,
    }
