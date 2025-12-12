import { useState } from "react";

export function usePrePublishCheck() {
  const [migrationResult, setMigrationResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [setupToken, setSetupToken] = useState("");
  const [diagnostics, setDiagnostics] = useState(null);
  const [diagnosticsLoading, setDiagnosticsLoading] = useState(false);
  const [eprFixResult, setEprFixResult] = useState(null);
  const [eprFixLoading, setEprFixLoading] = useState(false);

  const runDiagnostics = async () => {
    setDiagnosticsLoading(true);
    try {
      const response = await fetch("/api/admin/diagnose", {
        method: "POST",
        headers: {
          "x-setup-token": setupToken,
        },
      });

      const data = await response.json();
      setDiagnostics(data);
    } catch (err) {
      console.error("Diagnostics error:", err);
      setDiagnostics({
        success: false,
        error: err.message,
        diagnostics: [`❌ Failed to run diagnostics: ${err.message}`],
      });
    } finally {
      setDiagnosticsLoading(false);
    }
  };

  const runMigration = async () => {
    setLoading(true);
    setError(null);
    setMigrationResult(null);

    try {
      const response = await fetch("/api/admin/migrate-roles", {
        method: "POST",
        headers: {
          "x-setup-token": setupToken,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        setError({
          message: data.message || data.error || "Migration failed",
          failedAt: data.failedAt,
          migrationLog: data.migrationLog,
          details: data.details,
        });
        return;
      }

      setMigrationResult(data);
    } catch (err) {
      console.error("Migration error:", err);
      setError({
        message: err.message,
        failedAt: "network",
        details: err.toString(),
      });
    } finally {
      setLoading(false);
    }
  };

  const fixEprIssues = async () => {
    setEprFixLoading(true);
    setEprFixResult(null);
    try {
      const response = await fetch("/api/admin/tasks/bulk-fix-epr", {
        method: "POST",
        headers: {
          "x-setup-token": setupToken,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        setEprFixResult({
          success: false,
          error: data.error || data.message || "EPR fix failed",
          operationLog: data.operationLog || [
            `❌ ${data.error || "Unknown error"}`,
          ],
        });
        return;
      }

      setEprFixResult(data);
    } catch (err) {
      console.error("EPR fix error:", err);
      setEprFixResult({
        success: false,
        error: err.message,
        operationLog: [`❌ Failed to fix EPR issues: ${err.message}`],
      });
    } finally {
      setEprFixLoading(false);
    }
  };

  const clearError = () => setError(null);

  return {
    migrationResult,
    loading,
    error,
    setupToken,
    setSetupToken,
    diagnostics,
    diagnosticsLoading,
    eprFixResult,
    eprFixLoading,
    runDiagnostics,
    runMigration,
    fixEprIssues,
    clearError,
  };
}
