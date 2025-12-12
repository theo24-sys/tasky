"use client";

import { useState, useEffect } from "react";
import {
  Loader,
  AlertCircle,
  TrendingUp,
  TrendingDown,
  Activity,
} from "lucide-react";
import Navigation from "@/components/Navigation";

export default function AnalyticsPage() {
  const [admin, setAdmin] = useState(null);
  const [kpis, setKpis] = useState(null);
  const [heatmap, setHeatmap] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [period, setPeriod] = useState("today");
  const [heatmapDays, setHeatmapDays] = useState(7);

  const getAuthHeaders = () => {
    const adminPhone = localStorage.getItem("adminPhone");
    const sessionToken = localStorage.getItem("adminSession") || "temp-session";
    return {
      "Content-Type": "application/json",
      "x-admin-phone": adminPhone,
      "x-admin-session": sessionToken,
    };
  };

  useEffect(() => {
    const loadData = async () => {
      try {
        const adminPhone = localStorage.getItem("adminPhone");
        if (!adminPhone) {
          window.location.href = "/admin/login";
          return;
        }

        setAdmin({ phone: adminPhone });

        // Load KPIs
        const kpiResponse = await fetch(`/api/analytics/kpi?period=${period}`, {
          headers: getAuthHeaders(),
        });
        const kpiData = await kpiResponse.json();
        if (!kpiResponse.ok) throw new Error(kpiData.error);
        setKpis(kpiData);

        // Load Heatmap
        const heatmapResponse = await fetch(
          `/api/analytics/heatmap?days=${heatmapDays}`,
          {
            headers: getAuthHeaders(),
          },
        );
        const heatmapData = await heatmapResponse.json();
        if (!heatmapResponse.ok) throw new Error(heatmapData.error);
        setHeatmap(heatmapData);
      } catch (err) {
        console.error("Error loading analytics:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [period, heatmapDays]);

  const handleLogout = () => {
    localStorage.removeItem("adminPhone");
    window.location.href = "/admin/login";
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader className="animate-spin text-purple-600" size={40} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation
        user={admin}
        isLoggedIn={true}
        onLogout={handleLogout}
        userRole="admin"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900">
            📊 Analytics Dashboard
          </h1>
          <p className="text-gray-600 mt-2">
            Real-time platform metrics and insights
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
            <AlertCircle
              className="text-red-600 flex-shrink-0 mt-0.5"
              size={20}
            />
            <p className="text-red-700 text-sm">{error}</p>
          </div>
        )}

        {/* Period Filter */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <p className="text-sm font-semibold text-gray-700 mb-3">
            Time Period
          </p>
          <div className="flex gap-4 flex-wrap">
            {["today", "week", "month", "all"].map((p) => (
              <button
                key={p}
                onClick={() => setPeriod(p)}
                className={`px-4 py-2 rounded-lg font-semibold transition capitalize ${
                  period === p
                    ? "bg-purple-600 text-white"
                    : "bg-gray-100 text-gray-900 hover:bg-gray-200"
                }`}
              >
                {p === "today" && "📅 Today"}
                {p === "week" && "📅 Last 7 Days"}
                {p === "month" && "📅 Last 30 Days"}
                {p === "all" && "📅 All Time"}
              </button>
            ))}
          </div>
        </div>

        {/* KPI Grid */}
        {kpis && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {/* Tasks Completed */}
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm text-gray-600">Tasks Completed</p>
                  <span className="text-2xl">
                    {kpis.kpis.tasksCompleted.icon}
                  </span>
                </div>
                <p className="text-3xl font-bold text-gray-900">
                  {kpis.kpis.tasksCompleted.value}
                </p>
              </div>

              {/* Active Users */}
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm text-gray-600">Active Users (24h)</p>
                  <span className="text-2xl">{kpis.kpis.activeUsers.icon}</span>
                </div>
                <p className="text-3xl font-bold text-gray-900">
                  {kpis.kpis.activeUsers.value}
                </p>
              </div>

              {/* Platform Revenue */}
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm text-gray-600">Platform Revenue</p>
                  <span className="text-2xl">
                    {kpis.kpis.platformRevenue.icon}
                  </span>
                </div>
                <p className="text-3xl font-bold text-green-600">
                  KES {kpis.kpis.platformRevenue.value.toFixed(2)}
                </p>
              </div>

              {/* Net Profit */}
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm text-gray-600">Net Profit</p>
                  <span className="text-2xl">{kpis.kpis.netProfit.icon}</span>
                </div>
                <p
                  className={`text-3xl font-bold ${kpis.kpis.netProfit.status === "positive" ? "text-green-600" : "text-red-600"}`}
                >
                  KES {kpis.kpis.netProfit.value.toFixed(2)}
                </p>
              </div>
            </div>

            {/* AI Rejection Rate - CRITICAL METRIC */}
            <div
              className={`rounded-lg shadow p-6 mb-8 ${
                kpis.kpis.aiRejectionRate.status === "healthy"
                  ? "bg-green-50 border border-green-200"
                  : kpis.kpis.aiRejectionRate.status === "warning"
                    ? "bg-yellow-50 border border-yellow-200"
                    : "bg-red-50 border border-red-200"
              }`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-semibold text-gray-700 mb-2">
                    🎯 AI Rejection Rate (CRITICAL COMPLIANCE METRIC)
                  </p>
                  <p className="text-5xl font-bold text-gray-900">
                    {kpis.kpis.aiRejectionRate.percentage}
                  </p>
                  <p
                    className={`mt-2 text-sm font-semibold ${
                      kpis.kpis.aiRejectionRate.status === "healthy"
                        ? "text-green-700"
                        : kpis.kpis.aiRejectionRate.status === "warning"
                          ? "text-yellow-700"
                          : "text-red-700"
                    }`}
                  >
                    {kpis.kpis.aiRejectionRate.complianceNote}
                  </p>
                </div>
                <span className="text-6xl">
                  {kpis.kpis.aiRejectionRate.icon}
                </span>
              </div>
            </div>

            {/* Commissions & Pending Withdrawals */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <div className="bg-white rounded-lg shadow p-6">
                <p className="text-sm text-gray-600 mb-4">
                  💰 Commissions Collected
                </p>
                <p className="text-3xl font-bold text-purple-600">
                  KES {kpis.kpis.commissionsCollected.value.toFixed(2)}
                </p>
                <p className="text-xs text-gray-500 mt-2">
                  From {kpis.kpis.commissionsCollected.count} withdrawals
                </p>
              </div>

              <div className="bg-white rounded-lg shadow p-6">
                <p className="text-sm text-gray-600 mb-4">
                  ⏳ Pending Withdrawals (Liability)
                </p>
                <p className="text-3xl font-bold text-orange-600">
                  KES {kpis.kpis.pendingWithdrawals.value.toFixed(2)}
                </p>
                <p className="text-xs text-gray-500 mt-2">
                  {kpis.kpis.pendingWithdrawals.count} requests pending
                </p>
              </div>
            </div>
          </>
        )}

        {/* Activity Heatmap */}
        {heatmap && (
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">
                🔥 Activity Heatmap
              </h2>
              <select
                value={heatmapDays}
                onChange={(e) => setHeatmapDays(parseInt(e.target.value))}
                className="px-4 py-2 border border-gray-300 rounded-lg"
              >
                <option value="7">Last 7 Days</option>
                <option value="14">Last 14 Days</option>
                <option value="30">Last 30 Days</option>
              </select>
            </div>

            {/* Peak Hours */}
            <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-sm font-semibold text-blue-900 mb-2">
                ⏰ Peak Activity Hours
              </p>
              <div className="flex gap-3 flex-wrap">
                {heatmap.insights.peakHours.map((peak, idx) => (
                  <span
                    key={idx}
                    className="px-3 py-1 bg-blue-100 text-blue-900 rounded-full text-xs font-semibold"
                  >
                    {peak.hour} ({peak.activity} actions)
                  </span>
                ))}
              </div>
            </div>

            {/* Maintenance Window */}
            <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
              <p className="text-sm font-semibold text-green-900 mb-2">
                🔧 Recommended Maintenance Window
              </p>
              <div className="flex gap-3 flex-wrap">
                {heatmap.insights.maintenanceWindow.recommendedHours.map(
                  (hour, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1 bg-green-100 text-green-900 rounded-full text-xs font-semibold"
                    >
                      {hour}
                    </span>
                  ),
                )}
              </div>
              <p className="text-xs text-green-700 mt-2">
                {heatmap.insights.maintenanceWindow.reason}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
