"use client";

import { useState } from "react";
import {
  AlertCircle,
  Loader,
  Lock,
  ArrowLeft,
  CheckCircle,
} from "lucide-react";
import ProfessionalHeader from "@/components/ProfessionalHeader";

export default function AdminSetupPage() {
  const [phone, setPhone] = useState("");
  const [fullName, setFullName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [step, setStep] = useState(1);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    // Validate inputs
    if (!phone.trim()) {
      setError("Phone number is required");
      return;
    }

    if (phone.length < 10) {
      setError("Invalid phone number format");
      return;
    }

    if (!fullName.trim()) {
      setError("Full name is required");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/admin/setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone,
          fullName,
          password,
          role: "admin",
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Setup failed");
      }

      setSuccessMsg("Admin account created successfully!");
      setTimeout(() => {
        // Store admin credentials
        localStorage.setItem("adminPhone", phone);
        localStorage.setItem("adminId", data.admin.id);
        // Redirect to dashboard
        window.location.href = "/admin/dashboard";
      }, 2000);
    } catch (err) {
      console.error("Error during admin setup:", err);
      setError(err.message || "Failed to create admin account");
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
                <CheckCircle className="text-white" size={24} />
              </div>
              <h1 className="text-3xl font-bold text-white mb-2 font-inter">
                Admin Setup
              </h1>
              <p className="text-gray-400">Create your first admin account</p>
            </div>

            {/* Info Alert */}
            <div className="mb-6 p-4 bg-blue-500/20 border border-blue-500/50 rounded-lg flex items-start gap-3">
              <AlertCircle
                className="text-blue-400 flex-shrink-0 mt-0.5"
                size={20}
              />
              <p className="text-blue-300 text-sm">
                This page allows you to create the first admin account for
                TaskPesa. This setup should only be done once during initial
                deployment.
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

            {/* Setup Form */}
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Full Name */}
              <div>
                <label className="block text-sm font-semibold text-white mb-2">
                  Full Name
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g., Morggy Admin"
                  className="w-full px-4 py-3 border border-gray-600 rounded-lg bg-gray-900 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-green-600 focus:border-transparent transition-all"
                  disabled={loading}
                  required
                />
              </div>

              {/* Phone Number */}
              <div>
                <label className="block text-sm font-semibold text-white mb-2">
                  Admin Phone Number
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                  placeholder="0714042946"
                  className="w-full px-4 py-3 border border-gray-600 rounded-lg bg-gray-900 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-green-600 focus:border-transparent transition-all"
                  disabled={loading}
                  required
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
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full px-4 py-3 border border-gray-600 rounded-lg bg-gray-900 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-green-600 focus:border-transparent transition-all"
                  disabled={loading}
                  required
                />
              </div>

              {/* Confirm Password */}
              <div>
                <label className="block text-sm font-semibold text-white mb-2">
                  Confirm Password
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter your password"
                  className="w-full px-4 py-3 border border-gray-600 rounded-lg bg-gray-900 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-green-600 focus:border-transparent transition-all"
                  disabled={loading}
                  required
                />
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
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

            {/* Security Notice */}
            <div className="mt-6 pt-6 border-t border-gray-700">
              <p className="text-xs text-gray-500 text-center">
                Keep your admin credentials secure. Do not share your phone
                number or password with anyone.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
