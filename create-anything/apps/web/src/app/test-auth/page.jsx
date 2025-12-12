"use client";

import { useState } from "react";
import { CheckCircle, XCircle, Loader, Shield, Users } from "lucide-react";

export default function TestAuthPage() {
  const [testResults, setTestResults] = useState(null);
  const [testing, setTesting] = useState(false);

  const testCredentials = async () => {
    setTesting(true);
    const results = {
      adminTests: [],
      userTests: [],
    };

    // Test Admin Credentials
    const adminCreds = [
      { phone: "0714042946", password: "admin123", role: "Super Admin" },
      { phone: "0712345678", password: "admin123", role: "Moderator" },
    ];

    for (const cred of adminCreds) {
      try {
        const response = await fetch("/api/auth/admin-signin", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            phone: cred.phone,
            password: cred.password,
          }),
        });

        const data = await response.json();

        results.adminTests.push({
          phone: cred.phone,
          role: cred.role,
          success: response.ok,
          message: response.ok ? "✓ Login successful" : data.error,
          admin: data.admin || null,
        });
      } catch (err) {
        results.adminTests.push({
          phone: cred.phone,
          role: cred.role,
          success: false,
          message: err.message,
        });
      }
    }

    // Test User Credentials (if you have user signin endpoint)
    const userCreds = [
      { phone: "0798765432", password: "user123", name: "Test User One" },
      { phone: "0711223344", password: "user123", name: "Test User Two" },
    ];

    for (const cred of userCreds) {
      try {
        const response = await fetch("/api/auth/signin", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            phone: cred.phone,
            password: cred.password,
          }),
        });

        const data = await response.json();

        results.userTests.push({
          phone: cred.phone,
          name: cred.name,
          success: response.ok,
          message: response.ok ? "✓ Login successful" : data.error,
          user: data.user || null,
        });
      } catch (err) {
        results.userTests.push({
          phone: cred.phone,
          name: cred.name,
          success: false,
          message: err.message,
        });
      }
    }

    setTestResults(results);
    setTesting(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">
            Authentication Test Suite
          </h1>
          <p className="text-gray-400">Test admin and user login credentials</p>
        </div>

        <div className="bg-gray-800 rounded-2xl border border-gray-700 p-8 mb-6">
          <button
            onClick={testCredentials}
            disabled={testing}
            className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:from-gray-600 disabled:to-gray-600 text-white font-bold py-3 px-4 rounded-lg transition-all duration-300 flex items-center justify-center gap-2"
          >
            {testing ? (
              <>
                <Loader size={20} className="animate-spin" />
                Testing Credentials...
              </>
            ) : (
              <>Run Authentication Tests</>
            )}
          </button>
        </div>

        {testResults && (
          <div className="space-y-6">
            {/* Admin Test Results */}
            <div className="bg-gray-800 rounded-2xl border border-gray-700 p-6">
              <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
                <Shield className="text-red-400" size={24} />
                Admin Login Tests
              </h2>
              <div className="space-y-3">
                {testResults.adminTests.map((test, idx) => (
                  <div
                    key={idx}
                    className={`p-4 rounded-lg border ${
                      test.success
                        ? "bg-green-900/20 border-green-500/30"
                        : "bg-red-900/20 border-red-500/30"
                    }`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <p className="text-white font-semibold">{test.phone}</p>
                        <p className="text-xs text-gray-400">{test.role}</p>
                      </div>
                      {test.success ? (
                        <CheckCircle className="text-green-400" size={20} />
                      ) : (
                        <XCircle className="text-red-400" size={20} />
                      )}
                    </div>
                    <p
                      className={`text-sm ${
                        test.success ? "text-green-300" : "text-red-300"
                      }`}
                    >
                      {test.message}
                    </p>
                    {test.admin && (
                      <div className="mt-2 bg-gray-900/50 rounded p-2">
                        <p className="text-xs text-gray-400">
                          ID: {test.admin.id} | Phone: {test.admin.phone}
                        </p>
                        <p className="text-xs text-gray-400">
                          Name: {test.admin.fullName || "N/A"}
                        </p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* User Test Results */}
            <div className="bg-gray-800 rounded-2xl border border-gray-700 p-6">
              <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
                <Users className="text-blue-400" size={24} />
                User Login Tests
              </h2>
              <div className="space-y-3">
                {testResults.userTests.map((test, idx) => (
                  <div
                    key={idx}
                    className={`p-4 rounded-lg border ${
                      test.success
                        ? "bg-green-900/20 border-green-500/30"
                        : "bg-red-900/20 border-red-500/30"
                    }`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <p className="text-white font-semibold">{test.phone}</p>
                        <p className="text-xs text-gray-400">{test.name}</p>
                      </div>
                      {test.success ? (
                        <CheckCircle className="text-green-400" size={20} />
                      ) : (
                        <XCircle className="text-red-400" size={20} />
                      )}
                    </div>
                    <p
                      className={`text-sm ${
                        test.success ? "text-green-300" : "text-red-300"
                      }`}
                    >
                      {test.message}
                    </p>
                    {test.user && (
                      <div className="mt-2 bg-gray-900/50 rounded p-2">
                        <p className="text-xs text-gray-400">
                          ID: {test.user.id} | Phone: {test.user.phone}
                        </p>
                        <p className="text-xs text-gray-400">
                          Name: {test.user.fullName || "N/A"}
                        </p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Login Links */}
            <div className="bg-gray-800 rounded-2xl border border-gray-700 p-6">
              <h3 className="text-lg font-bold text-white mb-4">
                Quick Access
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <a
                  href="/admin/login"
                  className="flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-4 rounded-lg transition"
                >
                  <Shield size={20} />
                  Admin Login
                </a>
                <a
                  href="/auth/signin"
                  className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg transition"
                >
                  <Users size={20} />
                  User Login
                </a>
              </div>
            </div>
          </div>
        )}

        {/* Info Box */}
        <div className="mt-6 bg-blue-900/20 border border-blue-500/30 rounded-lg p-4">
          <p className="text-blue-300 text-sm">
            <strong>Note:</strong> If accounts don't exist, visit{" "}
            <a href="/admin/seed-accounts" className="underline font-semibold">
              /admin/seed-accounts
            </a>{" "}
            to create them first.
          </p>
        </div>
      </div>
    </div>
  );
}
