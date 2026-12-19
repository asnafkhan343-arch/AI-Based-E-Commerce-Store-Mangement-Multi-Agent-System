from fastapi import APIRouter, Depends

from ..agents import coordinator
from ..models import Admin
from ..security import get_current_admin

router = APIRouter(prefix="/api/agents", tags=["Multi-Agent Architecture (Phase 2)"])


@router.get("/architecture")
def get_agent_architecture(_admin: Admin = Depends(get_current_admin)):
    return coordinator.list_architecture()
