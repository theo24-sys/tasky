/**
 * POST /api/admin/tasks/create
 * Create a new task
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

    const {
      title,
      description,
      taskType,
      reward,
      instructions,
      verificationMethod,
      dailyLimit,
    } = await request.json();

    // Validate required fields
    if (!title || !taskType || !reward) {
      return Response.json(
        { error: "title, taskType, and reward are required" },
        { status: 400 },
      );
    }

    // Create the task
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
        ${parseFloat(reward)},
        ${instructions || null},
        ${verificationMethod || "manual"},
        ${dailyLimit || null},
        true
      )
      RETURNING id, title, reward_amount as reward
    `;

    // Log the action
    await sql`
      INSERT INTO transaction_logs (admin_id, transaction_type, transaction_details)
      VALUES (${adminCheck[0].id}, 'task_created', ${{ title, taskType, reward }})
    `;

    return Response.json(
      {
        success: true,
        message: "Task created successfully",
        task: {
          id: result[0].id,
          title: result[0].title,
          reward: parseFloat(result[0].reward),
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
