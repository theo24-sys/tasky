/**
 * GET /api/tasks/history
 * Get user's task completion history
 * Query: { phone, status, page, limit }
 */

import sql from "@/app/api/utils/sql";
import { formatPhoneNumber } from "@/app/api/utils/phone-auth";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const phone = searchParams.get("phone");
    const status = searchParams.get("status");
    const page = parseInt(searchParams.get("page")) || 1;
    const limit = parseInt(searchParams.get("limit")) || 20;
    const offset = (page - 1) * limit;

    if (!phone) {
      return Response.json(
        { error: "Phone number is required" },
        { status: 400 },
      );
    }

    const formattedPhone = formatPhoneNumber(phone);

    // Get user
    const users = await sql`
      SELECT id FROM users WHERE phone_number = ${formattedPhone}
    `;

    if (users.length === 0) {
      return Response.json({ error: "User not found" }, { status: 404 });
    }

    const userId = users[0].id;

    // Get task history
    let query = `
      SELECT 
        th.id,
        th.task_id,
        th.status,
        th.reward_amount,
        th.submitted_at,
        th.approved_at,
        t.title,
        t.description,
        t.reward_amount as task_reward
      FROM task_history th
      JOIN tasks t ON th.task_id = t.id
      WHERE th.user_id = $1
    `;

    const queryParams = [userId];
    let paramIndex = 2;

    if (status) {
      query += ` AND th.status = $${paramIndex}`;
      queryParams.push(status);
      paramIndex++;
    }

    query += ` ORDER BY th.submitted_at DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
    queryParams.push(limit, offset);

    const history = await sql(query, queryParams);

    // Get total count
    let countQuery =
      "SELECT COUNT(*) as total FROM task_history WHERE user_id = $1";
    const countParams = [userId];

    if (status) {
      countQuery += ` AND status = $2`;
      countParams.push(status);
    }

    const countResult = await sql(countQuery, countParams);
    const total = parseInt(countResult[0].total);
    const totalPages = Math.ceil(total / limit);

    return Response.json(
      {
        success: true,
        history: history.map((h) => ({
          id: h.id,
          taskId: h.task_id,
          taskTitle: h.title,
          taskDescription: h.description,
          status: h.status,
          rewardAmount: parseFloat(h.reward_amount),
          submittedAt: h.submitted_at,
          approvedAt: h.approved_at,
        })),
        pagination: {
          page,
          limit,
          total,
          totalPages,
        },
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error fetching task history:", error);
    return Response.json(
      { error: error.message || "Failed to fetch task history" },
      { status: 500 },
    );
  }
}
