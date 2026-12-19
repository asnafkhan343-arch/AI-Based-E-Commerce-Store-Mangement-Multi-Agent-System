# Mid-Term Progress Report (Draft)
## Project Title
AI-Based E-Commerce Store Management Multi-Agent System

**Students:** Haris Ihtisham Ghani; Asnaf Ahmad  
**Supervisor:** Dr. Muhammad Altaf, Assistant Professor  
**Department/Institute:** Institute of Computing, Kohat University of Science and Technology

> Draft for editing. Replace bracketed fields and progress statements with verified facts. Do not submit claims that have not been demonstrated.

## 1. Introduction
Small and medium e-commerce stores often manage products, stock, orders, customer questions and sales information through disconnected tools or manual processes. This can lead to delayed decisions, stock-outs and repetitive administrative work. This project proposes an AI-assisted store management dashboard supported by a coordinator and specialized agents.

### Problem Statement
Store administrators need a unified interface to inspect store operations and obtain timely assistance for inventory, order, sales and common customer-support queries. The system aims to centralize operational data and provide controlled natural-language assistance while retaining the database as the source of truth.

### Objectives
1. Develop an administrator dashboard for core store operations.
2. Implement product, inventory, order and customer-related management capabilities.
3. Design a multi-agent architecture with coordinator, inventory, order, sales forecasting and customer-support agents.
4. Provide access control, human confirmation for important actions, and functional/integration testing.

### Scope
The intended users are store administrators/managers. Customer support is limited to common questions and approved store information. Real-time logistics, a full payment gateway, large multi-vendor marketplace operations, autonomous financial transactions and automatic supplier purchasing are outside the current scope.

## 2. Requirements
### Functional requirements
- Admin can view dashboard summary.
- Admin can add and view products with SKU, price, stock and low-stock threshold.
- System identifies products at or below their low-stock threshold.
- Admin can view orders and create a basic order against available stock.
- Coordinator routes a natural-language request to a specialized agent.
- Agent response is displayed with a notice that important changes require admin confirmation.

### Non-functional requirements
- Usable and responsive dashboard.
- Backend API validation and clear error responses.
- Database consistency for product and order data.
- Restricted access to administrative operations (authentication/authorization remains to be implemented).
- Maintainable modular code and version control.

## 3. System Design
The system uses React.js for the browser interface, Python/FastAPI for backend APIs, MySQL as the target relational database, and an LLM API as a planned natural-language reasoning component. The diagrams are in `architecture.md`, `erd.md`, `class_diagram.md` and `sequence_diagram.md`.

## 4. Implementation So Far
The starter package contains:
- React CDN dashboard UI.
- FastAPI health, dashboard, product, order and agent-chat endpoints.
- SQL schema for products, orders and order items.
- Rule-based coordinator routing and read-only prototype responses.

**Verified implementation evidence to add:** [date tested], [screenshots], [API response], [database query result], [Git commit link]. The current prototype does not yet include production authentication, real LLM API integration, trained forecasting, complete customer management, or full order lifecycle.

## 5. Testing
Use `test_plan.md`. Record actual pass/fail results and environment. Do not mark a test passed until it has been executed.

## 6. Remaining Work Plan
1. Connect and verify MySQL on the team environment.
2. Add authentication and role/permission checks.
3. Complete order details and customer module.
4. Integrate a selected LLM API with safe tool boundaries and human approval.
5. Improve sales forecasting only if suitable historical data is available; compare against a simple baseline.
6. Add automated API/integration tests and usability feedback.
7. Complete documentation, screenshots and final presentation.

## 7. Risks and Mitigation
- **LLM incorrect output:** constrain tools, validate backend operations, require admin confirmation.
- **Database inconsistency:** use transactions, constraints and tests.
- **Limited historical sales data:** clearly label simple estimates and avoid unsupported predictive claims.
- **Time constraints:** prioritize one or two end-to-end modules for mid-term.

## 8. Team Responsibilities
Fill in only after agreement between members:
- Haris Ihtisham Ghani: [verified tasks and commit links]
- Asnaf Ahmad: [verified tasks and commit links]

## 9. References
Transfer and format the exact references [1]–[11] from the approved proposal. Do not invent bibliographic details. Add any new sources consulted during implementation.
