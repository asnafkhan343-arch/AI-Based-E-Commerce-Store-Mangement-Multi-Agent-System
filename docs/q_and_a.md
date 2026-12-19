# Possible Mid-Term Questions
1. **Why multi-agent architecture?** Separate operational responsibilities and allow coordinator routing to specialized capabilities.
2. **Why is the database the source of truth?** It preserves consistency; agent text must not override stored business records.
3. **What does the Coordinator do?** Interprets the request category and routes it to a specialist.
4. **How do you prevent unsafe changes?** Backend validation, authorization and explicit human confirmation; full authentication/authorization is still planned.
5. **Is the sales module a trained ML model?** Not in this prototype. It reports descriptive averages. A validated forecasting model requires historical data and evaluation.
6. **Why FastAPI?** Python API framework with typed request validation and interactive API documentation.
7. **Why MySQL?** Relational storage suits structured products, orders and order items.
8. **What is working end-to-end?** Demonstrate only the modules that you have run successfully on the defense laptop.
9. **What remains?** Authentication, robust LLM integration, complete customer support and forecasting, automated tests and refinements.
10. **How is team contribution evidenced?** Individual tasks, commits, pull requests and each member's explanation.
