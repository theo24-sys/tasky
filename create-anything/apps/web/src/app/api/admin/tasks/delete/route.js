/**
 * POST /api/admin/tasks/delete
 * Delete a task (soft delete - mark as inactive)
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

    const { taskId } = await request.json();

    if (!taskId) {
      return Response.json({ error: "taskId is required" }, { status: 400 });
    }

    // Get task details
    const task = await sql`
      SELECT id, title FROM tasks WHERE id = ${taskId}
    `;

    if (task.length === 0) {
      return Response.json({ error: "Task not found" }, { status: 404 });
    }

    // Soft delete - mark as inactive
    await sql`
      UPDATE tasks
      SET is_active = false
      WHERE id = ${taskId}
    `;

    // Log the action
    await sql`
      INSERT INTO transaction_logs (admin_id, transaction_type, transaction_details)
      VALUES (${adminCheck[0].id}, 'task_deleted', ${{ taskId, taskTitle: task[0].title }})
    `;

    return Response.json(
      { success: true, message: "Task deleted successfully" },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error deleting task:", error);
    return Response.json(
      { error: error.message || "Failed to delete task" },
      { status: 500 },
    );
  }
}
