"""Automated API integration tests for the FYP Mid-Term (25%) modules."""
import os
import tempfile
from pathlib import Path

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, event
from sqlalchemy.orm import sessionmaker

# Configure an isolated temporary SQLite test database before importing app modules
_tmp_dir = tempfile.mkdtemp(prefix="storepro_test_")
os.environ["DATABASE_URL"] = f"sqlite:///{Path(_tmp_dir, 'test.db').as_posix()}"
os.environ["JWT_SECRET_KEY"] = "test-secret-key-for-pytest-only-at-least-32-bytes"

from app.database import Base, get_db  # noqa: E402
from app.main import app  # noqa: E402
from app.seed import DEFAULT_ADMIN_EMAIL, DEFAULT_ADMIN_PASSWORD, seed_database  # noqa: E402

TEST_ENGINE = create_engine(
    os.environ["DATABASE_URL"],
    connect_args={"check_same_thread": False},
    future=True,
)


@event.listens_for(TEST_ENGINE, "connect")
def _fk_on(dbapi_conn, _rec):
    cur = dbapi_conn.cursor()
    cur.execute("PRAGMA foreign_keys=ON")
    cur.close()


TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=TEST_ENGINE, future=True)


def _override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


@pytest.fixture(scope="module")
def client():
    Base.metadata.create_all(bind=TEST_ENGINE)
    with TestingSessionLocal() as db:
        seed_database(db)
    app.dependency_overrides[get_db] = _override_get_db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()
    Base.metadata.drop_all(bind=TEST_ENGINE)


@pytest.fixture(scope="module")
def auth_headers(client: TestClient) -> dict:
    res = client.post(
        "/api/auth/login",
        json={"email": DEFAULT_ADMIN_EMAIL, "password": DEFAULT_ADMIN_PASSWORD},
    )
    assert res.status_code == 200, res.text
    token = res.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


def test_health_and_database_connectivity(client: TestClient):
    res = client.get("/health")
    assert res.status_code == 200
    body = res.json()
    assert body["status"] == "ok"
    assert body["database_connected"] is True


def test_login_invalid_credentials(client: TestClient):
    res = client.post(
        "/api/auth/login",
        json={"email": DEFAULT_ADMIN_EMAIL, "password": "WrongPassword!"},
    )
    assert res.status_code == 401


def test_login_invalid_email_format(client: TestClient):
    res = client.post(
        "/api/auth/login",
        json={"email": "not-an-email", "password": "SomePassword"},
    )
    assert res.status_code == 422


def test_protected_endpoint_requires_auth(client: TestClient):
    res = client.get("/api/products")
    assert res.status_code == 401


def test_auth_me_and_logout(client: TestClient, auth_headers: dict):
    me = client.get("/api/auth/me", headers=auth_headers)
    assert me.status_code == 200
    assert me.json()["email"] == DEFAULT_ADMIN_EMAIL

    out = client.post("/api/auth/logout", headers=auth_headers)
    assert out.status_code == 200


