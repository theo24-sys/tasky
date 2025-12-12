/**
 * POST /api/admin/deposits/reject
 * Reject a deposit
 */

import sql from "@/app/api/utils/sql";

export async function POST(request) {
  try {
    // Check admin authentication
    const adminPhone = request.headers.get("x-admin-phone");
    if (!adminPhone) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Verify admin exists
    const adminCheck = await sql`
      SELECT id FROM admin_users 
      WHERE phone_number = ${adminPhone} AND is_active = true
    `;

    if (adminCheck.length === 0) {
      return Response.json(
        { error: "Admin not found or inactive" },
        { status: 401 },
      );
    }

    const { depositId, reason } = await request.json();

    if (!depositId || !reason) {
      return Response.json(
        { error: "depositId and reason are required" },
        { status: 400 },
      );
    }

    // Get deposit details
    const deposit = await sql`
      SELECT id, user_id as "userId" FROM deposits WHERE id = ${depositId}
    `;

    if (deposit.length === 0) {
      return Response.json({ error: "Deposit not found" }, { status: 404 });
    }

    // Update deposit status
    await sql`
      UPDATE deposits
      SET status = 'rejected', verified_by_admin_id = ${adminCheck[0].id}, verified_at = NOW()
      WHERE id = ${depositId}
    `;

    // Log the action
    await sql`
      INSERT INTO transaction_logs (user_id, admin_id, transaction_type, transaction_details)
      VALUES (${deposit[0].userId}, ${adminCheck[0].id}, 'deposit_rejected', ${{ depositId, reason }})
    `;

    return Response.json(
      { success: true, message: "Deposit rejected successfully" },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error rejecting deposit:", error);
    return Response.json(
      { error: error.message || "Failed to reject deposit" },
      { status: 500 },
    );
  }
}
