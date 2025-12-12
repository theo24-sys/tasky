/**
 * POST /api/admin/setup-credentials
 * Initialize admin account with specific credentials
 * This should only be called once during initial setup
 */

import sql from "@/app/api/utils/sql";
import { hash } from "argon2";
import { formatPhoneNumber } from "@/app/api/utils/phone-auth";

export async function POST(request) {
  try {
    const body = await request.json();
    const { setupToken } = body;

    // Validate setup token (should be passed as environment variable for security)
    if (setupToken !== process.env.ADMIN_SETUP_TOKEN) {
      return Response.json({ error: "Invalid setup token" }, { status: 401 });
    }

    const adminPhone = formatPhoneNumber("0794339940");
    const adminName = "Timothy Banjo";
    const adminPassword = "morggy09";

    // Check if admin already exists
    const existingAdmins = await sql`
      SELECT id FROM admin_users WHERE phone_number = ${adminPhone}
    `;

    if (existingAdmins.length > 0) {
      return Response.json(
        {
          success: true,
          message: "Admin account already exists",
          admin: { phone: adminPhone, name: adminName },
        },
        { status: 200 },
      );
    }

    // Hash password
    const passwordHash = await hash(adminPassword);

    // Create admin account
    const adminResult = await sql`
      INSERT INTO admin_users (
        phone_number,
        full_name,
        password_hash,
        admin_role,
        is_active,
        is_verified,
        created_at
      )
      VALUES (
        ${adminPhone},
        ${adminName},
        ${passwordHash},
        'admin',
        true,
        true,
        CURRENT_TIMESTAMP
      )
      RETURNING id, phone_number, full_name, admin_role
    `;

    return Response.json(
      {
        success: true,
        message: "Admin account created successfully",
        admin: {
          id: adminResult[0].id,
          phone: adminResult[0].phone_number,
          name: adminResult[0].full_name,
          role: adminResult[0].admin_role,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Error setting up admin credentials:", error);
    return Response.json(
      { error: error.message || "Failed to setup admin credentials" },
      { status: 500 },
    );
  }
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const setupToken = searchParams.get("token");

    // Validate setup token
    if (setupToken !== process.env.ADMIN_SETUP_TOKEN) {
      return Response.json({ error: "Invalid setup token" }, { status: 401 });
    }

    const adminPhone = formatPhoneNumber("0794339940");

    // Check if admin exists
    const admins = await sql`
      SELECT id, phone_number, full_name, admin_role, is_active, is_verified
      FROM admin_users
      WHERE phone_number = ${adminPhone}
    `;

    if (admins.length === 0) {
      return Response.json(
        { exists: false, message: "Admin account not yet created" },
        { status: 404 },
      );
    }

    return Response.json(
      {
        exists: true,
        admin: {
          id: admins[0].id,
          phone: admins[0].phone_number,
          name: admins[0].full_name,
          role: admins[0].admin_role,
          isActive: admins[0].is_active,
          isVerified: admins[0].is_verified,
        },
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error checking admin credentials:", error);
    return Response.json(
      { error: error.message || "Failed to check admin credentials" },
      { status: 500 },
    );
  }
}
