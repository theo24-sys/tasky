/**
 * GET /api/tasks
 * Get all active tasks with sponsored tasks first
 * Query: { userId, page, limit, taskId }
 */

import sql from "@/app/api/utils/sql";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");
    const taskId = searchParams.get("taskId");
    const page = parseInt(searchParams.get("page")) || 1;
    const limit = parseInt(searchParams.get("limit")) || 20;
    const offset = (page - 1) * limit;

    if (!userId) {
      return Response.json(
        { success: false, error: "User ID required" },
        { status: 400 },
      );
    }

    // Get user's tier and check package status
    const userResult = await sql`
      SELECT 
        qualification_tier,
        account_activated,
        activated_at
      FROM users 
      WHERE id = ${userId}
    `;

    if (!userResult || userResult.length === 0) {
      return Response.json(
        { success: false, error: "User not found" },
        { status: 404 },
      );
    }

    const userTier = userResult[0].qualification_tier || 1;

    // If taskId is provided, fetch single task
    if (taskId) {
      const taskResult = await sql`
        SELECT 
          t.*,
          COALESCE(tb.is_active, false) as is_broadcast,
          tb.broadcast_message
        FROM tasks t
        LEFT JOIN task_broadcasts tb ON t.id = tb.task_id AND tb.is_active = true AND tb.expires_at > CURRENT_TIMESTAMP
        WHERE t.id = ${taskId}
          AND t.is_active = true
          AND t.task_generation_date = CURRENT_DATE
          AND (t.task_active_period_end_date IS NULL OR t.task_active_period_end_date >= CURRENT_DATE)
          AND t.task_tier <= ${userTier}
      `;

      if (!taskResult || taskResult.length === 0) {
        return Response.json(
          { success: false, error: "Task not found or not accessible" },
          { status: 404 },
        );
      }

      const task = taskResult[0];
      return Response.json({
        success: true,
        tasks: [
          {
            id: task.id,
            title: task.title,
            description: task.description,
            taskType: task.task_type,
            taskCategory: task.task_category,
            reward: parseFloat(task.reward_amount),
            estimatedMinutes: task.estimated_time_minutes,
            instructions: task.instructions,
            verificationMethod: task.verification_method,
            brandName: task.brand_name,
            externalLink: task.external_link,
            taskTier: task.task_tier,
            effectivePayoutRate: parseFloat(task.effective_payout_rate),
            submissionType: task.submission_type,
            submissionOptions: task.submission_options,
            isBroadcast: task.is_broadcast || false,
            broadcastMessage: task.broadcast_message,
            createdAt: task.created_at,
          },
        ],
        userTier,
      });
    }

    // Get sponsored/broadcast tasks first (only today's tasks)
    const sponsoredTasks = await sql`
      SELECT DISTINCT
        t.*,
        tb.broadcast_message,
        tb.is_sponsored,
        tb.broadcast_date,
        true as is_broadcast
      FROM tasks t
      JOIN task_broadcasts tb ON t.id = tb.task_id
      WHERE t.is_active = true
        AND t.task_generation_date = CURRENT_DATE
        AND (t.task_active_period_end_date IS NULL OR t.task_active_period_end_date >= CURRENT_DATE)
        AND tb.is_active = true
        AND tb.expires_at > CURRENT_TIMESTAMP
        AND (tb.target_tier IS NULL OR tb.target_tier <= ${userTier})
        AND t.task_tier <= ${userTier}
      ORDER BY tb.broadcast_date DESC
      LIMIT 10
    `;

    // Get regular tasks (only today's auto-generated tasks)
    const regularTasks = await sql`
      SELECT 
        t.*,
        false as is_broadcast,
        null as broadcast_message
      FROM tasks t
      WHERE t.is_active = true
        AND t.task_tier <= ${userTier}
        AND t.task_generation_date = CURRENT_DATE
        AND (t.task_active_period_end_date IS NULL OR t.task_active_period_end_date >= CURRENT_DATE)
        AND t.task_origin = 'internal'
        AND t.id NOT IN (
          SELECT task_id FROM task_broadcasts 
          WHERE is_active = true AND expires_at > CURRENT_TIMESTAMP
        )
      ORDER BY t.created_at DESC
      LIMIT ${limit}
      OFFSET ${offset}
    `;

    // Combine: sponsored first, then regular
    const allTasks = [...sponsoredTasks, ...regularTasks];

    const countResult = await sql`
      SELECT COUNT(*) as total FROM tasks 
      WHERE is_active = true 
        AND task_tier <= ${userTier}
        AND task_generation_date = CURRENT_DATE
        AND (task_active_period_end_date IS NULL OR task_active_period_end_date >= CURRENT_DATE)
    `;
    const total = parseInt(countResult[0].total);

    return Response.json({
      success: true,
      tasks: allTasks.map((task) => ({
        id: task.id,
        title: task.title,
        description: task.description,
        taskType: task.task_type,
        taskCategory: task.task_category,
        reward: parseFloat(task.reward_amount),
        estimatedMinutes: task.estimated_time_minutes,
        instructions: task.instructions,
        verificationMethod: task.verification_method,
        brandName: task.brand_name,
        externalLink: task.external_link,
        taskTier: task.task_tier,
        effectivePayoutRate: parseFloat(task.effective_payout_rate),
        submissionType: task.submission_type,
        submissionOptions: task.submission_options,
        isBroadcast: task.is_broadcast || false,
        broadcastMessage: task.broadcast_message,
        createdAt: task.created_at,
      })),
      userTier,
      sponsoredCount: sponsoredTasks.length,
      regularCount: regularTasks.length,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching tasks:", error);
    return Response.json(
      { success: false, error: error.message },
      { status: 500 },
    );
  }
}

/**
 * POST /api/tasks
 * Create a new task (Admin only)
 * Body: { title, description, taskType, rewardAmount, instructions, verificationMethod, dailyLimit }
 */
export async function POST(request) {
  try {
    const {
      title,
      description,
      taskType,
      rewardAmount,
      instructions,
      verificationMethod,
      dailyLimit,
    } = await request.json();

    // Validate input
    if (!title || !taskType || !rewardAmount) {
      return Response.json(
        { error: "Title, taskType, and rewardAmount are required" },
        { status: 400 },
      );
    }

    const result = await sql`
      INSERT INTO tasks (
        title,
        description,
        task_type,
        reward_amount,
        instructions,
        verification_method,
        daily_limit,
        is_active
      )
      VALUES (
        ${title},
        ${description || null},
        ${taskType},
        ${rewardAmount},
        ${instructions || null},
        ${verificationMethod || "manual"},
        ${dailyLimit || null},
        true
      )
      RETURNING id, title, reward_amount
    `;

    return Response.json(
      {
        success: true,
        message: "Task created successfully",
        task: {
          id: result[0].id,
          title: result[0].title,
          reward: parseFloat(result[0].reward_amount),
        },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Error creating task:", error);
    return Response.json(
      { error: error.message || "Failed to create task" },
      { status: 500 },
    );
  }
}
