/**
 * GET /api/users/profile
 * Get user profile and balance information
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

    const result = await sql`
      SELECT 
        id,
        phone_number,
        full_name,
        is_verified,
        is_active,
        is_suspended,
        suspension_reason,
        main_balance,
        task_earnings,
        referral_bonus,
        pending_earnings,
        total_withdrawn,
        account_activated,
        activated_at,
        referral_code,
        tasks_completed_today,
        last_task_reset_date,
        qualification_tier,
        created_at
      FROM users 
      WHERE phone_number = ${formattedPhone}
    `;

    if (result.length === 0) {
      return Response.json({ error: "User not found" }, { status: 404 });
    }

    const user = result[0];

    return Response.json(
      {
        success: true,
        user: {
          id: user.id,
          phone: user.phone_number,
          fullName: user.full_name,
          isVerified: user.is_verified,
          isActive: user.is_active,
          isSuspended: user.is_suspended,
          suspensionReason: user.suspension_reason,
          balances: {
            main: parseFloat(user.main_balance),
            taskEarnings: parseFloat(user.task_earnings),
            referralBonus: parseFloat(user.referral_bonus),
            pending: parseFloat(user.pending_earnings),
          },
          totalWithdrawn: parseFloat(user.total_withdrawn),
          accountActivated: user.account_activated,
          activated_at: user.activated_at,
          referralCode: user.referral_code,
          tasksCompletedToday: user.tasks_completed_today || 0,
          lastTaskResetDate: user.last_task_reset_date,
          qualification_tier: user.qualification_tier || 1,
          createdAt: user.created_at,
        },
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error fetching user profile:", error);
    return Response.json(
      { error: error.message || "Failed to fetch profile" },
      { status: 500 },
    );
  }
}

/**
 * PUT /api/users/profile
 * Update user profile
 * Body: { phone, fullName }
 */
export async function PUT(request) {
  try {
    const { phone, fullName } = await request.json();

    if (!phone) {
      return Response.json(
        { error: "Phone number is required" },
        { status: 400 },
      );
    }

    const formattedPhone = formatPhoneNumber(phone);

    // Check if user exists
    const existing = await sql`
      SELECT id FROM users WHERE phone_number = ${formattedPhone}
    `;

    if (existing.length === 0) {
      return Response.json({ error: "User not found" }, { status: 404 });
    }

    // Update user
    await sql`
      UPDATE users 
      SET full_name = ${fullName || null}
      WHERE phone_number = ${formattedPhone}
    `;

    return Response.json(
      {
        success: true,
        message: "Profile updated successfully",
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error updating profile:", error);
    return Response.json(
      { error: error.message || "Failed to update profile" },
      { status: 500 },
    );
  }
}
