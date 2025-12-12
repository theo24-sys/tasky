export function AdminRolesTable({ adminRoles }) {
  const getRoleBadgeStyle = (role) => {
    const styles = {
      super_admin: {
        backgroundColor: "#dbeafe",
        color: "#1e40af",
      },
      finance_admin: {
        backgroundColor: "#fef3c7",
        color: "#92400e",
      },
      default: {
        backgroundColor: "#e5e7eb",
        color: "#374151",
      },
    };

    return styles[role] || styles.default;
  };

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
        Admin Role Assignment
      </h3>
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr style={{ borderBottom: "2px solid #e5e7eb" }}>
            <th
              style={{
                padding: "12px",
                textAlign: "left",
                color: "#6b7280",
                fontSize: "14px",
              }}
            >
              Status
            </th>
            <th
              style={{
                padding: "12px",
                textAlign: "left",
                color: "#6b7280",
                fontSize: "14px",
              }}
            >
              Phone
            </th>
            <th
              style={{
                padding: "12px",
                textAlign: "left",
                color: "#6b7280",
                fontSize: "14px",
              }}
            >
              Name
            </th>
            <th
              style={{
                padding: "12px",
                textAlign: "left",
                color: "#6b7280",
                fontSize: "14px",
              }}
            >
              Role
            </th>
          </tr>
        </thead>
        <tbody>
          {adminRoles.map((admin) => (
            <tr key={admin.id} style={{ borderBottom: "1px solid #f3f4f6" }}>
              <td style={{ padding: "12px" }}>{admin.active ? "✅" : "❌"}</td>
              <td style={{ padding: "12px", fontSize: "14px" }}>
                {admin.phone}
              </td>
              <td style={{ padding: "12px", fontSize: "14px" }}>
                {admin.name || "-"}
              </td>
              <td style={{ padding: "12px" }}>
                <span
                  style={{
                    padding: "4px 12px",
                    borderRadius: "12px",
                    fontSize: "12px",
                    fontWeight: "600",
                    ...getRoleBadgeStyle(admin.role),
                  }}
                >
                  {admin.role}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
