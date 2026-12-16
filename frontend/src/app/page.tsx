"use client";

import { useState, useEffect, useCallback } from "react";

import {
  LayoutDashboard,
  Users,
  Workflow,
  ChartNoAxesCombined,
  Activity,
  HeartPulse,
  Search,
  Plus,
  Sparkles,
  CheckCircle2,
  Menu,
  X,
  ChevronRight,
  RefreshCw,
  Flame,
  ArrowUpRight,
  Clock3,
  CircleAlert,
} from "lucide-react";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
} from "recharts";

import AutomationHealthPage from "../components/dashboard/automation-health";
import AddLeadForm from "../components/dashboard/add-lead-form";
import LeadDetails from "../components/dashboard/lead-details";
import { getLeads } from "../lib/api";
import type { Lead } from "../types/automation";

// ============================================
// Navigation
// ============================================

const navigation = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Leads", icon: Users },
  { name: "Automations", icon: Workflow },
  { name: "Automation Health", icon: HeartPulse },
  { name: "Analytics", icon: ChartNoAxesCombined },
  { name: "Activity Logs", icon: Activity },
];

const pageTitles: Record<string, string> = {
  Dashboard: "Dashboard",
  Leads: "Lead Management",
  Automations: "Automation Center",
  "Automation Health": "Automation Health",
  Analytics: "Analytics",
  "Activity Logs": "Activity Logs",
};

const sourceLabels: Record<string, string> = {
  website: "Website",
  linkedin: "LinkedIn",
  google_ads: "Google Ads",
  facebook: "Facebook",
  instagram: "Instagram",
  referral: "Referral",
  tiktok: "TikTok",
  unknown: "Unknown",
};

const avatarColors = [
  "bg-violet-100 text-violet-700",
  "bg-blue-100 text-blue-700",
  "bg-rose-100 text-rose-700",
  "bg-amber-100 text-amber-700",
  "bg-emerald-100 text-emerald-700",
];

// ============================================
// Helper functions
// ============================================

function formatSource(source: string | null) {
  const key =
    (source || "unknown").trim().toLowerCase().replace(/\s+/g, "_") ||
    "unknown";

  return sourceLabels[key] || key;
}

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function formatDate(value: string | null) {
  if (!value) return "Not recorded";

  return new Date(value).toLocaleString();
}

