import { DiagnosticsDisplay } from "./DiagnosticsDisplay";
import { ErrorDisplay } from "./ErrorDisplay";

export function MigrationInput({
  setupToken,
  onSetupTokenChange,
  diagnostics,
  diagnosticsLoading,
  error,
  onClearError,
  loading,
  onRunDiagnostics,
  onRunMigration,
}) {
  return (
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
          marginBottom: "16px",
        }}
      >
        Database Migration
      </h2>
      <p style={{ color: "#6b7280", marginBottom: "24px" }}>
        Enter your admin setup token to run the migration script. This will:
      </p>
      <ul
        style={{
          color: "#6b7280",
          marginBottom: "24px",
          paddingLeft: "20px",
        }}
      >
        <li>Set up admin roles (Super Admin, Finance Admin, Moderator)</li>
        <li>Update tasks with compliance fields (Difficulty, Time, EPR)</li>
        <li>Calculate Effective Payout Rates</li>
        <li>Initialize analytics system</li>
        <li>Run system health check</li>
      </ul>

      <div style={{ marginBottom: "16px" }}>
        <label
          style={{
            display: "block",
            fontSize: "14px",
            fontWeight: "500",
            marginBottom: "8px",
          }}
        >
          Setup Token
        </label>
        <input
          type="password"
          value={setupToken}
          onChange={(e) => onSetupTokenChange(e.target.value)}
          placeholder="Enter your ADMIN_SETUP_TOKEN"
          style={{
            width: "100%",
            padding: "12px",
            border: "1px solid #d1d5db",
            borderRadius: "8px",
            fontSize: "14px",
          }}
        />
      </div>

      {diagnostics && <DiagnosticsDisplay diagnostics={diagnostics} />}

      {error && <ErrorDisplay error={error} onClearError={onClearError} />}

      <div style={{ display: "flex", gap: "12px" }}>
        <button
          onClick={onRunDiagnostics}
          disabled={diagnosticsLoading || !setupToken}
          style={{
            backgroundColor:
              diagnosticsLoading || !setupToken ? "#d1d5db" : "#6366f1",
            color: "white",
            padding: "12px 24px",
            borderRadius: "8px",
            border: "none",
            fontSize: "16px",
            fontWeight: "600",
            cursor:
              diagnosticsLoading || !setupToken ? "not-allowed" : "pointer",
            flex: 1,
          }}
        >
          {diagnosticsLoading ? "Running..." : "🔍 Run Diagnostics"}
        </button>

        <button
          onClick={onRunMigration}
          disabled={loading || !setupToken}
          style={{
            backgroundColor: loading || !setupToken ? "#d1d5db" : "#2563eb",
            color: "white",
            padding: "12px 24px",
            borderRadius: "8px",
            border: "none",
            fontSize: "16px",
            fontWeight: "600",
            cursor: loading || !setupToken ? "not-allowed" : "pointer",
            flex: 1,
          }}
        >
          {loading ? "Running Migration..." : "🚀 Run Migration"}
        </button>
      </div>
    </div>
  );
}
