"use client";

import { usePrePublishCheck } from "@/hooks/usePrePublishCheck";
import { PageHeader } from "@/components/PrePublishCheck/PageHeader";
import { MigrationInput } from "@/components/PrePublishCheck/MigrationInput";
import { MigrationResults } from "@/components/PrePublishCheck/MigrationResults";

export default function PrePublishCheckPage() {
  const {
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
  } = usePrePublishCheck();

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "#f9fafb",
        padding: "40px 20px",
      }}
    >
      <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
        <PageHeader />

        {!migrationResult && (
          <MigrationInput
            setupToken={setupToken}
            onSetupTokenChange={setSetupToken}
            diagnostics={diagnostics}
            diagnosticsLoading={diagnosticsLoading}
            error={error}
            onClearError={clearError}
            loading={loading}
            onRunDiagnostics={runDiagnostics}
            onRunMigration={runMigration}
          />
        )}

        {migrationResult && (
          <MigrationResults
            migrationResult={migrationResult}
            eprFixResult={eprFixResult}
            eprFixLoading={eprFixLoading}
            onFixEprIssues={fixEprIssues}
          />
        )}
      </div>
    </div>
  );
}
