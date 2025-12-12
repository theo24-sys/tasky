import sql from "@/app/api/utils/sql";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const userPhone = searchParams.get("phone");
    const limit = parseInt(searchParams.get("limit")) || 10;
    const unreadOnly = searchParams.get("unreadOnly") === "true";

    if (!userPhone) {
      return Response.json({ error: "Phone number required" }, { status: 400 });
    }

    const user = await sql`
      SELECT id FROM users WHERE phone_number = ${userPhone}
    `;

    if (user.length === 0) {
      return Response.json({ error: "User not found" }, { status: 404 });
    }

    const query = unreadOnly
      ? sql`SELECT * FROM notifications WHERE user_id = ${user[0].id} AND is_read = false ORDER BY created_at DESC LIMIT ${limit}`
      : sql`SELECT * FROM notifications WHERE user_id = ${user[0].id} ORDER BY created_at DESC LIMIT ${limit}`;

    const notifications = await query;

    const unreadCount = await sql`
      SELECT COUNT(*) as count FROM notifications 
      WHERE user_id = ${user[0].id} AND is_read = false
    `;

    return Response.json({
      success: true,
      notifications,
      unreadCount: parseInt(unreadCount[0].count),
    });
  } catch (error) {
    console.error("Error fetching notifications:", error);
    return Response.json(
      { error: error.message || "Failed to fetch notifications" },
      { status: 500 },
    );
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { userPhone, type, title, description, data } = body;

    if (!userPhone || !type || !title) {
      return Response.json(
        { error: "Missing required fields" },
        { status: 400 },
      );
    }

    const user = await sql`
      SELECT id FROM users WHERE phone_number = ${userPhone}
    `;

    if (user.length === 0) {
      return Response.json({ error: "User not found" }, { status: 404 });
    }

    const notification = await sql`
      INSERT INTO notifications (user_id, type, title, description, data)
      VALUES (${user[0].id}, ${type}, ${title}, ${description || null}, ${JSON.stringify(data || {})})
      RETURNING *
    `;

    return Response.json({
      success: true,
      notification: notification[0],
    });
  } catch (error) {
    console.error("Error creating notification:", error);
    return Response.json(
      { error: error.message || "Failed to create notification" },
      { status: 500 },
    );
  }
}