function formatStatus(status: string) {
  return status
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    healthy: "bg-emerald-50 text-emerald-700",
    completed: "bg-emerald-50 text-emerald-700",
    synced: "bg-emerald-50 text-emerald-700",
    qualified: "bg-emerald-50 text-emerald-700",
    converted: "bg-emerald-50 text-emerald-700",
    failed: "bg-red-50 text-red-700",
    stuck: "bg-orange-50 text-orange-700",
    processing: "bg-blue-50 text-blue-700",
    contacted: "bg-blue-50 text-blue-700",
    pending: "bg-slate-100 text-slate-600",
    new: "bg-amber-50 text-amber-700",
    disqualified: "bg-red-50 text-red-700",
  };

  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full
        px-2.5 py-1 text-[11px] font-semibold
        ${styles[status] || styles.pending}`}
    >
      {formatStatus(status)}
    </span>
  );
}

// ============================================
// Main Dashboard
// ============================================

export default function Dashboard() {
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null);

  const [activePage, setActivePage] = useState("Dashboard");

  const [liveLeads, setLiveLeads] = useState<Lead[]>([]);

  const selectedLead = liveLeads.find((lead) => lead.id === selectedLeadId);

  const [showAddLead, setShowAddLead] = useState(false);

  const [dataLoading, setDataLoading] = useState(true);

  const [refreshing, setRefreshing] = useState(false);

  const [dataError, setDataError] = useState("");

  const [search, setSearch] = useState("");

  const [mobileMenu, setMobileMenu] = useState(false);

  const [lastUpdated, setLastUpdated] = useState("");
  const [currentDate, setCurrentDate] = useState<Date | null>(null);

  // ==========================================
  // Load live data
  // ==========================================

  const loadDashboardData = useCallback(async () => {
    setRefreshing(true);
    setDataError("");

    try {
      const response = await getLeads();

      const now = new Date();

      setLiveLeads(response.leads);
      setLastUpdated(now.toISOString());
      setCurrentDate(now);
    } catch (error) {
      setDataError(
        error instanceof Error
          ? error.message
          : "Failed to load dashboard data",
      );
    } finally {
      setDataLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    const initialLoad = setTimeout(() => {
      void loadDashboardData();
    }, 0);

    const interval = setInterval(() => {
      void loadDashboardData();
    }, 30000);

    return () => {
      clearTimeout(initialLoad);
      clearInterval(interval);
    };
  }, [loadDashboardData]);
  // ==========================================
  // Search
  // ==========================================

  const filteredLeads = liveLeads.filter((lead) =>
    `${lead.full_name} ${lead.company || ""} ${lead.email}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  // ==========================================
  // Dashboard metrics
  // ==========================================

  const totalLeads = liveLeads.length;

  const qualifiedLeads = liveLeads.filter(
    (lead) => lead.ai_qualification_status === "completed",
  ).length;

  const hotLeads = liveLeads.filter(
    (lead) =>
      lead.ai_qualification_status === "completed" &&
      lead.lead_category === "Hot",
  ).length;

  const syncedLeads = liveLeads.filter(
    (lead) => lead.hubspot_sync_status === "synced",
  ).length;

  const failedLeads = liveLeads.filter(
    (lead) => lead.automation_health === "failed",
  ).length;

  const stuckLeads = liveLeads.filter(
    (lead) => lead.automation_health === "stuck",
  ).length;

  const qualificationRate =
    totalLeads > 0 ? ((qualifiedLeads / totalLeads) * 100).toFixed(1) : "0.0";

  const syncRate =
    totalLeads > 0 ? ((syncedLeads / totalLeads) * 100).toFixed(1) : "0.0";

  const displayMetric = (value: number) =>
    dataLoading || dataError ? "—" : value.toLocaleString();

  const stats = [
    {
      label: "Total Leads",
      value: displayMetric(totalLeads),
      description: "All incoming leads",
      icon: Users,
      iconColor: "text-blue-600 bg-blue-50",
    },
    {
      label: "AI Qualified",
      value: displayMetric(qualifiedLeads),
      description: `${qualificationRate}% processed`,
      icon: Sparkles,
      iconColor: "text-violet-600 bg-violet-50",
    },
    {
      label: "Hot Leads",
      value: displayMetric(hotLeads),
      description: "High-priority prospects",
      icon: Flame,
      iconColor: "text-orange-600 bg-orange-50",
    },
    {
      label: "CRM Synced",
      value: displayMetric(syncedLeads),
      description: `${syncRate}% synchronized`,
      icon: CheckCircle2,
      iconColor: "text-emerald-600 bg-emerald-50",
    },
  ];

  // ==========================================
  // Live lead generation chart
  // ==========================================

  const leadData = currentDate
    ? Array.from({ length: 7 }, (_, index) => {
        const date = new Date(currentDate.getTime());

        date.setDate(date.getDate() - (6 - index));
        date.setHours(0, 0, 0, 0);

        const nextDay = new Date(date.getTime());
        nextDay.setDate(nextDay.getDate() + 1);

        const dailyLeads = liveLeads.filter((lead) => {
          const createdAt = new Date(lead.created_at);

          return createdAt >= date && createdAt < nextDay;
        });

        return {
          name: date.toLocaleDateString("en-US", {
            weekday: "short",
          }),
          leads: dailyLeads.length,
          qualified: dailyLeads.filter(
            (lead) => lead.ai_qualification_status === "completed",
          ).length,
        };
      })
    : [];

  // ==========================================
  // Live lead sources chart
  // ==========================================

  const sourceCounts = liveLeads.reduce<Record<string, number>>(
    (acc, lead) => {
      const source = formatSource(lead.source);

      acc[source] = (acc[source] || 0) + 1;

      return acc;
    },
    Object.create(null) as Record<string, number>,
  );

  const sourceData = Object.entries(sourceCounts)
    .map(([name, value]) => ({
      name,
      value,
    }))
    .sort((a, b) => b.value - a.value);

  const topSource = sourceData[0];

  const topSourcePercentage =
    topSource && totalLeads > 0
      ? ((topSource.value / totalLeads) * 100).toFixed(1)
      : "0";

  // ==========================================
  // Recent lead updates
  // Derived from database records, not event logs
  // ==========================================

  const recentUpdates = [...liveLeads]
    .sort(
      (a, b) =>
        new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime(),
    )
    .slice(0, 5);

  // ==========================================
  // Navigation handler
  // ==========================================

  function navigateTo(page: string) {
    setActivePage(page);
    setMobileMenu(false);
    setSearch("");
  }

  // ==========================================
  // Main layout
  // ==========================================

  return (
    <div className="min-h-screen bg-[#f7f8fc] text-slate-800">
      {/* Mobile sidebar */}

      {mobileMenu && (
        <div className="fixed inset-0 z-50 bg-slate-950/40 lg:hidden">
          <aside className="h-full w-72 bg-[#111827] p-5 text-white">
            <button
              onClick={() => setMobileMenu(false)}
              className="mb-5 rounded-lg p-2 hover:bg-white/10"
              aria-label="Close menu"
            >
              <X size={20} />
            </button>

            <Brand />

            <Sidebar activePage={activePage} setActivePage={navigateTo} />
          </aside>
        </div>
      )}

      <div className="flex min-h-screen">
        {/* Desktop sidebar */}

        <aside
          className="sticky top-0 hidden h-screen w-[250px]
          shrink-0 flex-col overflow-y-auto bg-[#111827]
          px-5 py-7 text-white lg:flex"
        >
          <Brand />

          <Sidebar activePage={activePage} setActivePage={navigateTo} />

          {/* System monitoring */}

          <div
            className="mt-auto rounded-2xl border
            border-white/10 bg-white/[0.04] p-4"
          >
            <div
              className="mb-2 flex items-center
              gap-2 text-sm font-semibold"
            >
              <HeartPulse size={16} className="text-violet-300" />
              Automation Monitoring
            </div>

            <p className="mb-3 text-xs leading-5 text-slate-400">
              Monitor your AI qualification and CRM workflows.
            </p>

            {dataLoading || dataError ? (
              <p className="text-xs text-slate-400">Health data unavailable</p>
            ) : failedLeads + stuckLeads > 0 ? (
              <div
                className="flex items-center gap-2
                text-xs text-amber-300"
              >
                <span className="h-2 w-2 rounded-full bg-amber-400" />
                {failedLeads + stuckLeads} leads need attention
              </div>
            ) : (
              <div
                className="flex items-center gap-2
                text-xs text-emerald-300"
              >
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                No failed or stuck leads
              </div>
            )}

            <button
              onClick={() => navigateTo("Automation Health")}
              className="mt-3 text-xs font-medium
                text-violet-300 hover:text-white"
            >
              View system health →
            </button>
          </div>

          {/* Admin profile */}

          <div
            className="mt-5 flex items-center gap-3
            border-t border-white/10 pt-5"
          >
            <div
              className="flex h-9 w-9 items-center
              justify-center rounded-full bg-violet-500
              text-sm font-bold"
            >
              SA
            </div>

            <div>
              <p className="text-sm font-medium">SaaS Admin</p>
              <p className="text-xs text-slate-400">Demo workspace</p>
            </div>
          </div>
        </aside>

        {/* Main content */}

        <main className="min-w-0 flex-1">
          {/* Header */}

          <header
            className="sticky top-0 z-20 flex h-[76px]
            items-center justify-between border-b
            border-slate-200/80 bg-white/90 px-5
            backdrop-blur-xl md:px-8"
          >
            <div className="flex items-center gap-3">
              <button
                onClick={() => setMobileMenu(true)}
                className="rounded-lg p-2 hover:bg-slate-100 lg:hidden"
                aria-label="Open menu"
              >
                <Menu size={21} />
              </button>

              <div>
                <div
                  className="flex items-center gap-2
                  text-xs text-slate-400"
                >
                  Workspace
                  <ChevronRight size={12} />
                  <span className="text-slate-600">{activePage}</span>
                </div>

                <h1 className="mt-1 text-lg font-bold tracking-tight">
                  {pageTitles[activePage]}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div
                className="hidden items-center gap-2
                rounded-xl border border-slate-200 bg-slate-50
                px-3 py-2 text-xs text-slate-500 sm:flex"
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    dataError
                      ? "bg-red-500"
                      : dataLoading
                        ? "bg-amber-500"
                        : "bg-emerald-500"
                  }`}
                />

                {dataError
                  ? "Connection error"
                  : dataLoading
                    ? "Connecting..."
                    : "Live database"}
              </div>

              <button
                onClick={loadDashboardData}
                disabled={refreshing}
                aria-label="Refresh dashboard"
                className="rounded-xl border border-slate-200
                  p-2.5 hover:bg-slate-50 disabled:opacity-50"
              >
                <RefreshCw
                  size={18}
                  className={refreshing ? "animate-spin" : ""}
                />
              </button>

              <div
                className="hidden h-9 w-9 items-center
                justify-center rounded-full bg-violet-100
                text-sm font-bold text-violet-700 sm:flex"
              >
                SA
              </div>
            </div>
          </header>

          <div
            className="mx-auto max-w-[1500px]
            space-y-7 p-5 md:p-8"
          >
            {/* API error */}

            {dataError && (
              <div
                className="rounded-xl border border-red-200
                bg-red-50 p-4 text-sm text-red-700"
              >
                <span>{dataError}</span>

                <button
                  onClick={loadDashboardData}
                  className="ml-3 font-semibold underline"
                >
                  Retry
                </button>
              </div>
            )}

            {/* Dashboard and Leads heading */}

            {(activePage === "Dashboard" || activePage === "Leads") && (
              <div
                className="flex flex-col justify-between
                gap-4 sm:flex-row sm:items-center"
              >
                <div>
                  <h2 className="text-2xl font-bold tracking-tight">
                    {activePage === "Dashboard"
                      ? "Welcome back, Admin"
                      : "Manage your leads"}
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    {activePage === "Dashboard"
                      ? "Here's what's happening with your leads today."
                      : "Track incoming leads and AI qualification results."}
                  </p>

                  <p className="mt-2 text-xs text-slate-400">
                    {lastUpdated
                      ? `Last updated: ${formatDate(lastUpdated)}`
                      : "Loading database records..."}

                    {" · Auto-refresh every 30 seconds"}
                  </p>
                </div>

                <button
                  onClick={() => setShowAddLead(true)}
                  className="flex items-center justify-center
    gap-2 rounded-xl bg-violet-600
    px-4 py-2.5 text-sm font-semibold
    text-white transition hover:bg-violet-700"
                >
                  <Plus size={17} />
                  Add new lead
                </button>
              </div>
            )}

            {/* ================================= */}
            {/* Dashboard page                    */}
            {/* ================================= */}

            {activePage === "Dashboard" && (
              <>
                {/* Statistics */}

                <div
                  className="grid gap-4
                  sm:grid-cols-2 xl:grid-cols-4"
                >
                  {stats.map((stat) => (
                    <div
                      key={stat.label}
                      className="rounded-2xl border
                        border-slate-200/80 bg-white p-5 shadow-sm"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-slate-500">
                          {stat.label}
                        </span>

                        <span className={`rounded-xl p-2.5 ${stat.iconColor}`}>
                          <stat.icon size={19} />
                        </span>
                      </div>

                      <p className="mt-4 text-3xl font-bold tracking-tight">
                        {stat.value}
                      </p>

                      <p className="mt-2 text-xs text-slate-500">
                        {dataLoading || dataError ? "—" : stat.description}
                      </p>

                      <p className="mt-2 text-[11px] text-slate-400">
                        Live database metrics
                      </p>
                    </div>
                  ))}
                </div>

                {/* Workflow attention banner */}

                {!dataLoading && !dataError && failedLeads + stuckLeads > 0 && (
                  <div
                    className="flex flex-wrap items-center
                      justify-between gap-3 rounded-xl
                      border border-amber-200 bg-amber-50 p-4"
                  >
                    <div className="flex items-center gap-3">
                      <CircleAlert size={20} className="text-amber-600" />

                      <div>
                        <p className="text-sm font-semibold text-amber-900">
                          Automation attention required
                        </p>

                        <p className="mt-1 text-xs text-amber-700">
                          {failedLeads} failed leads and {stuckLeads} stuck
                          leads.
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={() => navigateTo("Automation Health")}
                      className="flex items-center gap-2
                          text-xs font-semibold text-amber-800"
                    >
                      Investigate
                      <ArrowUpRight size={14} />
                    </button>
                  </div>
                )}

                {/* Charts */}

                <div
                  className="grid gap-5
                  xl:grid-cols-[1.7fr_1fr]"
                >
                  {/* Lead generation */}

                  <section
                    className="rounded-2xl border
                    border-slate-200/80 bg-white p-5
                    shadow-sm md:p-6"
                  >
                    <div
                      className="mb-6 flex items-center
                      justify-between gap-3"
                    >
                      <div>
                        <h3 className="font-bold">Lead generation overview</h3>

                        <p className="mt-1 text-xs text-slate-400">
                          Incoming leads and current AI completion status
                        </p>
                      </div>

                      <span
                        className="whitespace-nowrap rounded-lg
                        border border-slate-200 px-3 py-2
                        text-xs font-medium text-slate-600"
                      >
                        Last 7 days
                      </span>
                    </div>

                    {dataLoading || dataError ? (
                      <div
                        className="flex h-[260px] items-center
                        justify-center text-sm text-slate-400"
                      >
                        {dataError
                          ? "Chart data unavailable"
                          : "Loading chart..."}
                      </div>
                    ) : (
                      <div className="h-[260px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={leadData}>
                            <defs>
                              <linearGradient
                                id="leadGradient"
                                x1="0"
                                y1="0"
                                x2="0"
                                y2="1"
                              >
                                <stop
                                  offset="0%"
                                  stopColor="#8b5cf6"
                                  stopOpacity={0.2}
                                />

                                <stop
                                  offset="95%"
                                  stopColor="#8b5cf6"
                                  stopOpacity={0}
                                />
                              </linearGradient>
                            </defs>

                            <CartesianGrid stroke="#eef0f5" vertical={false} />

                            <XAxis
                              dataKey="name"
                              axisLine={false}
                              tickLine={false}
                              tick={{
                                fill: "#94a3b8",
                                fontSize: 12,
                              }}
                              dy={10}
                            />

                            <YAxis
                              allowDecimals={false}
                              axisLine={false}
                              tickLine={false}
                              tick={{
                                fill: "#94a3b8",
                                fontSize: 12,
                              }}
                            />

                            <Tooltip />

                            <Area
                              type="monotone"
                              dataKey="leads"
                              name="Total leads"
                              stroke="#8b5cf6"
                              strokeWidth={2.5}
                              fill="url(#leadGradient)"
                            />

                            <Area
                              type="monotone"
                              dataKey="qualified"
                              name="AI qualified"
                              stroke="#10b981"
                              strokeWidth={2.5}
                              fill="transparent"
                            />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>
                    )}

                    <div
                      className="mt-3 flex gap-5
                      text-xs text-slate-500"
                    >
                      <span className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-violet-500" />
                        Total leads
                      </span>

                      <span className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-emerald-500" />
                        AI qualified
                      </span>
                    </div>
                  </section>

                  {/* Lead sources */}

                  <section
                    className="rounded-2xl border
                    border-slate-200/80 bg-white p-5
                    shadow-sm md:p-6"
                  >
                    <h3 className="font-bold">Lead sources</h3>

                    <p className="mt-1 text-xs text-slate-400">
                      Where your leads come from
                    </p>

                    {dataLoading || dataError ? (
                      <div
                        className="flex h-[190px] items-center
                        justify-center text-sm text-slate-400"
                      >
                        {dataError
                          ? "Chart data unavailable"
                          : "Loading chart..."}
                      </div>
                    ) : sourceData.length === 0 ? (
                      <div
                        className="flex h-[190px] items-center
                        justify-center text-sm text-slate-400"
                      >
                        No lead sources available.
                      </div>
                    ) : (
                      <div
                        className="mt-5"
                        style={{
                          height: Math.max(190, sourceData.length * 35),
                        }}
                      >
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart
                            data={sourceData}
                            layout="vertical"
                            margin={{ left: 5, right: 12 }}
                          >
                            <XAxis type="number" allowDecimals={false} hide />

                            <YAxis
                              dataKey="name"
                              type="category"
                              width={90}
                              axisLine={false}
                              tickLine={false}
                              tick={{
                                fill: "#64748b",
                                fontSize: 11,
                              }}
                            />

                            <Tooltip />

                            <Bar
                              dataKey="value"
                              name="Leads"
                              fill="#8b5cf6"
                              radius={[0, 6, 6, 0]}
                              barSize={14}
                            />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    )}

                    <div
                      className="mt-3 border-t
                      border-slate-100 pt-4"
                    >
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-500">Top source</span>

                        <span className="font-semibold">
                          {dataLoading || dataError
                            ? "—"
                            : topSource
                              ? `${topSource.name} · ${topSourcePercentage}%`
                              : "No data"}
                        </span>
                      </div>
                    </div>
                  </section>
                </div>

                {/* Recent leads and recent updates */}

                <div
                  className="grid gap-5
                  xl:grid-cols-[1.5fr_1fr]"
                >
                  <LeadTable
                    leads={filteredLeads.slice(0, 5)}
                    search={search}
                    setSearch={setSearch}
                    setActivePage={navigateTo}
                    loading={dataLoading}
                    error={dataError}
                    recentOnly
                    onSelectLead={setSelectedLeadId}
                  />

                  <section
                    className="rounded-2xl border
                    border-slate-200/80 bg-white p-5 shadow-sm"
                  >
                    <div
                      className="mb-5 flex items-center
                      justify-between"
                    >
                      <div>
                        <h3 className="font-bold">Recent lead updates</h3>

                        <p className="mt-1 text-xs text-slate-400">
                          Latest database changes
                        </p>
                      </div>

                      <button
                        onClick={() => navigateTo("Activity Logs")}
                        className="text-xs font-semibold text-violet-600"
                      >
                        View all
                      </button>
                    </div>

                    {dataLoading || dataError ? (
                      <p className="text-sm text-slate-400">
                        {dataError
                          ? "Updates unavailable"
                          : "Loading updates..."}
                      </p>
                    ) : (
                      <RecentUpdates leads={recentUpdates} />
                    )}
                  </section>
                </div>
              </>
            )}

            {/* ================================= */}
            {/* Leads page                        */}
            {/* ================================= */}

            {activePage === "Leads" && (
              <LeadTable
                leads={filteredLeads}
                search={search}
                setSearch={setSearch}
                setActivePage={navigateTo}
                loading={dataLoading}
                error={dataError}
                onSelectLead={setSelectedLeadId}
              />
            )}

            {/* ================================= */}
            {/* Automations page                  */}
            {/* ================================= */}

            {activePage === "Automations" && (
              <AutomationCenter setActivePage={navigateTo} />
            )}

            {/* ================================= */}
            {/* Automation Health page            */}
            {/* ================================= */}

            {activePage === "Automation Health" && <AutomationHealthPage />}

            {/* ================================= */}
            {/* Analytics page                    */}
            {/* ================================= */}

            {activePage === "Analytics" && (
              <>
                <div className="grid gap-4 sm:grid-cols-3">
                  <MetricCard
                    label="AI completion rate"
                    value={
                      dataLoading || dataError ? "—" : `${qualificationRate}%`
                    }
                    description="Completed AI qualifications"
                  />

                  <MetricCard
                    label="CRM synchronization rate"
                    value={dataLoading || dataError ? "—" : `${syncRate}%`}
                    description="Leads synchronized with HubSpot"
                  />

                  <MetricCard
                    label="Hot leads"
                    value={displayMetric(hotLeads)}
                    description="High-priority AI classifications"
                  />
                </div>

                <section
                  className="rounded-2xl border
                  border-slate-200 bg-white p-6 shadow-sm"
                >
                  <h3 className="font-bold">Lead performance analytics</h3>

                  <p className="mt-1 text-sm text-slate-500">
                    Leads created over the last 7 days and their current AI
                    qualification status.
                  </p>

                  {dataLoading || dataError ? (
                    <div
                      className="flex h-[320px] items-center
                      justify-center text-sm text-slate-400"
                    >
                      {dataError
                        ? "Analytics unavailable"
                        : "Loading analytics..."}
                    </div>
                  ) : (
                    <div className="mt-6 h-[320px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={leadData}>
                          <CartesianGrid stroke="#eef0f5" vertical={false} />

                          <XAxis
                            dataKey="name"
                            axisLine={false}
                            tickLine={false}
                          />

                          <YAxis
                            allowDecimals={false}
                            axisLine={false}
                            tickLine={false}
                          />

                          <Tooltip />

                          <Bar
                            dataKey="leads"
                            name="Total leads"
                            fill="#8b5cf6"
                            radius={[6, 6, 0, 0]}
                          />

                          <Bar
                            dataKey="qualified"
                            name="AI qualified"
                            fill="#10b981"
                            radius={[6, 6, 0, 0]}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                </section>
              </>
            )}

            {/* ================================= */}
            {/* Activity page                     */}
            {/* ================================= */}

            {activePage === "Activity Logs" && (
              <section
                className="rounded-2xl border
                border-slate-200 bg-white p-6 shadow-sm"
              >
                <h3 className="font-bold">Recent database updates</h3>

                <p className="mb-5 mt-1 text-sm text-slate-500">
                  Current lead states ordered by their last update. Detailed
                  workflow execution logs are not connected yet.
                </p>

                {dataLoading || dataError ? (
                  <p className="text-sm text-slate-400">
                    {dataError ? "Updates unavailable" : "Loading updates..."}
                  </p>
                ) : (
                  <RecentUpdates
                    leads={[...liveLeads].sort(
                      (a, b) =>
                        new Date(b.updated_at).getTime() -
                        new Date(a.updated_at).getTime(),
                    )}
                  />
                )}
              </section>
            )}
          </div>
        </main>
      </div>
      {showAddLead && (
        <AddLeadForm
          onClose={() => setShowAddLead(false)}
          onSuccess={() => {
            void loadDashboardData();
          }}
        />
      )}
      {selectedLead && (
        <LeadDetails
          lead={selectedLead}
          onClose={() => setSelectedLeadId(null)}
        />
      )}
    </div>
  );
}

// ============================================
// Brand
// ============================================

function Brand() {
  return (
    <div className="mb-10 flex items-center gap-3 px-1">
      <div
        className="flex h-10 w-10 items-center
        justify-center rounded-xl bg-violet-600
        shadow-lg shadow-violet-600/30"
      >
        <Sparkles size={22} />
      </div>

      <div>
        <p className="text-base font-bold tracking-tight">
          LeadFlow
          <span className="text-violet-300"> AI</span>
        </p>

        <p className="text-[10px] tracking-widest text-slate-400">
          INTELLIGENCE PLATFORM
        </p>
      </div>
    </div>
  );
}

// ============================================
// Sidebar
// ============================================

function Sidebar({
  activePage,
  setActivePage,
}: {
  activePage: string;
  setActivePage: (page: string) => void;
}) {
  return (
    <nav className="mb-8 space-y-1">
      <p
        className="mb-3 px-3 text-[10px] font-semibold
        uppercase tracking-[0.15em] text-slate-500"
      >
        Workspace
      </p>

      {navigation.map((item) => (
        <button
          key={item.name}
          onClick={() => setActivePage(item.name)}
          className={`flex w-full items-center gap-3
            rounded-xl px-3 py-3 text-sm transition
            ${
              activePage === item.name
                ? "bg-violet-600 font-semibold text-white shadow-lg shadow-violet-950/30"
                : "text-slate-400 hover:bg-white/[0.06] hover:text-white"
            }`}
        >
          <item.icon size={18} />
          {item.name}
        </button>
      ))}
    </nav>
  );
}

// ============================================
// Reusable metric card
// ============================================

function MetricCard({
  label,
  value,
  description,
}: {
  label: string;
  value: string;
  description: string;
}) {
  return (
    <div
      className="rounded-2xl border border-slate-200
      bg-white p-5 shadow-sm"
    >
      <p className="text-sm text-slate-500">{label}</p>

      <p className="mt-3 text-3xl font-bold">{value}</p>

      <p className="mt-2 text-xs text-slate-400">{description}</p>
    </div>
  );
}

// ============================================
// Recent database updates
// ============================================

function RecentUpdates({ leads }: { leads: Lead[] }) {
  if (leads.length === 0) {
    return (
      <p className="py-5 text-center text-sm text-slate-400">
        No lead updates available.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      {leads.map((lead) => {
        const health = lead.automation_health;

        const Icon =
          health === "healthy"
            ? CheckCircle2
            : health === "failed" || health === "stuck"
              ? CircleAlert
              : Clock3;

        const color =
          health === "healthy"
            ? "text-emerald-600 bg-emerald-50"
            : health === "failed"
              ? "text-red-600 bg-red-50"
              : health === "stuck"
                ? "text-orange-600 bg-orange-50"
                : "text-slate-600 bg-slate-100";

        return (
          <div
            key={lead.id}
            className="flex items-start gap-3
              border-b border-slate-100 pb-4 last:border-0"
          >
            <div
              className={`flex h-9 w-9 shrink-0
              items-center justify-center rounded-xl ${color}`}
            >
              <Icon size={17} />
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold">{lead.full_name}</p>

              <p className="mt-1 text-xs text-slate-500">
                AI: {formatStatus(lead.ai_qualification_status)}
                {" · "}
                CRM: {formatStatus(lead.hubspot_sync_status)}
              </p>

              <p className="mt-1.5 text-[11px] text-slate-400">
                {formatDate(lead.updated_at)}
              </p>
            </div>

            <StatusBadge status={health} />
          </div>
        );
      })}
    </div>
  );
}

// ============================================
// Automation Center
// ============================================

function AutomationCenter({
  setActivePage,
}: {
  setActivePage: (page: string) => void;
}) {
  const workflows = [
    {
      id: "WF-01",
      name: "Lead Intake & Validation",
      description:
        "Receives incoming leads, validates contact information and prevents duplicate submissions using idempotency keys.",
      status: "Implemented",
      icon: Users,
      color: "text-blue-600 bg-blue-50",
    },
    {
      id: "WF-02",
      name: "AI Qualification & CRM Sync",
      description:
        "Uses Gemini to score and classify leads, saves AI results in PostgreSQL and synchronizes contacts with HubSpot.",
      status: "Implemented",
      icon: Sparkles,
      color: "text-violet-600 bg-violet-50",
    },
    {
      id: "WF-03",
      name: "Lead Recovery & Retry",
      description:
        "Retries eligible failed operations using attempt limits and cooldown rules. Currently configured for manual testing.",
      status: "Manual testing",
      icon: RefreshCw,
      color: "text-amber-600 bg-amber-50",
    },
    {
      id: "Planned",
      name: "Slack Notifications",
      description:
        "Send notifications for high-priority leads and automation failures.",
      status: "Planned",
      icon: Activity,
      color: "text-slate-600 bg-slate-100",
    },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-bold">Automation Center</h2>

        <p className="mt-1 text-sm text-slate-500">
          LeadFlow AI workflow architecture and implementation status.
        </p>

        <p className="mt-2 text-xs text-slate-400">
          These labels describe implementation progress, not live n8n workflow
          availability.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {workflows.map((workflow) => (
          <div
            key={workflow.id}
            className="rounded-2xl border border-slate-200
              bg-white p-5 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <div
                className={`flex h-11 w-11 items-center
                justify-center rounded-xl ${workflow.color}`}
              >
                <workflow.icon size={21} />
              </div>

              <span
                className={`rounded-full px-2.5 py-1
                text-xs font-semibold
                ${
                  workflow.status === "Implemented"
                    ? "bg-emerald-50 text-emerald-700"
                    : workflow.status === "Manual testing"
                      ? "bg-amber-50 text-amber-700"
                      : "bg-slate-100 text-slate-500"
                }`}
              >
                {workflow.status}
              </span>
            </div>

            <p className="mt-4 text-xs font-semibold text-violet-600">
              {workflow.id}
            </p>

            <h3 className="mt-1 font-bold">{workflow.name}</h3>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              {workflow.description}
            </p>
          </div>
        ))}
      </div>

      <button
        onClick={() => setActivePage("Automation Health")}
        className="flex items-center gap-2 rounded-xl
          bg-violet-600 px-4 py-2.5 text-sm font-semibold
          text-white hover:bg-violet-700"
      >
        <HeartPulse size={17} />
        View Automation Health
      </button>
    </div>
  );
}

// ============================================
// Live Leads Table
// ============================================

function LeadTable({
  leads,
  search,
  setSearch,
  setActivePage,
  loading,
  error,
  recentOnly = false,
  onSelectLead,
}: {
  leads: Lead[];
  search: string;
  setSearch: (value: string) => void;
  setActivePage: (page: string) => void;
  loading: boolean;
  error: string;
  recentOnly?: boolean;
  onSelectLead: (id: string) => void;
}) {
  return (
    <section
      className="overflow-hidden rounded-2xl
      border border-slate-200/80 bg-white shadow-sm"
    >
      <div
        className="flex flex-col justify-between gap-3
        p-5 sm:flex-row sm:items-center"
      >
        <div>
          <h3 className="font-bold">
            {recentOnly ? "Recent leads" : "All leads"}
          </h3>

          <p className="mt-1 text-xs text-slate-400">
            Real lead records from PostgreSQL
          </p>
        </div>

        <div
          className="flex items-center gap-2 rounded-lg
          border border-slate-200 px-3 py-2"
        >
          <Search size={15} className="text-slate-400" />

          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search leads..."
            className="w-28 bg-transparent text-xs
              outline-none sm:w-36"
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead
            className="bg-slate-50 text-[11px]
            uppercase tracking-wider text-slate-400"
          >
            <tr>
              <th className="px-5 py-3 font-semibold">Lead</th>

              <th className="px-4 py-3 font-semibold">Source</th>

              <th className="px-4 py-3 font-semibold">AI Score</th>

              <th className="px-4 py-3 font-semibold">Category</th>

              <th className="px-5 py-3 font-semibold">Status</th>
            </tr>
          </thead>

          <tbody>
            {!loading &&
              !error &&
              leads.map((lead, index) => (
                <tr
                  key={lead.id}
                  className="border-t border-slate-100
                    transition hover:bg-slate-50/80"
                >
                  {/* Lead identity */}

                  <td className="whitespace-nowrap px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex h-9 w-9 shrink-0
                        items-center justify-center rounded-full
                        text-xs font-bold
                        ${avatarColors[index % avatarColors.length]}`}
                      >
                        {getInitials(lead.full_name)}
                      </div>

                      <div>
                        <button
                          type="button"
                          onClick={() => onSelectLead(lead.id)}
                          className="text-left text-sm font-semibold
    text-slate-900 transition
    hover:text-violet-600 hover:underline"
                        >
                          {lead.full_name}
                        </button>

                        <p className="mt-0.5 text-xs text-slate-400">
                          {lead.company || lead.email}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* Marketing source */}

                  <td
                    className="whitespace-nowrap px-4 py-4
                    text-xs text-slate-500"
                  >
                    {formatSource(lead.source)}
                  </td>

                  {/* AI score */}

                  <td className="whitespace-nowrap px-4 py-4">
                    {lead.ai_qualification_status === "completed" &&
                    lead.lead_score !== null ? (
                      <>
                        <span className="font-semibold">{lead.lead_score}</span>

                        <span className="text-slate-400">/100</span>
                      </>
                    ) : (
                      <span className="text-slate-400">—</span>
                    )}
                  </td>

                  {/* Lead category */}

                  <td className="whitespace-nowrap px-4 py-4">
                    {lead.ai_qualification_status === "completed" &&
                    lead.lead_category ? (
                      <span
                        className={`rounded-full px-2.5 py-1
                          text-[11px] font-semibold
                          ${
                            lead.lead_category === "Hot"
                              ? "bg-red-50 text-red-700"
                              : lead.lead_category === "Warm"
                                ? "bg-amber-50 text-amber-700"
                                : "bg-blue-50 text-blue-700"
                          }`}
                      >
                        {lead.lead_category}
                      </span>
                    ) : (
                      <span className="text-slate-400">—</span>
                    )}
                  </td>

                  {/* Business status */}

                  <td className="whitespace-nowrap px-5 py-4">
                    <StatusBadge status={lead.status} />
                  </td>
                </tr>
              ))}

            {(loading || error || leads.length === 0) && (
              <tr>
                <td
                  colSpan={5}
                  className="p-8 text-center text-sm text-slate-400"
                >
                  {loading
                    ? "Loading leads..."
                    : error
                      ? "Unable to load leads."
                      : "No matching leads found."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div
        className="flex items-center justify-between
        border-t border-slate-100 px-5 py-3"
      >
        <span className="text-xs text-slate-400">
          {loading || error ? "—" : `Showing ${leads.length} leads`}
        </span>

        {recentOnly && (
          <button
            onClick={() => setActivePage("Leads")}
            className="text-xs font-semibold text-violet-600"
          >
            View all leads
            <ArrowUpRight size={13} className="ml-1 inline" />
          </button>
        )}
      </div>
    </section>
  );
}
