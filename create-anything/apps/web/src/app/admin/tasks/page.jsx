"use client";

import { useState, useEffect } from "react";
import { Loader, AlertCircle, Plus, Edit2, Trash2, Eye } from "lucide-react";
import Navigation from "@/components/Navigation";

export default function AdminTasksPage() {
  const [admin, setAdmin] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [filterStatus, setFilterStatus] = useState("all"); // all, active, inactive
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [deletingTaskId, setDeletingTaskId] = useState(null);

  // Form state
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    taskType: "survey",
    reward: "",
    instructions: "",
    verificationMethod: "manual",
    dailyLimit: "",
  });

  useEffect(() => {
    const loadData = async () => {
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

        // Load tasks
        const response = await fetch(
          `/api/admin/tasks?status=${filterStatus}`,
          {
            headers: {
              "x-admin-phone": adminPhone,
            },
          },
        );
        const data = await response.json();
        if (!response.ok) throw new Error(data.error);
        setTasks(data.tasks);
      } catch (err) {
        console.error("Error loading data:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [filterStatus]);

  const handleLogout = () => {
    localStorage.removeItem("adminPhone");
    window.location.href = "/admin/login";
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const response = await fetch("/api/admin/tasks/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          reward: parseFloat(formData.reward),
          dailyLimit: formData.dailyLimit
            ? parseInt(formData.dailyLimit)
            : null,
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error);

      setSuccessMsg("Task created successfully!");
      setFormData({
        title: "",
        description: "",
        taskType: "survey",
        reward: "",
        instructions: "",
        verificationMethod: "manual",
        dailyLimit: "",
      });
      setShowCreateForm(false);

      // Reload tasks
      const tasksResponse = await fetch(
        `/api/admin/tasks?status=${filterStatus}`,
      );
      const tasksData = await tasksResponse.json();
      setTasks(tasksData.tasks);
    } catch (err) {
      console.error("Error creating task:", err);
      setError(err.message);
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm("Are you sure? This action cannot be undone.")) return;

    setDeletingTaskId(taskId);
    setError("");
    try {
      const response = await fetch("/api/admin/tasks/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ taskId }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error);

      setSuccessMsg("Task deleted successfully");
      // Reload tasks
      const tasksResponse = await fetch(
        `/api/admin/tasks?status=${filterStatus}`,
      );
      const tasksData = await tasksResponse.json();
      setTasks(tasksData.tasks);
    } catch (err) {
      console.error("Error deleting task:", err);
      setError(err.message);
    } finally {
      setDeletingTaskId(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader className="animate-spin text-purple-600" size={40} />
      </div>
    );
  }

  if (!admin) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation isLoggedIn={false} />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
            <AlertCircle
              className="text-red-600 flex-shrink-0 mt-0.5"
              size={20}
            />
            <p className="text-red-700">Failed to load admin data</p>
          </div>
        </div>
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
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-gray-900">
              📋 Task Management
            </h1>
            <p className="text-gray-600 mt-2">
              Create, edit, and manage earning tasks
            </p>
          </div>
          <button
            onClick={() => setShowCreateForm(!showCreateForm)}
            className="inline-flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-6 rounded-lg transition"
          >
            <Plus size={20} />
            Create Task
          </button>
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

        {successMsg && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
            <p className="text-green-700 text-sm">{successMsg}</p>
          </div>
        )}

        {/* Create Task Form */}
        {showCreateForm && (
          <div className="bg-white rounded-lg shadow p-6 mb-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Create New Task
            </h2>
            <form onSubmit={handleCreateTask} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Title
                  </label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) =>
                      setFormData({ ...formData, title: e.target.value })
                    }
                    placeholder="Task title"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Reward (KSH)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.reward}
                    onChange={(e) =>
                      setFormData({ ...formData, reward: e.target.value })
                    }
                    placeholder="100.00"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  placeholder="Task description"
                  rows="3"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Instructions
                </label>
                <textarea
                  value={formData.instructions}
                  onChange={(e) =>
                    setFormData({ ...formData, instructions: e.target.value })
                  }
                  placeholder="How to complete the task"
                  rows="2"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Task Type
                  </label>
                  <select
                    value={formData.taskType}
                    onChange={(e) =>
                      setFormData({ ...formData, taskType: e.target.value })
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
                  >
                    <option value="survey">Survey</option>
                    <option value="review">Review</option>
                    <option value="signup">Sign Up</option>
                    <option value="download">Download</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Verification
                  </label>
                  <select
                    value={formData.verificationMethod}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        verificationMethod: e.target.value,
                      })
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
                  >
                    <option value="manual">Manual</option>
                    <option value="automatic">Automatic</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Daily Limit (Optional)
                  </label>
                  <input
                    type="number"
                    value={formData.dailyLimit}
                    onChange={(e) =>
                      setFormData({ ...formData, dailyLimit: e.target.value })
                    }
                    placeholder="No limit"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
                  />
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                <button
                  type="submit"
                  className="flex-1 bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded-lg transition"
                >
                  Create Task
                </button>
                <button
                  type="button"
                  onClick={() => setShowCreateForm(false)}
                  className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-900 font-bold py-2 px-4 rounded-lg transition"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Filter Tabs */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="flex gap-4">
            {["all", "active", "inactive"].map((status) => (
              <button
                key={status}
                onClick={() => setFilterStatus(status)}
                className={`px-4 py-2 rounded-lg font-semibold transition capitalize ${
                  filterStatus === status
                    ? "bg-purple-600 text-white"
                    : "bg-gray-100 text-gray-900 hover:bg-gray-200"
                }`}
              >
                {status === "all" && "All Tasks"}
                {status === "active" && "✓ Active"}
                {status === "inactive" && "✗ Inactive"}
              </button>
            ))}
          </div>
          <p className="text-sm text-gray-600 mt-4">
            Total tasks: <span className="font-bold">{tasks.length}</span>
          </p>
        </div>

        {/* Tasks Grid */}
        <div className="space-y-4">
          {tasks.length === 0 ? (
            <div className="bg-white rounded-lg shadow p-12 text-center">
              <p className="text-gray-600">No tasks to display</p>
            </div>
          ) : (
            tasks.map((task) => (
              <div
                key={task.id}
                className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition border-l-4 border-purple-600"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-xl font-bold text-gray-900">
                        {task.title}
                      </h3>
                      <span
                        className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                          task.isActive
                            ? "bg-green-100 text-green-700"
                            : "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {task.isActive ? "✓ Active" : "✗ Inactive"}
                      </span>
                    </div>

                    <p className="text-gray-600 mb-3">{task.description}</p>

                    <div className="flex flex-wrap gap-6 text-sm mb-3">
                      <div>
                        <p className="text-gray-600">Reward</p>
                        <p className="font-bold text-green-600">
                          KSH {(task.reward || 0).toFixed(2)}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-600">Type</p>
                        <p className="font-bold text-gray-900 capitalize">
                          {task.taskType}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-600">Submissions</p>
                        <p className="font-bold text-gray-900">
                          {task.totalSubmissions || 0}
                        </p>
                      </div>
                      {task.dailyLimit && (
                        <div>
                          <p className="text-gray-600">Daily Limit</p>
                          <p className="font-bold text-gray-900">
                            {task.dailyLimit}
                          </p>
                        </div>
                      )}
                    </div>

                    {task.instructions && (
                      <div className="mb-3 p-3 bg-gray-50 rounded text-sm">
                        <p className="text-gray-700">
                          <span className="font-semibold">Instructions:</span>{" "}
                          {task.instructions}
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="flex gap-2 ml-4 flex-shrink-0">
                    <button
                      disabled={editingTaskId === task.id}
                      className="inline-flex items-center gap-2 px-3 py-2 rounded bg-blue-100 text-blue-700 hover:bg-blue-200 font-semibold text-sm transition disabled:opacity-50"
                    >
                      <Edit2 size={16} />
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeleteTask(task.id)}
                      disabled={deletingTaskId === task.id}
                      className="inline-flex items-center gap-2 px-3 py-2 rounded bg-red-100 text-red-700 hover:bg-red-200 font-semibold text-sm transition disabled:opacity-50"
                    >
                      {deletingTaskId === task.id ? (
                        <Loader size={16} className="animate-spin" />
                      ) : (
                        <Trash2 size={16} />
                      )}
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
