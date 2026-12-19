# Proposal Alignment Checklist
- Frontend remains React.js (this package uses React CDN to avoid the current npm PATH issue).
- Backend remains Python + FastAPI.
- Target database remains MySQL; SQLite fallback is only for first local demo if MySQL is not ready.
- Planned LLM API integration is not falsely represented as complete.
- Five proposed agents are represented in architecture; current agent behavior is prototype-level.
- Admin/manager is the primary user.
- Payment gateway, real-time logistics, multi-vendor marketplace, autonomous payments/purchasing remain out of scope.
- Node.js is not the backend. It is normally used for React development tooling; this CDN starter does not require npm to start the UI.
