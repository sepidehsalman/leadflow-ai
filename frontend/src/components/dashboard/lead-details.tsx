"use client";

import {
  X,
  Sparkles,
  Brain,
  Target,
  Mail,
  Phone,
  Building2,
  CheckCircle2,
  Activity,
  MessageSquare,
} from "lucide-react";

import type { Lead } from "../../types/automation";

interface LeadDetailsProps {
  lead: Lead;
  onClose: () => void;
}

const scoreFields = [
  { key: "buying_intent", label: "Buying intent", max: 30 },
  { key: "budget_signals", label: "Budget signals", max: 25 },
  { key: "business_fit", label: "Business fit", max: 20 },
  { key: "urgency", label: "Urgency", max: 15 },
  { key: "message_quality", label: "Message quality", max: 10 },
] as const;

function StatusBadge({ status }: { status: string }) {
  const colors: Record<string, string> = {
    completed: "bg-emerald-50 text-emerald-700",
    synced: "bg-emerald-50 text-emerald-700",
    healthy: "bg-emerald-50 text-emerald-700",
    failed: "bg-red-50 text-red-700",
    pending: "bg-slate-100 text-slate-600",
    processing: "bg-blue-50 text-blue-700",
    stuck: "bg-orange-50 text-orange-700",
  };

  return (
    <span
      className={`rounded-full px-3 py-1 text-xs
        font-semibold capitalize ${
          colors[status] || "bg-slate-100 text-slate-600"
        }`}
    >
      {status}
    </span>
  );
}

