/**
 * GET /api/referrals
 * Get user's referral information
 * Query: { phone }
 */

import sql from "@/app/api/utils/sql";
import { formatPhoneNumber } from "@/app/api/utils/phone-auth";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const phone = searchParams.get("phone");

    if (!phone) {
      return Response.json(
        { error: "Phone number is required" },
        { status: 400 },
      );
    }

    const formattedPhone = formatPhoneNumber(phone);

    // Get user
    const users = await sql`
      SELECT id, referral_code FROM users WHERE phone_number = ${formattedPhone}
    `;

    if (users.length === 0) {
      return Response.json({ error: "User not found" }, { status: 404 });
    }

    const user = users[0];

    // Get referral stats
    const referralStats = await sql`
      SELECT 
        COUNT(*) as total_referrals,
        COALESCE(SUM(CASE WHEN bonus_status = 'credited' THEN bonus_amount ELSE 0 END), 0) as credited_bonuses,
        COALESCE(SUM(CASE WHEN bonus_status = 'pending' THEN bonus_amount ELSE 0 END), 0) as pending_bonuses
      FROM referrals
      WHERE referrer_id = ${user.id}
    `;

    const stats = referralStats[0];

    // Get list of referred users
    const referredUsers = await sql`
      SELECT 
        u.id,
        u.phone_number,
        u.full_name,
        u.account_activated,
        u.activated_at,
        r.bonus_amount,
        r.bonus_status,
        r.created_at as referral_date
      FROM referrals r
      JOIN users u ON r.referred_user_id = u.id
      WHERE r.referrer_id = ${user.id}
      ORDER BY r.created_at DESC
    `;

    return Response.json(
      {
        success: true,
        referralInfo: {
          referralCode: user.referral_code,
          totalReferrals: parseInt(stats.total_referrals),
          creditedBonuses: parseFloat(stats.credited_bonuses),
          pendingBonuses: parseFloat(stats.pending_bonuses),
        },
        referredUsers: referredUsers.map((ru) => ({
          id: ru.id,
          phone: ru.phone_number,
          fullName: ru.full_name,
          accountActivated: ru.account_activated,
          activatedAt: ru.activated_at,
          bonusAmount: parseFloat(ru.bonus_amount) || 0,
          bonusStatus: ru.bonus_status,
          referralDate: ru.referral_date,
        })),
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error fetching referral info:", error);
    return Response.json(
      { error: error.message || "Failed to fetch referral info" },
      { status: 500 },
    );
  }
}

/**
 * POST /api/referrals/use-code
 * Use a referral code when registering
 * Body: { referralCode, userPhone }
 */
export async function POST(request) {
  try {
    const { referralCode, userPhone } = await request.json();

    if (!referralCode || !userPhone) {
      return Response.json(
        { error: "Referral code and user phone are required" },
        { status: 400 },
      );
    }

    const formattedPhone = formatPhoneNumber(userPhone);

    // Get referrer by code
    const referrers = await sql`
      SELECT id FROM users WHERE referral_code = ${referralCode}
    `;

    if (referrers.length === 0) {
      return Response.json({ error: "Invalid referral code" }, { status: 404 });
    }

    const referrerId = referrers[0].id;

    // Get new user
    const newUsers = await sql`
      SELECT id FROM users WHERE phone_number = ${formattedPhone}
    `;

    if (newUsers.length === 0) {
      return Response.json({ error: "User not found" }, { status: 404 });
    }

    const newUserId = newUsers[0].id;

    // Check if already referred
    const existing = await sql`
      SELECT id FROM referrals 
      WHERE referred_user_id = ${newUserId}
    `;

    if (existing.length > 0) {
      return Response.json(
        { error: "This account is already linked to a referrer" },
        { status: 400 },
      );
    }

    // Link referrer to new user
    await sql`
      UPDATE users
      SET referred_by_id = ${referrerId}
      WHERE id = ${newUserId}
    `;

    return Response.json(
      {
        success: true,
        message: "Referral code applied successfully",
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error applying referral code:", error);
    return Response.json(
      { error: error.message || "Failed to apply referral code" },
      { status: 500 },
    );
  }
}
