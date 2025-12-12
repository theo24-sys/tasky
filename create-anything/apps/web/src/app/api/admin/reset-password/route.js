/**
 * POST /api/admin/reset-password
 * Reset admin password (development/emergency only)
 * Body: { phone, newPassword }
 */

import sql from "@/app/api/utils/sql";
import { hashPassword } from "@/app/api/utils/admin-auth";
import { formatPhoneNumber } from "@/app/api/utils/phone-auth";

export async function POST(request) {
  try {
    const { phone, newPassword } = await request.json();

    // Validate input
    if (!phone || !newPassword) {
      return Response.json(
        { error: "Phone and new password are required" },
        { status: 400 },
      );
    }

    if (newPassword.length < 6) {
      return Response.json(
        { error: "Password must be at least 6 characters" },
        { status: 400 },
      );
    }

    // Format phone number - try both with and without formatting
    const formattedPhone = formatPhoneNumber(phone);

    // Check if admin exists
    const adminCheck = await sql`
      SELECT id FROM admin_users 
      WHERE phone_number = ${formattedPhone} OR phone_number = ${phone}
    `;

    if (adminCheck.length === 0) {
      return Response.json({ error: "Admin user not found" }, { status: 404 });
    }

    const adminId = adminCheck[0].id;
    const hashedPassword = await hashPassword(newPassword);

    // Update password
    await sql`
      UPDATE admin_users 
      SET password_hash = ${hashedPassword}, updated_at = CURRENT_TIMESTAMP
      WHERE id = ${adminId}
    `;

    return Response.json(
      {
        success: true,
        message: "Admin password reset successfully",
        admin: {
          id: adminId,
          phone: formattedPhone,
        },
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error resetting admin password:", error);
    return Response.json(
      { error: error.message || "Failed to reset password" },
      { status: 500 },
    );
  }
}
