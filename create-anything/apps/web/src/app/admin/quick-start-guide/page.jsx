"use client";

export default function QuickStartGuidePage() {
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
              fontSize: "36px",
              fontWeight: "bold",
              color: "#111827",
              marginBottom: "12px",
            }}
          >
            🚀 Quick Start Guide
          </h1>
          <p style={{ color: "#6b7280", fontSize: "18px" }}>
            Get your earning platform ready for production in 5 steps
          </p>
        </div>

        {/* Step 1 */}
        <div
          style={{
            backgroundColor: "white",
            borderRadius: "12px",
            padding: "32px",
            boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
            marginBottom: "24px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "16px",
              marginBottom: "20px",
            }}
          >
            <div
              style={{
                width: "48px",
                height: "48px",
                borderRadius: "50%",
                backgroundColor: "#2563eb",
                color: "white",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "24px",
                fontWeight: "bold",
              }}
            >
              1
            </div>
            <h2
              style={{ fontSize: "24px", fontWeight: "600", color: "#111827" }}
            >
              Run Database Migration
            </h2>
          </div>

          <p style={{ color: "#6b7280", marginBottom: "16px" }}>
            This sets up admin roles, calculates EPR compliance, and prepares
            your system for production.
          </p>

          <div
            style={{
              backgroundColor: "#f3f4f6",
              padding: "16px",
              borderRadius: "8px",
              marginBottom: "16px",
            }}
          >
            <p
              style={{
                fontSize: "14px",
                fontWeight: "600",
                marginBottom: "8px",
              }}
            >
              Steps:
            </p>
            <ol
              style={{
                paddingLeft: "20px",
                color: "#4b5563",
                fontSize: "14px",
              }}
            >
              <li>
                Navigate to <code>/admin/pre-publish-check</code>
              </li>
              <li>
                Enter your <code>ADMIN_SETUP_TOKEN</code>
              </li>
              <li>Click "Run Migration"</li>
              <li>Review the migration log for any warnings</li>
            </ol>
          </div>

          <a
            href="/admin/pre-publish-check"
            style={{
              display: "inline-block",
              padding: "10px 20px",
              backgroundColor: "#2563eb",
              color: "white",
              borderRadius: "6px",
              textDecoration: "none",
              fontSize: "14px",
              fontWeight: "600",
            }}
          >
            Go to Migration Page →
          </a>
        </div>

        {/* Step 2 */}
        <div
          style={{
            backgroundColor: "white",
            borderRadius: "12px",
            padding: "32px",
            boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
            marginBottom: "24px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "16px",
              marginBottom: "20px",
            }}
          >
            <div
              style={{
                width: "48px",
                height: "48px",
                borderRadius: "50%",
                backgroundColor: "#10b981",
                color: "white",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "24px",
                fontWeight: "bold",
              }}
            >
              2
            </div>
            <h2
              style={{ fontSize: "24px", fontWeight: "600", color: "#111827" }}
            >
              Verify Admin Roles
            </h2>
          </div>

          <p style={{ color: "#6b7280", marginBottom: "16px" }}>
            Ensure all admin accounts have the correct permissions.
          </p>

          <div
            style={{
              backgroundColor: "#f3f4f6",
              padding: "16px",
              borderRadius: "8px",
              marginBottom: "16px",
            }}
          >
            <p
              style={{
                fontSize: "14px",
                fontWeight: "600",
                marginBottom: "12px",
              }}
            >
              Admin Role Types:
            </p>
            <div style={{ marginBottom: "12px" }}>
              <div
                style={{
                  fontSize: "14px",
                  fontWeight: "600",
                  color: "#2563eb",
                }}
              >
                Super Admin
              </div>
              <div style={{ fontSize: "13px", color: "#6b7280" }}>
                Full access to all features including user management, task
                creation, and withdrawals
              </div>
            </div>
            <div style={{ marginBottom: "12px" }}>
              <div
                style={{
                  fontSize: "14px",
                  fontWeight: "600",
                  color: "#f59e0b",
                }}
              >
                Finance Admin
              </div>
              <div style={{ fontSize: "13px", color: "#6b7280" }}>
                Access to withdrawal approval, rejection, and completion
                (requires 2FA in production)
              </div>
            </div>
            <div>
              <div
                style={{
                  fontSize: "14px",
                  fontWeight: "600",
                  color: "#6b7280",
                }}
              >
                Moderator
              </div>
              <div style={{ fontSize: "13px", color: "#6b7280" }}>
                Access to task management and user verification only
              </div>
            </div>
          </div>

          <a
            href="/admin/users"
            style={{
              display: "inline-block",
              padding: "10px 20px",
              backgroundColor: "#10b981",
              color: "white",
              borderRadius: "6px",
              textDecoration: "none",
              fontSize: "14px",
              fontWeight: "600",
            }}
          >
            View Admin Users →
          </a>
        </div>

        {/* Step 3 */}
        <div
          style={{
            backgroundColor: "white",
            borderRadius: "12px",
            padding: "32px",
            boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
            marginBottom: "24px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "16px",
              marginBottom: "20px",
            }}
          >
            <div
              style={{
                width: "48px",
                height: "48px",
                borderRadius: "50%",
                backgroundColor: "#f59e0b",
                color: "white",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "24px",
                fontWeight: "bold",
              }}
            >
              3
            </div>
            <h2
              style={{ fontSize: "24px", fontWeight: "600", color: "#111827" }}
            >
              Review EPR Compliance
            </h2>
          </div>

          <p style={{ color: "#6b7280", marginBottom: "16px" }}>
            Check that all tasks meet the minimum Effective Payout Rate (EPR)
            for their tier.
          </p>

          <div
            style={{
              backgroundColor: "#fef3c7",
              border: "1px solid #fbbf24",
              padding: "16px",
              borderRadius: "8px",
              marginBottom: "16px",
            }}
          >
            <p
              style={{
                fontSize: "14px",
                fontWeight: "600",
                color: "#92400e",
                marginBottom: "12px",
              }}
            >
              Minimum EPR by Tier:
            </p>
            <ul
              style={{
                paddingLeft: "20px",
                color: "#78350f",
                fontSize: "14px",
              }}
            >
              <li>
                <strong>Tier 1 (General Pool):</strong> 3.0 KES/minute
              </li>
              <li>
                <strong>Tier 2 (Qualified Pool):</strong> 9.0 KES/minute (3x
                Tier 1)
              </li>
              <li>
                <strong>Tier 3 (Expert Pool):</strong> 18.0 KES/minute (6x Tier
                1)
              </li>
            </ul>
          </div>

          <a
            href="/admin/tasks"
            style={{
              display: "inline-block",
              padding: "10px 20px",
              backgroundColor: "#f59e0b",
              color: "white",
              borderRadius: "6px",
              textDecoration: "none",
              fontSize: "14px",
              fontWeight: "600",
            }}
          >
            Review Tasks →
          </a>
        </div>

        {/* Step 4 */}
        <div
          style={{
            backgroundColor: "white",
            borderRadius: "12px",
            padding: "32px",
            boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
            marginBottom: "24px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "16px",
              marginBottom: "20px",
            }}
          >
            <div
              style={{
                width: "48px",
                height: "48px",
                borderRadius: "50%",
                backgroundColor: "#8b5cf6",
                color: "white",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "24px",
                fontWeight: "bold",
              }}
            >
              4
            </div>
            <h2
              style={{ fontSize: "24px", fontWeight: "600", color: "#111827" }}
            >
              Test Critical Workflows
            </h2>
          </div>

          <p style={{ color: "#6b7280", marginBottom: "16px" }}>
            Test key user flows to ensure everything works correctly.
          </p>

          <div
            style={{
              backgroundColor: "#f3f4f6",
              padding: "16px",
              borderRadius: "8px",
              marginBottom: "16px",
            }}
          >
            <p
              style={{
                fontSize: "14px",
                fontWeight: "600",
                marginBottom: "12px",
              }}
            >
              Test These Workflows:
            </p>
            <ul
              style={{
                paddingLeft: "20px",
                color: "#4b5563",
                fontSize: "14px",
              }}
            >
              <li style={{ marginBottom: "6px" }}>
                ✅ User registration and OTP verification
              </li>
              <li style={{ marginBottom: "6px" }}>
                ✅ Deposit submission and admin approval
              </li>
              <li style={{ marginBottom: "6px" }}>
                ✅ Task submission and approval
              </li>
              <li style={{ marginBottom: "6px" }}>
                ✅ Withdrawal request, approval, and completion
              </li>
              <li style={{ marginBottom: "6px" }}>
                ✅ Tier-based task filtering (users only see their tier)
              </li>
              <li>✅ Admin role permissions (Finance Admin vs Moderator)</li>
            </ul>
          </div>
        </div>

        {/* Step 5 */}
        <div
          style={{
            backgroundColor: "white",
            borderRadius: "12px",
            padding: "32px",
            boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
            marginBottom: "24px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "16px",
              marginBottom: "20px",
            }}
          >
            <div
              style={{
                width: "48px",
                height: "48px",
                borderRadius: "50%",
                backgroundColor: "#ec4899",
                color: "white",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "24px",
                fontWeight: "bold",
              }}
            >
              5
            </div>
            <h2
              style={{ fontSize: "24px", fontWeight: "600", color: "#111827" }}
            >
              Review Security Checklist
            </h2>
          </div>

          <p style={{ color: "#6b7280", marginBottom: "16px" }}>
            Final security review before going live.
          </p>

          <div
            style={{
              backgroundColor: "#fef2f2",
              border: "1px solid #fecaca",
              padding: "16px",
              borderRadius: "8px",
              marginBottom: "16px",
            }}
          >
            <p
              style={{
                fontSize: "14px",
                fontWeight: "600",
                color: "#dc2626",
                marginBottom: "12px",
              }}
            >
              Security Checklist:
            </p>
            <ul
              style={{
                paddingLeft: "20px",
                color: "#7f1d1d",
                fontSize: "14px",
              }}
            >
              <li style={{ marginBottom: "6px" }}>
                ⚠️ Implement actual 2FA for Finance Admin (currently placeholder)
              </li>
              <li style={{ marginBottom: "6px" }}>⚠️ Set up database backups</li>
              <li style={{ marginBottom: "6px" }}>
                ⚠️ Enable rate limiting on auth endpoints
              </li>
              <li style={{ marginBottom: "6px" }}>
                ⚠️ Review and rotate ADMIN_SETUP_TOKEN
              </li>
              <li>⚠️ Test unauthorized access scenarios</li>
            </ul>
          </div>

          <a
            href="/admin/publish-checklist"
            style={{
              display: "inline-block",
              padding: "10px 20px",
              backgroundColor: "#ec4899",
              color: "white",
              borderRadius: "6px",
              textDecoration: "none",
              fontSize: "14px",
              fontWeight: "600",
            }}
          >
            View Full Checklist →
          </a>
        </div>

        {/* Final CTA */}
        <div
          style={{
            backgroundColor: "#1f2937",
            borderRadius: "12px",
            padding: "32px",
            textAlign: "center",
          }}
        >
          <h3
            style={{
              fontSize: "24px",
              fontWeight: "bold",
              color: "white",
              marginBottom: "12px",
            }}
          >
            Ready to Publish?
          </h3>
          <p style={{ color: "#d1d5db", marginBottom: "24px" }}>
            Once all steps are complete, your platform is ready for production
            deployment.
          </p>
          <a
            href="/admin/dashboard"
            style={{
              display: "inline-block",
              padding: "14px 32px",
              backgroundColor: "#10b981",
              color: "white",
              borderRadius: "8px",
              textDecoration: "none",
              fontSize: "16px",
              fontWeight: "600",
            }}
          >
            🚀 Go to Dashboard
          </a>
        </div>
      </div>
    </div>
  );
}
