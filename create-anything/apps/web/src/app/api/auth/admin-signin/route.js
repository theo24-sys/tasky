/**
 * POST /api/auth/admin-signin
 * Admin sign in with phone and password
 * Body: { phone, password }
 */

import sql from "@/app/api/utils/sql";
import { verify } from "argon2";
import { formatPhoneNumber } from "@/app/api/utils/phone-auth";

export async function POST(request) {
  try {
    const { phone, password } = await request.json();

    // Validate input
    if (!phone || !password) {
      return Response.json(
        { error: "Phone and password are required" },
        { status: 400 },
      );
    }

    // Format phone number
    const formattedPhone = formatPhoneNumber(phone);

    // Get admin user - try both formatted and original phone
    const admins = await sql`
      SELECT id, full_name as "fullName", phone_number as "phone", password_hash as "passwordHash", 
             is_active as "isActive", admin_role as "adminRole"
      FROM admin_users 
      WHERE phone_number = ${formattedPhone} OR phone_number = ${phone}
    `;

    if (admins.length === 0) {
      return Response.json(
        { error: "Invalid phone or password" },
        { status: 401 },
      );
    }

    const admin = admins[0];

    // Check if admin is active
    if (!admin.isActive) {
      return Response.json(
        { error: "Admin account has been deactivated" },
        { status: 403 },
      );
    }

    // If no password hash is set, reject (admin must be set up first)
    if (!admin.passwordHash) {
      return Response.json(
        {
          error:
            "Admin account is not properly configured. Contact system administrator.",
        },
        { status: 403 },
      );
    }

    // Verify password
    let passwordMatch = false;
    try {
      passwordMatch = await verify(admin.passwordHash, password);
    } catch (err) {
      // Password hash is invalid or corrupted
      console.error("Error verifying password:", err);
      passwordMatch = false;
    }

    if (!passwordMatch) {
      return Response.json(
        { error: "Invalid phone or password" },
        { status: 401 },
      );
    }

    // Sign in successful
    return Response.json(
      {
        success: true,
        message: "Admin sign in successful",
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
    console.error("Error during admin signin:", error);
    return Response.json(
      { error: error.message || "Failed to sign in" },
      { status: 500 },
    );
  }
}
