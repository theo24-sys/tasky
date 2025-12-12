/**
 * GET /api/admin/withdrawals
 * Get withdrawals with filtering
 * SECURITY FIX: Uses RBAC - Finance Admin, Super Admin, and Moderators can VIEW
 * Query: { status, page, limit }
 */

import sql from "@/app/api/utils/sql";
import { verifyAdminAuth } from "@/app/api/utils/admin-auth";

export async function GET(request) {
  try {
    // SECURITY FIX: Verify admin authentication with role
    const admin = await verifyAdminAuth(request);

    if (!admin) {
      return Response.json(
        { error: "Authentication required. Please log in as an admin." },
        { status: 401 },
      );
    }

    // SECURITY: Check permission to view withdrawals
    const allowedRoles = ["super_admin", "finance_admin", "moderator"];
    if (!allowedRoles.includes(admin.role)) {
      return Response.json(
        {
          error:
            "Access Denied: You don't have permission to view withdrawals.",
          requiredRole: "finance_admin, moderator, or super_admin",
          yourRole: admin.role,
        },
        { status: 403 },
      );
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status") || "pending";
    const page = parseInt(searchParams.get("page")) || 1;
    const limit = parseInt(searchParams.get("limit")) || 20;
    const offset = (page - 1) * limit;

    const withdrawals = await sql`
      SELECT 
        w.id,
        w.withdrawal_amount as "withdrawalAmount",
        w.commission_amount as "commissionAmount",
        w.net_amount as "netAmount",
        w.commission_percentage as "commissionPercentage",
        w.payment_method as "paymentMethod",
        w.mpesa_phone as "mpesaPhone",
        w.status,
        w.created_at as "createdAt",
        w.admin_notes as "adminNotes",
        u.full_name as "userName",
        u.phone_number as "userPhone"
      FROM withdrawals w
      JOIN users u ON w.user_id = u.id
      WHERE w.status = ${status}
      ORDER BY w.created_at DESC
      LIMIT ${limit} OFFSET ${offset}
    `;

    // SECURITY: Log access for audit trail
    await sql`
      INSERT INTO transaction_logs (admin_id, transaction_type, transaction_details)
      VALUES (
        ${admin.adminId},
        'withdrawal_list_accessed',
        ${JSON.stringify({
          status,
          count: withdrawals.length,
          adminRole: admin.role,
          timestamp: new Date().toISOString(),
        })}
      )
    `;

    return Response.json(
      {
        success: true,
        withdrawals: withdrawals.map((w) => ({
          id: w.id,
          withdrawalAmount: parseFloat(w.withdrawalAmount),
          commissionAmount: parseFloat(w.commissionAmount),
          netAmount: parseFloat(w.netAmount),
          commissionPercentage: parseFloat(w.commissionPercentage),
          paymentMethod: w.paymentMethod,
          mpesaPhone: w.mpesaPhone,
          status: w.status,
          createdAt: w.createdAt,
          userName: w.userName,
          userPhone: w.userPhone,
          adminNotes: w.adminNotes,
        })),
        adminRole: admin.role,
        canApprove: ["super_admin", "finance_admin"].includes(admin.role),
        canReject: ["super_admin", "finance_admin"].includes(admin.role),
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error fetching withdrawals:", error);
    return Response.json(
      {
        error:
          "An error occurred while fetching withdrawals. Please contact support.",
      },
      { status: 500 },
    );
  }
}
