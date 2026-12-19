"""Coordinator Agent stub — routes user intents to specialized agents in Phase 2."""
from typing import Any
from .base import BaseAgent


class CoordinatorAgent(BaseAgent):
    key = "coordinator"
    name = "Coordinator Agent"
    role = "Intent Router & Task Orchestrator"
    phase = "Phase 2 (Planned)"
    status = "Architecture Ready"
    capabilities = [
        "Classify admin natural-language requests",
        "Route tasks to the appropriate specialist agent",
        "Require human admin confirmation before write actions",
        "Aggregate multi-agent responses and log audit trails",
    ]

    def __init__(self, specialists: list[BaseAgent]):
        self.specialists = {agent.key: agent for agent in specialists}

    def list_architecture(self) -> dict[str, Any]:
        return {
            "implemented": False,
            "milestone": "Mid-Term (25%) — Modular Architecture Prepared",
            "note": (
                "No LLM or autonomous execution is active yet. "
                "These agent interfaces define the extension points for Phase 2."
            ),
            "coordinator": self.describe(),
            "agents": [agent.describe() for agent in self.specialists.values()],
        }

    def handle(self, message: str, context: dict[str, Any] | None = None) -> dict[str, Any]:
        return {
            "coordinator": self.name,
            "status": "not_implemented",
            "message": "Multi-Agent execution will be integrated in Phase 2.",
        }
