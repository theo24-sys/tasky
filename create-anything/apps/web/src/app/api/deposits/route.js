/**
 * POST /api/deposits
 * Create a new deposit request
 * Body: { phone, amount, paymentMethod, mpesaReference }
 */

import sql from "@/app/api/utils/sql";
import { formatPhoneNumber } from "@/app/api/utils/phone-auth";

export async function POST(request) {
  try {
    const { phone, amount, paymentMethod, mpesaReference } =
      await request.json();

    // Validate input
    if (!phone || !amount || !paymentMethod) {
      return Response.json(
        { error: "Phone, amount, and paymentMethod are required" },
        { status: 400 },
      );
    }

    if (amount <= 0) {
      return Response.json(
        { error: "Amount must be greater than 0" },
        { status: 400 },
      );
    }

    const formattedPhone = formatPhoneNumber(phone);

    // Get user
    const users = await sql`
      SELECT id, is_suspended 
      FROM users 
      WHERE phone_number = ${formattedPhone}
    `;

    if (users.length === 0) {
      return Response.json({ error: "User not found" }, { status: 404 });
    }

    const user = users[0];

    // Check if user is suspended
    if (user.is_suspended) {
      return Response.json({ error: "Account is suspended" }, { status: 403 });
    }

    // Create deposit record
    const deposit = await sql`
      INSERT INTO deposits (
        user_id,
        amount,
        payment_method,
        mpesa_reference,
        status
      )
      VALUES (
        ${user.id},
        ${amount},
        ${paymentMethod},
        ${mpesaReference || null},
        'pending'
      )
      RETURNING id, amount, status, created_at
    `;

    // Log transaction
    await sql`
      INSERT INTO transaction_logs (
        user_id,
        transaction_type,
        amount,
        transaction_details
      )
      VALUES (
        ${user.id},
        'deposit',
        ${amount},
        ${JSON.stringify({
          depositId: deposit[0].id,
          paymentMethod,
          mpesaReference,
          status: "pending",
        })}
      )
    `;

    return Response.json(
      {
        success: true,
        message: "Deposit request created. Awaiting verification.",
        deposit: {
          id: deposit[0].id,
          amount: parseFloat(deposit[0].amount),
          status: deposit[0].status,
          createdAt: deposit[0].created_at,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Error creating deposit:", error);
    return Response.json(
      { error: error.message || "Failed to create deposit" },
      { status: 500 },
    );
  }
}

/**
 * GET /api/deposits
 * Get user's deposits
 * Query: { phone, status }
 */
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const phone = searchParams.get("phone");
    const status = searchParams.get("status");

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

    let query = `SELECT * FROM deposits WHERE user_id = ${users[0].id}`;
    if (status) {
      query += ` AND status = '${status}'`;
    }
    query += ` ORDER BY created_at DESC`;

    const deposits = await sql(query);

    return Response.json(
      {
        success: true,
        deposits: deposits.map((dep) => ({
          id: dep.id,
          amount: parseFloat(dep.amount),
          paymentMethod: dep.payment_method,
          status: dep.status,
          mpesaReference: dep.mpesa_reference,
          createdAt: dep.created_at,
          verifiedAt: dep.verified_at,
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
