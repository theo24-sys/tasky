/**
 * POST /api/admin/withdrawals/reject
 * Reject withdrawal and refund to user - REQUIRES FINANCE ADMIN OR SUPER ADMIN
 * SECURITY FIX: Enforces RBAC
 */

import sql from "@/app/api/utils/sql";
import { verifyAdminAuth } from "@/app/api/utils/admin-auth";

export async function POST(request) {
  try {
    // SECURITY FIX: Check admin authentication
    const admin = await verifyAdminAuth(request);

    if (!admin) {
      return Response.json(
        { error: "Authentication required. Please log in as an admin." },
        { status: 401 },
      );
    }

    // SECURITY FIX: Check permission
    const allowedRoles = ["super_admin", "finance_admin"];
    if (!allowedRoles.includes(admin.role)) {
      await sql`
        INSERT INTO transaction_logs (admin_id, transaction_type, transaction_details)
        VALUES (
          ${admin.adminId},
          'unauthorized_access_attempt',
          ${JSON.stringify({
            action: "REJECT_WITHDRAWAL",
            requiredRoles: allowedRoles,
            userRole: admin.role,
          })}
        )
      `;

      return Response.json(
        {
          error:
            "Access Denied: Only Finance Admin or Super Admin can reject withdrawals.",
          requiredRole: "finance_admin or super_admin",
          yourRole: admin.role,
        },
        { status: 403 },
      );
    }

    const { withdrawalId, reason } = await request.json();

    if (!withdrawalId || !reason) {
      return Response.json(
        { error: "Withdrawal ID and rejection reason are required" },
        { status: 400 },
      );
    }

    // Get withdrawal details
    const withdrawals = await sql`
      SELECT 
        id, 
        user_id as "userId", 
        status, 
        withdrawal_amount as "withdrawalAmount"
      FROM withdrawals
      WHERE id = ${withdrawalId}
    `;

    if (withdrawals.length === 0) {
      return Response.json({ error: "Withdrawal not found" }, { status: 404 });
    }

    const withdrawal = withdrawals[0];

    if (withdrawal.status === "completed") {
      return Response.json(
        { error: "Cannot reject completed withdrawals" },
        { status: 400 },
      );
    }

    const withdrawalAmount = parseFloat(withdrawal.withdrawalAmount);

    // REFUND LOGIC: Return amount to user's main balance
    await sql`
      UPDATE users
      SET 
        main_balance = main_balance + ${withdrawalAmount},
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ${withdrawal.userId}
    `;

    // Update withdrawal status
    await sql`
      UPDATE withdrawals
      SET 
        status = 'rejected',
        admin_notes = ${reason},
        verified_by_admin_id = ${admin.adminId},
        verified_at = CURRENT_TIMESTAMP,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ${withdrawalId}
    `;

    // ANALYTICS FIX: Log rejection event
    await sql`
      INSERT INTO analytics_logs (metric_type, metric_value, date_recorded, hour_recorded)
      VALUES (
        'withdrawal_rejected',
        ${withdrawalAmount},
        CURRENT_DATE,
        EXTRACT(HOUR FROM CURRENT_TIMESTAMP)
      )
    `;

    // AUDIT TRAIL: Log admin action with reason
    await sql`
      INSERT INTO transaction_logs (admin_id, user_id, transaction_type, amount, transaction_details)
      VALUES (
        ${admin.adminId},
        ${withdrawal.userId},
        'withdrawal_rejected',
        ${withdrawalAmount},
        ${JSON.stringify({
          withdrawalId,
          userId: withdrawal.userId,
          amount: withdrawalAmount,
          reason,
          adminRole: admin.role,
          adminPhone: admin.phone,
          refunded: true,
          timestamp: new Date().toISOString(),
        })}
      )
    `;

    // Send notification to user
    await sql`
      INSERT INTO notifications (user_id, type, title, description, data)
      VALUES (
        ${withdrawal.userId},
        'withdrawal_rejected',
        'Withdrawal Request Rejected',
        ${`Your withdrawal request of KES ${withdrawalAmount.toFixed(2)} was rejected. Reason: ${reason}. The amount has been refunded to your main balance.`},
        ${JSON.stringify({ withdrawalId, amount: withdrawalAmount, reason })}
      )
    `;

    return Response.json(
      {
        success: true,
        message: "Withdrawal rejected and refunded to user's main balance",
        withdrawalId,
        refundedAmount: withdrawalAmount,
        rejectedBy: admin.role,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error rejecting withdrawal:", error);
    return Response.json(
      {
        error:
          "An error occurred while processing your request. Please contact support.",
      },
      { status: 500 },
    );
  }
}
