"use client";

import { useState } from "react";
import { Loader, CheckCircle, AlertCircle, Users, Key } from "lucide-react";

export default function SeedAccountsPage() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [setupToken, setSetupToken] = useState("");

  const handleSeed = async () => {
    if (!setupToken.trim()) {
      setError("Setup token is required");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await fetch("/api/admin/seed-test-accounts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ setupToken }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to seed accounts");
      }

      setResult(data);
    } catch (err) {
      console.error("Error seeding accounts:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900 dark:from-[#0A0A0A] dark:via-[#1A1A2E] dark:to-[#0A0A0A] py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Key className="text-white" size={32} />
          </div>
          <h1 className="text-4xl font-bold text-white mb-2">
            Seed Test Accounts
          </h1>
          <p className="text-gray-400">
            Create admin and user test accounts for development
          </p>
        </div>

        {/* Card */}
        <div className="bg-gray-800/90 backdrop-blur-xl rounded-2xl border border-gray-700 shadow-2xl p-8">
          {/* Warning */}
          <div className="mb-6 p-4 bg-orange-500/20 border border-orange-500/50 rounded-lg flex items-start gap-3">
            <AlertCircle
              className="text-orange-400 flex-shrink-0 mt-0.5"
              size={20}
            />
            <div>
              <p className="text-orange-300 text-sm font-semibold mb-1">
                Development Tool
              </p>
              <p className="text-orange-300 text-xs">
                This tool creates or updates test accounts. Use the
                ADMIN_SETUP_TOKEN from your environment variables.
              </p>
            </div>
          </div>

          {/* Setup Token Input */}
          <div className="mb-6">
            <label className="block text-sm font-semibold text-white mb-2">
              Admin Setup Token
            </label>
            <input
              type="text"
              value={setupToken}
              onChange={(e) => setSetupToken(e.target.value)}
              placeholder="Enter your ADMIN_SETUP_TOKEN"
              className="w-full px-4 py-3 border border-gray-600 rounded-lg bg-gray-900 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all"
              disabled={loading}
            />
            <p className="text-xs text-gray-500 mt-1">
              Get this from your environment variables
            </p>
          </div>

          {/* Seed Button */}
          <button
            onClick={handleSeed}
            disabled={loading}
            className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:from-gray-600 disabled:to-gray-600 text-white font-bold py-3 px-4 rounded-lg transition-all duration-300 flex items-center justify-center gap-2 mb-6"
          >
            {loading ? (
              <>
                <Loader size={20} className="animate-spin" />
                Creating Accounts...
              </>
            ) : (
              <>
                <Users size={20} />
                Seed Test Accounts
              </>
            )}
          </button>

          {/* Error Alert */}
          {error && (
            <div className="mb-6 p-4 bg-red-500/20 border border-red-500/50 rounded-lg flex items-start gap-3">
              <AlertCircle
                className="text-red-400 flex-shrink-0 mt-0.5"
                size={20}
              />
              <p className="text-red-300 text-sm">{error}</p>
            </div>
          )}

          {/* Success Result */}
          {result && (
            <div className="space-y-6">
              <div className="p-4 bg-green-500/20 border border-green-500/50 rounded-lg flex items-start gap-3">
                <CheckCircle
                  className="text-green-400 flex-shrink-0 mt-0.5"
                  size={20}
                />
                <div className="flex-1">
                  <p className="text-green-300 text-sm font-semibold mb-1">
                    {result.message}
                  </p>
                  <p className="text-green-300 text-xs">
                    {result.results.admins.length} admin accounts,{" "}
                    {result.results.users.length} user accounts
                  </p>
                </div>
              </div>

              {/* Admin Credentials */}
              <div className="bg-gray-900/50 border border-gray-700 rounded-lg p-6">
                <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                  <Key size={20} className="text-red-400" />
                  Admin Credentials
                </h3>
                <div className="space-y-3">
                  {result.credentials.admins.map((admin, idx) => (
                    <div
                      key={idx}
                      className="bg-gray-800 border border-gray-700 rounded-lg p-4"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <p className="text-white font-semibold">
                            {admin.phone}
                          </p>
                          <p className="text-xs text-gray-400 mt-1">
                            Role: {admin.role}
                          </p>
                        </div>
                        <span className="bg-red-100 dark:bg-red-900/20 text-red-700 dark:text-red-400 px-2 py-1 rounded text-xs font-semibold">
                          Admin
                        </span>
                      </div>
                      <div className="bg-gray-900 rounded px-3 py-2 border border-gray-700">
                        <p className="text-xs text-gray-400">Password:</p>
                        <p className="text-sm font-mono text-green-400">
                          {admin.password}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* User Credentials */}
              <div className="bg-gray-900/50 border border-gray-700 rounded-lg p-6">
                <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                  <Users size={20} className="text-blue-400" />
                  User Credentials
                </h3>
                <div className="space-y-3">
                  {result.credentials.users.map((user, idx) => (
                    <div
                      key={idx}
                      className="bg-gray-800 border border-gray-700 rounded-lg p-4"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <p className="text-white font-semibold">{user.phone}</p>
                        <span className="bg-blue-100 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 px-2 py-1 rounded text-xs font-semibold">
                          User
                        </span>
                      </div>
                      <div className="bg-gray-900 rounded px-3 py-2 border border-gray-700">
                        <p className="text-xs text-gray-400">Password:</p>
                        <p className="text-sm font-mono text-green-400">
                          {user.password}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Errors if any */}
              {result.results.errors.length > 0 && (
                <div className="bg-orange-500/20 border border-orange-500/50 rounded-lg p-4">
                  <p className="text-orange-300 text-sm font-semibold mb-2">
                    Some errors occurred:
                  </p>
                  <ul className="space-y-1">
                    {result.results.errors.map((err, idx) => (
                      <li key={idx} className="text-xs text-orange-300">
                        {err.type}: {err.phone} - {err.error}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* Links */}
          <div className="mt-8 pt-6 border-t border-gray-700 flex gap-4">
            <a
              href="/admin/login"
              className="flex-1 text-center border-2 border-gray-600 text-gray-300 hover:border-gray-400 hover:text-white font-bold py-2 px-4 rounded-lg transition-all duration-300"
            >
              Admin Login
            </a>
            <a
              href="/auth/signin"
              className="flex-1 text-center border-2 border-gray-600 text-gray-300 hover:border-gray-400 hover:text-white font-bold py-2 px-4 rounded-lg transition-all duration-300"
            >
              User Login
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
