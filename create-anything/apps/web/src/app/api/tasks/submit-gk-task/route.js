/**
 * POST /api/tasks/submit-gk-task
 * Submit a GK-based task with auto-verification
 * Supports: radio (YES/NO, categories, tenses), text input
 */

import sql from "@/app/api/utils/sql";

export async function POST(request) {
  try {
    const { userId, taskId, submissionData } = await request.json();

    if (!userId || !taskId || !submissionData) {
      return Response.json(
        { error: "User ID, Task ID and submission data required" },
        { status: 400 },
      );
    }

    // Check daily task limit
    const userCheck = await sql`
      SELECT 
        tasks_completed_today as "tasksCompletedToday",
        last_task_reset_date as "lastTaskResetDate",
        main_balance as "mainBalance",
        task_earnings as "taskEarnings",
        pending_earnings as "pendingEarnings",
        qualification_tier as "qualificationTier"
      FROM users
      WHERE id = ${userId}
    `;

    if (!userCheck || userCheck.length === 0) {
      return Response.json({ error: "User not found" }, { status: 404 });
    }

    const userData = userCheck[0];

    // Check if daily limit reached
    const MAX_TASKS_PER_DAY = 200;
    if (userData.tasksCompletedToday >= MAX_TASKS_PER_DAY) {
      return Response.json(
        { error: "Daily task limit reached. Reset at 00:00 EAT." },
        { status: 429 },
      );
    }

    // Get task details
    const taskResult = await sql`
      SELECT 
        id,
        title,
        reward_amount as "rewardAmount",
        submission_type as "submissionType",
        correct_answer as "correctAnswer",
        task_tier as "taskTier",
        requires_human_review as "requiresHumanReview"
      FROM tasks
      WHERE id = ${taskId} 
        AND is_active = true
        AND task_generation_date = CURRENT_DATE
    `;

    if (!taskResult || taskResult.length === 0) {
      return Response.json(
        { error: "Task not found or no longer active" },
        { status: 404 },
      );
    }

    const task = taskResult[0];

    // Check if user's tier can access this task
    if (task.taskTier > userData.qualificationTier) {
      return Response.json(
        { error: "Your qualification tier is too low for this task" },
        { status: 403 },
      );
    }

    // Check if already submitted today
    const existingSubmission = await sql`
      SELECT id FROM task_submissions
      WHERE user_id = ${userId}
        AND task_id = ${taskId}
        AND DATE(submitted_at) = CURRENT_DATE
    `;

    if (existingSubmission.length > 0) {
      return Response.json(
        { error: "You have already submitted this task today" },
        { status: 400 },
      );
    }

    // Auto-verify submission
    let isCorrect = false;
    let verificationStatus = "pending";

    if (task.correctAnswer && !task.requiresHumanReview) {
      // Auto-verify for radio/multiple choice
      isCorrect =
        submissionData.trim().toUpperCase() ===
        task.correctAnswer.trim().toUpperCase();
      verificationStatus = isCorrect ? "approved" : "rejected";
    } else {
      // Requires human review (for text-based or complex tasks)
      verificationStatus = "pending";
    }

    // Create submission
    const submission = await sql`
      INSERT INTO task_submissions (
        user_id,
        task_id,
        submission_data,
        status,
        submitted_at
      ) VALUES (
        ${userId},
        ${taskId},
        ${submissionData},
        ${verificationStatus},
        CURRENT_TIMESTAMP
      )
      RETURNING id, status
    `;

    // If auto-approved, credit reward immediately
    if (verificationStatus === "approved") {
      await sql.transaction([
        sql`
          UPDATE users
          SET 
            main_balance = main_balance + ${task.rewardAmount},
            task_earnings = task_earnings + ${task.rewardAmount},
            tasks_completed_today = tasks_completed_today + 1,
            tasks_completed_count = tasks_completed_count + 1
          WHERE id = ${userId}
        `,
        sql`
          INSERT INTO task_history (
            user_id,
            task_id,
            submission_id,
            status,
            reward_amount,
            submitted_at,
            approved_at
          ) VALUES (
            ${userId},
            ${taskId},
            ${submission[0].id},
            'completed',
            ${task.rewardAmount},
            CURRENT_TIMESTAMP,
            CURRENT_TIMESTAMP
          )
        `,
        sql`
          INSERT INTO transaction_logs (
            user_id,
            transaction_type,
            amount,
            transaction_details
          ) VALUES (
            ${userId},
            'task_reward',
            ${task.rewardAmount},
            ${JSON.stringify({ taskId, taskTitle: task.title, submissionId: submission[0].id })}
          )
        `,
      ]);

      return Response.json({
        success: true,
        message: "Task completed successfully! Reward credited.",
        status: "approved",
        reward: task.rewardAmount,
        isCorrect: true,
        submissionId: submission[0].id,
      });
    } else if (verificationStatus === "rejected") {
      // Update rejection count
      await sql`
        UPDATE users
        SET 
          tasks_rejected_count = tasks_rejected_count + 1,
          tasks_completed_today = tasks_completed_today + 1
        WHERE id = ${userId}
      `;

      return Response.json({
        success: false,
        message: "Incorrect answer. No reward credited.",
        status: "rejected",
        isCorrect: false,
        correctAnswer: task.correctAnswer,
        submissionId: submission[0].id,
      });
    } else {
      // Pending human review
      await sql`
        UPDATE users
        SET 
          pending_earnings = pending_earnings + ${task.rewardAmount},
          tasks_completed_today = tasks_completed_today + 1
        WHERE id = ${userId}
      `;

      return Response.json({
        success: true,
        message: "Task submitted for review. Reward pending approval.",
        status: "pending",
        reward: task.rewardAmount,
        submissionId: submission[0].id,
      });
    }
  } catch (error) {
    console.error("Error submitting task:", error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}
