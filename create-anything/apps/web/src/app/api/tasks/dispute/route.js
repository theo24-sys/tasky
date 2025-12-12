/**
 * POST /api/tasks/dispute
 * User submits dispute for task rejection or difficulty
 * Implements: Right to Human Review (Legal Compliance)
 */

import sql from "@/app/api/utils/sql";

export async function POST(request) {
  try {
    const {
      userId,
      taskId,
      submissionId,
      disputeType,
      disputeReason,
      userEvidence,
    } = await request.json();

    // Validate inputs
    if (!userId || !taskId || !disputeType || !disputeReason) {
      return Response.json(
        { error: "Missing required fields" },
        { status: 400 },
      );
    }

    const validDisputeTypes = ["rejection", "difficulty", "payment", "other"];
    if (!validDisputeTypes.includes(disputeType)) {
      return Response.json({ error: "Invalid dispute type" }, { status: 400 });
    }

    // Check if user exists
    const userCheck = await sql`
      SELECT id FROM users WHERE id = ${userId}
    `;

    if (userCheck.length === 0) {
      return Response.json({ error: "User not found" }, { status: 404 });
    }

    // Check if task exists
    const taskCheck = await sql`
      SELECT id, title FROM tasks WHERE id = ${taskId}
    `;

    if (taskCheck.length === 0) {
      return Response.json({ error: "Task not found" }, { status: 404 });
    }

    // Check for duplicate disputes (within 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const existingDisputes = await sql`
      SELECT id FROM task_disputes
      WHERE user_id = ${userId}
        AND task_id = ${taskId}
        AND created_at > ${sevenDaysAgo.toISOString()}
        AND status IN ('pending', 'under_review')
    `;

    if (existingDisputes.length > 0) {
      return Response.json(
        {
          error:
            "You already have an open dispute for this task. Please wait for it to be reviewed.",
        },
        { status: 409 },
      );
    }

    // Create dispute
    const dispute = await sql`
      INSERT INTO task_disputes (
        user_id,
        task_id,
        submission_id,
        dispute_type,
        dispute_reason,
        user_evidence,
        status
      ) VALUES (
        ${userId},
        ${taskId},
        ${submissionId || null},
        ${disputeType},
        ${disputeReason},
        ${userEvidence || null},
        'pending'
      )
      RETURNING 
        id,
        dispute_type as "disputeType",
        status,
        created_at as "createdAt"
    `;

    // Create notification for user
    await sql`
      INSERT INTO notifications (user_id, type, title, description, data)
      VALUES (
        ${userId},
        'dispute_submitted',
        'Dispute Submitted',
        'Your dispute for "${taskCheck[0].title}" has been submitted and will be reviewed by our team within 3 business days.',
        ${JSON.stringify({ disputeId: dispute[0].id, taskId })}
      )
    `;

    // Log the dispute for admin dashboard
    await sql`
      INSERT INTO analytics_logs (metric_type, metric_value, date_recorded)
      VALUES ('dispute_submitted', ${dispute[0].id}, CURRENT_DATE)
    `;

    return Response.json(
      {
        success: true,
        message:
          "Dispute submitted successfully. You will receive a notification when it is reviewed.",
        dispute: dispute[0],
        expectedReviewTime: "3 business days",
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Error submitting dispute:", error);
    return Response.json(
      { error: error.message || "Failed to submit dispute" },
      { status: 500 },
    );
  }
}

/**
 * GET /api/tasks/dispute
 * Get user's disputes
 */
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");
    const status = searchParams.get("status") || "all";

    if (!userId) {
      return Response.json({ error: "User ID required" }, { status: 400 });
    }

    let query = `
      SELECT 
        d.id,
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
        t.title as "taskTitle",
        t.reward_amount as "taskReward"
      FROM task_disputes d
      JOIN tasks t ON d.task_id = t.id
      WHERE d.user_id = $1
    `;

    const params = [userId];

    if (status !== "all") {
      query += ` AND d.status = $2`;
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
