export function DiagnosticsDisplay({ diagnostics }) {
  return (
    <div
      style={{
        backgroundColor: diagnostics.success ? "#ecfdf5" : "#fef2f2",
        border: `1px solid ${diagnostics.success ? "#10b981" : "#fecaca"}`,
        borderRadius: "8px",
        padding: "16px",
        marginBottom: "16px",
      }}
    >
      <p
        style={{
          color: diagnostics.success ? "#065f46" : "#dc2626",
          fontSize: "16px",
          fontWeight: "600",
          marginBottom: "12px",
        }}
      >
        {diagnostics.success
          ? "✅ Diagnostics Passed"
          : "⚠️ Diagnostics Found Issues"}
      </p>
      {diagnostics.summary && (
        <p
          style={{
            color: "#6b7280",
            fontSize: "14px",
            marginBottom: "12px",
          }}
        >
          {diagnostics.summary.passed}/{diagnostics.summary.totalTests} tests
          passed
        </p>
      )}
      <div
        style={{
          backgroundColor: "#1f2937",
          padding: "12px",
          borderRadius: "6px",
          fontFamily: "monospace",
          fontSize: "12px",
          color: "#d1d5db",
          maxHeight: "200px",
          overflowY: "auto",
        }}
      >
        {diagnostics.diagnostics?.map((log, index) => (
          <div key={index} style={{ marginBottom: "4px" }}>
            {log}
          </div>
        ))}
      </div>
    </div>
  );
}
