/**
 * POST /api/admin/tasks/update-difficulty
 * Admin assigns difficulty level to tasks (Human Oversight)
 * Includes EPR validation to ensure fair pay by tier
 * SECURITY FIX: Uses RBAC
 */

import sql from "@/app/api/utils/sql";
import { verifyAdminAuth } from "@/app/api/utils/admin-auth";

// Minimum EPR by tier (KES per minute)
const MIN_EPR_BY_TIER = {
  1: 3.0,
  2: 9.0,
  3: 18.0,
};

export async function POST(request) {
  try {
    // SECURITY FIX: Check admin authentication with RBAC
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
            "Access Denied: Only Super Admin or Moderator can update task difficulty.",
          requiredRole: "super_admin or moderator",
          yourRole: admin.role,
        },
        { status: 403 },
      );
    }

    const {
      taskId,
      adminAssignedDifficulty,
      estimatedTimeMinutes,
      taskTier,
      taskOrigin,
      partnerName,
      requiresHumanReview,
    } = await request.json();

    if (!taskId) {
      return Response.json({ error: "Task ID required" }, { status: 400 });
    }

    // Get current task
    const tasks = await sql`
      SELECT id, reward_amount as "rewardAmount"
      FROM tasks
      WHERE id = ${taskId}
    `;

    if (tasks.length === 0) {
      return Response.json({ error: "Task not found" }, { status: 404 });
    }

    const task = tasks[0];
    const rewardAmount = parseFloat(task.rewardAmount);

    // Calculate EPR if time is provided
    let effectivePayoutRate = null;
    let eprWarning = null;

    if (estimatedTimeMinutes && estimatedTimeMinutes > 0) {
      effectivePayoutRate = rewardAmount / estimatedTimeMinutes;

      // Validate EPR against tier minimum
      const tierToCheck = taskTier || 1;
      const minEPR = MIN_EPR_BY_TIER[tierToCheck];

      if (effectivePayoutRate < minEPR) {
        eprWarning = {
          message: `⚠️ EPR below tier minimum`,
          calculated: effectivePayoutRate.toFixed(2),
          minimum: minEPR.toFixed(2),
          tier: tierToCheck,
          recommendation: `Increase reward to at least KES ${(minEPR * estimatedTimeMinutes).toFixed(0)} or reduce estimated time`,
        };
      }
    }

    // Build update query
    const updateFields = [];
    const updateValues = [];
    let paramCount = 0;

    if (adminAssignedDifficulty !== undefined) {
      paramCount++;
      updateFields.push(`admin_assigned_difficulty = $${paramCount}`);
      updateValues.push(adminAssignedDifficulty);
    }

    if (estimatedTimeMinutes !== undefined) {
      paramCount++;
      updateFields.push(`estimated_time_minutes = $${paramCount}`);
      updateValues.push(estimatedTimeMinutes);
    }

    if (taskTier !== undefined) {
      paramCount++;
      updateFields.push(`task_tier = $${paramCount}`);
      updateValues.push(taskTier);
    }

    if (effectivePayoutRate !== null) {
      paramCount++;
      updateFields.push(`effective_payout_rate = $${paramCount}`);
      updateValues.push(effectivePayoutRate);
    }

    if (taskOrigin) {
      paramCount++;
      updateFields.push(`task_origin = $${paramCount}`);
      updateValues.push(taskOrigin);
    }

    if (partnerName !== undefined) {
      paramCount++;
      updateFields.push(`partner_name = $${paramCount}`);
      updateValues.push(partnerName);
    }

    if (requiresHumanReview !== undefined) {
      paramCount++;
      updateFields.push(`requires_human_review = $${paramCount}`);
      updateValues.push(requiresHumanReview);
    }

    updateFields.push(`updated_at = CURRENT_TIMESTAMP`);

    if (updateFields.length === 1) {
      return Response.json({ error: "No fields to update" }, { status: 400 });
    }

    // Execute update
    paramCount++;
    updateValues.push(taskId);

    const updateQuery = `
      UPDATE tasks 
      SET ${updateFields.join(", ")}
      WHERE id = $${paramCount}
      RETURNING 
        id, title, 
        admin_assigned_difficulty as "adminAssignedDifficulty",
        estimated_time_minutes as "estimatedTimeMinutes",
        task_tier as "taskTier",
        effective_payout_rate as "effectivePayoutRate",
        task_origin as "taskOrigin",
        partner_name as "partnerName",
        requires_human_review as "requiresHumanReview",
        reward_amount as "rewardAmount"
    `;

    const result = await sql(updateQuery, updateValues);

    // Log admin action
    await sql`
      INSERT INTO transaction_logs (admin_id, transaction_type, transaction_details)
      VALUES (
        ${admin.adminId}, 
        'task_difficulty_update',
        ${JSON.stringify({
          taskId,
          adminAssignedDifficulty,
          taskTier,
          effectivePayoutRate,
          eprWarning,
          adminRole: admin.role,
          timestamp: new Date().toISOString(),
        })}
      )
    `;

    return Response.json(
      {
        success: true,
        message: eprWarning
          ? "Task updated with EPR warning"
          : "Task updated successfully",
        task: result[0],
        eprWarning: eprWarning,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error updating task:", error);
    return Response.json(
      { error: error.message || "Failed to update task" },
      { status: 500 },
    );
  }
}
