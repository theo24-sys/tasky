/**
 * POST /api/tasks/request-human-review
 * Allows users to request human review of AI-rejected tasks
 * LEGAL REQUIREMENT: Data Protection Act - Right to Human Intervention in Automated Decisions
 */

import sql from "@/app/api/utils/sql";

export async function POST(request) {
  try {
    const { userId, submissionId, taskId, reason } = await request.json();

    if (!userId || !submissionId || !taskId) {
      return Response.json(
        { error: "userId, submissionId, and taskId required" },
        { status: 400 },
      );
    }

    // Get submission details
    const submissions = await sql`
      SELECT 
        ts.id,
        ts.task_id as "taskId",
        ts.status,
        ts.admin_notes as "adminNotes",
        ts.verified_at as "verifiedAt",
        t.title as "taskTitle",
        t.verification_method as "verificationMethod"
      FROM task_submissions ts
      JOIN tasks t ON ts.task_id = t.id
      WHERE ts.id = ${submissionId} AND ts.user_id = ${userId}
    `;

    if (submissions.length === 0) {
      return Response.json({ error: "Submission not found" }, { status: 404 });
    }

    const submission = submissions[0];

    // Check if submission was rejected
    if (submission.status !== "rejected") {
      return Response.json(
        { error: "Only rejected submissions can be reviewed" },
        { status: 400 },
      );
    }

    // Check if already disputed
    const existingDisputes = await sql`
      SELECT id FROM task_disputes
      WHERE user_id = ${userId} 
        AND submission_id = ${submissionId}
        AND status IN ('pending', 'under_review')
    `;

    if (existingDisputes.length > 0) {
      return Response.json(
        {
          error: "A review request for this submission is already pending",
          disputeId: existingDisputes[0].id,
        },
        { status: 400 },
      );
    }

    // Create dispute/review request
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
        ${submissionId},
        'rejection',
        ${reason || "Request for human review of AI rejection"},
        ${JSON.stringify({
          requestType: "human_review",
          aiRejectionReason: submission.adminNotes,
          verificationMethod: submission.verificationMethod,
          rejectedAt: submission.verifiedAt,
        })},
        'pending'
      )
      RETURNING id, created_at as "createdAt"
    `;

    // Create notification for user
    await sql`
      INSERT INTO notifications (user_id, type, title, description)
      VALUES (
        ${userId},
        'human_review_requested',
        '👤 Human Review Requested',
        'Your request for human review of the rejected task "${submission.taskTitle}" has been submitted. An admin will review it within 24-48 hours.'
      )
    `;

    // Log for admin dashboard
    await sql`
      INSERT INTO transaction_logs (user_id, transaction_type, transaction_details)
      VALUES (
        ${userId},
        'human_review_requested',
        ${JSON.stringify({
          disputeId: dispute[0].id,
          submissionId: submissionId,
          taskId: taskId,
          taskTitle: submission.taskTitle,
          reason: reason,
        })}
      )
    `;

    return Response.json(
      {
        success: true,
        message: "Human review requested successfully",
        disputeId: dispute[0].id,
        estimatedReviewTime: "24-48 hours",
        legalCompliance: {
          rightToHumanIntervention: true,
          dataProtectionAct:
            "Section 35 - Right to object to automated decisions",
        },
        nextSteps: [
          "An admin will manually review your submission",
          "You will be notified of the outcome",
          "If approved, your earnings will be credited",
        ],
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Error requesting human review:", error);
    return Response.json(
      { error: error.message || "Failed to request review" },
      { status: 500 },
    );
  }
}
