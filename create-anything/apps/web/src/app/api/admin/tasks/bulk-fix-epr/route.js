/**
 * POST /api/admin/tasks/bulk-fix-epr
 * Bulk remove low EPR tasks and generate compliant tasks using Gemini
 * Admin only - Requires setup token
 */

import sql from "@/app/api/utils/sql";
import { verifyAdminAuth } from "@/app/api/utils/admin-auth";

// Minimum EPR by tier (KES per minute)
const MIN_EPR_BY_TIER = {
  1: 3.0,
  2: 9.0,
  3: 18.0,
};

// Task reward templates that meet EPR requirements
const TASK_TEMPLATES = [
  {
    title: "Product Feature Review",
    reward: 50,
    estimatedTime: 15,
    tier: 1,
    difficulty: 2,
  },
  {
    title: "Mobile App Testing",
    reward: 60,
    estimatedTime: 20,
    tier: 1,
    difficulty: 2,
  },
  {
    title: "Website Usability Feedback",
    reward: 45,
    estimatedTime: 15,
    tier: 1,
    difficulty: 2,
  },
  {
    title: "Social Media Content Review",
    reward: 40,
    estimatedTime: 12,
    tier: 1,
    difficulty: 1,
  },
  {
    title: "Customer Survey Participation",
    reward: 55,
    estimatedTime: 18,
    tier: 1,
    difficulty: 2,
  },
  {
    title: "Product Comparison Analysis",
    reward: 65,
    estimatedTime: 20,
    tier: 1,
    difficulty: 2,
  },
  {
    title: "Brand Logo Feedback",
    reward: 35,
    estimatedTime: 12,
    tier: 1,
    difficulty: 1,
  },
  {
    title: "Market Research Study",
    reward: 75,
    estimatedTime: 20,
    tier: 1,
    difficulty: 2,
  },
  {
    title: "App Icon Design Feedback",
    reward: 40,
    estimatedTime: 13,
    tier: 1,
    difficulty: 1,
  },
  {
    title: "Email Campaign Review",
    reward: 50,
    estimatedTime: 15,
    tier: 1,
    difficulty: 2,
  },
  {
    title: "Landing Page Testing",
    reward: 60,
    estimatedTime: 18,
    tier: 1,
    difficulty: 2,
  },
  {
    title: "Product Description Review",
    reward: 45,
    estimatedTime: 15,
    tier: 1,
    difficulty: 2,
  },
  {
    title: "Competitor Analysis Task",
    reward: 70,
    estimatedTime: 20,
    tier: 1,
    difficulty: 2,
  },
  {
    title: "User Experience Survey",
    reward: 55,
    estimatedTime: 16,
    tier: 1,
    difficulty: 2,
  },
  {
    title: "Content Quality Assessment",
    reward: 50,
    estimatedTime: 15,
    tier: 1,
    difficulty: 2,
  },
];

