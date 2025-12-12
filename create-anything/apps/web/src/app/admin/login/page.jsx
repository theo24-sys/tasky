"use client";

import { useState } from "react";
import {
  AlertCircle,
  Loader,
  Eye,
  EyeOff,
  ArrowLeft,
  Lock,
  RefreshCw,
  CheckCircle,
} from "lucide-react";
import ProfessionalHeader from "@/components/ProfessionalHeader";

export default function AdminLoginPage() {
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showResetForm, setShowResetForm] = useState(false);
  const [resetPhone, setResetPhone] = useState("");
  const [resetPassword, setResetPassword] = useState("");
  const [resetLoading, setResetLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    if (!phone.trim()) {
      setError("Phone number is required");
      return;
    }

    if (phone.length < 10) {
      setError("Invalid phone number format");
      return;
    }

    if (!password) {
      setError("Password is required");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/auth/admin-signin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Admin login failed");
      }

      // Store the phone number from the API response, not the user input
      // This ensures we use the exact format stored in the database
      localStorage.setItem("adminPhone", data.admin.phone);
      localStorage.setItem("adminId", data.admin.id);
      setSuccessMsg("Admin login successful! Redirecting...");

      setTimeout(() => {
        window.location.href = "/admin/dashboard";
      }, 1000);
    } catch (err) {
      console.error("Error during admin login:", err);
      setError(err.message || "Failed to sign in");
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordReset = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    if (!resetPhone.trim()) {
      setError("Phone number is required");
      return;
    }

    if (resetPassword.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    setResetLoading(true);

    try {
      const response = await fetch("/api/admin/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: resetPhone, newPassword: resetPassword }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Password reset failed");
      }

      setSuccessMsg("Password reset successfully! Try logging in now.");
      setShowResetForm(false);
      setResetPhone("");
      setResetPassword("");
    } catch (err) {
      console.error("Error during password reset:", err);
      setError(err.message || "Failed to reset password");
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900 dark:from-[#0A0A0A] dark:via-[#1A1A2E] dark:to-[#0A0A0A]">
      <ProfessionalHeader isLoggedIn={false} onLogout={() => {}} />

      <div className="flex items-center justify-center px-4 sm:px-6 lg:px-8 py-12 min-h-[calc(100vh-64px)]">
        <div className="w-full max-w-md">
          {/* Back Button */}
          <a
            href="/"
            className="inline-flex items-center gap-2 text-gray-300 hover:text-white font-medium mb-8 transition-colors"
          >
            <ArrowLeft size={20} />
            Back to Home
          </a>

          {/* Card */}
          <div className="bg-gray-800/90 backdrop-blur-xl rounded-2xl border border-gray-700 shadow-2xl p-8 sm:p-10">
            {/* Header */}
            <div className="mb-8">
              <div className="w-12 h-12 bg-gradient-to-br from-red-600 to-orange-600 rounded-xl flex items-center justify-center mb-4">
                <Lock className="text-white" size={24} />
              </div>
              <h1 className="text-3xl font-bold text-white mb-2 font-inter">
                TaskPesa Admin
              </h1>
              <p className="text-gray-400">Authorized administrators only</p>
            </div>

            {/* Warning Alert */}
            <div className="mb-6 p-4 bg-orange-500/20 border border-orange-500/50 rounded-lg flex items-start gap-3">
              <Lock
                className="text-orange-400 flex-shrink-0 mt-0.5"
                size={20}
              />
              <p className="text-orange-300 text-sm">
                This is a restricted access area. Unauthorized access is
                prohibited.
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
              <div className="mb-6 p-4 bg-green-500/20 border border-green-500/50 rounded-lg">
                <p className="text-green-300 text-sm font-semibold">
                  {successMsg}
                </p>
              </div>
            )}

            {!showResetForm ? (
              <>
                {/* Login Form */}
                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Phone Number */}
                  <div>
                    <label className="block text-sm font-semibold text-white mb-2">
                      Admin Phone Number
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) =>
                        setPhone(e.target.value.replace(/\D/g, ""))
                      }
                      placeholder="0714042946"
                      className="w-full px-4 py-3 border border-gray-600 rounded-lg bg-gray-900 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-red-600 focus:border-transparent transition-all"
                      disabled={loading}
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Format: 0712345678 or 254712345678
                    </p>
                  </div>

                  {/* Password */}
                  <div>
                    <label className="block text-sm font-semibold text-white mb-2">
                      Password
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? "text" : "password"}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter your password"
                        className="w-full px-4 py-3 border border-gray-600 rounded-lg bg-gray-900 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-red-600 focus:border-transparent transition-all pr-12"
                        disabled={loading}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-200 transition-colors"
                      >
                        {showPassword ? (
                          <EyeOff size={20} />
                        ) : (
                          <Eye size={20} />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700 disabled:from-gray-600 disabled:to-gray-600 text-white font-bold py-3 px-4 rounded-lg transition-all duration-300 flex items-center justify-center gap-2 mt-8"
                  >
                    {loading ? (
                      <>
                        <Loader size={20} className="animate-spin" />
                        Verifying...
                      </>
                    ) : (
                      <>
                        <Lock size={20} />
                        Admin Login
                      </>
                    )}
                  </button>
                </form>

                {/* Forgot Password Link */}
                <button
                  type="button"
                  onClick={() => setShowResetForm(true)}
                  className="w-full mt-4 text-gray-400 hover:text-gray-200 font-medium py-2 text-sm transition-colors flex items-center justify-center gap-2"
                >
                  <RefreshCw size={16} />
                  Reset Admin Password
                </button>
              </>
            ) : (
              <>
                {/* Password Reset Form */}
                <form onSubmit={handlePasswordReset} className="space-y-6">
                  {/* Phone Number */}
                  <div>
                    <label className="block text-sm font-semibold text-white mb-2">
                      Admin Phone Number
                    </label>
                    <input
                      type="tel"
                      value={resetPhone}
                      onChange={(e) =>
                        setResetPhone(e.target.value.replace(/\D/g, ""))
                      }
                      placeholder="0714042946"
                      className="w-full px-4 py-3 border border-gray-600 rounded-lg bg-gray-900 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-red-600 focus:border-transparent transition-all"
                      disabled={resetLoading}
                    />
                  </div>

                  {/* New Password */}
                  <div>
                    <label className="block text-sm font-semibold text-white mb-2">
                      New Password
                    </label>
                    <input
                      type="password"
                      value={resetPassword}
                      onChange={(e) => setResetPassword(e.target.value)}
                      placeholder="At least 6 characters"
                      className="w-full px-4 py-3 border border-gray-600 rounded-lg bg-gray-900 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-red-600 focus:border-transparent transition-all"
                      disabled={resetLoading}
                    />
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={resetLoading}
                    className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 disabled:from-gray-600 disabled:to-gray-600 text-white font-bold py-3 px-4 rounded-lg transition-all duration-300 flex items-center justify-center gap-2"
                  >
                    {resetLoading ? (
                      <>
                        <Loader size={20} className="animate-spin" />
                        Resetting...
                      </>
                    ) : (
                      <>
                        <RefreshCw size={20} />
                        Reset Password
                      </>
                    )}
                  </button>

                  {/* Back Button */}
                  <button
                    type="button"
                    onClick={() => setShowResetForm(false)}
                    className="w-full text-gray-400 hover:text-gray-200 font-medium py-2 text-sm transition-colors"
                  >
                    Back to Login
                  </button>
                </form>
              </>
            )}

            {/* Divider */}
            <div className="my-8 relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-700"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-gray-800 text-gray-400">
                  First time admin?
                </span>
              </div>
            </div>

            {/* Setup Link */}
            <a
              href="/admin/init-admin"
              className="w-full flex items-center justify-center gap-2 border-2 border-green-600 text-green-400 hover:border-green-400 hover:bg-green-900/20 font-bold py-3 px-4 rounded-lg transition-all duration-300 mb-4"
            >
              <CheckCircle size={20} />
              Initialize Admin Account
            </a>

            {/* User Login Link */}
            <a
              href="/auth/signin"
              className="w-full flex items-center justify-center gap-2 border-2 border-gray-600 text-gray-300 hover:border-gray-400 hover:text-white font-bold py-3 px-4 rounded-lg transition-all duration-300"
            >
              User Login
            </a>

            {/* Security Notice */}
            <div className="mt-6 pt-6 border-t border-gray-700">
              <p className="text-xs text-gray-500 text-center">
                All admin activities are logged and monitored for security
                purposes.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
