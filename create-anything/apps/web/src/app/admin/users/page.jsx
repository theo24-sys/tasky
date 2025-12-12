"use client";

import { useState, useEffect } from "react";
import { Loader, AlertCircle, Search, Lock, Unlock, Eye } from "lucide-react";
import Navigation from "@/components/Navigation";

export default function AdminUsersPage() {
  const [admin, setAdmin] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all"); // all, active, suspended
  const [actioningUserId, setActioningUserId] = useState(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        const adminPhone = localStorage.getItem("adminPhone");
        if (!adminPhone) {
          window.location.href = "/admin/login";
          return;
        }

        setAdmin({ phone: adminPhone, role: "admin" });

        // Load users
        const response = await fetch(`/api/admin/users?status=${filterStatus}`);
        const data = await response.json();
        if (!response.ok) throw new Error(data.error);
        setUsers(data.users);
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

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchTerm.trim()) {
      setError("Please enter a search term");
      return;
    }

    setSearching(true);
    setError("");
    try {
      const response = await fetch(`/api/admin/users?search=${searchTerm}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setUsers(data.users);
    } catch (err) {
      console.error("Error searching:", err);
      setError(err.message);
    } finally {
      setSearching(false);
    }
  };

  const handleSuspendUser = async (userId, reason) => {
    if (!reason.trim()) {
      setError("Please provide a suspension reason");
      return;
    }

    setActioningUserId(userId);
    try {
      const adminPhone = localStorage.getItem("adminPhone");
      const response = await fetch("/api/admin/users/suspend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, reason }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error);

      setSuccessMsg("User suspended successfully");
      // Reload users
      const usersResponse = await fetch(
        `/api/admin/users?status=${filterStatus}`,
        {
          headers: {
            "x-admin-phone": adminPhone,
          },
        },
      );
      const usersData = await usersResponse.json();
      setUsers(usersData.users);
    } catch (err) {
      console.error("Error suspending user:", err);
      setError(err.message);
    } finally {
      setActioningUserId(null);
    }
  };

  const handleUnsuspendUser = async (userId) => {
    setActioningUserId(userId);
    try {
      const adminPhone = localStorage.getItem("adminPhone");
      const response = await fetch("/api/admin/users/unsuspend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error);

      setSuccessMsg("User unsuspended successfully");
      // Reload users
      const usersResponse = await fetch(
        `/api/admin/users?status=${filterStatus}`,
        {
          headers: {
            "x-admin-phone": adminPhone,
          },
        },
      );
      const usersData = await usersResponse.json();
      setUsers(usersData.users);
    } catch (err) {
      console.error("Error unsuspending user:", err);
      setError(err.message);
    } finally {
      setActioningUserId(null);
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

  const filteredUsers = users.filter((user) => {
    if (
      searchTerm &&
      !user.phone.includes(searchTerm) &&
      !user.fullName?.toLowerCase().includes(searchTerm.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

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
            👥 User Management
          </h1>
          <p className="text-gray-600 mt-2">
            Manage users, suspend accounts, view details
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

        {successMsg && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
            <p className="text-green-700 text-sm">{successMsg}</p>
          </div>
        )}

        {/* Search & Filter */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <form
            onSubmit={handleSearch}
            className="flex flex-col md:flex-row gap-4"
          >
            <div className="flex-1">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by phone or name..."
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
              />
            </div>
            <button
              type="submit"
              disabled={searching}
              className="bg-purple-600 hover:bg-purple-700 disabled:bg-gray-400 text-white font-semibold py-2 px-6 rounded-lg transition flex items-center gap-2"
            >
              {searching ? (
                <Loader size={16} className="animate-spin" />
              ) : (
                <Search size={16} />
              )}
              Search
            </button>
          </form>

          <div className="flex gap-4 mt-4">
            <button
              onClick={() => setFilterStatus("all")}
              className={`px-4 py-2 rounded-lg font-semibold transition ${
                filterStatus === "all"
                  ? "bg-purple-600 text-white"
                  : "bg-gray-100 text-gray-900 hover:bg-gray-200"
              }`}
            >
              All Users
            </button>
            <button
              onClick={() => setFilterStatus("active")}
              className={`px-4 py-2 rounded-lg font-semibold transition ${
                filterStatus === "active"
                  ? "bg-purple-600 text-white"
                  : "bg-gray-100 text-gray-900 hover:bg-gray-200"
              }`}
            >
              Active
            </button>
            <button
              onClick={() => setFilterStatus("suspended")}
              className={`px-4 py-2 rounded-lg font-semibold transition ${
                filterStatus === "suspended"
                  ? "bg-purple-600 text-white"
                  : "bg-gray-100 text-gray-900 hover:bg-gray-200"
              }`}
            >
              Suspended
            </button>
          </div>
        </div>

        {/* Users Table */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          {filteredUsers.length === 0 ? (
            <div className="p-12 text-center">
              <p className="text-gray-600">No users found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                      Name
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                      Phone
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                      Balance
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                      Activated
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredUsers.map((user) => (
                    <tr key={user.id} className="hover:bg-gray-50 transition">
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">
                        {user.fullName || "N/A"}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600 font-mono">
                        {user.phone}
                      </td>
                      <td className="px-6 py-4 text-sm font-semibold text-gray-900">
                        KSH {(user.mainBalance || 0).toFixed(2)}
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <span
                          className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                            user.isSuspended
                              ? "bg-red-100 text-red-700"
                              : "bg-green-100 text-green-700"
                          }`}
                        >
                          {user.isSuspended ? "🚫 Suspended" : "✓ Active"}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <span
                          className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                            user.accountActivated
                              ? "bg-green-100 text-green-700"
                              : "bg-yellow-100 text-yellow-700"
                          }`}
                        >
                          {user.accountActivated ? "✓ Yes" : "⏳ No"}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm">
                        {user.isSuspended ? (
                          <button
                            onClick={() => handleUnsuspendUser(user.id)}
                            disabled={actioningUserId === user.id}
                            className="inline-flex items-center gap-2 px-3 py-1 rounded bg-green-100 text-green-700 hover:bg-green-200 font-semibold text-xs transition disabled:opacity-50"
                          >
                            {actioningUserId === user.id ? (
                              <Loader size={14} className="animate-spin" />
                            ) : (
                              <Unlock size={14} />
                            )}
                            Unsuspend
                          </button>
                        ) : (
                          <button
                            onClick={() => {
                              const reason = prompt("Enter suspension reason:");
                              if (reason) handleSuspendUser(user.id, reason);
                            }}
                            disabled={actioningUserId === user.id}
                            className="inline-flex items-center gap-2 px-3 py-1 rounded bg-red-100 text-red-700 hover:bg-red-200 font-semibold text-xs transition disabled:opacity-50"
                          >
                            {actioningUserId === user.id ? (
                              <Loader size={14} className="animate-spin" />
                            ) : (
                              <Lock size={14} />
                            )}
                            Suspend
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-sm text-blue-800">
            <span className="font-semibold">Total Users:</span>{" "}
            {filteredUsers.length}
          </p>
        </div>
      </div>
    </div>
  );
}
