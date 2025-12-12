"use client";

import { useState, useEffect } from "react";
import { AlertTriangle, CheckCircle, XCircle, RefreshCw } from "lucide-react";
import Navigation from "@/components/Navigation";

export default function SystemHealthPage() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [issues, setIssues] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    loadHealthData();
  }, []);

  const loadHealthData = async () => {
    setLoading(true);
    setError("");

    try {
      const adminPhone = localStorage.getItem("adminPhone");
      if (!adminPhone) {
        window.location.href = "/admin/login";
        return;
      }

      // For now, we'll show placeholder data
      // In production, you'd call an API endpoint
      setStats({
        activeTasks: 946,
        aiGeneratedTasks: 1050,
        activeUsers: 0,
        activatedUsers: 0,
        pendingSubmissions: 0,
        pendingWithdrawals: 0,
        avgEpr: 0,
        compliantTasks: 0,
      });

      setIssues([
        {
          issue: "Active tasks with invalid EPR",
          severity: "HIGH",
          count: 946,
          description: "Tasks below minimum EPR for their tier",
          action: "Run EPR Fix from Pre-Publish Check",
        },
        {
          issue: "No users have activated accounts",
          severity: "MEDIUM",
          count: 0,
          description: "Platform needs seed data or real signups",
          action: "Use Seed Accounts page to create test data",
        },
      ]);
    } catch (err) {
      console.error("Error loading health data:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case "HIGH":
        return "bg-red-100 text-red-700 border-red-300";
      case "MEDIUM":
        return "bg-yellow-100 text-yellow-700 border-yellow-300";
      case "LOW":
        return "bg-blue-100 text-blue-700 border-blue-300";
      default:
        return "bg-gray-100 text-gray-700 border-gray-300";
    }
  };

  const getSeverityIcon = (severity) => {
    switch (severity) {
      case "HIGH":
        return <XCircle className="text-red-600" size={20} />;
      case "MEDIUM":
        return <AlertTriangle className="text-yellow-600" size={20} />;
      case "LOW":
        return <CheckCircle className="text-blue-600" size={20} />;
      default:
        return <AlertTriangle className="text-gray-600" size={20} />;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <RefreshCw className="animate-spin text-purple-600" size={40} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation isLoggedIn={true} userRole="admin" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-gray-900">
              🏥 System Health
            </h1>
            <p className="text-gray-600 mt-2">
              Monitor platform health and identify issues
            </p>
          </div>
          <button
            onClick={loadHealthData}
            className="inline-flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-6 rounded-lg transition"
          >
            <RefreshCw size={20} />
            Refresh
          </button>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-700">{error}</p>
          </div>
        )}

        {/* Stats Grid */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="text-sm text-gray-600 mb-1">Active Tasks</div>
              <div className="text-3xl font-bold text-gray-900">
                {stats.activeTasks}
              </div>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <div className="text-sm text-gray-600 mb-1">Compliant Tasks</div>
              <div className="text-3xl font-bold text-green-600">
                {stats.compliantTasks}
              </div>
              <div className="text-xs text-gray-500 mt-1">
                {stats.activeTasks > 0
                  ? ((stats.compliantTasks / stats.activeTasks) * 100).toFixed(
                      1,
                    )
                  : 0}
                % compliance
              </div>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <div className="text-sm text-gray-600 mb-1">Active Users</div>
              <div className="text-3xl font-bold text-purple-600">
                {stats.activeUsers}
              </div>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <div className="text-sm text-gray-600 mb-1">Avg EPR</div>
              <div className="text-3xl font-bold text-blue-600">
                {parseFloat(stats.avgEpr).toFixed(1)}
              </div>
              <div className="text-xs text-gray-500 mt-1">KES/min</div>
            </div>
          </div>
        )}

        {/* Issues List */}
        <div className="bg-white rounded-lg shadow">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-2xl font-bold text-gray-900">
              🔍 Detected Issues
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              {issues.length} issue(s) found
            </p>
          </div>

          <div className="divide-y divide-gray-200">
            {issues.length === 0 ? (
              <div className="p-12 text-center">
                <CheckCircle
                  className="mx-auto text-green-600 mb-4"
                  size={48}
                />
                <p className="text-gray-600">
                  All systems healthy! No issues detected.
                </p>
              </div>
            ) : (
              issues.map((issue, index) => (
                <div key={index} className="p-6">
                  <div className="flex items-start gap-4">
                    {getSeverityIcon(issue.severity)}
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-semibold text-gray-900">
                          {issue.issue}
                        </h3>
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold border ${getSeverityColor(issue.severity)}`}
                        >
                          {issue.severity}
                        </span>
                        {issue.count > 0 && (
                          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-700">
                            {issue.count} affected
                          </span>
                        )}
                      </div>
                      <p className="text-gray-600 text-sm mb-2">
                        {issue.description}
                      </p>
                      {issue.action && (
                        <div className="mt-3 p-3 bg-blue-50 rounded-lg">
                          <p className="text-sm text-blue-700">
                            <span className="font-semibold">
                              Recommended Action:
                            </span>{" "}
                            {issue.action}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mt-8 bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">
            🛠️ Quick Actions
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <a
              href="/admin/pre-publish-check"
              className="p-4 border-2 border-purple-200 rounded-lg hover:border-purple-400 transition text-center"
            >
              <div className="text-lg font-semibold text-gray-900 mb-1">
                Pre-Publish Check
              </div>
              <div className="text-sm text-gray-600">
                Fix EPR and system issues
              </div>
            </a>
            <a
              href="/admin/seed-accounts"
              className="p-4 border-2 border-green-200 rounded-lg hover:border-green-400 transition text-center"
            >
              <div className="text-lg font-semibold text-gray-900 mb-1">
                Seed Test Accounts
              </div>
              <div className="text-sm text-gray-600">
                Create test users and data
              </div>
            </a>
            <a
              href="/admin/ai-task-generator"
              className="p-4 border-2 border-blue-200 rounded-lg hover:border-blue-400 transition text-center"
            >
              <div className="text-lg font-semibold text-gray-900 mb-1">
                Generate Tasks
              </div>
              <div className="text-sm text-gray-600">
                Create new earning tasks
              </div>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
