import sql from "@/app/api/utils/sql";
import { hashPassword } from "@/app/api/utils/admin-auth";

export async function POST(request) {
  try {
    const body = await request.json();
    const { phone_number, full_name, password } = body;

    // Validate input
    if (!phone_number || !full_name || !password) {
      return Response.json(
        { error: "Missing required fields: phone_number, full_name, password" },
        { status: 400 },
      );
    }

    // Hash the password using Argon2
    const password_hash = await hashPassword(password);

    // Check if admin already exists
    const existing = await sql`
      SELECT id FROM admin_users WHERE phone_number = ${phone_number}
    `;

    if (existing.length > 0) {
      return Response.json(
        { error: "Admin account already exists for this phone number" },
        { status: 400 },
      );
    }

    // Insert the new admin user
    const result = await sql`
      INSERT INTO admin_users (phone_number, full_name, password_hash, is_verified, is_active, admin_role)
      VALUES (${phone_number}, ${full_name}, ${password_hash}, true, true, 'admin')
      RETURNING id, phone_number, full_name, admin_role
    `;

    return Response.json(
      {
        message: "Admin account created successfully",
        admin: result[0],
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Error creating admin account:", error);
    return Response.json(
      { error: error.message || "Failed to create admin account" },
      { status: 500 },
    );
  }
}
