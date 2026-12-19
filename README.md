# StorePro AI — AI-Based E-Commerce Store Management Multi-Agent System

**Mid-Term FYP Milestone (First 20–25% Implementation)**

This repository contains the first working milestone of our Final Year Project. It implements secure admin authentication, full product management (CRUD with image uploads & category linkage), basic inventory management (available stock, configurable low-stock thresholds, alerts, CSV export), and a modular architecture ready for Phase 2 Multi-Agent AI integration.

---

## 1. Scope Implemented vs Planned

### Working End-to-End (Mid-Term — First 25%)
- **Module 1: Admin Authentication**
  - Responsive split-card Login page with email/password validation & Remember Me
  - `bcrypt` password hashing + signed JWT Bearer authentication
  - Protected routes, `/api/auth/me` session verification, and Logout confirmation modal
- **Module 2: Product Management**
  - Full CRUD (`Add`, `View`, `Edit`, `Delete` with confirmation modal)
  - Fields: name, SKU, description, category (FK), price, stock quantity, reserved stock, minimum stock threshold, image (file upload or URL), status (`Active`, `Draft`, `Inactive`)
  - Search, category/status/stock filters, pagination, and inline category creation
- **Module 3: Basic Inventory Management**
  - Separate `inventory` table linked 1-to-1 with `products`
  - Shows total stock, reserved stock, calculated available stock, minimum threshold, and status (`In Stock`, `Low Stock`, `Out of Stock`)
  - Prominent low-stock alert banner + notification bell popover
  - Update stock modal & configurable global minimum stock threshold (`Settings`)
  - Real CSV export (`GET /api/inventory/export-csv`)
- **Admin Dashboard**
  - Real DB metrics: **Total Products**, **Low Stock Items**, **Stock by Category chart**, **Recent Products**, **Low Stock Alerts**
  - **Total Orders**, **Total Revenue**, and **Sales Overview** are honestly marked as **Phase 2** (no fabricated statistics)
- **Modular Multi-Agent AI Architecture (`backend/app/agents/`)**
  - Base contract + interface stubs for:
    1. Coordinator Agent
    2. Inventory Management Agent
    3. Order Management Agent
    4. Sales Forecasting Agent
    5. Customer Support Agent

### UI Preview / Planned for Phase 2
- Order Management (`/orders`)
- Customer Management (`/customers`)
- Sales Reports & ML Forecasting (`/reports`)
- Interactive Multi-Agent AI Chat (`/ai-assistant`)
- Advanced Store & AI Policy Settings (`/settings`)

---

## 2. Technology Stack

- **Frontend:** React 18, Vite, Tailwind CSS, React Router, Axios, Lucide Icons, Recharts
- **Backend:** Python 3.10+, FastAPI, SQLAlchemy 2.0, Pydantic v2, `bcrypt`, `PyJWT`
- **Database:** MySQL 8.0 (`pymysql` + `cryptography`), with automatic local SQLite fallback when `DATABASE_URL` is blank
- **Testing:** `pytest` + FastAPI `TestClient`

---

## 3. Project Structure

```text
AI_Ecommerce_FYP_Midterm_Starter/
├── backend/
│   ├── app/
│   │   ├── agents/               # Modular Phase 2 Multi-Agent stubs
│   │   ├── routers/              # auth, dashboard, categories, products, inventory, agents
│   │   ├── config.py
│   │   ├── database.py
│   │   ├── main.py
│   │   ├── models.py             # Admin, Category, Product, Inventory
│   │   ├── schemas.py
│   │   ├── security.py           # bcrypt hashing + JWT auth
│   │   └── seed.py               # Idempotent initial seed data
│   ├── tests/
│   │   └── test_api.py           # Automated integration tests
│   ├── .env.example
│   └── requirements.txt
├── database/
│   ├── schema.sql                # MySQL 8.0 DDL (PK, FK, UNIQUE, CHECK)
│   └── seed.sql                  # MySQL sample records + bcrypt admin
├── frontend/
│   ├── src/
│   │   ├── api/client.js
│   │   ├── components/           # Layout, ConfirmModal, StatusBadge, ProductThumb
│   │   ├── context/              # AuthContext, ToastContext
│   │   ├── pages/                # All 10 page layouts
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
└── docs/                         # FYP mid-term docs, diagrams, report & slides
```

