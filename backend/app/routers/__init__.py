from .auth import router as auth_router
from .categories import router as categories_router
from .products import router as products_router
from .inventory import router as inventory_router
from .dashboard import router as dashboard_router
from .agents import router as agents_router

__all__ = [
    "auth_router",
    "categories_router",
    "products_router",
    "inventory_router",
    "dashboard_router",
    "agents_router",
]
