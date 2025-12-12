/**
 * POST /api/admin/verify-auth
 * Verify if the admin phone is valid and active
 * Body: { phone }
 */

import sql from "@/app/api/utils/sql";

export async function POST(request) {
  try {
    const { phone } = await request.json();

    if (!phone) {
      return Response.json(
        { authenticated: false, message: "Phone number required" },
        { status: 401 },
      );
    }

    // Verify admin exists and is active
    const admins = await sql`
      SELECT id, full_name as "fullName", phone_number as "phone", 
             is_active as "isActive", admin_role as "adminRole"
      FROM admin_users 
      WHERE phone_number = ${phone} AND is_active = true
    `;

    if (admins.length === 0) {
      return Response.json(
        { authenticated: false, message: "Admin not found or inactive" },
        { status: 401 },
      );
    }

    const admin = admins[0];

    return Response.json(
      {
        authenticated: true,
        admin: {
          id: admin.id,
          phone: admin.phone,
          fullName: admin.fullName,
          adminRole: admin.adminRole,
        },
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error verifying admin auth:", error);
    return Response.json(
      { error: error.message || "Failed to verify auth" },
      { status: 500 },
    );
  }
}
