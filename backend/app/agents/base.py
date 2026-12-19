"""Base contract for future Multi-Agent AI integration (Phase 2)."""
from abc import ABC, abstractmethod
from typing import Any


class BaseAgent(ABC):
    """Abstract base class shared by all specialized store management agents."""

    key: str = "base"
    name: str = "Base Agent"
    role: str = "Generic Agent"
    phase: str = "Phase 2 (Planned)"
    status: str = "Architecture Ready"
    capabilities: list[str] = []

    def describe(self) -> dict[str, Any]:
        return {
            "key": self.key,
            "name": self.name,
            "role": self.role,
            "phase": self.phase,
            "status": self.status,
            "capabilities": self.capabilities,
        }

    @abstractmethod
    def handle(self, message: str, context: dict[str, Any] | None = None) -> dict[str, Any]:
        """Execute agent logic in Phase 2 when LLM and tool bindings are connected."""
        raise NotImplementedError("Agent execution is scheduled for Phase 2.")
