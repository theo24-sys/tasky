export function EprFixSection({ lowEprTasks, eprFixLoading, onFixEprIssues }) {
  return (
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
        ⚠️ Low EPR Tasks Detected ({lowEprTasks.length})
      </h3>
      <p
        style={{
          color: "#78350f",
          marginBottom: "16px",
          fontSize: "14px",
        }}
      >
        Found {lowEprTasks.length} tasks with Effective Payout Rates below the
        tier minimum (3.0 KES/min for Tier 1).
      </p>

      <div
        style={{
          backgroundColor: "white",
          padding: "16px",
          borderRadius: "8px",
          marginBottom: "16px",
          maxHeight: "200px",
          overflowY: "auto",
        }}
      >
        <p
          style={{
            fontSize: "12px",
            fontWeight: "600",
            marginBottom: "8px",
          }}
        >
          Sample Low EPR Tasks:
        </p>
        {lowEprTasks.slice(0, 10).map((task) => (
          <div
            key={task.id}
            style={{
              fontSize: "12px",
              color: "#6b7280",
              padding: "4px 0",
              borderBottom: "1px solid #f3f4f6",
            }}
          >
            Task #{task.id}: {task.title} - EPR: {task.epr} KES/min (Min:{" "}
            {task.minEpr})
          </div>
        ))}
        {lowEprTasks.length > 10 && (
          <p
            style={{
              fontSize: "12px",
              color: "#6b7280",
              marginTop: "8px",
            }}
          >
            ... and {lowEprTasks.length - 10} more tasks
          </p>
        )}
      </div>

      <p
        style={{
          color: "#78350f",
          marginBottom: "16px",
          fontSize: "14px",
        }}
      >
        <strong>⚡ Recommended Action:</strong> Click the button below to
        automatically remove all low EPR tasks and replace them with compliant,
        high-quality tasks that meet platform standards.
      </p>

      <button
        onClick={onFixEprIssues}
        disabled={eprFixLoading}
        style={{
          backgroundColor: eprFixLoading ? "#d1d5db" : "#dc2626",
          color: "white",
          padding: "12px 24px",
          borderRadius: "8px",
          border: "none",
          fontSize: "16px",
          fontWeight: "600",
          cursor: eprFixLoading ? "not-allowed" : "pointer",
        }}
      >
        {eprFixLoading ? "🔄 Fixing EPR Issues..." : "🔧 Fix EPR Issues Now"}
      </button>
    </div>
  );
}
