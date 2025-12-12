/**
 * POST /api/admin/users/suspend
 * Suspend a user account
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

    const { userId, reason } = await request.json();

    if (!userId || !reason) {
      return Response.json(
        { error: "userId and reason are required" },
        { status: 400 },
      );
    }

    // Suspend the user
    await sql`
      UPDATE users
      SET is_suspended = true, suspension_reason = ${reason}
      WHERE id = ${userId}
    `;

    // Log the action
    await sql`
      INSERT INTO transaction_logs (admin_id, transaction_type, transaction_details)
      VALUES (${adminCheck[0].id}, 'user_suspension', ${{ userId, reason }})
    `;

    return Response.json(
      { success: true, message: "User suspended successfully" },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error suspending user:", error);
    return Response.json(
      { error: error.message || "Failed to suspend user" },
      { status: 500 },
    );
  }
}
