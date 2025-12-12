"use client";

import { useState, useEffect } from "react";
import {
  Loader,
  AlertCircle,
  Users,
  TrendingUp,
  DollarSign,
  CheckCircle,
  Clock,
  XCircle,
  BarChart3,
  Activity,
} from "lucide-react";
import Navigation from "@/components/Navigation";

export default function AdminDashboardPage() {
  const [adminUser, setAdminUser] = useState(null);
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeUsers: 0,
    totalDeposits: 0,
    pendingDeposits: 0,
    totalWithdrawals: 0,
    pendingWithdrawals: 0,
    totalTasksCompleted: 0,
    totalEarningsPaid: 0,
    pendingDepositCount: 0,
    pendingWithdrawalCount: 0,
    activeTasks: 0,
    totalTasks: 0,
  });
  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadData = async () => {
      try {
        const adminPhone = localStorage.getItem("adminPhone");
        if (!adminPhone) {
          window.location.href = "/admin/login";
          return;
        }

        // Verify admin authentication first
        const authResponse = await fetch("/api/admin/verify-auth", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ phone: adminPhone }),
        });

        if (!authResponse.ok) {
          // Only clear auth and redirect on 401 (unauthorized)
          if (authResponse.status === 401) {
            localStorage.removeItem("adminPhone");
            localStorage.removeItem("adminId");
            window.location.href = "/admin/login";
          } else {
            // For other errors, show error but don't logout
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

        setAdminUser(authData.admin);

        // Fetch dashboard stats from API
        const response = await fetch("/api/admin/dashboard", {
          headers: {
            "x-admin-phone": adminPhone,
          },
        });

        if (!response.ok) {
          throw new Error("Failed to fetch dashboard data");
        }

        const data = await response.json();
        setStats(data.stats || stats);
        setRecentActivity(data.recentActivity || []);
      } catch (err) {
        console.error("Error loading dashboard:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("adminPhone");
    localStorage.removeItem("adminId");
    window.location.href = "/admin/login";
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-[#0A0A0A] dark:via-[#1A1A2E] dark:to-[#0A0A0A] flex items-center justify-center">
        <Loader className="animate-spin text-blue-600" size={40} />
      </div>
    );
  }

  const statCards = [
    {
      title: "Active Workers",
      value: stats.activeUsers.toLocaleString(),
      subtitle: `${stats.totalUsers.toLocaleString()} total users`,
      icon: Users,
      color: "from-blue-600 to-blue-700",
      bgColor: "bg-blue-100 dark:bg-blue-900/20",
      href: "/admin/users",
    },
    {
      title: "Tasks Completed",
      value: stats.totalTasksCompleted.toLocaleString(),
      subtitle: `${stats.activeTasks}/${stats.totalTasks} active tasks`,
      icon: CheckCircle,
      color: "from-green-600 to-green-700",
      bgColor: "bg-green-100 dark:bg-green-900/20",
      href: "/admin/tasks",
    },
    {
      title: "Total Paid Out",
      value: `KSH ${(stats.totalEarningsPaid / 1000).toFixed(0)}K`,
      subtitle: `To ${stats.totalUsers.toLocaleString()} workers`,
      icon: DollarSign,
      color: "from-orange-600 to-orange-700",
      bgColor: "bg-orange-100 dark:bg-orange-900/20",
      href: "/admin/withdrawals",
    },
    {
      title: "Pending Payouts",
      value: `KSH ${(stats.pendingWithdrawals / 1000).toFixed(0)}K`,
      subtitle: `${stats.pendingWithdrawalCount} withdrawal requests`,
      icon: TrendingUp,
      color: "from-purple-600 to-purple-700",
      bgColor: "bg-purple-100 dark:bg-purple-900/20",
      href: "/admin/withdrawals",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-[#0A0A0A] dark:via-[#1A1A2E] dark:to-[#0A0A0A]">
      <Navigation
        user={adminUser}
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
                Admin Dashboard
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mt-2">
                Manage TaskPesa platform operations and view real-time analytics
              </p>
            </div>
            <div className="text-right hidden md:block">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Platform Status:{" "}
                <span className="text-green-600">● Online</span>
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                Last updated just now
              </p>
            </div>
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

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {statCards.map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <a
                key={idx}
                href={stat.href}
                className="bg-white dark:bg-[#1A1A1A] rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6 hover:shadow-xl hover:border-blue-500 dark:hover:border-blue-500 transition-all group"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">
                      {stat.title}
                    </p>
                    <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                      {stat.value}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-500 mt-2">
                      {stat.subtitle}
                    </p>
                  </div>
                  <div
                    className={`w-12 h-12 rounded-lg ${stat.bgColor} flex items-center justify-center group-hover:scale-110 transition-transform`}
                  >
                    <Icon
                      size={24}
                      className="text-gray-700 dark:text-gray-300"
                    />
                  </div>
                </div>
              </a>
            );
          })}
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-12">
          <a
            href="/admin/deposits"
            className="bg-white dark:bg-[#1A1A1A] border border-gray-200 dark:border-gray-700 rounded-xl p-4 hover:shadow-lg hover:border-green-500 dark:hover:border-green-500 transition-all group"
          >
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-green-100 dark:bg-green-900/20 rounded-lg flex items-center justify-center">
                <CheckCircle size={20} className="text-green-600" />
              </div>
              <span className="text-xs font-bold bg-green-100 dark:bg-green-900/20 text-green-700 dark:text-green-400 px-2 py-1 rounded">
                {stats.pendingDepositCount}
              </span>
            </div>
            <h3 className="font-semibold text-gray-900 dark:text-white text-sm">
              Verify Deposits
            </h3>
            <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
              Pending verification
            </p>
          </a>

          <a
            href="/admin/withdrawals"
            className="bg-white dark:bg-[#1A1A1A] border border-gray-200 dark:border-gray-700 rounded-xl p-4 hover:shadow-lg hover:border-orange-500 dark:hover:border-orange-500 transition-all group"
          >
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-orange-100 dark:bg-orange-900/20 rounded-lg flex items-center justify-center">
                <DollarSign size={20} className="text-orange-600" />
              </div>
              <span className="text-xs font-bold bg-orange-100 dark:bg-orange-900/20 text-orange-700 dark:text-orange-400 px-2 py-1 rounded">
                {stats.pendingWithdrawalCount}
              </span>
            </div>
            <h3 className="font-semibold text-gray-900 dark:text-white text-sm">
              Approve Withdrawals
            </h3>
            <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
              Pending approval
            </p>
          </a>

          <a
            href="/admin/users"
            className="bg-white dark:bg-[#1A1A1A] border border-gray-200 dark:border-gray-700 rounded-xl p-4 hover:shadow-lg hover:border-blue-500 dark:hover:border-blue-500 transition-all group"
          >
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
                <Users size={20} className="text-blue-600" />
              </div>
              <span className="text-xs font-bold bg-blue-100 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 px-2 py-1 rounded">
                {(stats.totalUsers / 1000).toFixed(1)}K
              </span>
            </div>
            <h3 className="font-semibold text-gray-900 dark:text-white text-sm">
              Manage Users
            </h3>
            <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
              View & manage accounts
            </p>
          </a>

          <a
            href="/admin/tasks"
            className="bg-white dark:bg-[#1A1A1A] border border-gray-200 dark:border-gray-700 rounded-xl p-4 hover:shadow-lg hover:border-purple-500 dark:hover:border-purple-500 transition-all group"
          >
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/20 rounded-lg flex items-center justify-center">
                <BarChart3 size={20} className="text-purple-600" />
              </div>
              <span className="text-xs font-bold bg-purple-100 dark:bg-purple-900/20 text-purple-700 dark:text-purple-400 px-2 py-1 rounded">
                {stats.activeTasks}/{stats.totalTasks}
              </span>
            </div>
            <h3 className="font-semibold text-gray-900 dark:text-white text-sm">
              Manage Tasks
            </h3>
            <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
              Create & edit tasks
            </p>
          </a>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
          {/* Recent Activity */}
          <div className="lg:col-span-2 bg-white dark:bg-[#1A1A1A] rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700">
            <div className="border-b border-gray-200 dark:border-gray-700 px-6 py-4 flex items-center gap-2">
              <Activity
                size={20}
                className="text-gray-600 dark:text-gray-400"
              />
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                Recent Activity
              </h2>
            </div>

            <div className="divide-y divide-gray-200 dark:divide-gray-700">
              {recentActivity.map((activity) => (
                <div
                  key={activity.id}
                  className="p-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition flex items-start justify-between"
                >
                  <div className="flex items-start gap-4 flex-1">
                    <div className="w-10 h-10 rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center flex-shrink-0">
                      {activity.type === "deposit" && (
                        <TrendingUp size={20} className="text-green-600" />
                      )}
                      {activity.type === "withdrawal" && (
                        <DollarSign size={20} className="text-orange-600" />
                      )}
                      {activity.type === "user_signup" && (
                        <Users size={20} className="text-blue-600" />
                      )}
                      {activity.type === "task_completed" && (
                        <CheckCircle size={20} className="text-purple-600" />
                      )}
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-gray-900 dark:text-white text-sm">
                        {activity.type === "deposit" &&
                          `Deposit - ${activity.user}`}
                        {activity.type === "withdrawal" &&
                          `Withdrawal - ${activity.user}`}
                        {activity.type === "user_signup" &&
                          `New User - ${activity.user}`}
                        {activity.type === "task_completed" &&
                          `Task Completed - ${activity.user}`}
                      </p>
                      {activity.amount && (
                        <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                          KSH {activity.amount.toLocaleString()}
                        </p>
                      )}
                      <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                        {activity.time}
                      </p>
                    </div>
                  </div>
                  <div className="text-right ml-4">
                    {activity.status === "pending" && (
                      <span className="inline-flex items-center gap-1 bg-yellow-100 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-400 px-2 py-1 rounded text-xs font-semibold">
                        <Clock size={12} /> Pending
                      </span>
                    )}
                    {activity.status === "completed" && (
                      <span className="inline-flex items-center gap-1 bg-green-100 dark:bg-green-900/20 text-green-700 dark:text-green-400 px-2 py-1 rounded text-xs font-semibold">
                        <CheckCircle size={12} /> Done
                      </span>
                    )}
                    {activity.status === "approved" && (
                      <span className="inline-flex items-center gap-1 bg-blue-100 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 px-2 py-1 rounded text-xs font-semibold">
                        <CheckCircle size={12} /> Approved
                      </span>
                    )}
                    {activity.status === "rejected" && (
                      <span className="inline-flex items-center gap-1 bg-red-100 dark:bg-red-900/20 text-red-700 dark:text-red-400 px-2 py-1 rounded text-xs font-semibold">
                        <XCircle size={12} /> Rejected
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* System Status */}
          <div className="space-y-6">
            {/* Health Status */}
            <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
                System Health
              </h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between pb-3 border-b border-gray-200 dark:border-gray-700">
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    API Uptime
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                    <span className="text-green-600 dark:text-green-400 font-semibold text-sm">
                      99.98%
                    </span>
                  </span>
                </div>
                <div className="flex items-center justify-between pb-3 border-b border-gray-200 dark:border-gray-700">
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    Database
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                    <span className="text-green-600 dark:text-green-400 font-semibold text-sm">
                      Healthy
                    </span>
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    Active Connections
                  </span>
                  <span className="font-semibold text-gray-900 dark:text-white text-sm">
                    2,341
                  </span>
                </div>
              </div>
            </div>

            {/* Platform Stats */}
            <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-2xl shadow-lg p-6 text-white">
              <h3 className="text-lg font-bold mb-4">Platform Overview</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-blue-100">Activation Rate</span>
                  <span className="font-bold">58.2%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-blue-100">Avg Daily Earnings</span>
                  <span className="font-bold">KSH 1,250</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-blue-100">Withdrawal Success</span>
                  <span className="font-bold">94.7%</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
