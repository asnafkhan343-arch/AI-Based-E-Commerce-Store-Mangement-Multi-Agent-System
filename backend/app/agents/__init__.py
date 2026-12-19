"""Modular Multi-Agent AI package (prepared for Phase 2 integration)."""
from .base import BaseAgent
from .coordinator import CoordinatorAgent
from .inventory_agent import InventoryManagementAgent
from .order_agent import OrderManagementAgent
from .forecasting_agent import SalesForecastingAgent
from .support_agent import CustomerSupportAgent

coordinator = CoordinatorAgent(
    specialists=[
        InventoryManagementAgent(),
        OrderManagementAgent(),
        SalesForecastingAgent(),
        CustomerSupportAgent(),
    ]
)

__all__ = [
    "BaseAgent",
    "CoordinatorAgent",
    "InventoryManagementAgent",
    "OrderManagementAgent",
    "SalesForecastingAgent",
    "CustomerSupportAgent",
    "coordinator",
]
