"use client";

import { useState, useEffect } from "react";
import {
  Loader,
  AlertCircle,
  TrendingUp,
  DollarSign,
  Users,
  Activity,
  PieChart,
  BarChart3,
  Download,
  RefreshCw,
} from "lucide-react";
import Navigation from "@/components/Navigation";

export default function AdminReportsPage() {
  const [admin, setAdmin] = useState(null);
  const [reports, setReports] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadReports = async () => {
    try {
      const adminPhone = localStorage.getItem("adminPhone");
      if (!adminPhone) {
        window.location.href = "/admin/login";
        return;
      }

      // Verify admin authentication
      const authResponse = await fetch("/api/admin/verify-auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: adminPhone }),
      });

      if (!authResponse.ok) {
        if (authResponse.status === 401) {
          localStorage.removeItem("adminPhone");
          localStorage.removeItem("adminId");
          window.location.href = "/admin/login";
        } else {
          throw new Error("Failed to verify admin authentication");
        }
        return;
      }

      const authData = await authResponse.json();

      if (!authData.authenticated) {
        localStorage.removeItem("adminPhone");
        localStorage.removeItem("adminId");
        window.location.href = "/admin/login";
        return;
      }

      setAdmin(authData.admin);

      // Load reports with admin phone header
      const response = await fetch("/api/admin/reports", {
        headers: {
          "x-admin-phone": adminPhone,
        },
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setReports(data.reports);
    } catch (err) {
      console.error("Error loading reports:", err);
      setError(err.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadReports();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("adminPhone");
    localStorage.removeItem("adminId");
    window.location.href = "/admin/login";
  };

  const handleRefresh = () => {
    setRefreshing(true);
    setError("");
    loadReports();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-[#0A0A0A] dark:via-[#1A1A2E] dark:to-[#0A0A0A] flex items-center justify-center">
        <Loader className="animate-spin text-blue-600" size={40} />
      </div>
    );
  }

  if (!admin || !reports) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-[#0A0A0A] dark:via-[#1A1A2E] dark:to-[#0A0A0A]">
        <Navigation isLoggedIn={false} />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 flex items-start gap-3">
            <AlertCircle
              className="text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5"
              size={20}
            />
            <p className="text-red-700 dark:text-red-300">
              {error || "Failed to load reports"}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-[#0A0A0A] dark:via-[#1A1A2E] dark:to-[#0A0A0A]">
      <Navigation
        user={admin}
        isLoggedIn={true}
        onLogout={handleLogout}
        userRole="admin"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="mb-12">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 dark:text-white">
                📊 Analytics & Reports
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mt-2">
                Comprehensive financial and operational analytics
              </p>
            </div>
            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-semibold py-2 px-4 rounded-lg transition"
            >
              <RefreshCw
                size={16}
                className={refreshing ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg flex items-start gap-3">
            <AlertCircle
              className="text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5"
              size={20}
            />
            <p className="text-red-700 dark:text-red-300 text-sm">{error}</p>
          </div>
        )}

        {/* Financial Health Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-green-100 dark:bg-green-900/20 rounded-lg flex items-center justify-center">
                <TrendingUp size={24} className="text-green-600" />
              </div>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">
              Total Revenue
            </p>
            <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
              KSH {reports.revenue.totalDeposits.toLocaleString()}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-500 mt-2">
              From {reports.revenue.depositCount} deposits
            </p>
          </div>

          <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900/20 rounded-lg flex items-center justify-center">
                <DollarSign size={24} className="text-orange-600" />
              </div>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">
              Total Paid Out
            </p>
            <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
              KSH {reports.withdrawals.totalPaidOut.toLocaleString()}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-500 mt-2">
              {reports.withdrawals.withdrawalCount} withdrawals
            </p>
          </div>

          <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/20 rounded-lg flex items-center justify-center">
                <PieChart size={24} className="text-purple-600" />
              </div>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">
              Commission Earned
            </p>
            <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
              KSH {reports.withdrawals.totalCommissions.toLocaleString()}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-500 mt-2">
              Avg: {reports.withdrawals.avgCommissionRate.toFixed(2)}%
            </p>
          </div>

          <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
                <Activity size={24} className="text-blue-600" />
              </div>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">
              Net Profit
            </p>
            <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
              KSH {reports.financial.netProfit.toLocaleString()}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-500 mt-2">
              Margin: {reports.financial.profitMargin.toFixed(2)}%
            </p>
          </div>
        </div>

        {/* Financial Breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          {/* Revenue Breakdown */}
          <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
              <TrendingUp size={20} className="text-green-600" />
              Revenue Breakdown
            </h2>
            <div className="space-y-4">
              <div className="flex justify-between items-center pb-3 border-b border-gray-200 dark:border-gray-700">
                <span className="text-gray-600 dark:text-gray-400">
                  Approved Deposits
                </span>
                <span className="font-bold text-gray-900 dark:text-white">
                  KSH {reports.revenue.totalDeposits.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between items-center pb-3 border-b border-gray-200 dark:border-gray-700">
                <span className="text-gray-600 dark:text-gray-400">
                  Pending Deposits
                </span>
                <span className="font-bold text-yellow-600 dark:text-yellow-400">
                  KSH {reports.revenue.pendingDeposits.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between items-center pb-3 border-b border-gray-200 dark:border-gray-700">
                <span className="text-gray-600 dark:text-gray-400">
                  Avg Deposit Size
                </span>
                <span className="font-bold text-gray-900 dark:text-white">
                  KSH {reports.revenue.avgDepositSize.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600 dark:text-gray-400">
                  Total Deposits
                </span>
                <span className="font-bold text-blue-600 dark:text-blue-400">
                  {reports.revenue.depositCount}
                </span>
              </div>
            </div>
          </div>

          {/* Withdrawal Breakdown */}
          <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
              <DollarSign size={20} className="text-orange-600" />
              Withdrawal Breakdown
            </h2>
            <div className="space-y-4">
              <div className="flex justify-between items-center pb-3 border-b border-gray-200 dark:border-gray-700">
                <span className="text-gray-600 dark:text-gray-400">
                  Total Withdrawals
                </span>
                <span className="font-bold text-gray-900 dark:text-white">
                  KSH {reports.withdrawals.totalWithdrawals.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between items-center pb-3 border-b border-gray-200 dark:border-gray-700">
                <span className="text-gray-600 dark:text-gray-400">
                  Commission Deducted
                </span>
                <span className="font-bold text-purple-600 dark:text-purple-400">
                  KSH {reports.withdrawals.totalCommissions.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between items-center pb-3 border-b border-gray-200 dark:border-gray-700">
                <span className="text-gray-600 dark:text-gray-400">
                  Net Paid Out
                </span>
                <span className="font-bold text-gray-900 dark:text-white">
                  KSH {reports.withdrawals.totalPaidOut.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600 dark:text-gray-400">
                  Pending Withdrawals
                </span>
                <span className="font-bold text-yellow-600 dark:text-yellow-400">
                  KSH {reports.withdrawals.pendingWithdrawals.toLocaleString()}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Platform Statistics */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
          {/* User Statistics */}
          <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
              <Users size={20} className="text-blue-600" />
              Users
            </h2>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-600 dark:text-gray-400 text-sm">
                  Total Users
                </span>
                <span className="font-bold text-gray-900 dark:text-white">
                  {reports.users.totalUsers.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600 dark:text-gray-400 text-sm">
                  Active Users
                </span>
                <span className="font-bold text-green-600 dark:text-green-400">
                  {reports.users.activeUsers.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600 dark:text-gray-400 text-sm">
                  Activation Rate
                </span>
                <span className="font-bold text-blue-600 dark:text-blue-400">
                  {reports.users.activationRate.toFixed(1)}%
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600 dark:text-gray-400 text-sm">
                  User Balances
                </span>
                <span className="font-bold text-gray-900 dark:text-white">
                  KSH {reports.users.totalUserBalances.toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          {/* Task Statistics */}
          <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
              <BarChart3 size={20} className="text-purple-600" />
              Tasks
            </h2>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-600 dark:text-gray-400 text-sm">
                  Total Tasks
                </span>
                <span className="font-bold text-gray-900 dark:text-white">
                  {reports.tasks.totalTasks.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600 dark:text-gray-400 text-sm">
                  Active Tasks
                </span>
                <span className="font-bold text-green-600 dark:text-green-400">
                  {reports.tasks.activeTasks.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600 dark:text-gray-400 text-sm">
                  Total Submissions
                </span>
                <span className="font-bold text-blue-600 dark:text-blue-400">
                  {reports.tasks.totalSubmissions.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600 dark:text-gray-400 text-sm">
                  Avg per Task
                </span>
                <span className="font-bold text-gray-900 dark:text-white">
                  {reports.tasks.avgSubmissionsPerTask.toFixed(1)}
                </span>
              </div>
            </div>
          </div>

          {/* Partner Applications */}
          <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
              <Activity size={20} className="text-orange-600" />
              Partners
            </h2>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-600 dark:text-gray-400 text-sm">
                  Total Applications
                </span>
                <span className="font-bold text-gray-900 dark:text-white">
                  {reports.partners.totalApplications.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600 dark:text-gray-400 text-sm">
                  Pending
                </span>
                <span className="font-bold text-yellow-600 dark:text-yellow-400">
                  {reports.partners.pendingApplications.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600 dark:text-gray-400 text-sm">
                  Approved
                </span>
                <span className="font-bold text-green-600 dark:text-green-400">
                  {reports.partners.approvedApplications.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600 dark:text-gray-400 text-sm">
                  Approval Rate
                </span>
                <span className="font-bold text-blue-600 dark:text-blue-400">
                  {reports.partners.approvalRate.toFixed(1)}%
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Financial Health */}
        <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-2xl shadow-lg p-8 text-white mb-12">
          <h2 className="text-2xl font-bold mb-6">Financial Health Summary</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div>
              <p className="text-blue-100 text-sm mb-2">Gross Profit</p>
              <p className="text-3xl font-bold">
                KSH {reports.financial.grossProfit.toLocaleString()}
              </p>
            </div>
            <div>
              <p className="text-blue-100 text-sm mb-2">Net Profit</p>
              <p className="text-3xl font-bold">
                KSH {reports.financial.netProfit.toLocaleString()}
              </p>
            </div>
            <div>
              <p className="text-blue-100 text-sm mb-2">Total Liabilities</p>
              <p className="text-3xl font-bold">
                KSH {reports.financial.totalLiabilities.toLocaleString()}
              </p>
            </div>
            <div>
              <p className="text-blue-100 text-sm mb-2">Cash Flow</p>
              <p className="text-3xl font-bold">
                KSH {reports.financial.cashFlow.toLocaleString()}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
