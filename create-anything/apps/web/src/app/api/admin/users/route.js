/**
 * GET /api/admin/users
 * Get users with filtering and search
 * Query: { status, search, page, limit }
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
    const search = searchParams.get("search") || "";
    const page = parseInt(searchParams.get("page")) || 1;
    const limit = parseInt(searchParams.get("limit")) || 20;
    const offset = (page - 1) * limit;

    let query = `
      SELECT 
        id,
        full_name as "fullName",
        phone_number as "phone",
        main_balance as "mainBalance",
        is_suspended as "isSuspended",
        suspension_reason as "suspensionReason",
        account_activated as "accountActivated",
        created_at as "createdAt"
      FROM users
      WHERE 1=1
    `;

    const params = [];

    // Filter by status
    if (status === "active") {
      query += " AND is_suspended = false";
    } else if (status === "suspended") {
      query += " AND is_suspended = true";
    }

    // Search by phone or name
    if (search) {
      query += ` AND (phone_number LIKE $${params.length + 1} OR LOWER(full_name) LIKE LOWER($${params.length + 2}))`;
      params.push(`%${search}%`, `%${search}%`);
    }

    query += ` ORDER BY created_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
    params.push(limit, offset);

    const users = await sql(query, params);

    return Response.json(
      {
        success: true,
        users: users.map((user) => ({
          id: user.id,
          fullName: user.fullName,
          phone: user.phone,
          mainBalance: parseFloat(user.mainBalance || 0),
          isSuspended: user.isSuspended,
          suspensionReason: user.suspensionReason,
          accountActivated: user.accountActivated,
          createdAt: user.createdAt,
        })),
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error fetching users:", error);
    return Response.json(
      { error: error.message || "Failed to fetch users" },
      { status: 500 },
    );
  }
}
