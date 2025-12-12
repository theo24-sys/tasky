/**
 * POST /api/tasks/submit
 * Submit a task completion
 * Body: { phone, taskId, submissionData }
 */

import sql from "@/app/api/utils/sql";
import { formatPhoneNumber } from "@/app/api/utils/phone-auth";

export async function POST(request) {
  try {
    const { phone, taskId, submissionData } = await request.json();

    // Validate input
    if (!phone || !taskId || !submissionData) {
      return Response.json(
        { error: "Phone, taskId, and submissionData are required" },
        { status: 400 },
      );
    }

    const formattedPhone = formatPhoneNumber(phone);

    // Get user
    const users = await sql`
      SELECT id, is_suspended, account_activated 
      FROM users 
      WHERE phone_number = ${formattedPhone}
    `;

    if (users.length === 0) {
      return Response.json({ error: "User not found" }, { status: 404 });
    }

    const user = users[0];

    // Check if user is suspended
    if (user.is_suspended) {
      return Response.json({ error: "Account is suspended" }, { status: 403 });
    }

    // Check if account is activated
    if (!user.account_activated) {
      return Response.json(
        { error: "Account not activated. Please make a deposit first." },
        { status: 403 },
      );
    }

    // Get task
    const tasks = await sql`
      SELECT id, reward_amount, verification_method, daily_limit
      FROM tasks
      WHERE id = ${taskId} AND is_active = true
    `;

    if (tasks.length === 0) {
      return Response.json({ error: "Task not found" }, { status: 404 });
    }

    const task = tasks[0];
    const today = new Date().toISOString().split("T")[0];

    // Check if user already submitted this task today
    const existingSubmission = await sql`
      SELECT id FROM task_instances 
      WHERE task_id = ${taskId} 
      AND user_id = ${user.id}
      AND task_date = ${today}
    `;

    if (existingSubmission.length > 0) {
      return Response.json(
        {
          error:
            "You have already submitted this task today. Each task can only be submitted once per day.",
        },
        { status: 409 },
      );
    }

    // Create task instance (new system)
    const instanceResult = await sql`
      INSERT INTO task_instances (
        task_id,
        user_id,
        task_date,
        submission_text,
        submission_status
      )
      VALUES (
        ${taskId},
        ${user.id},
        ${today},
        ${JSON.stringify(submissionData)},
        'pending'
      )
      RETURNING id, created_at
    `;

    // Also create legacy submission entry for compatibility
    const submissionResult = await sql`
      INSERT INTO task_submissions (
        user_id,
        task_id,
        submission_data,
        status
      )
      VALUES (
        ${user.id},
        ${taskId},
        ${JSON.stringify(submissionData)},
        'pending'
      )
      RETURNING id, status
    `;

    // Auto-approve if verification method is auto
    if (task.verification_method === "auto") {
      const rewardAmount = parseFloat(task.reward_amount);

      // Update both entries
      await sql`
        UPDATE task_instances
        SET submission_status = 'approved', verified_at = CURRENT_TIMESTAMP, reward_credited = true
        WHERE id = ${instanceResult[0].id}
      `;

      await sql`
        UPDATE task_submissions
        SET status = 'approved', verified_at = CURRENT_TIMESTAMP
        WHERE id = ${submissionResult[0].id}
      `;

      // Add to user's task earnings
      await sql`
        UPDATE users
        SET task_earnings = task_earnings + ${rewardAmount},
            main_balance = main_balance + ${rewardAmount}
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
          'task_completion',
          ${rewardAmount},
          ${JSON.stringify({
            taskId,
            submissionId: submissionResult[0].id,
            instanceId: instanceResult[0].id,
            automatic: true,
          })}
        )
      `;
    } else {
      // Manual approval - add to pending
      const rewardAmount = parseFloat(task.reward_amount);
      await sql`
        UPDATE users
        SET pending_earnings = pending_earnings + ${rewardAmount}
        WHERE id = ${user.id}
      `;
    }

    // Increment task submissions count
    await sql`
      UPDATE tasks
      SET total_submissions = total_submissions + 1
      WHERE id = ${taskId}
    `;

    return Response.json(
      {
        success: true,
        message: "Task submitted successfully",
        submission: {
          id: submissionResult[0].id,
          instanceId: instanceResult[0].id,
          status: task.verification_method === "auto" ? "approved" : "pending",
          reward: parseFloat(task.reward_amount),
        },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Error submitting task:", error);
    return Response.json(
      { error: error.message || "Failed to submit task" },
      { status: 500 },
    );
  }
}
