"""Customer Support Agent interface stub (Phase 2)."""
from typing import Any
from .base import BaseAgent


class CustomerSupportAgent(BaseAgent):
    key = "support"
    name = "Customer Support Agent"
    role = "Policy FAQ & Inquiry Triage"
    phase = "Phase 2 (Planned)"
    status = "Architecture Ready"
    capabilities = [
        "Answer store policy and product availability inquiries",
        "Draft polite responses for admin review",
        "Escalate complex refund or dispute queries to staff",
    ]

    def handle(self, message: str, context: dict[str, Any] | None = None) -> dict[str, Any]:
        return {"agent": self.name, "status": "not_implemented"}
