/**
 * POST /api/admin/migrate-roles
 * Database migration to set up admin roles and compliance structure
 * ONE-TIME SETUP - Run this once before publishing
 */

import sql from "@/app/api/utils/sql";

export async function POST(request) {
  const migrationLog = [];
  let currentStep = "initialization";

  try {
    const setupToken = request.headers.get("x-setup-token");

    // Verify setup token
    if (!setupToken) {
      return Response.json(
        { error: "Setup token required in x-setup-token header" },
        { status: 401 },
      );
    }

    if (setupToken !== process.env.ADMIN_SETUP_TOKEN) {
      return Response.json({ error: "Invalid setup token" }, { status: 401 });
    }

    migrationLog.push("🔐 Setup token validated successfully");

    // STEP 1: Fix Admin Roles
    try {
      currentStep = "admin_roles";
      migrationLog.push("📝 STEP 1: Setting up admin roles...");

      // Check if any admins exist
      const adminCount = await sql`SELECT COUNT(*) as count FROM admin_users`;
      migrationLog.push(`  Found ${adminCount[0].count} admin(s) in database`);

      if (parseInt(adminCount[0].count) === 0) {
        migrationLog.push("  ⚠️ No admins found - skipping role assignment");
      } else {
        // Set first admin as super_admin
        const firstAdminUpdate = await sql`
          UPDATE admin_users 
          SET admin_role = 'super_admin' 
          WHERE id = (SELECT id FROM admin_users ORDER BY id ASC LIMIT 1)
          RETURNING id, phone_number, admin_role
        `;

        if (firstAdminUpdate.length > 0) {
          migrationLog.push(
            `  ✅ Set admin ID ${firstAdminUpdate[0].id} (${firstAdminUpdate[0].phone_number}) as super_admin`,
          );
        }

        // Set default role for admins without roles
        const defaultRoleUpdate = await sql`
          UPDATE admin_users 
          SET admin_role = 'moderator' 
          WHERE admin_role IS NULL OR admin_role = ''
        `;

        migrationLog.push(
          `  ✅ Set ${defaultRoleUpdate.length} admin(s) to default role 'moderator'`,
        );
      }
    } catch (stepError) {
      migrationLog.push(`  ❌ Error in STEP 1: ${stepError.message}`);
      throw new Error(`Admin roles setup failed: ${stepError.message}`);
    }

    // STEP 2: Update Existing Tasks with Compliance Fields
    try {
      currentStep = "task_compliance";
      migrationLog.push("📝 STEP 2: Updating tasks with compliance fields...");

      // Check if tasks table exists and has records
      const taskCount = await sql`SELECT COUNT(*) as count FROM tasks`;
      migrationLog.push(`  Found ${taskCount[0].count} task(s) in database`);

      if (parseInt(taskCount[0].count) === 0) {
        migrationLog.push("  ⚠️ No tasks found - skipping task updates");
      } else {
        // Set default values for tasks missing required fields
        const taskUpdate = await sql`
          UPDATE tasks
          SET 
            admin_assigned_difficulty = COALESCE(admin_assigned_difficulty, 2),
            estimated_time_minutes = COALESCE(estimated_time_minutes, 
              CASE 
                WHEN reward_amount < 20 THEN 5
                WHEN reward_amount < 50 THEN 10
                ELSE 15
              END
            ),
            task_tier = COALESCE(task_tier, 1),
            requires_human_review = COALESCE(requires_human_review, true),
            task_origin = COALESCE(task_origin, 'internal')
          WHERE 
            admin_assigned_difficulty IS NULL 
            OR estimated_time_minutes IS NULL
            OR task_tier IS NULL
            OR requires_human_review IS NULL
            OR task_origin IS NULL
        `;

        migrationLog.push(
          `  ✅ Updated ${taskUpdate.length} task(s) with default compliance values`,
        );
      }
    } catch (stepError) {
      migrationLog.push(`  ❌ Error in STEP 2: ${stepError.message}`);
      throw new Error(`Task compliance update failed: ${stepError.message}`);
    }

    // STEP 3: Calculate Effective Payout Rates
    try {
      currentStep = "epr_calculation";
      migrationLog.push(
        "📝 STEP 3: Calculating Effective Payout Rates (EPR)...",
      );

      const eprUpdate = await sql`
        UPDATE tasks
        SET effective_payout_rate = reward_amount / NULLIF(estimated_time_minutes, 0)
        WHERE estimated_time_minutes > 0
      `;

      migrationLog.push(`  ✅ Calculated EPR for ${eprUpdate.length} task(s)`);
    } catch (stepError) {
      migrationLog.push(`  ❌ Error in STEP 3: ${stepError.message}`);
      throw new Error(`EPR calculation failed: ${stepError.message}`);
    }

    // STEP 4: Check EPR Compliance
    try {
      currentStep = "epr_compliance";
      migrationLog.push("📝 STEP 4: Checking EPR compliance...");

      const lowEprTasks = await sql`
        SELECT 
          id, 
          title, 
          task_tier, 
          reward_amount, 
          estimated_time_minutes,
          effective_payout_rate,
          CASE task_tier
            WHEN 1 THEN 3.0
            WHEN 2 THEN 9.0
            WHEN 3 THEN 18.0
          END as min_epr
        FROM tasks
        WHERE 
          effective_payout_rate < CASE task_tier
            WHEN 1 THEN 3.0
            WHEN 2 THEN 9.0
            WHEN 3 THEN 18.0
          END
          AND is_active = true
      `;

      if (lowEprTasks.length > 0) {
        migrationLog.push(
          `  ⚠️ WARNING: ${lowEprTasks.length} task(s) have EPR below tier minimum`,
        );
        lowEprTasks.slice(0, 5).forEach((task) => {
          migrationLog.push(
            `    - Task #${task.id}: "${task.title}" - EPR: ${parseFloat(task.effective_payout_rate).toFixed(2)} KES/min (Min: ${task.min_epr} KES/min)`,
          );
        });
        if (lowEprTasks.length > 5) {
          migrationLog.push(`    ... and ${lowEprTasks.length - 5} more`);
        }
      } else {
        migrationLog.push("  ✅ All active tasks meet EPR requirements");
      }

      // Store low EPR tasks for later
      var lowEprTasksList = lowEprTasks;
    } catch (stepError) {
      migrationLog.push(`  ❌ Error in STEP 4: ${stepError.message}`);
      // Non-critical error, continue
      var lowEprTasksList = [];
    }

    // STEP 5: Initialize Analytics Tables
    try {
      currentStep = "analytics";
      migrationLog.push("📝 STEP 5: Initializing analytics...");

      // Log migration event
      await sql`
        INSERT INTO analytics_logs (metric_type, metric_value, date_recorded, hour_recorded)
        VALUES (
          'system_migration',
          1,
          CURRENT_DATE,
          EXTRACT(HOUR FROM CURRENT_TIMESTAMP)
        )
      `;

      migrationLog.push("  ✅ Analytics initialized");
    } catch (stepError) {
      migrationLog.push(
        `  ⚠️ Analytics logging failed (non-critical): ${stepError.message}`,
      );
      // Non-critical, continue
    }

    // STEP 6: Create System Health Check
    try {
      currentStep = "health_check";
      migrationLog.push("📝 STEP 6: Running system health check...");

      const healthCheck = {
        admins:
          await sql`SELECT COUNT(*) as count FROM admin_users WHERE is_active = true`,
        superAdmins:
          await sql`SELECT COUNT(*) as count FROM admin_users WHERE admin_role = 'super_admin'`,
        tasks:
          await sql`SELECT COUNT(*) as count FROM tasks WHERE is_active = true`,
        users:
          await sql`SELECT COUNT(*) as count FROM users WHERE is_active = true`,
        pendingWithdrawals:
          await sql`SELECT COUNT(*) as count FROM withdrawals WHERE status = 'pending'`,
        pendingSubmissions:
          await sql`SELECT COUNT(*) as count FROM task_submissions WHERE status = 'pending'`,
      };

      migrationLog.push(`  ✅ System Health:`);
      migrationLog.push(`    - Active Admins: ${healthCheck.admins[0].count}`);
      migrationLog.push(
        `    - Super Admins: ${healthCheck.superAdmins[0].count}`,
      );
      migrationLog.push(`    - Active Tasks: ${healthCheck.tasks[0].count}`);
      migrationLog.push(`    - Active Users: ${healthCheck.users[0].count}`);
      migrationLog.push(
        `    - Pending Withdrawals: ${healthCheck.pendingWithdrawals[0].count}`,
      );
      migrationLog.push(
        `    - Pending Submissions: ${healthCheck.pendingSubmissions[0].count}`,
      );

      var healthCheckData = healthCheck;
    } catch (stepError) {
      migrationLog.push(`  ❌ Error in STEP 6: ${stepError.message}`);
      throw new Error(`Health check failed: ${stepError.message}`);
    }

    // STEP 7: Generate Admin Report
    try {
      currentStep = "admin_report";
      migrationLog.push("📝 STEP 7: Admin Role Assignment:");

      const adminReport = await sql`
        SELECT 
          id,
          phone_number,
          full_name,
          admin_role,
          is_active,
          created_at
        FROM admin_users
        ORDER BY 
          CASE admin_role
            WHEN 'super_admin' THEN 1
            WHEN 'finance_admin' THEN 2
            WHEN 'moderator' THEN 3
            ELSE 4
          END,
          id ASC
      `;

      adminReport.forEach((admin) => {
        migrationLog.push(
          `  ${admin.is_active ? "✅" : "❌"} ${admin.full_name || admin.phone_number} - ${admin.admin_role}`,
        );
      });

      var adminReportData = adminReport;
    } catch (stepError) {
      migrationLog.push(`  ❌ Error in STEP 7: ${stepError.message}`);
      var adminReportData = [];
    }

    // STEP 8: Log migration to transaction_logs
    try {
      currentStep = "logging";
      await sql`
        INSERT INTO transaction_logs (transaction_type, transaction_details)
        VALUES (
          'database_migration',
          ${JSON.stringify({
            timestamp: new Date().toISOString(),
            steps: migrationLog,
            healthCheck: {
              admins: parseInt(healthCheckData.admins[0].count),
              tasks: parseInt(healthCheckData.tasks[0].count),
              users: parseInt(healthCheckData.users[0].count),
            },
            lowEprTasks: lowEprTasksList ? lowEprTasksList.length : 0,
          })}
        )
      `;
    } catch (stepError) {
      migrationLog.push(
        `  ⚠️ Transaction logging failed (non-critical): ${stepError.message}`,
      );
    }

    migrationLog.push("");
    migrationLog.push("✅ MIGRATION COMPLETED SUCCESSFULLY");

    return Response.json(
      {
        success: true,
        message: "Database migration completed successfully",
        migrationLog,
        healthCheck: {
          admins: parseInt(healthCheckData.admins[0].count),
          superAdmins: parseInt(healthCheckData.superAdmins[0].count),
          tasks: parseInt(healthCheckData.tasks[0].count),
          users: parseInt(healthCheckData.users[0].count),
          pendingWithdrawals: parseInt(
            healthCheckData.pendingWithdrawals[0].count,
          ),
          pendingSubmissions: parseInt(
            healthCheckData.pendingSubmissions[0].count,
          ),
        },
        adminRoles: adminReportData.map((a) => ({
          id: a.id,
          phone: a.phone_number,
          name: a.full_name,
          role: a.admin_role,
          active: a.is_active,
        })),
        warnings:
          lowEprTasksList && lowEprTasksList.length > 0
            ? {
                lowEprTasks: lowEprTasksList.map((t) => ({
                  id: t.id,
                  title: t.title,
                  epr: parseFloat(t.effective_payout_rate).toFixed(2),
                  minEpr: t.min_epr,
                })),
              }
            : null,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Migration error:", error);
    migrationLog.push("");
    migrationLog.push(`❌ MIGRATION FAILED AT: ${currentStep}`);
    migrationLog.push(`Error: ${error.message}`);

    return Response.json(
      {
        error: "Migration failed",
        message: error.message,
        failedAt: currentStep,
        migrationLog,
        details: error.toString(),
        stack: process.env.NODE_ENV === "development" ? error.stack : undefined,
      },
      { status: 500 },
    );
  }
}
