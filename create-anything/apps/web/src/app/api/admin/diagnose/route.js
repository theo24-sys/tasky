/**
 * POST /api/admin/diagnose
 * Database diagnostic tool - checks database connectivity and schema
 */

import sql from "@/app/api/utils/sql";

export async function POST(request) {
  const diagnostics = [];
  const errors = [];

  try {
    const setupToken = request.headers.get("x-setup-token");

    if (!setupToken || setupToken !== process.env.ADMIN_SETUP_TOKEN) {
      return Response.json({ error: "Invalid setup token" }, { status: 401 });
    }

    diagnostics.push("✅ Setup token validated");

    // Test 1: Database Connection
    try {
      await sql`SELECT 1 as test`;
      diagnostics.push("✅ Database connection: OK");
    } catch (err) {
      errors.push(`❌ Database connection failed: ${err.message}`);
      diagnostics.push(`❌ Database connection: FAILED - ${err.message}`);
    }

    // Test 2: Check admin_users table
    try {
      const adminCheck = await sql`
        SELECT COUNT(*) as count, 
               COUNT(CASE WHEN admin_role IS NOT NULL THEN 1 END) as with_roles
        FROM admin_users
      `;
      diagnostics.push(
        `✅ admin_users table: ${adminCheck[0].count} total, ${adminCheck[0].with_roles} with roles`,
      );
    } catch (err) {
      errors.push(`❌ admin_users table error: ${err.message}`);
      diagnostics.push(`❌ admin_users table: ${err.message}`);
    }

    // Test 3: Check tasks table
    try {
      const taskCheck = await sql`
        SELECT COUNT(*) as count,
               COUNT(CASE WHEN estimated_time_minutes IS NOT NULL THEN 1 END) as with_time,
               COUNT(CASE WHEN task_tier IS NOT NULL THEN 1 END) as with_tier
        FROM tasks
      `;
      diagnostics.push(
        `✅ tasks table: ${taskCheck[0].count} total, ${taskCheck[0].with_time} with time, ${taskCheck[0].with_tier} with tier`,
      );
    } catch (err) {
      errors.push(`❌ tasks table error: ${err.message}`);
      diagnostics.push(`❌ tasks table: ${err.message}`);
    }

    // Test 4: Check users table
    try {
      const userCheck = await sql`SELECT COUNT(*) as count FROM users`;
      diagnostics.push(`✅ users table: ${userCheck[0].count} users`);
    } catch (err) {
      errors.push(`❌ users table error: ${err.message}`);
      diagnostics.push(`❌ users table: ${err.message}`);
    }

    // Test 5: Check analytics_logs table
    try {
      const analyticsCheck =
        await sql`SELECT COUNT(*) as count FROM analytics_logs`;
      diagnostics.push(
        `✅ analytics_logs table: ${analyticsCheck[0].count} entries`,
      );
    } catch (err) {
      errors.push(`❌ analytics_logs table error: ${err.message}`);
      diagnostics.push(`❌ analytics_logs table: ${err.message}`);
    }

    // Test 6: Check transaction_logs table
    try {
      const txCheck = await sql`SELECT COUNT(*) as count FROM transaction_logs`;
      diagnostics.push(
        `✅ transaction_logs table: ${txCheck[0].count} transactions`,
      );
    } catch (err) {
      errors.push(`❌ transaction_logs table error: ${err.message}`);
      diagnostics.push(`❌ transaction_logs table: ${err.message}`);
    }

    // Test 7: Check withdrawals table
    try {
      const withdrawalCheck =
        await sql`SELECT COUNT(*) as count FROM withdrawals`;
      diagnostics.push(
        `✅ withdrawals table: ${withdrawalCheck[0].count} withdrawals`,
      );
    } catch (err) {
      errors.push(`❌ withdrawals table error: ${err.message}`);
      diagnostics.push(`❌ withdrawals table: ${err.message}`);
    }

    // Test 8: Check task_submissions table
    try {
      const submissionCheck =
        await sql`SELECT COUNT(*) as count FROM task_submissions`;
      diagnostics.push(
        `✅ task_submissions table: ${submissionCheck[0].count} submissions`,
      );
    } catch (err) {
      errors.push(`❌ task_submissions table error: ${err.message}`);
      diagnostics.push(`❌ task_submissions table: ${err.message}`);
    }

    // Test 9: Environment variables
    diagnostics.push("");
    diagnostics.push("Environment Check:");
    diagnostics.push(
      process.env.DATABASE_URL
        ? "✅ DATABASE_URL is set"
        : "❌ DATABASE_URL is missing",
    );
    diagnostics.push(
      process.env.ADMIN_SETUP_TOKEN
        ? "✅ ADMIN_SETUP_TOKEN is set"
        : "❌ ADMIN_SETUP_TOKEN is missing",
    );

    return Response.json(
      {
        success: errors.length === 0,
        diagnostics,
        errors: errors.length > 0 ? errors : null,
        summary: {
          totalTests: 8,
          passed: 8 - errors.length,
          failed: errors.length,
        },
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Diagnostic error:", error);
    return Response.json(
      {
        success: false,
        error: "Diagnostic failed",
        message: error.message,
        diagnostics,
        errors: [...errors, error.message],
      },
      { status: 500 },
    );
  }
}
