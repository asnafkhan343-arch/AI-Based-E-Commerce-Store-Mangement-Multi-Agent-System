# System Architecture
```mermaid
flowchart LR
 A[Admin] --> UI[React Admin Dashboard]
 UI --> API[FastAPI Backend]
 API --> AUTH[Authentication / Authorization - planned]
 API --> CO[Coordinator Agent]
 CO --> INV[Inventory Agent]
 CO --> ORD[Order Agent]
 CO --> SALES[Sales Forecasting Agent]
 CO --> CS[Customer Support Agent]
 API --> DB[(MySQL Database)]
 INV --> DB
 ORD --> DB
 SALES --> DB
 CS --> DB
```
**Trust boundary:** agents do not write directly to the database; all reads/writes must pass through backend services. Important mutations require explicit admin confirmation. In this starter, agent responses are read-only prototypes.