def test_product_crud_and_inventory_sync(client: TestClient, auth_headers: dict):
    # 1. Fetch categories
    cats = client.get("/api/categories", headers=auth_headers)
    assert cats.status_code == 200
    category_id = cats.json()[0]["id"]

    # 2. Create product (starts low stock: 5 <= 10)
    create_payload = {
        "name": "Test Studio Microphone",
        "sku": "TST-MIC-99",
        "description": "USB condenser microphone for automated integration testing.",
        "category_id": category_id,
        "price": 129.50,
        "stock_quantity": 5,
        "reserved_quantity": 0,
        "min_stock_threshold": 10,
        "status": "Active",
    }
    created = client.post("/api/products", json=create_payload, headers=auth_headers)
    assert created.status_code == 201, created.text
    product = created.json()
    product_id = product["id"]
    assert product["sku"] == "TST-MIC-99"
    assert product["stock_status"] == "Low Stock"
    assert product["available_stock"] == 5

    # 3. Duplicate SKU rejected with 409
    dup = client.post("/api/products", json=create_payload, headers=auth_headers)
    assert dup.status_code == 409

    # 4. Product appears in low-stock alerts
    low_res = client.get("/api/inventory/low-stock", headers=auth_headers)
    assert low_res.status_code == 200
    assert any(item["product_id"] == product_id for item in low_res.json())

    # 5. Update product details
    updated = client.put(
        f"/api/products/{product_id}",
        json={"name": "Test Studio Microphone Pro", "price": 149.99},
        headers=auth_headers,
    )
    assert updated.status_code == 200
    assert updated.json()["name"] == "Test Studio Microphone Pro"
    assert updated.json()["price"] == 149.99

    # 6. Inventory update clears low-stock alert
    inv_upd = client.patch(
        f"/api/inventory/{product_id}",
        json={"stock_quantity": 30, "reserved_quantity": 4, "min_stock_threshold": 10},
        headers=auth_headers,
    )
    assert inv_upd.status_code == 200
    assert inv_upd.json()["available_stock"] == 26
    assert inv_upd.json()["stock_status"] == "In Stock"

    low_after = client.get("/api/inventory/low-stock", headers=auth_headers)
    assert not any(item["product_id"] == product_id for item in low_after.json())

    # 7. Reject reserved > stock
    bad_inv = client.patch(
        f"/api/inventory/{product_id}",
        json={"stock_quantity": 5, "reserved_quantity": 12},
        headers=auth_headers,
    )
    assert bad_inv.status_code == 400

    # 8. CSV export returns header and product row
    csv_res = client.get("/api/inventory/export-csv", headers=auth_headers)
    assert csv_res.status_code == 200
    assert "text/csv" in csv_res.headers["content-type"]
    assert "TST-MIC-99" in csv_res.text

    # 9. Delete product cascades to inventory
    deleted = client.delete(f"/api/products/{product_id}", headers=auth_headers)
    assert deleted.status_code == 200
    missing = client.get(f"/api/products/{product_id}", headers=auth_headers)
    assert missing.status_code == 404


def test_register_admin_flow(client: TestClient):
    payload = {
        "full_name": "New Admin User",
        "email": "newadmin@storepro.ai",
        "password": "Password123",
        "confirm_password": "Password123",
    }
    res = client.post("/api/auth/register", json=payload)
    assert res.status_code == 201, res.text
    body = res.json()
    assert body["admin"]["email"] == "newadmin@storepro.ai"
    assert body["admin"]["full_name"] == "New Admin User"
    assert "access_token" in body

    # Returned token works immediately on protected route
    me = client.get("/api/auth/me", headers={"Authorization": f"Bearer {body['access_token']}"})
    assert me.status_code == 200
    assert me.json()["email"] == "newadmin@storepro.ai"

    # Duplicate email rejected
    dup = client.post("/api/auth/register", json=payload)
    assert dup.status_code == 409

    # Password mismatch rejected
    mismatch = client.post(
        "/api/auth/register",
        json={**payload, "email": "other@storepro.ai", "confirm_password": "Different123"},
    )
    assert mismatch.status_code == 422

    # Weak password rejected
    weak = client.post(
        "/api/auth/register",
        json={**payload, "email": "weak@storepro.ai", "password": "onlyletters", "confirm_password": "onlyletters"},
    )
    assert weak.status_code == 422


def test_dashboard_and_agents_architecture(client: TestClient, auth_headers: dict):
    dash = client.get("/api/dashboard/summary", headers=auth_headers)
    assert dash.status_code == 200
    d = dash.json()
    assert d["total_products"] >= 1
    assert d["orders_module"]["implemented"] is False
    assert d["revenue_module"]["implemented"] is False

    agents = client.get("/api/agents/architecture", headers=auth_headers)
    assert agents.status_code == 200
    a = agents.json()
    assert a["implemented"] is False
    assert a["coordinator"]["name"] == "Coordinator Agent"
    assert len(a["agents"]) == 4
