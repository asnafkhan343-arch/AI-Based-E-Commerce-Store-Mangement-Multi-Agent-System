# Test Plan / Test Cases
Execute and record the actual result, date, tester and evidence.

| ID | Test | Steps | Expected result |
|---|---|---|---|
| T01 | API health | GET `/health` | status is `ok` |
| T02 | Dashboard | GET `/api/dashboard` | counts and revenue returned |
| T03 | Add product | POST valid product | 201 and product returned |
| T04 | Duplicate SKU | POST existing SKU | 409 conflict |
| T05 | Low stock | Add stock below threshold; ask agent | inventory agent lists product |
| T06 | Create order | POST valid product_id and quantity | order created and stock reduced |
| T07 | Insufficient stock | order quantity greater than stock | 400 error |
| T08 | Agent routing | ask about pending orders | Order Management Agent selected |

Pass/Fail must be filled after running tests. For each failure, record actual response and fix/known limitation.
