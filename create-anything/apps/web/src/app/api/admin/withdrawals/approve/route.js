/**
 * POST /api/admin/withdrawals/approve
 * Approve withdrawal request - REQUIRES FINANCE ADMIN OR SUPER ADMIN
 * SECURITY FIX: Enforces RBAC with proper role checking
 */

import sql from "@/app/api/utils/sql";
import { verifyAdminAuth } from "@/app/api/utils/admin-auth";

export async function POST(request) {
  try {
    // SECURITY FIX: Check admin authentication with RBAC
    const admin = await verifyAdminAuth(request);

    if (!admin) {
      return Response.json(
        { error: "Authentication required. Please log in as an admin." },
        { status: 401 },
      );
    }

    // SECURITY FIX: Check permission for approving withdrawals
    const allowedRoles = ["super_admin", "finance_admin"];
    if (!allowedRoles.includes(admin.role)) {
      // Log unauthorized access attempt for audit
      await sql`
        INSERT INTO transaction_logs (admin_id, transaction_type, transaction_details)
        VALUES (
          ${admin.adminId},
          'unauthorized_access_attempt',
          ${JSON.stringify({
            action: "APPROVE_WITHDRAWAL",
            requiredRoles: allowedRoles,
            userRole: admin.role,
            timestamp: new Date().toISOString(),
          })}
        )
      `;

      return Response.json(
        {
          error:
            "Access Denied: Only Finance Admin or Super Admin can approve withdrawals.",
          requiredRole: "finance_admin or super_admin",
          yourRole: admin.role,
        },
        { status: 403 },
      );
    }

    const { withdrawalId } = await request.json();

    if (!withdrawalId) {
      return Response.json(
        { error: "Withdrawal ID is required" },
        { status: 400 },
      );
    }

    // Get withdrawal details
    const withdrawals = await sql`
      SELECT id, user_id as "userId", status, withdrawal_amount as "withdrawalAmount"
      FROM withdrawals
      WHERE id = ${withdrawalId}
    `;

    if (withdrawals.length === 0) {
      return Response.json({ error: "Withdrawal not found" }, { status: 404 });
    }

    const withdrawal = withdrawals[0];

    if (withdrawal.status !== "pending") {
      return Response.json(
        {
          error: `Cannot approve withdrawal with status: ${withdrawal.status}`,
        },
        { status: 400 },
      );
    }

    // Update withdrawal status to approved
    await sql`
      UPDATE withdrawals
      SET 
        status = 'approved',
        verified_by_admin_id = ${admin.adminId},
        approved_at = CURRENT_TIMESTAMP,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ${withdrawalId}
    `;

    // ANALYTICS FIX: Log event for real-time tracking
    await sql`
      INSERT INTO analytics_logs (metric_type, metric_value, date_recorded, hour_recorded)
      VALUES (
        'withdrawal_approved',
        ${withdrawal.withdrawalAmount},
        CURRENT_DATE,
        EXTRACT(HOUR FROM CURRENT_TIMESTAMP)
      )
    `;

    // Log admin action with full audit trail
    await sql`
      INSERT INTO transaction_logs (admin_id, user_id, transaction_type, amount, transaction_details)
      VALUES (
        ${admin.adminId},
        ${withdrawal.userId},
        'withdrawal_approved',
        ${withdrawal.withdrawalAmount},
        ${JSON.stringify({
          withdrawalId,
          userId: withdrawal.userId,
          amount: withdrawal.withdrawalAmount,
          adminRole: admin.role,
          adminPhone: admin.phone,
          timestamp: new Date().toISOString(),
        })}
      )
    `;

    return Response.json(
      {
        success: true,
        message: "Withdrawal approved successfully",
        withdrawalId,
        approvedBy: admin.role,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error approving withdrawal:", error);
    return Response.json(
      {
        error:
          "An error occurred while processing your request. Please contact support.",
      },
      { status: 500 },
    );
  }
}
