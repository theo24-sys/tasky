/**
 * POST /api/auth/phone/request-otp
 * Request OTP for phone authentication
 * Body: { phone, mode: 'signup' | 'signin' }
 */

import sql from "@/app/api/utils/sql";
import {
  formatPhoneNumber,
  generateOTP,
  sendOTP,
} from "@/app/api/utils/phone-auth";

export async function POST(request) {
  try {
    const { phone, mode } = await request.json();

    // Validate input
    if (!phone || !mode) {
      return Response.json(
        { error: "Phone number and mode (signup/signin) are required" },
        { status: 400 },
      );
    }

    if (!["signup", "signin"].includes(mode)) {
      return Response.json(
        { error: "Mode must be either signup or signin" },
        { status: 400 },
      );
    }

    // Format phone number
    const formattedPhone = formatPhoneNumber(phone);

    // Check if phone already exists
    const existingUser = await sql`
      SELECT id, is_verified 
      FROM users 
      WHERE phone_number = ${formattedPhone}
    `;

    // Validate mode against existing user
    if (mode === "signup" && existingUser.length > 0) {
      return Response.json(
        { error: "Phone number already registered. Use signin instead." },
        { status: 400 },
      );
    }

    if (mode === "signin" && existingUser.length === 0) {
      return Response.json(
        { error: "Phone number not found. Use signup to create account." },
        { status: 404 },
      );
    }

    // Generate OTP
    const otp = generateOTP();
    const otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // For signup, create new user with OTP
    if (mode === "signup") {
      await sql`
        INSERT INTO users (phone_number, otp_code, otp_expires_at, is_verified)
        VALUES (${formattedPhone}, ${otp}, ${otpExpiresAt}, false)
      `;
    } else {
      // For signin, update existing user with OTP
      await sql`
        UPDATE users 
        SET otp_code = ${otp}, otp_expires_at = ${otpExpiresAt}
        WHERE phone_number = ${formattedPhone}
      `;
    }

    // Send OTP via SMS
    await sendOTP(formattedPhone, otp);

    return Response.json(
      {
        success: true,
        message: `OTP sent to ${formattedPhone}`,
        phone: formattedPhone,
        // For development only - remove in production
        devOTP: process.env.NODE_ENV === "development" ? otp : undefined,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error requesting OTP:", error);
    return Response.json(
      { error: error.message || "Failed to request OTP" },
      { status: 500 },
    );
  }
}
