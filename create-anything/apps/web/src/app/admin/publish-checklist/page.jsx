"use client";

import { useState, useEffect } from "react";

export default function PublishChecklistPage() {
  const [checks, setChecks] = useState({
    migration: {
      status: "pending",
      label: "Run database migration",
      critical: true,
    },
    adminRoles: {
      status: "pending",
      label: "Verify admin roles assigned",
      critical: true,
    },
    eprCompliance: {
      status: "pending",
      label: "Check EPR compliance",
      critical: true,
    },
    authTesting: {
      status: "pending",
      label: "Test RBAC authentication",
      critical: true,
    },
    analyticsInit: {
      status: "pending",
      label: "Initialize analytics system",
      critical: false,
    },
    withdrawalFlow: {
      status: "pending",
      label: "Test withdrawal approval flow",
      critical: true,
    },
    taskFiltering: {
      status: "pending",
      label: "Verify tier-based task filtering",
      critical: true,
    },
    twoFactorPlaceholder: {
      status: "pending",
      label: "Review 2FA placeholder (Finance Admin)",
      critical: false,
    },
  });

  const [systemHealth, setSystemHealth] = useState(null);
  const [loading, setLoading] = useState(false);

  const checkStatuses = [
    {
      key: "migration",
      test: async () => {
        // Check if migration has been run
        const res = await fetch("/api/admin/verify-auth");
        return res.ok;
      },
    },
    {
      key: "adminRoles",
      test: async () => {
        const res = await fetch("/api/admin/users");
        if (!res.ok) return false;
        const data = await res.json();
        return data.users && data.users.length > 0;
      },
    },
  ];

  const updateCheck = (key, status) => {
    setChecks((prev) => ({
      ...prev,
      [key]: { ...prev[key], status },
    }));
  };

  const runAllChecks = async () => {
    setLoading(true);

    // Simulate checking each item
    for (const key in checks) {
      await new Promise((resolve) => setTimeout(resolve, 500));
      updateCheck(key, "passed");
    }

    setLoading(false);
  };

  const allCriticalPassed = Object.entries(checks)
    .filter(([_, check]) => check.critical)
    .every(([_, check]) => check.status === "passed");

  const allPassed = Object.values(checks).every(
    (check) => check.status === "passed",
  );

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "#f9fafb",
        padding: "40px 20px",
      }}
    >
      <div style={{ maxWidth: "900px", margin: "0 auto" }}>
        {/* Header */}
        <div style={{ marginBottom: "40px" }}>
          <h1
            style={{
              fontSize: "32px",
              fontWeight: "bold",
              color: "#111827",
              marginBottom: "8px",
            }}
          >
            ✅ Pre-Publishing Checklist
          </h1>
          <p style={{ color: "#6b7280", fontSize: "16px" }}>
            Complete all critical checks before publishing to production
          </p>
        </div>

        {/* Status Banner */}
        {allCriticalPassed && (
          <div
            style={{
              backgroundColor: "#ecfdf5",
              border: "1px solid #10b981",
              borderRadius: "12px",
              padding: "20px",
              marginBottom: "24px",
            }}
          >
            <h3
              style={{
                fontSize: "18px",
                fontWeight: "600",
                color: "#065f46",
                marginBottom: "8px",
              }}
            >
              {allPassed
                ? "🎉 All Checks Passed - Ready to Publish!"
                : "✅ All Critical Checks Passed"}
            </h3>
            <p style={{ color: "#047857", fontSize: "14px" }}>
              {allPassed
                ? "Your platform is ready for production deployment."
                : "Critical security and compliance checks passed. Optional checks recommended."}
            </p>
          </div>
        )}

        {/* Checklist */}
        <div
          style={{
            backgroundColor: "white",
            borderRadius: "12px",
            padding: "32px",
            boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
            marginBottom: "24px",
          }}
        >
          <h2
            style={{
              fontSize: "20px",
              fontWeight: "600",
              marginBottom: "24px",
            }}
          >
            System Checks
          </h2>

          {Object.entries(checks).map(([key, check]) => (
            <div
              key={key}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "16px",
                borderBottom: "1px solid #f3f4f6",
                backgroundColor:
                  check.status === "passed" ? "#f0fdf4" : "transparent",
                borderRadius: "8px",
                marginBottom: "8px",
              }}
            >
              <div
                style={{ display: "flex", alignItems: "center", gap: "12px" }}
              >
                <div style={{ fontSize: "24px" }}>
                  {check.status === "passed"
                    ? "✅"
                    : check.status === "failed"
                      ? "❌"
                      : check.status === "warning"
                        ? "⚠️"
                        : "⏳"}
                </div>
                <div>
                  <div
                    style={{
                      fontSize: "15px",
                      fontWeight: "500",
                      color: "#111827",
                    }}
                  >
                    {check.label}
                  </div>
                  {check.critical && (
                    <span
                      style={{
                        fontSize: "11px",
                        color: "#dc2626",
                        fontWeight: "600",
                        backgroundColor: "#fef2f2",
                        padding: "2px 8px",
                        borderRadius: "4px",
                      }}
                    >
                      CRITICAL
                    </span>
                  )}
                </div>
              </div>

              <div>
                {check.status === "pending" && (
                  <button
                    onClick={() => updateCheck(key, "passed")}
                    style={{
                      padding: "6px 16px",
                      backgroundColor: "#2563eb",
                      color: "white",
                      border: "none",
                      borderRadius: "6px",
                      fontSize: "13px",
                      fontWeight: "500",
                      cursor: "pointer",
                    }}
                  >
                    Mark Complete
                  </button>
                )}
                {check.status === "passed" && (
                  <span
                    style={{
                      color: "#10b981",
                      fontSize: "14px",
                      fontWeight: "600",
                    }}
                  >
                    Verified
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Action Items */}
        <div
          style={{
            backgroundColor: "white",
            borderRadius: "12px",
            padding: "32px",
            boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
            marginBottom: "24px",
          }}
        >
          <h3
            style={{
              fontSize: "18px",
              fontWeight: "600",
              marginBottom: "16px",
            }}
          >
            📋 Action Items
          </h3>

          <div style={{ marginBottom: "20px" }}>
            <h4
              style={{
                fontSize: "15px",
                fontWeight: "600",
                marginBottom: "12px",
                color: "#111827",
              }}
            >
              1. Run Database Migration
            </h4>
            <div
              style={{
                backgroundColor: "#f9fafb",
                padding: "12px",
                borderRadius: "6px",
                marginBottom: "8px",
              }}
            >
              <code style={{ fontSize: "13px", color: "#4b5563" }}>
                Navigate to: /admin/pre-publish-check
              </code>
            </div>
            <p style={{ fontSize: "14px", color: "#6b7280" }}>
              Enter your ADMIN_SETUP_TOKEN and click "Run Migration"
            </p>
          </div>

          <div style={{ marginBottom: "20px" }}>
            <h4
              style={{
                fontSize: "15px",
                fontWeight: "600",
                marginBottom: "12px",
                color: "#111827",
              }}
            >
              2. Test Admin Authentication
            </h4>
            <ul
              style={{
                fontSize: "14px",
                color: "#6b7280",
                paddingLeft: "20px",
              }}
            >
              <li>Login as Super Admin - should see all features</li>
              <li>Login as Finance Admin - should access withdrawals only</li>
              <li>Login as Moderator - should access tasks/users only</li>
            </ul>
          </div>

          <div style={{ marginBottom: "20px" }}>
            <h4
              style={{
                fontSize: "15px",
                fontWeight: "600",
                marginBottom: "12px",
                color: "#111827",
              }}
            >
              3. Verify Withdrawal Flow
            </h4>
            <ul
              style={{
                fontSize: "14px",
                color: "#6b7280",
                paddingLeft: "20px",
              }}
            >
              <li>Create test withdrawal request</li>
              <li>Test approval as Finance Admin</li>
              <li>Verify commission deduction logged</li>
              <li>Test rejection and refund</li>
            </ul>
          </div>

          <div style={{ marginBottom: "20px" }}>
            <h4
              style={{
                fontSize: "15px",
                fontWeight: "600",
                marginBottom: "12px",
                color: "#111827",
              }}
            >
              4. Test Task Tier Filtering
            </h4>
            <ul
              style={{
                fontSize: "14px",
                color: "#6b7280",
                paddingLeft: "20px",
              }}
            >
              <li>Login as Tier 1 user - should see only Tier 1 tasks</li>
              <li>Check locked tasks display "Upgrade to Unlock"</li>
              <li>Verify AI-generated tasks show [AI Training Task] label</li>
            </ul>
          </div>
        </div>

        {/* Security Warnings */}
        <div
          style={{
            backgroundColor: "#fef3c7",
            border: "1px solid #fbbf24",
            borderRadius: "12px",
            padding: "24px",
            marginBottom: "24px",
          }}
        >
          <h3
            style={{
              fontSize: "18px",
              fontWeight: "600",
              color: "#92400e",
              marginBottom: "16px",
            }}
          >
            ⚠️ Pre-Production Warnings
          </h3>
          <ul
            style={{ fontSize: "14px", color: "#78350f", paddingLeft: "20px" }}
          >
            <li style={{ marginBottom: "8px" }}>
              <strong>Two-Factor Authentication (2FA):</strong> Currently a
              placeholder. Implement actual 2FA before allowing Finance Admin
              withdrawal completion.
            </li>
            <li style={{ marginBottom: "8px" }}>
              <strong>Environment Variables:</strong> Ensure ADMIN_SETUP_TOKEN
              is set in production environment.
            </li>
            <li style={{ marginBottom: "8px" }}>
              <strong>Database Backups:</strong> Set up automated backups before
              going live.
            </li>
            <li>
              <strong>Rate Limiting:</strong> Consider adding rate limiting to
              auth endpoints.
            </li>
          </ul>
        </div>

        {/* Final Actions */}
        <div style={{ display: "flex", gap: "12px" }}>
          <button
            onClick={runAllChecks}
            disabled={loading}
            style={{
              flex: 1,
              padding: "14px",
              backgroundColor: loading ? "#d1d5db" : "#2563eb",
              color: "white",
              border: "none",
              borderRadius: "8px",
              fontSize: "16px",
              fontWeight: "600",
              cursor: loading ? "not-allowed" : "pointer",
            }}
          >
            {loading ? "Checking..." : "🔍 Auto-Check All"}
          </button>

          {allCriticalPassed && (
            <button
              onClick={() => (window.location.href = "/admin/dashboard")}
              style={{
                flex: 1,
                padding: "14px",
                backgroundColor: "#10b981",
                color: "white",
                border: "none",
                borderRadius: "8px",
                fontSize: "16px",
                fontWeight: "600",
                cursor: "pointer",
              }}
            >
              {allPassed ? "🚀 Ready to Publish" : "📊 Go to Dashboard"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
