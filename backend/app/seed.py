"""Idempotent database seed script for Admins, Categories, Products, and Inventory."""
from decimal import Decimal
from sqlalchemy.orm import Session
from .config import DEFAULT_LOW_STOCK_THRESHOLD
from .models import Admin, Category, Inventory, Product
from .security import hash_password

DEFAULT_ADMIN_EMAIL = "admin@storepro.ai"
DEFAULT_ADMIN_PASSWORD = "Admin@123"

SEED_CATEGORIES = [
    ("Electronics", "Audio devices, wearables, and smart gadgets"),
    ("Accessories", "Cables, hubs, stands, and everyday tech add-ons"),
    ("Footwear", "Running shoes, sneakers, and casual footwear"),
    ("Bags", "Backpacks, laptop sleeves, and travel gear"),
]

# Sample products (deliberately includes low-stock and out-of-stock items for alert testing)
SEED_PRODUCTS = [
    {
        "name": "Wireless Headphones",
        "sku": "EL-1001",
        "category": "Electronics",
        "description": "Bluetooth 5.3 over-ear wireless headphones with active noise cancellation and 35-hour battery life.",
        "price": Decimal("99.00"),
        "image_url": "",
        "status": "Active",
        "stock_quantity": 45,
        "reserved_quantity": 3,
        "min_stock_threshold": 10,
    },
    {
        "name": "Smart Watch",
        "sku": "EL-1002",
        "category": "Electronics",
        "description": "AMOLED fitness smartwatch with heart-rate tracking, GPS, and water resistance.",
        "price": Decimal("149.00"),
        "image_url": "",
        "status": "Active",
        "stock_quantity": 20,
        "reserved_quantity": 2,
        "min_stock_threshold": 10,
    },
    {
        "name": "Running Shoes",
        "sku": "FW-2001",
        "category": "Footwear",
        "description": "Lightweight breathable running shoes engineered for daily road training.",
        "price": Decimal("79.00"),
        "image_url": "",
        "status": "Active",
        "stock_quantity": 6,
        "reserved_quantity": 1,
        "min_stock_threshold": 10,
    },
    {
        "name": "Travel Backpack",
        "sku": "BG-3001",
        "category": "Bags",
        "description": "Water-resistant 28L laptop backpack with padded compartment and USB pass-through.",
        "price": Decimal("59.00"),
        "image_url": "",
        "status": "Active",
        "stock_quantity": 60,
        "reserved_quantity": 5,
        "min_stock_threshold": 10,
    },
    {
        "name": "USB-C Fast Cable",
        "sku": "AC-4001",
        "category": "Accessories",
        "description": "Braided 100W USB-C to USB-C charging cable (2 meters) with durable alloy connectors.",
        "price": Decimal("15.00"),
        "image_url": "",
        "status": "Active",
        "stock_quantity": 4,
        "reserved_quantity": 0,
        "min_stock_threshold": 10,
    },
    {
        "name": "Laptop Aluminum Stand",
        "sku": "AC-4002",
        "category": "Accessories",
        "description": "Ergonomic foldable aluminum stand compatible with 11 to 17-inch laptops.",
        "price": Decimal("39.00"),
        "image_url": "",
        "status": "Active",
        "stock_quantity": 18,
        "reserved_quantity": 0,
        "min_stock_threshold": 8,
    },
    {
        "name": "Wireless Mechanical Keyboard",
        "sku": "EL-1003",
        "category": "Electronics",
        "description": "Compact 75% hot-swappable mechanical keyboard with dual Bluetooth/2.4GHz connectivity.",
        "price": Decimal("89.00"),
        "image_url": "",
        "status": "Draft",
        "stock_quantity": 0,
        "reserved_quantity": 0,
        "min_stock_threshold": 10,
    },
    {
        "name": "Leather Messenger Bag",
        "sku": "BG-3002",
        "category": "Bags",
        "description": "Minimalist crossbody messenger bag designed for 14-inch notebooks and documents.",
        "price": Decimal("119.00"),
        "image_url": "",
        "status": "Active",
        "stock_quantity": 8,
        "reserved_quantity": 0,
        "min_stock_threshold": 10,
    },
]


def seed_database(db: Session) -> dict:
    created = {"admins": 0, "categories": 0, "products": 0}

    # Seed default admin if no admins exist
    if db.query(Admin).count() == 0:
        admin = Admin(
            full_name="Store Administrator",
            email=DEFAULT_ADMIN_EMAIL,
            password_hash=hash_password(DEFAULT_ADMIN_PASSWORD),
            role="admin",
            is_active=True,
        )
        db.add(admin)
        db.commit()
        created["admins"] = 1

    # Seed categories if none exist
    if db.query(Category).count() == 0:
        for name, description in SEED_CATEGORIES:
            db.add(Category(name=name, description=description))
            created["categories"] += 1
        db.commit()

    # Seed sample products & inventory if none exist
    if db.query(Product).count() == 0:
        cat_map = {c.name: c.id for c in db.query(Category).all()}
        for item in SEED_PRODUCTS:
            category_id = cat_map.get(item["category"])
            if not category_id:
                continue
            product = Product(
                category_id=category_id,
                name=item["name"],
                sku=item["sku"],
                description=item["description"],
                price=item["price"],
                image_url=item["image_url"] or None,
                status=item["status"],
            )
            db.add(product)
            db.flush()

            inventory = Inventory(
                product_id=product.id,
                stock_quantity=item["stock_quantity"],
                reserved_quantity=item["reserved_quantity"],
                min_stock_threshold=item.get("min_stock_threshold", DEFAULT_LOW_STOCK_THRESHOLD),
            )
            db.add(inventory)
            created["products"] += 1
        db.commit()

    return created


if __name__ == "__main__":
    from .database import Base, SessionLocal, engine
    Base.metadata.create_all(bind=engine)
    with SessionLocal() as session:
        result = seed_database(session)
        print(f"Seed complete: {result}")
