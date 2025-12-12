export function SuccessBanner({ message }) {
  return (
    <div
      style={{
        backgroundColor: "#ecfdf5",
        border: "1px solid #10b981",
        borderRadius: "12px",
        padding: "24px",
        marginBottom: "24px",
      }}
    >
      <h2
        style={{
          fontSize: "20px",
          fontWeight: "600",
          color: "#065f46",
          marginBottom: "8px",
        }}
      >
        ✅ Migration Completed Successfully
      </h2>
      <p style={{ color: "#047857" }}>{message}</p>
    </div>
  );
}
