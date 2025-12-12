/**
 * POST /api/admin/deposits/approve
 * Approve a deposit and IMMEDIATELY activate with initial tasks
 * Tasks available NOW - refresh daily at 00:00 until package expires
 */

import sql from "@/app/api/utils/sql";

export async function POST(request) {
  try {
    // Check admin authentication
    const adminPhone = request.headers.get("x-admin-phone");
    if (!adminPhone) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Verify admin exists
    const adminCheck = await sql`
      SELECT id FROM admin_users 
      WHERE phone_number = ${adminPhone} AND is_active = true
    `;

    if (adminCheck.length === 0) {
      return Response.json(
        { error: "Admin not found or inactive" },
        { status: 401 },
      );
    }

    const { depositId } = await request.json();

    if (!depositId) {
      return Response.json({ error: "depositId is required" }, { status: 400 });
    }

    // Get deposit details including package_tier
    const deposit = await sql`
      SELECT id, user_id as "userId", amount, package_tier as "packageTier"
      FROM deposits
      WHERE id = ${depositId}
    `;

    if (deposit.length === 0) {
      return Response.json({ error: "Deposit not found" }, { status: 404 });
    }

    const userId = deposit[0].userId;
    const depositAmount = parseFloat(deposit[0].amount);
    const packageTier = deposit[0].packageTier || 1;

    console.log(`✅ Approving Package ${packageTier} for user ${userId}`);

    // Update deposit status - mark as completed
    await sql`
      UPDATE deposits
      SET status = 'completed',
          verified_by_admin_id = ${adminCheck[0].id},
          verified_at = NOW()
      WHERE id = ${depositId}
    `;

    // ✅ IMMEDIATE ACTIVATION with 10-day expiration
    await sql`
      UPDATE users
      SET account_activated = true,
          activated_at = NOW(),
          is_active = true,
          current_package_id = ${packageTier},
          package_expiration_date = NOW() + INTERVAL '10 days'
      WHERE id = ${userId}
    `;

    // Log deposit as platform revenue (NOT user earning)
    await sql`
      INSERT INTO transaction_logs (user_id, admin_id, transaction_type, amount, transaction_details)
      VALUES (
        ${userId},
        ${adminCheck[0].id},
        'package_purchase_platform_revenue',
        ${depositAmount},
        ${JSON.stringify({
          depositId,
          packageTier,
          expirationDays: 10,
          note: "Package purchase - platform revenue (not added to user balance)",
        })}
      )
    `;

    // 🎯 GENERATE INITIAL TASKS IMMEDIATELY
    console.log(`🚀 Generating initial tasks for Package ${packageTier}...`);

    try {
      const taskGenResponse = await fetch(
        `${process.env.APP_URL || "http://localhost:3000"}/api/tasks/generate-initial-package-tasks`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userId, packageTier }),
        },
      );

      if (!taskGenResponse.ok) {
        console.error("Failed to generate initial tasks");
      } else {
        const taskGenData = await taskGenResponse.json();
        console.log(
          `✅ Generated ${taskGenData.tasksGenerated} tasks for user ${userId}`,
        );
      }
    } catch (taskError) {
      console.error("Error calling task generation:", taskError);
      // Continue even if task generation fails - admin can manually trigger
    }

    return Response.json(
      {
        success: true,
        message: `Package ${packageTier} activated IMMEDIATELY! User can start earning now. Tasks refresh daily at 00:00 for 10 days.`,
        packageTier: packageTier,
        depositAmount: depositAmount,
        expiresIn: "10 days",
        note: "Deposit recorded as platform revenue (not added to user balance)",
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error approving deposit:", error);
    return Response.json(
      { error: error.message || "Failed to approve deposit" },
      { status: 500 },
    );
  }
}
