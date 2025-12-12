/**
 * POST /api/admin/hash-password
 * Temporary endpoint to hash a password for admin setup
 * Body: { password }
 */

import { hashPassword } from "@/app/api/utils/admin-auth";

export async function POST(request) {
  try {
    const { password } = await request.json();

    if (!password) {
      return Response.json({ error: "Password is required" }, { status: 400 });
    }

    if (password.length < 6) {
      return Response.json(
        { error: "Password must be at least 6 characters" },
        { status: 400 },
      );
    }

    const hashedPassword = await hashPassword(password);

    return Response.json(
      {
        success: true,
        hashedPassword,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error hashing password:", error);
    return Response.json(
      { error: error.message || "Failed to hash password" },
      { status: 500 },
    );
  }
}
