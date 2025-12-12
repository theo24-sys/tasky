/**
 * POST /api/auth/signin
 * Sign in user with phone and password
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

    // Get user
    const users = await sql`
      SELECT id, full_name as "fullName", phone_number as "phone", password_hash as "passwordHash", 
             is_suspended as "isSuspended", suspension_reason as "suspensionReason",
             account_activated as "accountActivated", is_active as "isActive"
      FROM users 
      WHERE phone_number = ${formattedPhone}
    `;

    if (users.length === 0) {
      return Response.json(
        { error: "Invalid phone or password" },
        { status: 401 },
      );
    }

    const user = users[0];

    // Check if user is active
    if (!user.isActive) {
      return Response.json(
        { error: "Account has been deactivated" },
        { status: 403 },
      );
    }

    // Check if user is suspended
    if (user.isSuspended) {
      return Response.json(
        {
          error: `Account suspended: ${user.suspensionReason || "No reason provided"}`,
        },
        { status: 403 },
      );
    }

    // Verify password
    const passwordMatch = await verify(user.passwordHash, password);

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
        message: "Sign in successful",
        user: {
          id: user.id,
          phone: user.phone,
          fullName: user.fullName,
          accountActivated: user.accountActivated,
        },
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error during signin:", error);
    return Response.json(
      { error: error.message || "Failed to sign in" },
      { status: 500 },
    );
  }
}
