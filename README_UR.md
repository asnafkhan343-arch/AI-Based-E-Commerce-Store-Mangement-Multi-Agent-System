# AI-Based E-Commerce Store Management Multi-Agent System
## Mid-Term Starter Package

یہ پیکج آپ کے FYP proposal کے مطابق ایک **ابتدائی، قابلِ توسیع ڈیمو** ہے۔ اس میں React CDN frontend، Python/FastAPI backend، MySQL schema، بنیادی CRUD APIs، rule-based agent demo، diagrams اور mid-term documentation شامل ہیں۔

> اہم: یہ پیکج خود بخود یونیورسٹی کی 20–25% implementation requirement کی ضمانت نہیں دیتا۔ اسے اپنے کمپیوٹر پر چلا کر، خود سمجھ کر، screenshots، tests، Git commits اور supervisor feedback کے ساتھ آگے بڑھائیں۔ AI agents فی الحال transparent rule-based prototypes ہیں، حقیقی LLM-connected autonomous agents نہیں۔

## 1. Folder structure
- `frontend/index.html` — React via CDN، npm/Node build کی ضرورت نہیں (browser میں CDN کے لیے internet درکار ہے)
- `backend/` — FastAPI backend
- `database/schema.sql` — MySQL database/tables/sample data
- `docs/` — architecture، ERD، class/sequence diagrams، report draft، demo script، test plan

## 2. Backend چلانے کا طریقہ (Windows)
Python 3.10+ انسٹال ہونا چاہیے۔ VS Code میں اس فولڈر کا terminal کھولیں:
```powershell
cd backend
py -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
uvicorn app.main:app --reload
```
اگر PowerShell execution policy activation روکے تو یہ command اسی terminal میں چلائیں:
```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\.venv\Scripts\Activate.ps1
```
API docs: `http://127.0.0.1:8000/docs`

## 3. Database
MySQL میں `database/schema.sql` import کریں۔ پھر `backend/.env` میں درست database user/password درج کریں۔
```env
DATABASE_URL=mysql+pymysql://root:YOUR_PASSWORD@127.0.0.1:3306/ecommerce_agent
```
اگر `.env` میں DATABASE_URL نہ ہو تو demo SQLite database استعمال کرتا ہے، تاکہ پہلی بار setup آسان ہو۔ دفاع سے پہلے MySQL پر بھی integration ضرور verify کریں۔

## 4. Frontend
`frontend/index.html` کو browser میں کھولیں۔ بہتر تجربے کے لیے VS Code Live Server استعمال کیا جا سکتا ہے۔ React اور Babel CDN URLs کی وجہ سے internet connection ضروری ہے۔ API پہلے چلائیں۔

## 5. اہم endpoints
- `GET /health`
- `GET /api/dashboard`
- `GET/POST /api/products`
- `PATCH /api/products/{id}`
- `GET/POST /api/orders`
- `POST /api/agents/chat`

## 6. AI agent حقیقت پسندانہ حد
Proposal کے مطابق Coordinator، Inventory، Order، Sales Forecasting اور Customer Support agents تصور کیے گئے ہیں۔ اس starter میں coordinator keywords کے ذریعے request route کرتا ہے اور متعلقہ demo logic چلاتا ہے۔ Sales forecast سادہ historical average ہے، ML model نہیں۔ حقیقی LLM API integration بعد کے مرحلے میں API key، prompt controls، permission checks، audit logs اور human confirmation کے ساتھ شامل کریں۔

## 7. دفاع سے پہلے
1. خود run کریں اور ہر module سمجھیں۔
2. MySQL connection test کریں۔
3. کم از کم Products یا Orders کا ایک مکمل UI → API → DB → UI flow live دکھائیں۔
4. Screenshots صرف اصل چلتے ہوئے نظام سے لیں۔
5. ہر team member اپنی commits اور ذمہ داری دکھائے۔
6. رپورٹ میں صرف مکمل شدہ کام لکھیں؛ باقی کام کو future work کہیں۔
7. Similarity report، supervisor signature اور repository link الگ سے مکمل کریں۔
