"use client";

import { useState, useEffect } from "react";
import Navigation from "@/components/Navigation";
import {
  Sparkles,
  Clock,
  TrendingUp,
  Star,
  AlertCircle,
  Package,
} from "lucide-react";

export default function AvailableTasksPage() {
  const [tasks, setTasks] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [noPackage, setNoPackage] = useState(false);
  const [tasksCompletedToday, setTasksCompletedToday] = useState(0);
  const [userTier, setUserTier] = useState(1);
  const MAX_TASKS_PER_DAY = 200;

  useEffect(() => {
    loadUserAndTasks();
  }, []);

  async function loadUserAndTasks() {
    try {
      setLoading(true);
      setError("");

      // SSR safety check
      if (typeof window === "undefined") return;

      const userPhone = localStorage.getItem("userPhone");
      if (!userPhone) {
        window.location.href = "/auth/signin";
        return;
      }

      // Fetch user profile
      const userRes = await fetch(`/api/users/profile?phone=${userPhone}`);
      if (!userRes.ok) {
        window.location.href = "/auth/signin";
        return;
      }

      const userData = await userRes.json();
      setUser(userData.user);
      setTasksCompletedToday(userData.user.tasksCompletedToday || 0);
      setUserTier(userData.user.qualification_tier || 1);

      // Check if package is activated
      if (!userData.user.accountActivated || !userData.user.activated_at) {
        setNoPackage(true);
        setLoading(false);
        return;
      }

      // ✅ NEW: Fetch available tasks (if package is active, tasks will be there)
      const tasksRes = await fetch(
        `/api/tasks?userId=${userData.user.id}&limit=100`,
      );
      if (!tasksRes.ok) {
        throw new Error("Failed to load tasks");
      }

      const tasksData = await tasksRes.json();

      // If no tasks found but package is active, show message
      if (!tasksData.tasks || tasksData.tasks.length === 0) {
        setNoPackage(true);
        setError(
          "No tasks available yet. Contact support if you just activated your package.",
        );
      }

      setTasks(tasksData.tasks || []);
    } catch (err) {
      console.error("Error loading tasks:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function handleLogout() {
    if (typeof window === "undefined") return;
    localStorage.removeItem("userPhone");
    window.location.href = "/auth/signin";
  }

  function startTask(taskId) {
    if (typeof window === "undefined") return;
    window.location.href = `/task-submit/${taskId}`;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        <Navigation />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-20">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-indigo-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading available tasks...</p>
          </div>
        </div>
      </div>
    );
  }

  if (noPackage) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        <Navigation />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
            <Package className="w-16 h-16 text-orange-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              {error || "No Active Package"}
            </h2>
            <p className="text-gray-600 mb-6">
              Purchase a package to start earning. Tasks are available
              immediately after activation!
            </p>
            <button
              onClick={() => (window.location.href = "/tasks")}
              className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-semibold hover:bg-indigo-700 transition-all"
            >
              View Packages
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <Navigation user={user} isLoggedIn={true} onLogout={handleLogout} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-xl p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Available Tasks
              </h1>
              <p className="text-gray-600 mt-1">
                Fresh tasks daily at 12 AM • Your Tier:{" "}
                <span className="font-semibold text-indigo-600">
                  {userTier}
                </span>
              </p>
              {/* ✅ Show user balance - ONLY task earnings + referrals */}
              {user && (
                <p className="text-sm text-gray-500 mt-2">
                  Available Balance:{" "}
                  <span className="font-bold text-green-600">
                    KES{" "}
                    {(
                      parseFloat(user.balances.taskEarnings || 0) +
                      parseFloat(user.balances.referralBonus || 0)
                    ).toFixed(2)}
                  </span>
                  <span className="text-xs ml-2">
                    (Task Earnings + Referral Bonus)
                  </span>
                </p>
              )}
            </div>
            <Sparkles className="w-12 h-12 text-indigo-600" />
          </div>

          {/* Daily Progress Bar */}
          <div className="bg-gray-100 rounded-xl p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-700">
                Daily Progress
              </span>
              <span className="text-sm font-bold text-indigo-600">
                {tasksCompletedToday} / {MAX_TASKS_PER_DAY}
              </span>
            </div>
            <div className="w-full bg-gray-300 rounded-full h-3">
              <div
                className="bg-indigo-600 h-3 rounded-full transition-all"
                style={{
                  width: `${(tasksCompletedToday / MAX_TASKS_PER_DAY) * 100}%`,
                }}
              ></div>
            </div>
            {tasksCompletedToday >= MAX_TASKS_PER_DAY && (
              <p className="text-sm text-orange-600 mt-2 flex items-center">
                <AlertCircle className="w-4 h-4 mr-1" />
                Daily task limit reached. Reset at 12 AM EAT.
              </p>
            )}
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6">
            <p className="text-red-800">{error}</p>
          </div>
        )}

        {/* Task List */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tasks.map((task) => {
            const isAdminBroadcast = task.isBroadcast;
            const epr =
              task.effectivePayoutRate || task.reward / task.estimatedMinutes;

            return (
              <div
                key={task.id}
                className={`rounded-2xl shadow-lg p-6 transition-all hover:scale-105 ${
                  isAdminBroadcast
                    ? "bg-gradient-to-br from-yellow-400 to-orange-500 text-white"
                    : "bg-gradient-to-br from-blue-500 to-indigo-600 text-white"
                }`}
              >
                {/* Admin Broadcast Badge */}
                {isAdminBroadcast && (
                  <div className="flex items-center gap-2 bg-white/20 backdrop-blur-sm rounded-full px-3 py-1 mb-3 w-fit">
                    <Star className="w-4 h-4" />
                    <span className="text-xs font-bold">SPONSORED</span>
                  </div>
                )}

                <h3 className="text-xl font-bold mb-2">{task.title}</h3>
                <p className="text-sm opacity-90 mb-4 line-clamp-2">
                  {task.description}
                </p>

                {/* Task Stats */}
                <div className="space-y-2 mb-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="opacity-90">Category:</span>
                    <span className="font-semibold">
                      {task.taskCategory || "Testing AI"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-1 opacity-90">
                      <Clock className="w-4 h-4" />
                      Est. Time:
                    </span>
                    <span className="font-semibold">
                      {task.estimatedMinutes || 5} min
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-1 opacity-90">
                      <TrendingUp className="w-4 h-4" />
                      EPR:
                    </span>
                    <span className="font-semibold">
                      KES {epr.toFixed(2)}/min
                    </span>
                  </div>
                </div>

                {/* Reward Display */}
                <div className="bg-white/20 backdrop-blur-sm rounded-xl p-3 mb-4">
                  <div className="text-center">
                    <p className="text-xs opacity-90 mb-1">Reward</p>
                    <p className="text-2xl font-bold">KES {task.reward}</p>
                  </div>
                </div>

                {/* Start Button */}
                <button
                  onClick={() => startTask(task.id)}
                  disabled={tasksCompletedToday >= MAX_TASKS_PER_DAY}
                  className={`w-full py-3 rounded-xl font-bold transition-all ${
                    tasksCompletedToday >= MAX_TASKS_PER_DAY
                      ? "bg-gray-400 cursor-not-allowed"
                      : "bg-white text-indigo-600 hover:bg-gray-100"
                  }`}
                >
                  {tasksCompletedToday >= MAX_TASKS_PER_DAY
                    ? "Daily Limit Reached"
                    : "Start Task →"}
                </button>
              </div>
            );
          })}
        </div>

        {tasks.length === 0 && !loading && !noPackage && (
          <div className="bg-white rounded-2xl shadow-xl p-12 text-center">
            <AlertCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-900 mb-2">
              No Tasks Available
            </h3>
            <p className="text-gray-600">
              Tasks refresh daily at 12 AM EAT. Check back soon!
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
