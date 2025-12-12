export function SystemHealth({ healthCheck }) {
  const stats = [
    {
      label: "Active Admins",
      value: healthCheck.admins,
      icon: "👥",
    },
    {
      label: "Super Admins",
      value: healthCheck.superAdmins,
      icon: "⭐",
    },
    {
      label: "Active Tasks",
      value: healthCheck.tasks,
      icon: "📋",
    },
    {
      label: "Active Users",
      value: healthCheck.users,
      icon: "👤",
    },
    {
      label: "Pending Withdrawals",
      value: healthCheck.pendingWithdrawals,
      icon: "💰",
    },
    {
      label: "Pending Submissions",
      value: healthCheck.pendingSubmissions,
      icon: "📝",
    },
  ];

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
        }}
      >
        System Health
      </h3>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: "16px",
        }}
      >
        {stats.map((stat) => (
          <div
            key={stat.label}
            style={{
              backgroundColor: "#f9fafb",
              padding: "16px",
              borderRadius: "8px",
            }}
          >
            <div style={{ fontSize: "24px", marginBottom: "8px" }}>
              {stat.icon}
            </div>
            <div
              style={{
                fontSize: "28px",
                fontWeight: "bold",
                color: "#111827",
              }}
            >
              {stat.value}
            </div>
            <div style={{ fontSize: "14px", color: "#6b7280" }}>
              {stat.label}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