---

## 4. Database Setup (MySQL 8.0)

1. Start the MySQL server service (`MySQL80` on Windows via Services or `Start-Service MySQL80` in an Administrator terminal).
2. Import schema and sample data:
   ```powershell
   & "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" -u root -p < database\schema.sql
   & "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" -u root -p < database\seed.sql
   ```
3. Copy `backend\.env.example` to `backend\.env` and update `DATABASE_URL`:
   ```env
   DATABASE_URL=mysql+pymysql://root:YOUR_PASSWORD@127.0.0.1:3306/storepro_ai
   JWT_SECRET_KEY=replace-with-a-random-32-plus-character-secret
   DEFAULT_LOW_STOCK_THRESHOLD=10
   CORS_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
   ```

> **Quick Demo Fallback:** If `DATABASE_URL` is left blank in `backend/.env`, the backend automatically runs on a local SQLite database (`backend/storepro_dev.db`) and seeds the exact same schema and sample records. Both the Dashboard and Settings pages transparently display which database engine is active.

---

## 5. Running the Backend (FastAPI)

```powershell
cd backend
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
```

If creating a fresh virtual environment on another machine:
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
Copy-Item .env.example .env
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
```

- API Base URL: `http://127.0.0.1:8000`
- Interactive Swagger Docs: `http://127.0.0.1:8000/docs`
- Health Check: `http://127.0.0.1:8000/health`

---

## 6. Running the Frontend (React + Tailwind)

In a second terminal:
```powershell
cd frontend
npm.cmd install
npm.cmd run dev
```

Open: `http://localhost:5173`

### Default Admin Credentials (Development & Mid-Term Demo)
- **Email:** `admin@storepro.ai`
- **Password:** `Admin@123`

*(Stored securely as a `bcrypt` hash — never plaintext.)*

---

## 7. Running Automated Tests

```powershell
cd backend
.\.venv\Scripts\python.exe -m pytest tests\test_api.py -v
```

Tests cover:
1. Health check & database connectivity
2. Invalid login credentials (401) & malformed email validation (422)
3. Protected endpoint rejection without JWT (401)
4. Authenticated `/api/auth/me` and `/api/auth/logout`
5. Full Product CRUD, duplicate SKU rejection (409), Inventory sync, low-stock detection, reserved > stock validation (400), CSV export, and cascading delete
6. Dashboard summary honest Phase 2 markers & Multi-Agent architecture registry

---

## 8. Key API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/health` | Service & DB connectivity status |
| `POST` | `/api/auth/login` | Admin login (returns JWT) |
| `POST` | `/api/auth/logout` | Admin logout confirmation |
| `GET` | `/api/auth/me` | Current authenticated admin |
| `GET` | `/api/dashboard/summary` | Real product/inventory KPIs + Phase 2 flags |
| `GET/POST/DELETE` | `/api/categories` | Manage product categories |
| `GET/POST` | `/api/products` | List (search/filter/paginate) & create products |
| `GET/PUT/PATCH/DELETE` | `/api/products/{id}` | Retrieve, update, or delete product |
| `POST` | `/api/products/upload-image` | Upload product image file |
| `GET` | `/api/inventory` | Inventory summary & filtered list |
| `GET` | `/api/inventory/low-stock` | Active low-stock & out-of-stock alerts |
| `PATCH` | `/api/inventory/{product_id}` | Update stock, reserved, or threshold |
| `PATCH` | `/api/inventory/settings/threshold` | Bulk update configurable min threshold |
| `GET` | `/api/inventory/export-csv` | Download live inventory CSV |
| `GET` | `/api/agents/architecture` | Phase 2 Multi-Agent module registry |
