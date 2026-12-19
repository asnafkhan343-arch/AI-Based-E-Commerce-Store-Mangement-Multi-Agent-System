# Sequence Diagram: Inventory query
```mermaid
sequenceDiagram
 actor Admin
 participant UI as React UI
 participant API as FastAPI
 participant C as Coordinator
 participant I as Inventory Agent
 participant DB as MySQL
 Admin->>UI: Ask "show low stock"
 UI->>API: POST /api/agents/chat
 API->>C: route(message)
 C->>I: get_low_stock()
 I->>DB: SELECT products below threshold
 DB-->>I: product rows
 I-->>C: low stock summary
 C-->>API: response + confirmation policy
 API-->>UI: JSON response
 UI-->>Admin: display result
```
