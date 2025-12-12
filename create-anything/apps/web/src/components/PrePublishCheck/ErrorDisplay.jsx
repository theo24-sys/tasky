export function ErrorDisplay({ error, onClearError }) {
  return (
    <div
      style={{
        backgroundColor: "#fef2f2",
        border: "1px solid #fecaca",
        borderRadius: "8px",
        padding: "16px",
        marginBottom: "16px",
      }}
    >
      <p
        style={{
          color: "#dc2626",
          fontSize: "16px",
          fontWeight: "600",
          marginBottom: "8px",
        }}
      >
        ❌ Migration Failed
      </p>
      <p
        style={{
          color: "#991b1b",
          fontSize: "14px",
          marginBottom: "8px",
        }}
      >
        {error.message}
      </p>
      {error.failedAt && (
        <p
          style={{
            color: "#7f1d1d",
            fontSize: "12px",
            marginBottom: "8px",
          }}
        >
          Failed at step: <strong>{error.failedAt}</strong>
        </p>
      )}

      {error.migrationLog && error.migrationLog.length > 0 && (
        <div style={{ marginTop: "16px" }}>
          <p
            style={{
              color: "#991b1b",
              fontSize: "14px",
              fontWeight: "600",
              marginBottom: "8px",
            }}
          >
            Migration Log:
          </p>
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
            {error.migrationLog.map((log, index) => (
              <div key={index} style={{ marginBottom: "4px" }}>
                {log}
              </div>
            ))}
          </div>
        </div>
      )}

      {error.details && (
        <details style={{ marginTop: "12px" }}>
          <summary
            style={{
              color: "#7f1d1d",
              fontSize: "12px",
              cursor: "pointer",
            }}
          >
            Technical Details
          </summary>
          <pre
            style={{
              marginTop: "8px",
              fontSize: "11px",
              color: "#7f1d1d",
              backgroundColor: "#fee2e2",
              padding: "8px",
              borderRadius: "4px",
              overflow: "auto",
            }}
          >
            {error.details}
          </pre>
        </details>
      )}

      <button
        onClick={onClearError}
        style={{
          marginTop: "12px",
          padding: "8px 16px",
          backgroundColor: "#dc2626",
          color: "white",
          border: "none",
          borderRadius: "6px",
          fontSize: "14px",
          cursor: "pointer",
        }}
      >
        Try Again
      </button>
    </div>
  );
}
