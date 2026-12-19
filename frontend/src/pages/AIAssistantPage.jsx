import React, { useEffect, useState } from "react";
import {
  Bot,
  Boxes,
  ShoppingCart,
  TrendingUp,
  Headset,
  Cpu,
  CheckCircle2,
  Lock,
} from "lucide-react";
import api, { getApiErrorMessage } from "../api/client";
import { PhaseBadge } from "../components/StatusBadge";

const ICON_MAP = {
  inventory: Boxes,
  orders: ShoppingCart,
  forecasting: TrendingUp,
  support: Headset,
};

export default function AIAssistantPage() {
  const [arch, setArch] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/api/agents/architecture")
      .then((res) => setArch(res.data))
      .catch((err) => setError(getApiErrorMessage(err)));
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-extrabold text-navy tracking-tight">AI Store Assistant</h1>
            <PhaseBadge label="Architecture Ready · Phase 2" />
          </div>
          <p className="text-sm text-slate-500">
            Modular multi-agent backend package prepared for Phase 2 LLM and tool integration.
          </p>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Coordinator Banner */}
      <div className="card p-6 bg-gradient-to-br from-navy to-primary text-white">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-13 w-13 p-3 shrink-0 items-center justify-center rounded-2xl bg-white/15 backdrop-blur">
              <Cpu className="h-7 w-7 text-accent" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-bold">
                  {arch?.coordinator?.name || "Coordinator Agent"}
                </h2>
                <span className="rounded-full bg-accent px-2.5 py-0.5 text-[11px] font-bold text-navy">
                  {arch?.coordinator?.status || "Architecture Ready"}
                </span>
              </div>
              <p className="mt-1 text-sm text-blue-100/90 max-w-2xl">
                {arch?.note ||
                  "No LLM or autonomous execution is active yet. These agent interfaces define the extension points for Phase 2."}
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3.5 py-2 text-xs font-semibold text-blue-50 shrink-0">
            <Lock className="h-3.5 w-3.5" /> Loaded from /api/agents/architecture
          </span>
        </div>

        {arch?.coordinator?.capabilities && (
          <div className="mt-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-4 border-t border-white/15 pt-4">
            {arch.coordinator.capabilities.map((cap) => (
              <div key={cap} className="flex items-start gap-2 text-xs text-blue-50/90">
                <CheckCircle2 className="h-3.5 w-3.5 text-accent shrink-0 mt-0.5" />
                <span>{cap}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 4 Specialist Agent Architecture Cards */}
      <div className="grid gap-5 md:grid-cols-2">
        {(arch?.agents || []).map((agent) => {
          const Icon = ICON_MAP[agent.key] || Bot;
          return (
            <div key={agent.key} className="card p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-light text-primary">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-navy">{agent.name}</h3>
                      <p className="text-xs text-slate-500">{agent.role}</p>
                    </div>
                  </div>
                  <PhaseBadge label={agent.status} />
                </div>

                <ul className="mt-4 space-y-2 border-t border-slate-100 pt-4">
                  {(agent.capabilities || []).map((cap) => (
                    <li key={cap} className="flex items-start gap-2 text-xs text-slate-600">
                      <CheckCircle2 className="h-3.5 w-3.5 text-primary/70 shrink-0 mt-0.5" />
                      <span>{cap}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                <span>Module: backend/app/agents/{agent.key === "inventory" ? "inventory_agent.py" : agent.key === "orders" ? "order_agent.py" : agent.key === "forecasting" ? "forecasting_agent.py" : "support_agent.py"}</span>
                <span className="font-semibold text-primary">Planned</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Disabled Chat Preview Input (honestly labeled) */}
      <div className="card p-5 flex items-center justify-between gap-4 bg-surface/80 border-dashed border-2 border-slate-200">
        <div className="flex items-center gap-3 text-sm text-slate-500">
          <Bot className="h-5 w-5 text-slate-400 shrink-0" />
          <span>
            Interactive multi-agent chat will be enabled in <strong>Phase 2</strong> after LLM API
            integration, tool permissions, and admin confirmation workflows are implemented.
          </span>
        </div>
        <button disabled className="btn-primary text-xs shrink-0">
          Phase 2
        </button>
      </div>
    </div>
  );
}
