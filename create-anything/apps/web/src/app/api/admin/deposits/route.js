/**
 * GET /api/admin/deposits
 * Get deposits with filtering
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
    const status = searchParams.get("status") || "pending";
    const page = parseInt(searchParams.get("page")) || 1;
    const limit = parseInt(searchParams.get("limit")) || 20;
    const offset = (page - 1) * limit;

    const deposits = await sql`
      SELECT 
        d.id,
        d.amount,
        d.payment_method as "paymentMethod",
        d.mpesa_reference as "mpesaReference",
        d.status,
        d.created_at as "createdAt",
        u.full_name as "userName",
        u.phone_number as "userPhone"
      FROM deposits d
      JOIN users u ON d.user_id = u.id
      WHERE d.status = ${status}
      ORDER BY d.created_at DESC
      LIMIT ${limit} OFFSET ${offset}
    `;

    return Response.json(
      {
        success: true,
        deposits: deposits.map((d) => ({
          id: d.id,
          amount: parseFloat(d.amount),
          paymentMethod: d.paymentMethod,
          mpesaReference: d.mpesaReference,
          status: d.status,
          createdAt: d.createdAt,
          userName: d.userName,
          userPhone: d.userPhone,
        })),
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error fetching deposits:", error);
    return Response.json(
      { error: error.message || "Failed to fetch deposits" },
      { status: 500 },
    );
  }
}