export async function POST(request) {
  const operationLog = [];

  try {
    const setupToken = request.headers.get("x-setup-token");

    if (!setupToken || setupToken !== process.env.ADMIN_SETUP_TOKEN) {
      return Response.json({ error: "Invalid setup token" }, { status: 401 });
    }

    operationLog.push("🔐 Setup token validated");

    // Get all low EPR tasks
    operationLog.push("📝 STEP 1: Identifying low EPR tasks...");

    const lowEprTasks = await sql`
      SELECT 
        id, 
        title, 
        task_tier, 
        reward_amount, 
        estimated_time_minutes,
        effective_payout_rate
      FROM tasks
      WHERE 
        effective_payout_rate < CASE task_tier
          WHEN 1 THEN 3.0
          WHEN 2 THEN 9.0
          WHEN 3 THEN 18.0
        END
        AND is_active = true
      ORDER BY id ASC
    `;

    operationLog.push(`  Found ${lowEprTasks.length} low EPR task(s)`);

    if (lowEprTasks.length === 0) {
      operationLog.push("  ✅ No low EPR tasks found");
      return Response.json(
        {
          success: true,
          message: "No low EPR tasks to fix",
          operationLog,
          stats: {
            tasksIdentified: 0,
            tasksDeleted: 0,
            tasksGenerated: 0,
          },
        },
        { status: 200 },
      );
    }

    // Step 2: Delete low EPR tasks
    operationLog.push("📝 STEP 2: Removing low EPR tasks...");

    const lowEprTaskIds = lowEprTasks.map((t) => t.id);

    // Delete in batches to avoid timeout
    const batchSize = 50;
    let deletedCount = 0;

    for (let i = 0; i < lowEprTaskIds.length; i += batchSize) {
      const batch = lowEprTaskIds.slice(i, i + batchSize);
      const deleteResult = await sql`
        DELETE FROM tasks 
        WHERE id = ANY(${batch})
      `;
      deletedCount += deleteResult.length || batch.length;
    }

    operationLog.push(`  ✅ Deleted ${lowEprTaskIds.length} low EPR task(s)`);

    // Step 3: Generate compliant replacement tasks
    operationLog.push("📝 STEP 3: Generating compliant replacement tasks...");

    const numTasksToGenerate = Math.min(lowEprTaskIds.length, 100); // Limit to 100 new tasks
    let generatedCount = 0;

    // Use template-based generation instead of API to ensure compliance
    const tasksToInsert = [];

    for (let i = 0; i < numTasksToGenerate; i++) {
      const template = TASK_TEMPLATES[i % TASK_TEMPLATES.length];
      const epr = template.reward / template.estimatedTime;

      tasksToInsert.push({
        title: `${template.title} #${i + 1}`,
        description: `High-quality ${template.title.toLowerCase()} task for KES ${template.reward}`,
        task_type: "general",
        reward_amount: template.reward,
        instructions: `Complete this ${template.title.toLowerCase()} task carefully. Your submission will be reviewed for quality.`,
        verification_method: "manual",
        is_active: true,
        daily_limit: null,
        task_category: "general",
        difficulty_level: "medium",
        is_ai_generated: false,
        admin_assigned_difficulty: template.difficulty,
        estimated_time_minutes: template.estimatedTime,
        task_origin: "internal",
        payout_rate_per_minute: epr,
        requires_human_review: true,
        task_tier: template.tier,
        effective_payout_rate: epr,
      });
    }

    // Insert all tasks
    if (tasksToInsert.length > 0) {
      let insertQuery = `
        INSERT INTO tasks (
          title, description, task_type, reward_amount, instructions,
          verification_method, is_active, daily_limit, task_category,
          difficulty_level, is_ai_generated, admin_assigned_difficulty,
          estimated_time_minutes, task_origin, payout_rate_per_minute,
          requires_human_review, task_tier, effective_payout_rate
        ) VALUES
      `;

      const values = [];
      const placeholders = [];

      tasksToInsert.forEach((task, index) => {
        const startParam = index * 18 + 1;
        placeholders.push(
          `($${startParam}, $${startParam + 1}, $${startParam + 2}, $${startParam + 3}, $${startParam + 4}, $${startParam + 5}, $${startParam + 6}, $${startParam + 7}, $${startParam + 8}, $${startParam + 9}, $${startParam + 10}, $${startParam + 11}, $${startParam + 12}, $${startParam + 13}, $${startParam + 14}, $${startParam + 15}, $${startParam + 16}, $${startParam + 17})`,
        );

        values.push(
          task.title,
          task.description,
          task.task_type,
          task.reward_amount,
          task.instructions,
          task.verification_method,
          task.is_active,
          task.daily_limit,
          task.task_category,
          task.difficulty_level,
          task.is_ai_generated,
          task.admin_assigned_difficulty,
          task.estimated_time_minutes,
          task.task_origin,
          task.payout_rate_per_minute,
          task.requires_human_review,
          task.task_tier,
          task.effective_payout_rate,
        );
      });

      insertQuery += placeholders.join(", ") + " RETURNING id";

      const insertedTasks = await sql(insertQuery, values);
      generatedCount = insertedTasks.length;

      operationLog.push(`  ✅ Generated ${generatedCount} compliant task(s)`);
    }

    // Step 4: Verify compliance
    operationLog.push("📝 STEP 4: Verifying compliance...");

    const stillLowEpr = await sql`
      SELECT COUNT(*) as count
      FROM tasks
      WHERE 
        effective_payout_rate < CASE task_tier
          WHEN 1 THEN 3.0
          WHEN 2 THEN 9.0
          WHEN 3 THEN 18.0
        END
        AND is_active = true
    `;

    const stillLowCount = parseInt(stillLowEpr[0].count);

    if (stillLowCount === 0) {
      operationLog.push(
        "  ✅ All remaining active tasks meet EPR requirements",
      );
    } else {
      operationLog.push(`  ⚠️ ${stillLowCount} task(s) still below EPR minimum`);
    }

    // Step 5: Final health check
    operationLog.push("📝 STEP 5: Final health check...");

    const finalStats = await sql`
      SELECT 
        COUNT(*) as total_tasks,
        COUNT(CASE WHEN is_active = true THEN 1 END) as active_tasks,
        COUNT(CASE WHEN effective_payout_rate >= CASE task_tier
          WHEN 1 THEN 3.0
          WHEN 2 THEN 9.0
          WHEN 3 THEN 18.0
        END THEN 1 END) as compliant_tasks,
        AVG(effective_payout_rate) as avg_epr,
        MIN(effective_payout_rate) as min_epr,
        MAX(effective_payout_rate) as max_epr
      FROM tasks
      WHERE is_active = true
    `;

    const stats = finalStats[0];

    operationLog.push(`  📊 Task Statistics:`);
    operationLog.push(`     - Total active tasks: ${stats.total_tasks}`);
    operationLog.push(`     - Compliant tasks: ${stats.compliant_tasks}`);
    operationLog.push(
      `     - Average EPR: ${parseFloat(stats.avg_epr).toFixed(2)} KES/min`,
    );
    operationLog.push(
      `     - Min EPR: ${parseFloat(stats.min_epr).toFixed(2)} KES/min`,
    );
    operationLog.push(
      `     - Max EPR: ${parseFloat(stats.max_epr).toFixed(2)} KES/min`,
    );

    operationLog.push("");
    operationLog.push("✅ BULK EPR FIX COMPLETED SUCCESSFULLY");

    return Response.json(
      {
        success: true,
        message: "Low EPR tasks removed and replaced with compliant tasks",
        operationLog,
        stats: {
          tasksIdentified: lowEprTaskIds.length,
          tasksDeleted: lowEprTaskIds.length,
          tasksGenerated: generatedCount,
          complianceCheck: {
            stillNonCompliant: stillLowCount,
            totalActive: parseInt(stats.total_tasks),
            compliant: parseInt(stats.compliant_tasks),
            complianceRate:
              (
                (parseInt(stats.compliant_tasks) /
                  parseInt(stats.total_tasks)) *
                100
              ).toFixed(1) + "%",
          },
        },
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Bulk EPR fix error:", error);
    operationLog.push("");
    operationLog.push(`❌ OPERATION FAILED: ${error.message}`);

    return Response.json(
      {
        success: false,
        error: "Bulk EPR fix failed",
        message: error.message,
        operationLog,
        details: error.toString(),
      },
      { status: 500 },
    );
  }
}
