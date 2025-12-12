/**
 * GET /api/admin/disputes
 * Get all user disputes for admin review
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

    let query = `
      SELECT 
        d.id,
        d.user_id as "userId",
        d.task_id as "taskId",
        d.submission_id as "submissionId",
        d.dispute_type as "disputeType",
        d.dispute_reason as "disputeReason",
        d.user_evidence as "userEvidence",
        d.status,
        d.admin_notes as "adminNotes",
        d.resolution_details as "resolutionDetails",
        d.created_at as "createdAt",
        d.reviewed_at as "reviewedAt",
        d.resolved_at as "resolvedAt",
        u.full_name as "userName",
        u.phone_number as "userPhone",
        t.title as "taskTitle",
        t.reward_amount as "taskReward"
      FROM task_disputes d
      JOIN users u ON d.user_id = u.id
      JOIN tasks t ON d.task_id = t.id
      WHERE 1=1
    `;

    const params = [];

    if (status !== "all") {
      query += ` AND d.status = $${params.length + 1}`;
      params.push(status);
    }

    query += ` ORDER BY d.created_at DESC`;

    const disputes = await sql(query, params);

    return Response.json(
      {
        success: true,
        disputes: disputes,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error fetching disputes:", error);
    return Response.json(
      { error: error.message || "Failed to fetch disputes" },
      { status: 500 },
    );
  }
}

/**
 * POST /api/admin/disputes
 * Admin resolves a dispute
 */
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

    const adminId = adminCheck[0].id;

    const { disputeId, action, adminNotes, resolutionDetails } =
      await request.json();

    // Validate inputs
    if (!disputeId || !action) {
      return Response.json(
        { error: "Dispute ID and action required" },
        { status: 400 },
      );
    }

    const validActions = [
      "under_review",
      "resolved_favor_user",
      "resolved_favor_platform",
      "escalated",
    ];
    if (!validActions.includes(action)) {
      return Response.json({ error: "Invalid action" }, { status: 400 });
    }

    // Get dispute details
    const disputes = await sql`
      SELECT 
        d.*,
        u.id as user_id,
        t.id as task_id,
        t.reward_amount
      FROM task_disputes d
      JOIN users u ON d.user_id = u.id
      JOIN tasks t ON d.task_id = t.id
      WHERE d.id = ${disputeId}
    `;

    if (disputes.length === 0) {
      return Response.json({ error: "Dispute not found" }, { status: 404 });
    }

    const dispute = disputes[0];

    // Update dispute
    const isResolved =
      action === "resolved_favor_user" || action === "resolved_favor_platform";

    await sql`
      UPDATE task_disputes
      SET 
        status = ${action},
        admin_id = ${adminId},
        admin_notes = ${adminNotes || null},
        resolution_details = ${resolutionDetails || null},
        reviewed_at = ${action === "under_review" ? new Date().toISOString() : null},
        resolved_at = ${isResolved ? new Date().toISOString() : null},
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ${disputeId}
    `;

    // If resolved in favor of user, handle compensation
    if (action === "resolved_favor_user" && dispute.submission_id) {
      // Approve the submission
      await sql`
        UPDATE task_submissions
        SET 
          status = 'approved',
          verified_at = CURRENT_TIMESTAMP
        WHERE id = ${dispute.submission_id}
      `;

      // Credit user's balance
      await sql`
        UPDATE users
        SET 
          main_balance = main_balance + ${dispute.reward_amount},
          task_earnings = task_earnings + ${dispute.reward_amount}
        WHERE id = ${dispute.user_id}
      `;

      // Create notification
      await sql`
        INSERT INTO notifications (user_id, type, title, description)
        VALUES (
          ${dispute.user_id},
          'dispute_resolved',
          'Dispute Resolved - In Your Favor',
          'Your dispute has been reviewed and resolved in your favor. KES ${dispute.reward_amount} has been credited to your account.'
        )
      `;
    } else if (action === "resolved_favor_platform") {
      // Create notification
      await sql`
        INSERT INTO notifications (user_id, type, title, description)
        VALUES (
          ${dispute.user_id},
          'dispute_resolved',
          'Dispute Resolved',
          'Your dispute has been reviewed. ${resolutionDetails || "The original decision stands."}'
        )
      `;
    }

    // Log the admin action
    await sql`
      INSERT INTO transaction_logs (admin_id, transaction_type, transaction_details)
      VALUES (
        ${adminId},
        'dispute_resolution',
        ${JSON.stringify({ disputeId, action, adminNotes })}
      )
    `;

    return Response.json(
      {
        success: true,
        message: "Dispute resolution processed successfully",
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error resolving dispute:", error);
    return Response.json(
      { error: error.message || "Failed to resolve dispute" },
      { status: 500 },
    );
  }
}
