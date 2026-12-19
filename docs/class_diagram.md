# Class Diagram
```mermaid
classDiagram
 class Product {+int id +string name +string sku +decimal price +int stock}
 class Order {+int id +string customer_name +string status +decimal total}
 class OrderItem {+int id +int order_id +int product_id +int quantity}
 class CoordinatorAgent {+route_request(message)}
 class InventoryAgent {+get_low_stock()}
 class OrderAgent {+get_pending_orders()}
 class SalesForecastingAgent {+estimate_sales()}
 class CustomerSupportAgent {+answer_faq()}
 CoordinatorAgent --> InventoryAgent
 CoordinatorAgent --> OrderAgent
 CoordinatorAgent --> SalesForecastingAgent
 CoordinatorAgent --> CustomerSupportAgent
 Order "1" --> "*" OrderItem
 Product "1" --> "*" OrderItem
```
