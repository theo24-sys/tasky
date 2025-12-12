import { SuccessBanner } from "./SuccessBanner";
import { SystemHealth } from "./SystemHealth";
import { AdminRolesTable } from "./AdminRolesTable";
import { EprFixSection } from "./EprFixSection";
import { EprFixResults } from "./EprFixResults";
import { RemovedTasksWarning } from "./RemovedTasksWarning";
import { MigrationLog } from "./MigrationLog";

export function MigrationResults({
  migrationResult,
  eprFixResult,
  eprFixLoading,
  onFixEprIssues,
}) {
  return (
    <div>
      <SuccessBanner message={migrationResult.message} />

      <SystemHealth healthCheck={migrationResult.healthCheck} />

      <AdminRolesTable adminRoles={migrationResult.adminRoles} />

      {migrationResult.warnings?.lowEprTasks &&
        migrationResult.warnings.lowEprTasks.length > 0 &&
        !eprFixResult && (
          <EprFixSection
            lowEprTasks={migrationResult.warnings.lowEprTasks}
            eprFixLoading={eprFixLoading}
            onFixEprIssues={onFixEprIssues}
          />
        )}

      {eprFixResult && <EprFixResults eprFixResult={eprFixResult} />}

      {migrationResult.warnings?.lowEprTasks && eprFixResult && (
        <RemovedTasksWarning
          lowEprTasks={migrationResult.warnings.lowEprTasks}
        />
      )}

      <MigrationLog migrationLog={migrationResult.migrationLog} />

      <div style={{ marginTop: "24px", textAlign: "center" }}>
        <button
          onClick={() => (window.location.href = "/admin/dashboard")}
          style={{
            backgroundColor: "#10b981",
            color: "white",
            padding: "12px 32px",
            borderRadius: "8px",
            border: "none",
            fontSize: "16px",
            fontWeight: "600",
            cursor: "pointer",
          }}
        >
          ✅ Go to Admin Dashboard
        </button>
      </div>
    </div>
  );
}
