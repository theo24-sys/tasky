export function MigrationLog({ migrationLog }) {
  return (
    <div
      style={{
        backgroundColor: "white",
        borderRadius: "12px",
        padding: "32px",
        boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
      }}
    >
      <h3
        style={{
          fontSize: "18px",
          fontWeight: "600",
          marginBottom: "16px",
        }}
      >
        Migration Log
      </h3>
      <div
        style={{
          backgroundColor: "#1f2937",
          padding: "20px",
          borderRadius: "8px",
          fontFamily: "monospace",
          fontSize: "13px",
          color: "#d1d5db",
          maxHeight: "400px",
          overflowY: "auto",
        }}
      >
        {migrationLog.map((log, index) => (
          <div key={index} style={{ marginBottom: "4px" }}>
            {log}
          </div>
        ))}
      </div>
    </div>
  );
}
