/**
 * POST /api/deposits/activate-package
 * Submit M-Pesa payment for package activation
 * Body: { phone, packageId, amount, mpesaReference }
 * NEW: Packages activate at next 12 AM after admin approval
 */

import sql from "@/app/api/utils/sql";
import { formatPhoneNumber } from "@/app/api/utils/phone-auth";

export async function POST(request) {
  try {
    const { phone, packageId, amount, mpesaReference } = await request.json();

    // Validate input
    if (!phone || !packageId || !amount || !mpesaReference) {
      return Response.json(
        {
          error: "Phone, packageId, amount, and mpesaReference are required",
        },
        { status: 400 },
      );
    }

    const formattedPhone = formatPhoneNumber(phone);

    // Get user
    const users = await sql`
      SELECT id, is_suspended, account_activated
      FROM users
      WHERE phone_number = ${formattedPhone}
    `;

    if (users.length === 0) {
      return Response.json({ error: "User not found" }, { status: 404 });
    }

    const user = users[0];

    if (user.is_suspended) {
      return Response.json({ error: "Account is suspended" }, { status: 403 });
    }

    // Create deposit record with package_tier
    const depositResult = await sql`
      INSERT INTO deposits (
        user_id,
        amount,
        payment_method,
        mpesa_reference,
        status,
        deposit_type,
        package_tier,
        created_at
      )
      VALUES (
        ${user.id},
        ${parseFloat(amount)},
        'mpesa',
        ${mpesaReference},
        'pending',
        'activation',
        ${packageId},
        CURRENT_TIMESTAMP
      )
      RETURNING id, created_at
    `;

    // Log transaction
    await sql`
      INSERT INTO transaction_logs (
        user_id,
        transaction_type,
        amount,
        transaction_details,
        created_at
      )
      VALUES (
        ${user.id},
        'package_activation_pending',
        ${parseFloat(amount)},
        ${JSON.stringify({
          depositId: depositResult[0].id,
          packageId: packageId,
          mpesaReference: mpesaReference,
          status: "awaiting_admin_verification",
          activationNote: "Will activate at next 12 AM after admin approval",
        })},
        CURRENT_TIMESTAMP
      )
    `;

    return Response.json(
      {
        success: true,
        message:
          "Package activation request submitted! Admin will verify within 2 hours. Your package will activate at the next 12 AM (midnight) after approval with fresh tasks.",
        deposit: {
          id: depositResult[0].id,
          amount: parseFloat(amount),
          status: "pending",
          mpesaReference: mpesaReference,
          submittedAt: depositResult[0].created_at,
          packageId: packageId,
          activationNote: "Activates at next 12 AM after admin approval",
        },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Error activating package:", error);
    return Response.json(
      { error: error.message || "Failed to activate package" },
      { status: 500 },
    );
  }
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const phone = searchParams.get("phone");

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

    // Get active package deposit (completed in last 10 days)
    const activePackage = await sql`
      SELECT 
        id,
        amount,
        status,
        mpesa_reference,
        verified_at,
        created_at,
        CASE 
          WHEN status = 'completed' 
          THEN (verified_at + INTERVAL '10 days')
          ELSE NULL 
        END as expires_at,
        CASE 
          WHEN status = 'completed' 
          THEN CEILING(EXTRACT(DAY FROM (verified_at + INTERVAL '10 days' - CURRENT_TIMESTAMP)))
          ELSE 0 
        END as days_remaining
      FROM deposits
      WHERE 
        user_id = ${userId}
        AND status = 'completed'
        AND verified_at + INTERVAL '10 days' > CURRENT_TIMESTAMP
        AND deposit_type = 'activation'
      ORDER BY verified_at DESC
      LIMIT 1
    `;

    // Get pending deposits
    const pendingDeposits = await sql`
      SELECT 
        id,
        amount,
        status,
        mpesa_reference,
        created_at
      FROM deposits
      WHERE 
        user_id = ${userId}
        AND status = 'pending'
        AND deposit_type = 'activation'
      ORDER BY created_at DESC
    `;

    return Response.json(
      {
        activePackage: activePackage.length > 0 ? activePackage[0] : null,
        pendingDeposits: pendingDeposits,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error fetching active package:", error);
    return Response.json(
      { error: error.message || "Failed to fetch package info" },
      { status: 500 },
    );
  }
}
