/**
 * Phone Authentication Utilities
 * Handles OTP generation, validation, and phone number formatting for Kenya
 */

import sql from "./sql";

// Generate 6-digit OTP
export function generateOTP() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

// Format Kenyan phone number (254 country code)
export function formatPhoneNumber(phone) {
  // Remove all non-digits
  const cleaned = phone.replace(/\D/g, "");

  // If starts with 254, keep as is
  if (cleaned.startsWith("254")) {
    return cleaned;
  }

  // If starts with 0, replace with 254
  if (cleaned.startsWith("0")) {
    return "254" + cleaned.substring(1);
  }

  // If 10 digits (like 0123456789), add 254
  if (cleaned.length === 10) {
    return "254" + cleaned.substring(1);
  }

  // If already formatted correctly, return
  if (cleaned.length === 12 && cleaned.startsWith("254")) {
    return cleaned;
  }

  return cleaned;
}

// Generate unique referral code (max 20 characters for database)
export function generateReferralCode(userId) {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let code = "REF";
  // Add 17 more random characters to reach max 20 characters
  for (let i = 0; i < 17; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code.substring(0, 20); // Ensure it never exceeds 20 characters
}

// Send OTP (mock implementation - replace with actual SMS service)
export async function sendOTP(phone, otp) {
  try {
    // TODO: Replace with actual SMS service (Twilio, Africa's Talking, etc)
    console.log(`[OTP] Sending to ${phone}: ${otp}`);

    // For development, you can use Africa's Talking API
    // const response = await fetch('https://api.sandbox.africastalking.com/version1/messaging', {
    //   method: 'POST',
    //   headers: {
    //     'Accept': 'application/json',
    //     'Content-Type': 'application/x-www-form-urlencoded',
    //     'Authorization': `Bearer ${process.env.AFRICAS_TALKING_API_KEY}`,
    //   },
    //   body: new URLSearchParams({
    //     username: 'sandbox',
    //     to: `+${phone}`,
    //     message: `Your verification code is: ${otp}. Valid for 10 minutes.`,
    //   }),
    // });

    return { success: true, message: "OTP sent successfully" };
  } catch (error) {
    console.error("Error sending OTP:", error);
    throw new Error("Failed to send OTP");
  }
}

// Verify OTP
export async function verifyOTP(phone, providedOTP) {
  try {
    const result = await sql`
      SELECT otp_code, otp_expires_at 
      FROM users 
      WHERE phone_number = ${phone}
    `;

    if (result.length === 0) {
      throw new Error("User not found");
    }

    const user = result[0];
    const now = new Date();

    // Check if OTP expired
    if (!user.otp_expires_at || new Date(user.otp_expires_at) < now) {
      throw new Error("OTP has expired");
    }

    // Check if OTP matches
    if (user.otp_code !== providedOTP.toString()) {
      throw new Error("Invalid OTP");
    }

    return { success: true, message: "OTP verified" };
  } catch (error) {
    console.error("Error verifying OTP:", error);
    throw error;
  }
}

// Clear OTP after verification
export async function clearOTP(phone) {
  try {
    await sql`
      UPDATE users 
      SET otp_code = NULL, otp_expires_at = NULL 
      WHERE phone_number = ${phone}
    `;
    return { success: true };
  } catch (error) {
    console.error("Error clearing OTP:", error);
    throw error;
  }
}
