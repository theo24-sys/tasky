"use client";

import { useState } from "react";
import {
  AlertCircle,
  Loader,
  CheckCircle,
  Lock,
  ArrowLeft,
} from "lucide-react";
import ProfessionalHeader from "@/components/ProfessionalHeader";

export default function InitAdminPage() {
  const [token, setToken] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [adminCreated, setAdminCreated] = useState(false);

  const handleCreateAdmin = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    if (!token.trim()) {
      setError("Setup token is required");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/admin/setup-credentials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ setupToken: token }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to create admin account");
      }

      setSuccessMsg(
        `✓ Admin account created! Phone: ${data.admin.phone} | Name: ${data.admin.name}`,
      );
      setAdminCreated(true);
      setToken("");

      setTimeout(() => {
        window.location.href = "/admin/login";
      }, 2000);
    } catch (err) {
      console.error("Error creating admin account:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900 dark:from-[#0A0A0A] dark:via-[#1A1A2E] dark:to-[#0A0A0A]">
      <ProfessionalHeader isLoggedIn={false} onLogout={() => {}} />

      <div className="flex items-center justify-center px-4 sm:px-6 lg:px-8 py-12 min-h-[calc(100vh-64px)]">
        <div className="w-full max-w-md">
          {/* Back Button */}
          <a
            href="/admin/login"
            className="inline-flex items-center gap-2 text-gray-300 hover:text-white font-medium mb-8 transition-colors"
          >
            <ArrowLeft size={20} />
            Back to Admin Login
          </a>

          {/* Card */}
          <div className="bg-gray-800/90 backdrop-blur-xl rounded-2xl border border-gray-700 shadow-2xl p-8 sm:p-10">
            {/* Header */}
            <div className="mb-8">
              <div className="w-12 h-12 bg-gradient-to-br from-green-600 to-emerald-600 rounded-xl flex items-center justify-center mb-4">
                <Lock className="text-white" size={24} />
              </div>
              <h1 className="text-3xl font-bold text-white mb-2 font-inter">
                Admin Initialization
              </h1>
              <p className="text-gray-400">Create default admin account</p>
            </div>

            {/* Info Alert */}
            <div className="mb-6 p-4 bg-blue-500/20 border border-blue-500/50 rounded-lg flex items-start gap-3">
              <AlertCircle
                className="text-blue-400 flex-shrink-0 mt-0.5"
                size={20}
              />
              <p className="text-blue-300 text-sm">
                This page initializes the admin account:
                <br />
                <strong>Phone:</strong> 0794339940
                <br />
                <strong>Name:</strong> Timothy Banjo
                <br />
                <strong>Password:</strong> morggy09
              </p>
            </div>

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

            {/* Success Alert */}
            {successMsg && (
              <div className="mb-6 p-4 bg-green-500/20 border border-green-500/50 rounded-lg flex items-start gap-3">
                <CheckCircle
                  className="text-green-400 flex-shrink-0 mt-0.5"
                  size={20}
                />
                <p className="text-green-300 text-sm">{successMsg}</p>
              </div>
            )}

            {!adminCreated ? (
              <form onSubmit={handleCreateAdmin} className="space-y-6">
                {/* Setup Token */}
                <div>
                  <label className="block text-sm font-semibold text-white mb-2">
                    Setup Token
                  </label>
                  <input
                    type="password"
                    value={token}
                    onChange={(e) => setToken(e.target.value)}
                    placeholder="Enter setup token"
                    className="w-full px-4 py-3 border border-gray-600 rounded-lg bg-gray-900 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-green-600 focus:border-transparent transition-all"
                    disabled={loading}
                    required
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Ask your system administrator for the setup token
                  </p>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={loading || !token.trim()}
                  className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 disabled:from-gray-600 disabled:to-gray-600 text-white font-bold py-3 px-4 rounded-lg transition-all duration-300 flex items-center justify-center gap-2 mt-8"
                >
                  {loading ? (
                    <>
                      <Loader size={20} className="animate-spin" />
                      Creating Admin Account...
                    </>
                  ) : (
                    <>
                      <CheckCircle size={20} />
                      Create Admin Account
                    </>
                  )}
                </button>
              </form>
            ) : (
              <div className="text-center py-8">
                <p className="text-green-400 text-sm mb-4">
                  Admin account created successfully!
                </p>
                <p className="text-gray-400 text-sm">
                  Redirecting to admin login...
                </p>
              </div>
            )}

            {/* Security Notice */}
            <div className="mt-6 pt-6 border-t border-gray-700">
              <p className="text-xs text-gray-500 text-center">
                🔒 This is a one-time setup. Keep your admin credentials secure.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
