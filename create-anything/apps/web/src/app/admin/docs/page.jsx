"use client";

import { Copy, Check } from "lucide-react";
import { useState } from "react";

export default function AdminDocsPage() {
  const [copied, setCopied] = useState(null);

  const copyToClipboard = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  const credentials = [
    {
      id: 1,
      name: "Primary Admin",
      phone: "0714042946",
      password: "morggy99",
      role: "Admin",
      access: "Full platform access",
    },
    {
      id: 2,
      name: "Moderator",
      phone: "254787654321",
      password: "moderator123",
      role: "Moderator",
      access: "Limited admin features",
    },
    {
      id: 3,
      name: "Support Admin",
      phone: "254712121212",
      password: "support123",
      role: "Support",
      access: "User support features",
    },
  ];

  const stats = [
    { label: "Total Users", value: "612", color: "blue" },
    { label: "Active Workers", value: "487", color: "green" },
    { label: "Available Tasks", value: "32", color: "purple" },
    { label: "Tasks Completed", value: "3,245", color: "pink" },
    { label: "Worker Payouts", value: "KSH 142K", color: "indigo" },
    { label: "Avg Daily Earnings", value: "KSH 1,250", color: "orange" },
  ];

  const features = [
    "User registration & authentication",
    "Phone-based OTP verification",
    "Task browsing & completion",
    "Multiple task package selection",
    "Withdrawal with M-Pesa integration",
    "Earnings management system",
    "Referral bonuses for active workers",
    "Leaderboards & achievements",
    "Real-time notifications",
    "Support tickets system",
    "Admin user management",
    "Task approval & verification",
    "Withdrawal approval & processing",
    "Worker performance tracking",
    "System health monitoring",
    "Analytics & reports",
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-[#0A0A0A] dark:via-[#1A1A2E] dark:to-[#0A0A0A]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="mb-12 text-center">
          <h1 className="text-5xl font-bold text-gray-900 dark:text-white mb-4">
            TaskPesa Admin Documentation
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-400">
            Everything you need to manage the platform
          </p>
        </div>

        {/* Admin Credentials Section */}
        <div className="mb-12">
          <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-8">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">
              🔐 Admin Login Credentials
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {credentials.map((cred) => (
                <div
                  key={cred.id}
                  className="p-6 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-900/10 rounded-xl border border-blue-200 dark:border-blue-800"
                >
                  <h3 className="font-bold text-gray-900 dark:text-white mb-4">
                    {cred.name}
                  </h3>

                  <div className="space-y-3 text-sm">
                    <div>
                      <p className="text-gray-600 dark:text-gray-400">Phone</p>
                      <div className="flex items-center justify-between mt-1">
                        <code className="bg-blue-100 dark:bg-blue-900/30 px-3 py-2 rounded font-mono text-blue-900 dark:text-blue-200">
                          {cred.phone}
                        </code>
                        <button
                          onClick={() =>
                            copyToClipboard(cred.phone, `phone-${cred.id}`)
                          }
                          className="p-1 hover:bg-blue-200 dark:hover:bg-blue-800 rounded transition"
                        >
                          {copied === `phone-${cred.id}` ? (
                            <Check size={16} className="text-green-600" />
                          ) : (
                            <Copy
                              size={16}
                              className="text-gray-600 dark:text-gray-400"
                            />
                          )}
                        </button>
                      </div>
                    </div>

                    <div>
                      <p className="text-gray-600 dark:text-gray-400">
                        Password
                      </p>
                      <div className="flex items-center justify-between mt-1">
                        <code className="bg-blue-100 dark:bg-blue-900/30 px-3 py-2 rounded font-mono text-blue-900 dark:text-blue-200">
                          {cred.password}
                        </code>
                        <button
                          onClick={() =>
                            copyToClipboard(cred.password, `pass-${cred.id}`)
                          }
                          className="p-1 hover:bg-blue-200 dark:hover:bg-blue-800 rounded transition"
                        >
                          {copied === `pass-${cred.id}` ? (
                            <Check size={16} className="text-green-600" />
                          ) : (
                            <Copy
                              size={16}
                              className="text-gray-600 dark:text-gray-400"
                            />
                          )}
                        </button>
                      </div>
                    </div>

                    <div>
                      <p className="text-gray-600 dark:text-gray-400">Role</p>
                      <p className="font-semibold text-gray-900 dark:text-white mt-1">
                        {cred.role}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-blue-200 dark:border-blue-800">
                      <p className="text-xs text-gray-600 dark:text-gray-400">
                        {cred.access}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 p-4 bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-lg">
              <p className="text-sm text-orange-800 dark:text-orange-200">
                <strong>⚠️ Security Note:</strong> Change these passwords
                immediately after deployment to production. These are test
                credentials only.
              </p>
            </div>
          </div>
        </div>

        {/* Platform Stats */}
        <div className="mb-12">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">
            📊 Startup Metrics
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {stats.map((stat, idx) => (
              <div
                key={idx}
                className="bg-white dark:bg-[#1A1A1A] rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6"
              >
                <p className="text-gray-600 dark:text-gray-400 text-sm">
                  {stat.label}
                </p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                  {stat.value}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Features */}
        <div className="mb-12">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">
            ✨ Platform Features
          </h2>

          <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-bold text-gray-900 dark:text-white mb-4">
                  User Features
                </h3>
                <ul className="space-y-2">
                  {features.slice(0, 8).map((feature, idx) => (
                    <li
                      key={idx}
                      className="flex items-center gap-3 text-gray-700 dark:text-gray-300"
                    >
                      <span className="text-green-600">✓</span> {feature}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="font-bold text-gray-900 dark:text-white mb-4">
                  Admin Features
                </h3>
                <ul className="space-y-2">
                  {features.slice(8).map((feature, idx) => (
                    <li
                      key={idx}
                      className="flex items-center gap-3 text-gray-700 dark:text-gray-300"
                    >
                      <span className="text-green-600">✓</span> {feature}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Links */}
        <div className="mb-12">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">
            🔗 Important URLs
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
              <h3 className="font-bold text-gray-900 dark:text-white mb-4">
                User Routes
              </h3>
              <ul className="space-y-2 text-sm">
                {[
                  { label: "Home", url: "/" },
                  { label: "Sign Up", url: "/auth/signup" },
                  { label: "Dashboard", url: "/dashboard" },
                  { label: "Tasks", url: "/tasks" },
                  { label: "Leaderboards", url: "/leaderboards" },
                  { label: "Withdraw", url: "/withdraw" },
                ].map((link, idx) => (
                  <li
                    key={idx}
                    className="flex justify-between text-gray-700 dark:text-gray-300"
                  >
                    <span>{link.label}</span>
                    <code className="bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded text-xs">
                      {link.url}
                    </code>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
              <h3 className="font-bold text-gray-900 dark:text-white mb-4">
                Admin Routes
              </h3>
              <ul className="space-y-2 text-sm">
                {[
                  { label: "Admin Login", url: "/admin/login" },
                  { label: "Admin Dashboard", url: "/admin/dashboard" },
                  { label: "Manage Users", url: "/admin/users" },
                  { label: "Deposits", url: "/admin/deposits" },
                  { label: "Withdrawals", url: "/admin/withdrawals" },
                  { label: "Tasks", url: "/admin/tasks" },
                ].map((link, idx) => (
                  <li
                    key={idx}
                    className="flex justify-between text-gray-700 dark:text-gray-300"
                  >
                    <span>{link.label}</span>
                    <code className="bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded text-xs">
                      {link.url}
                    </code>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Deployment Checklist */}
        <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-8">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">
            ✅ Pre-Launch Checklist
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-bold text-gray-900 dark:text-white mb-4">
                Security
              </h3>
              <ul className="space-y-2">
                {[
                  "Change admin passwords",
                  "Enable HTTPS",
                  "Configure CORS",
                  "Set up rate limiting",
                  "Enable 2FA for admins",
                  "Configure backups",
                ].map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-center gap-3 text-gray-700 dark:text-gray-300"
                  >
                    <input type="checkbox" className="w-4 h-4" /> {item}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-bold text-gray-900 dark:text-white mb-4">
                Configuration
              </h3>
              <ul className="space-y-2">
                {[
                  "Set up M-Pesa API",
                  "Configure email service",
                  "Set withdrawal limits",
                  "Configure commission rates",
                  "Set up monitoring",
                  "Test payment flow",
                ].map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-center gap-3 text-gray-700 dark:text-gray-300"
                  >
                    <input type="checkbox" className="w-4 h-4" /> {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
