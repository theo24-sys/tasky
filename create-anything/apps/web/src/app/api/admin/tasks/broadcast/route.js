/**
 * POST /api/admin/tasks/broadcast
 * Admin broadcasts sponsored tasks to users
 */

import sql from "@/app/api/utils/sql";

export async function POST(request) {
  try {
    const body = await request.json();
    const { adminId, taskId, message, targetTier, expiresInHours = 24 } = body;

    if (!adminId || !taskId) {
      return Response.json(
        { success: false, error: "Admin ID and Task ID required" },
        { status: 400 },
      );
    }

    // Verify admin exists
    const adminCheck = await sql`
      SELECT id, full_name, admin_role FROM admin_users 
      WHERE id = ${adminId} AND is_active = true
    `;

    if (!adminCheck || adminCheck.length === 0) {
      return Response.json(
        { success: false, error: "Invalid admin" },
        { status: 403 },
      );
    }

    // Verify task exists
    const taskCheck = await sql`
      SELECT id, title, task_tier FROM tasks WHERE id = ${taskId} AND is_active = true
    `;

    if (!taskCheck || taskCheck.length === 0) {
      return Response.json(
        { success: false, error: "Task not found" },
        { status: 404 },
      );
    }

    const task = taskCheck[0];
    const expiresAt = new Date(Date.now() + expiresInHours * 60 * 60 * 1000);

    // Create broadcast
    const broadcast = await sql`
      INSERT INTO task_broadcasts (
        task_id,
        broadcast_by_admin_id,
        broadcast_message,
        is_sponsored,
        target_tier,
        expires_at,
        is_active
      ) VALUES (
        ${taskId},
        ${adminId},
        ${message || `New sponsored task: ${task.title}`},
        true,
        ${targetTier || task.task_tier},
        ${expiresAt.toISOString()},
        true
      )
      RETURNING id, task_id, broadcast_message, target_tier, broadcast_date, expires_at
    `;

    // Get target users based on tier
    const targetUsers = await sql`
      SELECT id, full_name, phone_number 
      FROM users 
      WHERE qualification_tier >= ${targetTier || task.task_tier}
        AND is_active = true
        AND is_suspended = false
    `;

    // Create notifications for all target users
    for (const user of targetUsers) {
      await sql`
        INSERT INTO notifications (
          user_id,
          type,
          title,
          description,
          data,
          is_read
        ) VALUES (
          ${user.id},
          'sponsored_task',
          'New Sponsored Task Available!',
          ${message || `${task.title} - Complete now for rewards!`},
          ${JSON.stringify({ taskId, broadcastId: broadcast[0].id })},
          false
        )
      `;
    }

    console.log(
      `Broadcast ${broadcast[0].id}: Task ${taskId} sent to ${targetUsers.length} users`,
    );

    return Response.json({
      success: true,
      message: `Task broadcasted to ${targetUsers.length} users`,
      broadcast: broadcast[0],
      recipientCount: targetUsers.length,
    });
  } catch (error) {
    console.error("Broadcast error:", error);
    return Response.json(
      { success: false, error: error.message },
      { status: 500 },
    );
  }
}

// GET - List all broadcasts
export async function GET(request) {
  try {
    const broadcasts = await sql`
      SELECT 
        tb.*,
        t.title as task_title,
        t.reward_amount,
        a.full_name as admin_name
      FROM task_broadcasts tb
      JOIN tasks t ON tb.task_id = t.id
      JOIN admin_users a ON tb.broadcast_by_admin_id = a.id
      WHERE tb.is_active = true
      ORDER BY tb.broadcast_date DESC
      LIMIT 50
    `;

    return Response.json({
      success: true,
      broadcasts,
    });
  } catch (error) {
    console.error("Get broadcasts error:", error);
    return Response.json(
      { success: false, error: error.message },
      { status: 500 },
    );
  }
}
