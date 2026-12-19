# ERD
```mermaid
erDiagram
 PRODUCTS ||--o{ ORDER_ITEMS : included_in
 ORDERS ||--|{ ORDER_ITEMS : contains
 PRODUCTS {
  int id PK
  string name
  string sku UK
  string category
  decimal price
  int stock
  int low_stock_threshold
 }
 ORDERS {
  int id PK
  string customer_name
  string status
  decimal total
  datetime created_at
 }
 ORDER_ITEMS {
  int id PK
  int order_id FK
  int product_id FK
  int quantity
  decimal unit_price
 }
```
