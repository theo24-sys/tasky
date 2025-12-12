/**
 * POST /api/admin/withdrawals/complete
 * Mark withdrawal as completed (funds sent) - REQUIRES FINANCE ADMIN OR SUPER ADMIN
 * SECURITY FIX: Enforces RBAC + 2FA check (placeholder)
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

    // SECURITY FIX: Check permission for completing withdrawals
    const allowedRoles = ["super_admin", "finance_admin"];
    if (!allowedRoles.includes(admin.role)) {
      await sql`
        INSERT INTO transaction_logs (admin_id, transaction_type, transaction_details)
        VALUES (
          ${admin.adminId},
          'unauthorized_access_attempt',
          ${JSON.stringify({
            action: "COMPLETE_WITHDRAWAL",
            requiredRoles: allowedRoles,
            userRole: admin.role,
          })}
        )
      `;

      return Response.json(
        {
          error:
            "Access Denied: Only Finance Admin or Super Admin can complete withdrawals.",
          requiredRole: "finance_admin or super_admin",
          yourRole: admin.role,
        },
        { status: 403 },
      );
    }

    // 2FA CHECK (Placeholder - implement actual 2FA later)
    const twoFactorToken = request.headers.get("x-2fa-token");
    if (admin.role === "finance_admin" && !twoFactorToken) {
      console.warn(
        "⚠️ WARNING: 2FA not implemented for Finance Admin withdrawal completion",
      );
      // TODO: In production, reject request if 2FA not provided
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
      SELECT 
        w.id, 
        w.user_id as "userId", 
        w.status, 
        w.withdrawal_amount as "withdrawalAmount",
        w.net_amount as "netAmount",
        w.commission_amount as "commissionAmount"
      FROM withdrawals w
      WHERE w.id = ${withdrawalId}
    `;

    if (withdrawals.length === 0) {
      return Response.json({ error: "Withdrawal not found" }, { status: 404 });
    }

    const withdrawal = withdrawals[0];

    if (withdrawal.status !== "approved") {
      return Response.json(
        {
          error: `Cannot complete withdrawal with status: ${withdrawal.status}. Must be approved first.`,
        },
        { status: 400 },
      );
    }

    const netAmount = parseFloat(withdrawal.netAmount);

    // Mark withdrawal as completed
    await sql`
      UPDATE withdrawals
      SET 
        status = 'completed',
        completed_at = CURRENT_TIMESTAMP,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ${withdrawalId}
    `;

    // Update user's total_withdrawn
    await sql`
      UPDATE users
      SET 
        total_withdrawn = total_withdrawn + ${netAmount},
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ${withdrawal.userId}
    `;

    // ANALYTICS FIX: Log completion event
    await sql`
      INSERT INTO analytics_logs (metric_type, metric_value, date_recorded, hour_recorded)
      VALUES (
        'withdrawal_completed',
        ${netAmount},
        CURRENT_DATE,
        EXTRACT(HOUR FROM CURRENT_TIMESTAMP)
      )
    `;

    // Log commission deduction for compliance reporting
    await sql`
      INSERT INTO analytics_logs (metric_type, metric_value, date_recorded, hour_recorded)
      VALUES (
        'commission_deducted',
        ${withdrawal.commissionAmount},
        CURRENT_DATE,
        EXTRACT(HOUR FROM CURRENT_TIMESTAMP)
      )
    `;

    // Log admin action with FULL AUDIT TRAIL
    await sql`
      INSERT INTO transaction_logs (admin_id, user_id, transaction_type, amount, transaction_details)
      VALUES (
        ${admin.adminId},
        ${withdrawal.userId},
        'withdrawal_completed',
        ${netAmount},
        ${JSON.stringify({
          withdrawalId,
          userId: withdrawal.userId,
          netAmount: netAmount,
          commissionAmount: parseFloat(withdrawal.commissionAmount),
          adminRole: admin.role,
          adminPhone: admin.phone,
          twoFactorUsed: !!twoFactorToken,
          timestamp: new Date().toISOString(),
        })}
      )
    `;

    return Response.json(
      {
        success: true,
        message:
          "Withdrawal marked as completed. Funds should be sent to user.",
        withdrawalId,
        completedBy: admin.role,
        netAmount,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error completing withdrawal:", error);
    return Response.json(
      {
        error:
          "An error occurred while processing your request. Please contact support.",
      },
      { status: 500 },
    );
  }
}
