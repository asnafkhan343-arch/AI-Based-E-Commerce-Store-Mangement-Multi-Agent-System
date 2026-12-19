"""Sales Forecasting Agent interface stub (Phase 2)."""
from typing import Any
from .base import BaseAgent


class SalesForecastingAgent(BaseAgent):
    key = "forecasting"
    name = "Sales Forecasting Agent"
    role = "Demand Trends & Revenue Forecasting"
    phase = "Phase 2 (Planned)"
    status = "Architecture Ready"
    capabilities = [
        "Analyze historical order data once Order module is live",
        "Generate demand estimates and seasonal trend summaries",
        "Flag fast-moving SKUs for proactive inventory planning",
    ]

    def handle(self, message: str, context: dict[str, Any] | None = None) -> dict[str, Any]:
        return {"agent": self.name, "status": "not_implemented"}
