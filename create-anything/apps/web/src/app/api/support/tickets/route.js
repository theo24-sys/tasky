import sql from "@/app/api/utils/sql";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const userPhone = searchParams.get("phone");
    const adminPhone = searchParams.get("adminPhone");
    const status = searchParams.get("status");

    let query;

    if (adminPhone) {
      // Admin view - all tickets
      const admin = await sql`
        SELECT id FROM admin_users WHERE phone_number = ${adminPhone}
      `;
      if (admin.length === 0) {
        return Response.json({ error: "Admin not found" }, { status: 404 });
      }

      query = status
        ? sql`SELECT st.*, u.full_name, u.phone_number FROM support_tickets st 
               JOIN users u ON st.user_id = u.id 
               WHERE st.status = ${status} ORDER BY st.created_at DESC`
        : sql`SELECT st.*, u.full_name, u.phone_number FROM support_tickets st 
               JOIN users u ON st.user_id = u.id 
               ORDER BY st.created_at DESC`;
    } else if (userPhone) {
      // User view - their tickets
      const user = await sql`
        SELECT id FROM users WHERE phone_number = ${userPhone}
      `;
      if (user.length === 0) {
        return Response.json({ error: "User not found" }, { status: 404 });
      }
      query = sql`
        SELECT * FROM support_tickets 
        WHERE user_id = ${user[0].id} 
        ORDER BY created_at DESC
      `;
    } else {
      return Response.json({ error: "Phone number required" }, { status: 400 });
    }

    const tickets = await query;
    return Response.json({ success: true, tickets });
  } catch (error) {
    console.error("Error fetching tickets:", error);
    return Response.json(
      { error: error.message || "Failed to fetch tickets" },
      { status: 500 },
    );
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { userPhone, subject, description, category, priority } = body;

    if (!userPhone || !subject || !description) {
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

    const ticket = await sql`
      INSERT INTO support_tickets 
      (user_id, subject, description, category, priority, messages)
      VALUES (${user[0].id}, ${subject}, ${description}, ${category || "general"}, ${priority || "medium"}, ${JSON.stringify([])})
      RETURNING *
    `;

    return Response.json({
      success: true,
      ticket: ticket[0],
    });
  } catch (error) {
    console.error("Error creating ticket:", error);
    return Response.json(
      { error: error.message || "Failed to create ticket" },
      { status: 500 },
    );
  }
}