export default function LeadDetails({ lead, onClose }: LeadDetailsProps) {
  const score = lead.lead_score;
  const category = lead.lead_category;

  const initials = lead.full_name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((name) => name[0].toUpperCase())
    .join("");

  const scoreColor =
    category === "Hot"
      ? "#059669"
      : category === "Warm"
        ? "#d97706"
        : "#64748b";

  const circumference = 2 * Math.PI * 42;

  const progress =
    circumference * (Math.max(0, Math.min(100, score ?? 0)) / 100);

  return (
    <div
      className="fixed inset-0 z-50 flex
        justify-end bg-slate-950/40 backdrop-blur-sm"
    >
      {/* Side panel */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="lead-details-title"
        className="flex h-full w-full max-w-xl
          flex-col bg-white shadow-2xl"
      >
        {/* Header */}
        <header
          className="flex items-center justify-between
            border-b border-slate-100 px-6 py-5"
        >
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-violet-100 p-3">
              <Sparkles size={22} className="text-violet-600" />
            </div>

            <div>
              <h2
                id="lead-details-title"
                className="text-lg font-bold text-slate-900"
              >
                Lead Intelligence
              </h2>

              <p className="text-xs text-slate-500">
                AI insights and automation details
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            aria-label="Close lead details"
            className="rounded-lg p-2 text-slate-400
              hover:bg-slate-100"
          >
            <X size={22} />
          </button>
        </header>

        <div className="flex-1 space-y-6 overflow-y-auto p-6">
          {/* Lead profile */}
          <section>
            <div className="flex items-center gap-4">
              <div
                className="flex h-14 w-14 shrink-0
                  items-center justify-center rounded-full
                  bg-violet-100 text-lg font-bold
                  text-violet-700"
              >
                {initials}
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="text-xl font-bold text-slate-900">
                  {lead.full_name}
                </h3>

                <p className="text-sm text-slate-500">
                  {lead.company || "No company specified"}
                </p>
              </div>

              <span
                className={`rounded-full px-3 py-1
                  text-xs font-semibold ${
                    category === "Hot"
                      ? "bg-emerald-50 text-emerald-700"
                      : category === "Warm"
                        ? "bg-amber-50 text-amber-700"
                        : "bg-slate-100 text-slate-600"
                  }`}
              >
                {category ? `${category} Lead` : "Unscored"}
              </span>
            </div>

            <div
              className="mt-5 grid gap-3 rounded-xl
                border border-slate-100 bg-slate-50 p-4"
            >
              <div className="flex items-center gap-3 text-sm">
                <Mail size={16} className="shrink-0 text-slate-400" />
                <span className="break-all text-slate-700">{lead.email}</span>
              </div>

              <div className="flex items-center gap-3 text-sm">
                <Phone size={16} className="text-slate-400" />
                <span className="text-slate-700">
                  {lead.phone || "Not provided"}
                </span>
              </div>

              <div className="flex items-center gap-3 text-sm">
                <Building2 size={16} className="text-slate-400" />
                <span className="capitalize text-slate-700">
                  {(lead.source || "Unknown").replace(/_/g, " ")}
                </span>
              </div>
            </div>
          </section>

          {/* AI score */}
          <section className="rounded-2xl border border-slate-200 p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  AI Lead Score
                </p>

                <p
                  className="mt-2 text-4xl font-bold"
                  style={{ color: scoreColor }}
                >
                  {score ?? "—"}
                  <span className="text-lg text-slate-400">/100</span>
                </p>

                <p className="mt-2 text-xs text-slate-500">
                  {category === "Hot"
                    ? "High-priority opportunity"
                    : category === "Warm"
                      ? "Potential sales opportunity"
                      : category === "Cold"
                        ? "Lower-priority opportunity"
                        : "Awaiting AI qualification"}
                </p>
              </div>

              <svg
                viewBox="0 0 100 100"
                className="h-24 w-24"
                aria-hidden="true"
              >
                <circle
                  cx="50"
                  cy="50"
                  r="42"
                  fill="none"
                  stroke="#e2e8f0"
                  strokeWidth="8"
                />

                <circle
                  cx="50"
                  cy="50"
                  r="42"
                  fill="none"
                  stroke={scoreColor}
                  strokeWidth="8"
                  strokeDasharray={`${progress} ${circumference}`}
                  strokeLinecap="round"
                  transform="rotate(-90 50 50)"
                />

                <text
                  x="50"
                  y="57"
                  textAnchor="middle"
                  fontSize="24"
                  fontWeight="bold"
                  fill={scoreColor}
                >
                  {score ?? "—"}
                </text>
              </svg>
            </div>

            {/* Score breakdown */}
            <div className="mt-5 border-t border-slate-100 pt-5">
              <h4 className="mb-4 text-sm font-semibold text-slate-900">
                Score breakdown
              </h4>

              {lead.score_breakdown ? (
                <div className="space-y-4">
                  {scoreFields.map((field) => {
                    const value = lead.score_breakdown?.[field.key];

                    const valid =
                      typeof value === "number" && Number.isFinite(value);

                    const percent = valid
                      ? Math.max(0, Math.min(100, (value / field.max) * 100))
                      : 0;

                    return (
                      <div key={field.key}>
                        <div className="mb-2 flex justify-between text-sm">
                          <span className="text-slate-600">{field.label}</span>

                          <span className="font-semibold text-slate-800">
                            {valid ? value : "—"}/{field.max}
                          </span>
                        </div>

                        <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-violet-500"
                            style={{ width: `${percent}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-sm text-slate-400">
                  Score breakdown is not available yet.
                </p>
              )}
            </div>
          </section>

          {/* AI summary */}
          <section>
            <h4 className="mb-3 flex items-center gap-2 font-semibold text-slate-900">
              <Sparkles size={18} className="text-violet-600" />
              AI Summary
            </h4>

            <p className="text-sm leading-relaxed text-slate-600">
              {lead.ai_summary || "No AI summary available yet."}
            </p>
          </section>

          {/* AI reasoning */}
          <section>
            <h4 className="mb-3 flex items-center gap-2 font-semibold text-slate-900">
              <Brain size={18} className="text-violet-600" />
              AI Reasoning
            </h4>

            <p className="text-sm leading-relaxed text-slate-600">
              {lead.ai_reasoning || "No AI reasoning available yet."}
            </p>
          </section>

          {/* Recommended action */}
          <section className="rounded-xl border border-violet-100 bg-violet-50 p-4">
            <h4 className="mb-2 flex items-center gap-2 text-sm font-semibold text-violet-800">
              <Target size={18} />
              Recommended next action
            </h4>

            <p className="text-sm leading-relaxed text-violet-700">
              {lead.recommended_action || "Awaiting AI qualification."}
            </p>
          </section>

          {/* Original message */}
          <section>
            <h4 className="mb-3 flex items-center gap-2 font-semibold text-slate-900">
              <MessageSquare size={18} className="text-slate-500" />
              Original enquiry
            </h4>

            <p className="whitespace-pre-wrap rounded-xl bg-slate-50 p-4 text-sm leading-relaxed text-slate-600">
              {lead.message || "No message provided."}
            </p>
          </section>

          {/* Automation health */}
          <section className="rounded-2xl border border-slate-200 p-5">
            <h4 className="mb-4 flex items-center gap-2 font-semibold text-slate-900">
              <Activity size={18} className="text-violet-600" />
              Automation Health
            </h4>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-600">Overall health</span>

                <StatusBadge status={lead.automation_health} />
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-600">AI qualification</span>

                <StatusBadge status={lead.ai_qualification_status} />
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-600">AI attempts</span>

                <span className="text-sm font-semibold">
                  {lead.ai_qualification_attempts}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-600">
                  HubSpot synchronization
                </span>

                <StatusBadge status={lead.hubspot_sync_status} />
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-600">CRM attempts</span>

                <span className="text-sm font-semibold">
                  {lead.hubspot_sync_attempts}
                </span>
              </div>
            </div>

            {lead.hubspot_contact_id && (
              <div className="mt-4 flex items-center gap-2 rounded-lg bg-emerald-50 p-3">
                <CheckCircle2 size={18} className="shrink-0 text-emerald-600" />

                <div>
                  <p className="text-xs font-semibold text-emerald-700">
                    HubSpot Contact ID
                  </p>

                  <p className="text-sm text-emerald-800">
                    {lead.hubspot_contact_id}
                  </p>
                </div>
              </div>
            )}

            {(lead.ai_qualification_error || lead.hubspot_sync_error) && (
              <div className="mt-4 space-y-2 rounded-lg bg-red-50 p-3 text-xs text-red-700">
                {lead.ai_qualification_error && (
                  <p>AI: {lead.ai_qualification_error}</p>
                )}

                {lead.hubspot_sync_error && (
                  <p>CRM: {lead.hubspot_sync_error}</p>
                )}
              </div>
            )}
          </section>

          <p className="text-xs text-slate-400">
            AI-generated insights should be reviewed before making business
            decisions.
          </p>
        </div>

        {/* Footer */}
        <footer className="border-t border-slate-100 p-5">
          <button
            onClick={onClose}
            className="w-full rounded-xl border
              border-slate-200 py-2.5 text-sm
              font-semibold text-slate-700
              hover:bg-slate-50"
          >
            Close details
          </button>
        </footer>
      </aside>
    </div>
  );
}
