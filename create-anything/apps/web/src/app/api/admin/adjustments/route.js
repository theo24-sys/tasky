import sql from "@/app/api/utils/sql";

export async function POST(request) {
  try {
    const body = await request.json();
    const {
      adminPhone,
      userPhone,
      adjustmentType,
      amount,
      reason,
      suspendUser,
      suspensionReason,
    } = body;

    // Verify admin
    const admin = await sql`
      SELECT id FROM admin_users 
      WHERE phone_number = ${adminPhone} AND is_active = true
    `;

    if (admin.length === 0) {
      return Response.json({ error: "Unauthorized admin" }, { status: 401 });
    }

    // Get user
    const user = await sql`
      SELECT id, main_balance FROM users WHERE phone_number = ${userPhone}
    `;

    if (user.length === 0) {
      return Response.json({ error: "User not found" }, { status: 404 });
    }

    const userId = user[0].id;
    const balanceBefore = parseFloat(user[0].main_balance);

    // Handle suspension
    if (suspendUser) {
      await sql`
        UPDATE users 
        SET is_suspended = true, suspension_reason = ${suspensionReason || null}
        WHERE id = ${userId}
      `;

      return Response.json({
        success: true,
        message: "User suspended successfully",
      });
    }

    // Handle balance adjustment
    if (!adjustmentType || !amount) {
      return Response.json(
        { error: "Adjustment type and amount required" },
        { status: 400 },
      );
    }

    const numAmount = parseFloat(amount);
    let newBalance;

    if (adjustmentType === "add") {
      newBalance = balanceBefore + numAmount;
    } else if (adjustmentType === "subtract") {
      newBalance = balanceBefore - numAmount;
    } else if (adjustmentType === "set") {
      newBalance = numAmount;
    } else {
      return Response.json(
        { error: "Invalid adjustment type" },
        { status: 400 },
      );
    }

    // Update user balance
    await sql`
      UPDATE users 
      SET main_balance = ${newBalance}
      WHERE id = ${userId}
    `;

    // Log the adjustment
    const adjustment = await sql`
      INSERT INTO balance_adjustments 
      (user_id, admin_id, adjustment_type, amount, reason, balance_before, balance_after)
      VALUES (${userId}, ${admin[0].id}, ${adjustmentType}, ${numAmount}, ${reason || null}, ${balanceBefore}, ${newBalance})
      RETURNING *
    `;

    return Response.json({
      success: true,
      adjustment: adjustment[0],
      newBalance,
    });
  } catch (error) {
    console.error("Error making adjustment:", error);
    return Response.json(
      { error: error.message || "Failed to make adjustment" },
      { status: 500 },
    );
  }
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const adminPhone = searchParams.get("adminPhone");
    const userPhone = searchParams.get("userPhone");

    if (!adminPhone) {
      return Response.json({ error: "Admin phone required" }, { status: 400 });
    }

    const admin = await sql`
      SELECT id FROM admin_users WHERE phone_number = ${adminPhone}
    `;

    if (admin.length === 0) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    let query;

    if (userPhone) {
      const user = await sql`
        SELECT id FROM users WHERE phone_number = ${userPhone}
      `;

      if (user.length === 0) {
        return Response.json({ error: "User not found" }, { status: 404 });
      }

      query = sql`
        SELECT ba.*, u.full_name, u.phone_number
        FROM balance_adjustments ba
        JOIN users u ON ba.user_id = u.id
        WHERE ba.user_id = ${user[0].id}
        ORDER BY ba.created_at DESC
      `;
    } else {
      query = sql`
        SELECT ba.*, u.full_name, u.phone_number
        FROM balance_adjustments ba
        JOIN users u ON ba.user_id = u.id
        ORDER BY ba.created_at DESC
        LIMIT 100
      `;
    }

    const adjustments = await query;
    return Response.json({ success: true, adjustments });
  } catch (error) {
    console.error("Error fetching adjustments:", error);
    return Response.json(
      { error: error.message || "Failed to fetch adjustments" },
      { status: 500 },
    );
  }
}
