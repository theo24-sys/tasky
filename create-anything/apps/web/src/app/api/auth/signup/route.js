/**
 * POST /api/auth/signup
 * Register a new user with phone, password, and username
 * Body: { phone, password, fullName, referralCode }
 */

import sql from "@/app/api/utils/sql";
import { hash } from "argon2";
import {
  generateReferralCode,
  formatPhoneNumber,
} from "@/app/api/utils/phone-auth";

export async function POST(request) {
  try {
    const { phone, password, fullName, referralCode } = await request.json();

    // Validate input
    if (!phone || !password || !fullName) {
      return Response.json(
        { error: "Phone, password, and full name are required" },
        { status: 400 },
      );
    }

    // Validate phone format
    if (phone.length < 10) {
      return Response.json(
        { error: "Invalid phone number format" },
        { status: 400 },
      );
    }

    // Validate password strength
    if (password.length < 6) {
      return Response.json(
        { error: "Password must be at least 6 characters" },
        { status: 400 },
      );
    }

    // Validate name
    if (fullName.length < 2) {
      return Response.json(
        { error: "Full name must be at least 2 characters" },
        { status: 400 },
      );
    }

    // Format phone number
    const formattedPhone = formatPhoneNumber(phone);

    // Check if user already exists
    const existingUsers = await sql`
      SELECT id FROM users WHERE phone_number = ${formattedPhone}
    `;

    if (existingUsers.length > 0) {
      return Response.json(
        { error: "Phone number already registered" },
        { status: 409 },
      );
    }

    // Hash password
    const hashedPassword = await hash(password);

    // Get referred_by_id if referral code provided
    let referredById = null;
    if (referralCode) {
      const referrer = await sql`
        SELECT id FROM users WHERE referral_code = ${referralCode}
      `;
      if (referrer.length > 0) {
        referredById = referrer[0].id;
      }
    }

    // Generate referral code for new user
    const newReferralCode = generateReferralCode(Date.now());

    // Create user
    const result = await sql`
      INSERT INTO users (
        phone_number,
        full_name,
        password_hash,
        is_verified,
        referral_code,
        referred_by_id,
        is_active,
        account_activated
      ) VALUES (
        ${formattedPhone},
        ${fullName},
        ${hashedPassword},
        true,
        ${newReferralCode},
        ${referredById},
        true,
        false
      )
      RETURNING id, phone_number as "phone", full_name as "fullName", referral_code as "referralCode"
    `;

    const user = result[0];

    return Response.json(
      {
        success: true,
        message: "Account created successfully",
        user: {
          id: user.id,
          phone: user.phone,
          fullName: user.fullName,
          referralCode: user.referralCode,
          accountActivated: false,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Error during signup:", error);
    return Response.json(
      { error: error.message || "Failed to create account" },
      { status: 500 },
    );
  }
}
