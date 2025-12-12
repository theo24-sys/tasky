export function RemovedTasksWarning({ lowEprTasks }) {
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
      <h3
        style={{
          fontSize: "18px",
          fontWeight: "600",
          marginBottom: "16px",
          color: "#dc2626",
        }}
      >
        ℹ️ Removed Low EPR Tasks ({lowEprTasks.length})
      </h3>
      <p style={{ color: "#6b7280", marginBottom: "16px" }}>
        The following low EPR tasks were removed and replaced with compliant
        tasks:
      </p>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
          gap: "12px",
        }}
      >
        {lowEprTasks.slice(0, 10).map((task) => (
          <div
            key={task.id}
            style={{
              backgroundColor: "#f9fafb",
              padding: "12px",
              borderRadius: "8px",
            }}
          >
            <div style={{ fontSize: "14px", fontWeight: "600" }}>
              Task #{task.id}: {task.title}
            </div>
            <div style={{ fontSize: "12px", color: "#6b7280" }}>
              Old EPR: {task.epr} KES/min (Min: {task.minEpr})
            </div>
          </div>
        ))}
      </div>
      {lowEprTasks.length > 10 && (
        <p
          style={{
            color: "#6b7280",
            marginTop: "12px",
            fontSize: "12px",
          }}
        >
          ... and {lowEprTasks.length - 10} more tasks
        </p>
      )}
    </div>
  );
}
