"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Activity,
  CheckCircle2,
  AlertCircle,
  Clock,
  RefreshCw,
  Users,
  Timer,
  Search,
} from "lucide-react";

import { getLeads, getAutomationHealth } from "../../lib/api";

import type { Lead, AutomationStats } from "../../types/automation";

const statusStyles: Record<string, string> = {
  healthy: "bg-green-100 text-green-700",
  completed: "bg-green-100 text-green-700",
  synced: "bg-green-100 text-green-700",
  failed: "bg-red-100 text-red-700",
  stuck: "bg-orange-100 text-orange-700",
  processing: "bg-blue-100 text-blue-700",
  pending: "bg-gray-100 text-gray-700",
};

function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1
        text-xs font-medium capitalize
        ${statusStyles[status] || statusStyles.pending}`}
    >
      {status}
    </span>
  );
}

export default function AutomationHealthPage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [stats, setStats] = useState<AutomationStats | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [lastUpdated, setLastUpdated] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [leadsData, healthData] = await Promise.all([
        getLeads(),
        getAutomationHealth(),
      ]);

      setLeads(leadsData.leads);
      setStats(healthData.stats);
      setLastUpdated(healthData.checked_at);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load automation data",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const initialLoad = setTimeout(() => {
      void loadData();
    }, 0);

    const interval = setInterval(() => {
      void loadData();
    }, 30000);

    return () => {
      clearTimeout(initialLoad);
      clearInterval(interval);
    };
  }, [loadData]);
  const filteredLeads = leads.filter((lead) => {
    const matchesStatus = filter === "all" || lead.automation_health === filter;

    const searchText = [lead.full_name, lead.email, lead.company]
      .join(" ")
      .toLowerCase();

    return matchesStatus && searchText.includes(search.toLowerCase());
  });

  const selectedLead = leads.find((lead) => lead.id === selectedId);

  const cards = [
    {
      label: "Total Leads",
      value: stats?.total_leads,
      icon: Users,
      color: "text-slate-600",
      filter: "all",
    },
    {
      label: "Healthy",
      value: stats?.healthy,
      icon: CheckCircle2,
      color: "text-green-600",
      filter: "healthy",
    },
    {
      label: "Failed",
      value: stats?.failed,
      icon: AlertCircle,
      color: "text-red-600",
      filter: "failed",
    },
    {
      label: "Stuck",
      value: stats?.stuck,
      icon: Timer,
      color: "text-orange-600",
      filter: "stuck",
    },
    {
      label: "Processing",
      value: stats?.processing,
      icon: Activity,
      color: "text-blue-600",
      filter: "processing",
    },
    {
      label: "Pending",
      value: stats?.pending,
      icon: Clock,
      color: "text-gray-600",
      filter: "pending",
    },
  ];

  return (
    <div className="space-y-6 text-slate-900">
      {/* Header */}
      <div
        className="flex flex-wrap items-center
        justify-between gap-4"
      >
        <div>
          <h1 className="text-2xl font-bold">Automation Health</h1>

          <p className="mt-1 text-sm text-slate-500">
            Monitor AI qualification, CRM synchronization and workflow failures.
          </p>
        </div>

        <button
          onClick={loadData}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg
            border bg-white px-4 py-2 text-sm
            hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* Last updated */}
      <div className="text-xs text-slate-500">
        {lastUpdated
          ? `Last updated: ${new Date(lastUpdated).toLocaleString()}`
          : "Waiting for data..."}
        {" · Auto-refresh every 30 seconds"}
      </div>

      {/* Error state */}
      {error && (
        <div
          className="rounded-lg border border-red-200
          bg-red-50 p-4 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {/* Statistics */}
      <div
        className="grid grid-cols-2 gap-4
        md:grid-cols-3 xl:grid-cols-6"
      >
        {cards.map((card) => (
          <button
            key={card.label}
            onClick={() => setFilter(card.filter)}
            className={`rounded-xl border bg-white p-4
              text-left shadow-sm transition
              hover:shadow-md
              ${filter === card.filter ? "ring-2 ring-blue-500" : ""}`}
          >
            <div
              className="flex items-center
              justify-between gap-2"
            >
              <span className="text-sm text-slate-500">{card.label}</span>

              <card.icon size={18} className={card.color} />
            </div>

            <p
              className={`mt-3 text-3xl font-bold
              ${card.color}`}
            >
              {card.value ?? "—"}
            </p>
          </button>
        ))}
      </div>

      {/* Recovery overview */}
      <div className="rounded-xl border bg-white p-5">
        <h2 className="font-semibold">Recovery Overview</h2>

        <p className="mt-1 text-sm text-slate-500">
          Leads meeting the current retry eligibility rules.
        </p>

        <div className="mt-4 grid grid-cols-3 gap-4">
          <div>
            <p className="text-sm text-slate-500">Recoverable</p>
            <p className="text-2xl font-bold">{stats?.recoverable ?? "—"}</p>
          </div>

          <div>
            <p className="text-sm text-slate-500">AI Retries</p>
            <p className="text-2xl font-bold">{stats?.ai_recoverable ?? "—"}</p>
          </div>

          <div>
            <p className="text-sm text-slate-500">CRM Retries</p>
            <p className="text-2xl font-bold">
              {stats?.crm_recoverable ?? "—"}
            </p>
          </div>
        </div>
      </div>

      {/* Leads table */}
      <div
        className="overflow-hidden rounded-xl
        border bg-white shadow-sm"
      >
        <div
          className="flex flex-wrap items-center
          justify-between gap-3 border-b p-4"
        >
          <h2 className="font-semibold">Lead Automation Status</h2>

          <div className="flex flex-wrap gap-2">
            <div className="relative">
              <Search
                size={16}
                className="absolute left-3 top-3
                  text-slate-400"
              />

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search leads..."
                className="rounded-lg border py-2
                  pl-9 pr-3 text-sm"
              />
            </div>

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="rounded-lg border px-3 py-2
                text-sm"
            >
              <option value="all">All statuses</option>
              <option value="healthy">Healthy</option>
              <option value="failed">Failed</option>
              <option value="stuck">Stuck</option>
              <option value="processing">Processing</option>
              <option value="pending">Pending</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="p-4">Lead</th>
                <th className="p-4">AI Status</th>
                <th className="p-4">CRM Status</th>
                <th className="p-4">AI Attempts</th>
                <th className="p-4">CRM Attempts</th>
                <th className="p-4">Health</th>
                <th className="p-4">Details</th>
              </tr>
            </thead>

            <tbody>
              {filteredLeads.map((lead) => (
                <tr key={lead.id} className="border-t hover:bg-slate-50">
                  <td className="p-4">
                    <p className="font-medium">{lead.full_name}</p>
                    <p className="text-xs text-slate-500">
                      {lead.company || lead.email}
                    </p>
                  </td>

                  <td className="p-4">
                    <StatusBadge status={lead.ai_qualification_status} />
                  </td>

                  <td className="p-4">
                    <StatusBadge status={lead.hubspot_sync_status} />
                  </td>

                  <td className="p-4">{lead.ai_qualification_attempts}</td>

                  <td className="p-4">{lead.hubspot_sync_attempts}</td>

                  <td className="p-4">
                    <StatusBadge status={lead.automation_health} />
                  </td>

                  <td className="p-4">
                    <button
                      onClick={() => setSelectedId(lead.id)}
                      className="font-medium text-blue-600
                        hover:underline"
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredLeads.length === 0 && (
            <p
              className="p-8 text-center
              text-sm text-slate-500"
            >
              {loading ? "Loading leads..." : "No matching leads found."}
            </p>
          )}
        </div>

        <div className="border-t p-4 text-xs text-slate-500">
          Showing {filteredLeads.length} of {leads.length} leads
        </div>
      </div>

      {/* Lead details */}
      {selectedLead && (
        <div
          className="rounded-xl border bg-white p-6
          shadow-sm"
        >
          <div className="flex justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold">
                {selectedLead.full_name}
              </h2>

              <p className="text-sm text-slate-500">{selectedLead.email}</p>
            </div>

            <button
              onClick={() => setSelectedId(null)}
              className="text-sm text-slate-500"
            >
              Close
            </button>
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <div className="rounded-lg border p-4">
              <h3 className="font-medium">AI Qualification</h3>

              <div className="my-3">
                <StatusBadge status={selectedLead.ai_qualification_status} />
              </div>

              <p className="text-sm">
                Attempts: {selectedLead.ai_qualification_attempts}
              </p>

              <p className="mt-2 text-sm text-slate-500">
                Last attempt:{" "}
                {selectedLead.ai_last_attempt_at
                  ? new Date(selectedLead.ai_last_attempt_at).toLocaleString()
                  : "Not recorded"}
              </p>

              {selectedLead.ai_qualification_error && (
                <p
                  className="mt-3 rounded-lg bg-red-50
                  p-3 text-sm text-red-700"
                >
                  {selectedLead.ai_qualification_error}
                </p>
              )}
            </div>

            <div className="rounded-lg border p-4">
              <h3 className="font-medium">HubSpot Synchronization</h3>

              <div className="my-3">
                <StatusBadge status={selectedLead.hubspot_sync_status} />
              </div>

              <p className="text-sm">
                Attempts: {selectedLead.hubspot_sync_attempts}
              </p>

              <p className="mt-2 text-sm text-slate-500">
                Last attempt:{" "}
                {selectedLead.hubspot_last_attempt_at
                  ? new Date(
                      selectedLead.hubspot_last_attempt_at,
                    ).toLocaleString()
                  : "Not recorded"}
              </p>

              {selectedLead.hubspot_sync_error && (
                <p
                  className="mt-3 rounded-lg bg-red-50
                  p-3 text-sm text-red-700"
                >
                  {selectedLead.hubspot_sync_error}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
