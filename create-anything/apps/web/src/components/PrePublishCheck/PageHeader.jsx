export function PageHeader() {
  return (
    <div style={{ marginBottom: "40px" }}>
      <h1
        style={{
          fontSize: "32px",
          fontWeight: "bold",
          color: "#111827",
          marginBottom: "8px",
        }}
      >
        🚀 Pre-Publishing System Check
      </h1>
      <p style={{ color: "#6b7280", fontSize: "16px" }}>
        Run this migration once before publishing to production
      </p>
    </div>
  );
}
