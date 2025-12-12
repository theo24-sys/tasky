/**
 * POST /api/admin/tasks/broadcast-with-distribution
 * Admin creates a task and AI automatically distributes it to appropriate packages based on difficulty
 * SECURITY: Requires admin authentication
 */

import sql from "@/app/api/utils/sql";
import { verifyAdminAuth } from "@/app/api/utils/admin-auth";

// Difficulty to Package/Tier mapping
const DIFFICULTY_TO_PACKAGES = {
  1: [1, 2], // Easy → Package 1-2 (Tier 1)
  2: [3, 4, 5], // Medium → Package 3-5 (Tier 2)
  3: [6, 7, 8, 9], // Hard → Package 6-9 (Tier 3)
};

export async function POST(request) {
  try {
    // Verify admin authentication
    const admin = await verifyAdminAuth(request);

    if (!admin) {
      return Response.json(
        { error: "Authentication required. Please log in as an admin." },
        { status: 401 },
      );
    }

    // Check permission
    const allowedRoles = ["super_admin", "moderator"];
    if (!allowedRoles.includes(admin.role)) {
      return Response.json(
        {
          error:
            "Access Denied: Only Super Admin or Moderator can broadcast tasks.",
          requiredRole: "super_admin or moderator",
          yourRole: admin.role,
        },
        { status: 403 },
      );
    }

    const {
      title,
      description,
      instructions,
      rewardAmount,
      estimatedMinutes,
      difficulty, // 1, 2, or 3
      externalLink,
      partnerName,
      submissionType = "radio",
      submissionOptions = [],
      correctAnswer,
    } = await request.json();

    // Validate input
    if (!title || !description || !rewardAmount || !difficulty) {
      return Response.json(
        {
          error:
            "Title, description, reward amount, and difficulty are required",
        },
        { status: 400 },
      );
    }

    if (![1, 2, 3].includes(difficulty)) {
      return Response.json(
        { error: "Difficulty must be 1 (Easy), 2 (Medium), or 3 (Hard)" },
        { status: 400 },
      );
    }

    // Calculate EPR
    const epr =
      estimatedMinutes > 0 ? (rewardAmount / estimatedMinutes).toFixed(2) : 0;

    // AI determines which packages get this task
    const targetPackages = DIFFICULTY_TO_PACKAGES[difficulty];
    const tierAssigned = difficulty; // 1=Tier 1, 2=Tier 2, 3=Tier 3

    console.log(
      `Admin broadcast: Difficulty ${difficulty} → Packages ${targetPackages.join(", ")}`,
    );

    // Create the base task
    const taskResult = await sql`
      INSERT INTO tasks (
        title,
        description,
        instructions,
        task_category,
        reward_amount,
        estimated_time_minutes,
        admin_assigned_difficulty,
        task_tier,
        effective_payout_rate,
        verification_method,
        brand_name,
        external_link,
        is_ai_generated,
        task_origin,
        requires_human_review,
        is_active,
        daily_limit,
        task_type,
        generated_date,
        submission_type,
        submission_options,
        correct_answer,
        task_generation_date,
        task_active_period_end_date,
        partner_name,
        source_ai_model,
        task_clarity_score
      ) VALUES (
        ${title},
        ${description},
        ${instructions || "Complete the task as described"},
        'Admin Broadcast',
        ${rewardAmount},
        ${estimatedMinutes || 10},
        ${difficulty},
        ${tierAssigned},
        ${epr},
        ${submissionType === "radio" && correctAnswer ? "auto" : "manual"},
        ${partnerName || "TaskPesa Partner"},
        ${externalLink || "https://taskpesa.com"},
        false,
        'partner',
        ${submissionType !== "radio"},
        true,
        500,
        'admin_broadcast',
        CURRENT_DATE,
        ${submissionType},
        ${JSON.stringify(submissionOptions)},
        ${correctAnswer || null},
        CURRENT_DATE,
        CURRENT_DATE + INTERVAL '10 days',
        ${partnerName || "TaskPesa Admin"},
        'Admin Created',
        ${9.0}
      )
      RETURNING id, title, task_tier, admin_assigned_difficulty
    `;

    const taskId = taskResult[0].id;

    // Create broadcast records for each target package
    const broadcastRecords = [];
    for (const packageId of targetPackages) {
      const broadcastResult = await sql`
        INSERT INTO task_broadcasts (
          task_id,
          broadcast_by_admin_id,
          broadcast_message,
          is_sponsored,
          target_tier,
          broadcast_date,
          expires_at,
          is_active
        ) VALUES (
          ${taskId},
          ${admin.adminId},
          ${"New task available for your package tier"},
          true,
          ${tierAssigned},
          CURRENT_TIMESTAMP,
          CURRENT_TIMESTAMP + INTERVAL '10 days',
          true
        )
        RETURNING id
      `;

      // Link task to package
      await sql`
        UPDATE tasks
        SET package_id = ${packageId}
        WHERE id = ${taskId}
      `;

      broadcastRecords.push({
        broadcastId: broadcastResult[0].id,
        packageId: packageId,
      });
    }

    // Log admin action
    await sql`
      INSERT INTO transaction_logs (admin_id, transaction_type, transaction_details)
      VALUES (
        ${admin.adminId},
        'task_broadcast_with_ai_distribution',
        ${JSON.stringify({
          taskId,
          difficulty,
          targetPackages,
          tierAssigned,
          adminRole: admin.role,
          timestamp: new Date().toISOString(),
        })}
      )
    `;

    return Response.json({
      success: true,
      message: `Task broadcast successfully! AI distributed to ${targetPackages.length} packages.`,
      task: taskResult[0],
      aiDistribution: {
        difficulty: difficulty,
        difficultyLabel:
          difficulty === 1 ? "Easy" : difficulty === 2 ? "Medium" : "Hard",
        tierAssigned: tierAssigned,
        targetPackages: targetPackages,
        broadcastCount: broadcastRecords.length,
      },
      broadcasts: broadcastRecords,
    });
  } catch (error) {
    console.error("Error broadcasting task:", error);
    return Response.json(
      { error: error.message || "Failed to broadcast task" },
      { status: 500 },
    );
  }
}
