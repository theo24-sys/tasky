/**
 * GET /api/admin/tasks
 * Get tasks with filtering
 * Query: { status, page, limit }
 */

import sql from "@/app/api/utils/sql";

export async function GET(request) {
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

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status") || "all";
    const page = parseInt(searchParams.get("page")) || 1;
    const limit = parseInt(searchParams.get("limit")) || 20;
    const offset = (page - 1) * limit;

    let query = `
      SELECT 
        id,
        title,
        description,
        task_type as "taskType",
        reward_amount as "reward",
        instructions,
        verification_method as "verificationMethod",
        is_active as "isActive",
        daily_limit as "dailyLimit",
        total_submissions as "totalSubmissions",
        created_at as "createdAt"
      FROM tasks
    `;

    if (status === "active") {
      query += " WHERE is_active = true";
    } else if (status === "inactive") {
      query += " WHERE is_active = false";
    }

    query += ` ORDER BY created_at DESC LIMIT $1 OFFSET $2`;

    const tasks = await sql(query, [limit, offset]);

    return Response.json(
      {
        success: true,
        tasks: tasks.map((t) => ({
          id: t.id,
          title: t.title,
          description: t.description,
          taskType: t.taskType,
          reward: parseFloat(t.reward),
          instructions: t.instructions,
          verificationMethod: t.verificationMethod,
          isActive: t.isActive,
          dailyLimit: t.dailyLimit,
          totalSubmissions: t.totalSubmissions,
          createdAt: t.createdAt,
        })),
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error fetching tasks:", error);
    return Response.json(
      { error: error.message || "Failed to fetch tasks" },
      { status: 500 },
    );
  }
}
