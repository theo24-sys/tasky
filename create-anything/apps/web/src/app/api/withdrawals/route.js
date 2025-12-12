/**
 * POST /api/withdrawals
 * Request a withdrawal with automatic commission calculation
 * Body: { phone, amount, paymentMethod, mpesaPhone }
 */

import sql from "@/app/api/utils/sql";
import { formatPhoneNumber } from "@/app/api/utils/phone-auth";

async function getCommissionPercentage(amount) {
  try {
    const config = await sql`
      SELECT commission_percentage 
      FROM commission_config 
      WHERE min_amount <= ${amount} 
        AND max_amount >= ${amount}
        AND is_active = true
      LIMIT 1
    `;

    if (config.length === 0) {
      throw new Error("No commission configuration found for this amount");
    }

    return parseFloat(config[0].commission_percentage);
  } catch (error) {
    console.error("Error getting commission:", error);
    throw error;
  }
}

export async function POST(request) {
  try {
    const { phone, amount, paymentMethod, mpesaPhone } = await request.json();

    // Validate input
    if (!phone || !amount || !paymentMethod) {
      return Response.json(
        { error: "Phone, amount, and paymentMethod are required" },
        { status: 400 },
      );
    }

    if (amount <= 0) {
      return Response.json(
        { error: "Amount must be greater than 0" },
        { status: 400 },
      );
    }

    const formattedPhone = formatPhoneNumber(phone);

    // Get system settings
    const settings = await sql`
      SELECT setting_value 
      FROM system_settings 
      WHERE setting_key IN ('min_withdrawal', 'max_withdrawal_per_day')
    `;

    const minWithdrawal = parseInt(
      settings.find((s) => s.setting_key === "min_withdrawal")?.setting_value ||
        750,
    );
    const maxWithdrawalPerDay = parseInt(
      settings.find((s) => s.setting_key === "max_withdrawal_per_day")
        ?.setting_value || 10000,
    );

    // Validate withdrawal amount
    if (amount < minWithdrawal) {
      return Response.json(
        { error: `Minimum withdrawal is Ksh ${minWithdrawal}` },
        { status: 400 },
      );
    }

    if (amount > maxWithdrawalPerDay) {
      return Response.json(
        { error: `Maximum withdrawal per day is Ksh ${maxWithdrawalPerDay}` },
        { status: 400 },
      );
    }

    // Get user
    const users = await sql`
      SELECT id, main_balance, is_suspended 
      FROM users 
      WHERE phone_number = ${formattedPhone}
    `;

    if (users.length === 0) {
      return Response.json({ error: "User not found" }, { status: 404 });
    }

    const user = users[0];
    const userBalance = parseFloat(user.main_balance);

    // Check if user is suspended
    if (user.is_suspended) {
      return Response.json({ error: "Account is suspended" }, { status: 403 });
    }

    // Check sufficient balance
    if (userBalance < amount) {
      return Response.json(
        {
          error: `Insufficient balance. You have Ksh ${userBalance.toFixed(2)}`,
        },
        { status: 400 },
      );
    }

    // Check daily withdrawal limit
    const today = new Date().toISOString().split("T")[0];
    const dailyWithdrawals = await sql`
      SELECT COALESCE(SUM(withdrawal_amount), 0) as total
      FROM withdrawals
      WHERE user_id = ${user.id} 
        AND status IN ('pending', 'approved', 'completed')
        AND DATE(created_at) = ${today}
    `;

    const totalWithdrawnToday = parseFloat(dailyWithdrawals[0].total);
    if (totalWithdrawnToday + amount > maxWithdrawalPerDay) {
      return Response.json(
        {
          error: `Daily withdrawal limit exceeded. Already withdrawn Ksh ${totalWithdrawnToday.toFixed(2)} today.`,
        },
        { status: 400 },
      );
    }

    // Get commission percentage
    const commissionPercentage = await getCommissionPercentage(amount);
    const commissionAmount = (amount * commissionPercentage) / 100;
    const netAmount = amount - commissionAmount;

    // Create withdrawal record
    const withdrawal = await sql`
      INSERT INTO withdrawals (
        user_id,
        withdrawal_amount,
        commission_amount,
        net_amount,
        commission_percentage,
        payment_method,
        mpesa_phone,
        status
      )
      VALUES (
        ${user.id},
        ${amount},
        ${commissionAmount},
        ${netAmount},
        ${commissionPercentage},
        ${paymentMethod},
        ${mpesaPhone || null},
        'pending'
      )
      RETURNING id, withdrawal_amount, commission_amount, net_amount, status, created_at
    `;

    // Deduct from balance immediately
    await sql`
      UPDATE users
      SET main_balance = main_balance - ${amount}
      WHERE id = ${user.id}
    `;

    // Log transaction
    await sql`
      INSERT INTO transaction_logs (
        user_id,
        transaction_type,
        amount,
        transaction_details
      )
      VALUES (
        ${user.id},
        'withdrawal',
        ${amount},
        ${JSON.stringify({
          withdrawalId: withdrawal[0].id,
          paymentMethod,
          commissionPercentage,
          commissionAmount: commissionAmount.toFixed(2),
          netAmount: netAmount.toFixed(2),
          status: "pending",
        })}
      )
    `;

    return Response.json(
      {
        success: true,
        message: "Withdrawal request created. Awaiting approval.",
        withdrawal: {
          id: withdrawal[0].id,
          withdrawalAmount: parseFloat(withdrawal[0].withdrawal_amount),
          status: withdrawal[0].status,
          createdAt: withdrawal[0].created_at,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Error creating withdrawal:", error);
    return Response.json(
      { error: error.message || "Failed to create withdrawal" },
      { status: 500 },
    );
  }
}

/**
 * GET /api/withdrawals
 * Get user's withdrawals
 * Query: { phone, status }
 */
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const phone = searchParams.get("phone");
    const status = searchParams.get("status");

    if (!phone) {
      return Response.json(
        { error: "Phone number is required" },
        { status: 400 },
      );
    }

    const formattedPhone = formatPhoneNumber(phone);

    // Get user
    const users = await sql`
      SELECT id FROM users WHERE phone_number = ${formattedPhone}
    `;

    if (users.length === 0) {
      return Response.json({ error: "User not found" }, { status: 404 });
    }

    let withdrawals;
    if (status) {
      withdrawals = await sql`
        SELECT id, withdrawal_amount, status, 
               created_at, approved_at, completed_at
        FROM withdrawals 
        WHERE user_id = ${users[0].id} AND status = ${status}
        ORDER BY created_at DESC
      `;
    } else {
      withdrawals = await sql`
        SELECT id, withdrawal_amount, status, 
               created_at, approved_at, completed_at
        FROM withdrawals 
        WHERE user_id = ${users[0].id}
        ORDER BY created_at DESC
      `;
    }

    return Response.json(
      {
        success: true,
        withdrawals: withdrawals.map((w) => ({
          id: w.id,
          withdrawalAmount: parseFloat(w.withdrawal_amount),
          status: w.status,
          createdAt: w.created_at,
          approvedAt: w.approved_at,
          completedAt: w.completed_at,
        })),
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error fetching withdrawals:", error);
    return Response.json(
      { error: error.message || "Failed to fetch withdrawals" },
      { status: 500 },
    );
  }
}
