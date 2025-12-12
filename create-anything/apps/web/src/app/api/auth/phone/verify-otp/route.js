/**
 * POST /api/auth/phone/verify-otp
 * Verify OTP and create user session
 * Body: { phone, otp }
 */

import sql from "@/app/api/utils/sql";
import {
  formatPhoneNumber,
  clearOTP,
  generateReferralCode,
} from "@/app/api/utils/phone-auth";

export async function POST(request) {
  try {
    const { phone, otp } = await request.json();

    // Validate input
    if (!phone || !otp) {
      return Response.json(
        { error: "Phone number and OTP are required" },
        { status: 400 },
      );
    }

    // Format phone number
    const formattedPhone = formatPhoneNumber(phone);

    // Get user
    const users = await sql`
      SELECT id, otp_code, otp_expires_at, is_verified, phone_number 
      FROM users 
      WHERE phone_number = ${formattedPhone}
    `;

    if (users.length === 0) {
      return Response.json({ error: "User not found" }, { status: 404 });
    }

    const user = users[0];
    const now = new Date();

    // Check if OTP expired
    if (!user.otp_expires_at || new Date(user.otp_expires_at) < now) {
      return Response.json(
        { error: "OTP has expired. Request a new one." },
        { status: 400 },
      );
    }

    // Check if OTP matches
    if (user.otp_code !== otp.toString()) {
      return Response.json({ error: "Invalid OTP" }, { status: 400 });
    }

    // Mark user as verified and clear OTP
    let updateData = {
      is_verified: true,
      otp_code: null,
      otp_expires_at: null,
    };

    // Generate referral code on first verification
    if (!user.is_verified) {
      updateData.referral_code = generateReferralCode(user.id);
    }

    await sql`
      UPDATE users 
      SET 
        is_verified = true,
        otp_code = NULL,
        otp_expires_at = NULL,
        referral_code = COALESCE(referral_code, ${updateData.referral_code || null})
      WHERE id = ${user.id}
    `;

    // Clear OTP
    await clearOTP(formattedPhone);

    return Response.json(
      {
        success: true,
        message: "OTP verified successfully",
        user: {
          id: user.id,
          phone: user.phone_number,
          is_verified: true,
        },
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error verifying OTP:", error);
    return Response.json(
      { error: error.message || "Failed to verify OTP" },
      { status: 500 },
    );
  }
}
