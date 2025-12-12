"use client";

import { useState, useEffect } from "react";
import { Loader, AlertCircle, Filter, Download } from "lucide-react";
import Navigation from "@/components/Navigation";

export default function TaskHistoryPage() {
  const [user, setUser] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [stats, setStats] = useState({
    totalTasks: 0,
    completedTasks: 0,
    totalEarnings: 0,
  });

  const itemsPerPage = 20;

  useEffect(() => {
    const loadData = async () => {
      try {
        const userPhone = localStorage.getItem("userPhone");
        if (!userPhone) {
          window.location.href = "/auth/signin";
          return;
        }

        // Load user data
        const userResponse = await fetch(
          `/api/users/profile?phone=${userPhone}`,
        );
        const userData = await userResponse.json();
        if (!userResponse.ok) throw new Error(userData.error);
        setUser(userData.user);

        // Load task history
        const status = filterStatus === "all" ? "" : filterStatus;
        const historyResponse = await fetch(
          `/api/tasks/history?phone=${userPhone}&status=${status}&page=${page}&limit=${itemsPerPage}`,
        );
        const historyData = await historyResponse.json();
        if (!historyResponse.ok) throw new Error(historyData.error);

        setHistory(historyData.history);
        setTotalPages(historyData.pagination.totalPages);

        // Calculate stats
        const stats = {
          totalTasks: historyData.pagination.total,
          completedTasks: historyData.history.filter(
            (h) => h.status === "approved",
          ).length,
          totalEarnings: historyData.history.reduce(
            (sum, h) => sum + (h.rewardAmount || 0),
            0,
          ),
        };
        setStats(stats);
      } catch (err) {
        console.error("Error loading data:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [filterStatus, page]);

  const handleLogout = () => {
    localStorage.removeItem("userPhone");
    window.location.href = "/auth/signin";
  };

  const handleExport = () => {
    // Create CSV
    const headers = ["Date", "Task Title", "Amount", "Status"];
    const rows = history.map((h) => [
      new Date(h.submittedAt).toLocaleDateString(),
      h.taskTitle,
      `KSH ${h.rewardAmount.toFixed(2)}`,
      h.status,
    ]);

    let csv = headers.join(",") + "\n";
    rows.forEach((row) => {
      csv += row.map((cell) => `"${cell}"`).join(",") + "\n";
    });

    // Download
    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `task-history-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white dark:from-[#0A0A0A] dark:via-[#1A1A2E] dark:to-[#0A0A0A] flex items-center justify-center">
        <Loader className="animate-spin text-blue-600" size={40} />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white dark:from-[#0A0A0A] dark:via-[#1A1A2E] dark:to-[#0A0A0A]">
        <Navigation isLoggedIn={false} />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
            <AlertCircle
              className="text-red-600 flex-shrink-0 mt-0.5"
              size={20}
            />
            <p className="text-red-700">Failed to load user data</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white dark:from-[#0A0A0A] dark:via-[#1A1A2E] dark:to-[#0A0A0A]">
      <Navigation user={user} isLoggedIn={true} onLogout={handleLogout} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
            Task History
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            View all your completed tasks and earnings
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
              Total Tasks
            </p>
            <p className="text-3xl font-bold text-gray-900 dark:text-white">
              {stats.totalTasks}
            </p>
          </div>
          <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
              Completed
            </p>
            <p className="text-3xl font-bold text-green-600 dark:text-green-400">
              {stats.completedTasks}
            </p>
          </div>
          <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
              Total Earnings
            </p>
            <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">
              KSH {stats.totalEarnings.toFixed(2)}
            </p>
          </div>
        </div>

        {/* Filters and Actions */}
        <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl shadow-lg p-6 mb-8 border border-gray-200 dark:border-gray-700">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Filter size={20} className="text-gray-600 dark:text-gray-400" />
              <select
                value={filterStatus}
                onChange={(e) => {
                  setFilterStatus(e.target.value);
                  setPage(1);
                }}
                className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-600 focus:border-transparent"
              >
                <option value="all">All Tasks</option>
                <option value="approved">Approved</option>
                <option value="pending">Pending</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>

            <button
              onClick={handleExport}
              className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition"
            >
              <Download size={18} />
              Export CSV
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

        {/* History Table */}
        <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
          {history.length === 0 ? (
            <div className="p-12 text-center">
              <p className="text-gray-600 dark:text-gray-400">
                No tasks found. Start completing tasks to see your history!
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900 dark:text-white">
                      Date
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900 dark:text-white">
                      Task
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900 dark:text-white">
                      Reward
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900 dark:text-white">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {history.map((task) => (
                    <tr
                      key={task.id}
                      className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition"
                    >
                      <td className="px-6 py-4 text-sm text-gray-900 dark:text-white">
                        {new Date(task.submittedAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4">
                        <div>
                          <p className="font-semibold text-gray-900 dark:text-white">
                            {task.taskTitle}
                          </p>
                          <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                            {task.taskDescription}
                          </p>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm font-bold text-green-600 dark:text-green-400">
                        KSH {task.rewardAmount.toFixed(2)}
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <span
                          className={`inline-flex px-3 py-1 rounded-full font-semibold text-xs ${
                            task.status === "approved"
                              ? "bg-green-100 dark:bg-green-900/20 text-green-700 dark:text-green-400"
                              : task.status === "pending"
                                ? "bg-yellow-100 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-400"
                                : "bg-red-100 dark:bg-red-900/20 text-red-700 dark:text-red-400"
                          }`}
                        >
                          {task.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-8 flex items-center justify-center gap-4">
            <button
              onClick={() => setPage(Math.max(1, page - 1))}
              disabled={page === 1}
              className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-900 transition"
            >
              Previous
            </button>

            <div className="text-sm text-gray-600 dark:text-gray-400">
              Page {page} of {totalPages}
            </div>

            <button
              onClick={() => setPage(Math.min(totalPages, page + 1))}
              disabled={page === totalPages}
              className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-900 transition"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
