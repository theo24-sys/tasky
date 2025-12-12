export function EprFixResults({ eprFixResult }) {
  return (
    <div
      style={{
        backgroundColor: eprFixResult.success ? "#ecfdf5" : "#fef2f2",
        border: `1px solid ${eprFixResult.success ? "#10b981" : "#fecaca"}`,
        borderRadius: "12px",
        padding: "24px",
        marginBottom: "24px",
      }}
    >
      <h3
        style={{
          fontSize: "18px",
          fontWeight: "600",
          color: eprFixResult.success ? "#065f46" : "#dc2626",
          marginBottom: "16px",
        }}
      >
        {eprFixResult.success
          ? "✅ EPR Issues Fixed Successfully"
          : "❌ EPR Fix Failed"}
      </h3>

      {eprFixResult.success && eprFixResult.stats && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: "16px",
            marginBottom: "16px",
          }}
        >
          <div
            style={{
              backgroundColor: "white",
              padding: "16px",
              borderRadius: "8px",
            }}
          >
            <div
              style={{
                fontSize: "12px",
                color: "#6b7280",
                marginBottom: "4px",
              }}
            >
              Tasks Deleted
            </div>
            <div
              style={{
                fontSize: "24px",
                fontWeight: "bold",
                color: "#111827",
              }}
            >
              {eprFixResult.stats.tasksDeleted}
            </div>
          </div>
          <div
            style={{
              backgroundColor: "white",
              padding: "16px",
              borderRadius: "8px",
            }}
          >
            <div
              style={{
                fontSize: "12px",
                color: "#6b7280",
                marginBottom: "4px",
              }}
            >
              Tasks Generated
            </div>
            <div
              style={{
                fontSize: "24px",
                fontWeight: "bold",
                color: "#111827",
              }}
            >
              {eprFixResult.stats.tasksGenerated}
            </div>
          </div>
          <div
            style={{
              backgroundColor: "white",
              padding: "16px",
              borderRadius: "8px",
            }}
          >
            <div
              style={{
                fontSize: "12px",
                color: "#6b7280",
                marginBottom: "4px",
              }}
            >
              Compliance Rate
            </div>
            <div
              style={{
                fontSize: "24px",
                fontWeight: "bold",
                color: "#111827",
              }}
            >
              {eprFixResult.stats.complianceCheck?.complianceRate || "100%"}
            </div>
          </div>
        </div>
      )}

      <div
        style={{
          backgroundColor: "#1f2937",
          padding: "12px",
          borderRadius: "6px",
          fontFamily: "monospace",
          fontSize: "12px",
          color: "#d1d5db",
          maxHeight: "300px",
          overflowY: "auto",
        }}
      >
        {eprFixResult.operationLog?.map((log, index) => (
          <div key={index} style={{ marginBottom: "4px" }}>
            {log}
          </div>
        ))}
      </div>
    </div>
  );
}
