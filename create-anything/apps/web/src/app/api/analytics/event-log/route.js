/**
 * POST /api/analytics/event-log
 * Real-time event logging for compliance and analytics
 * ANALYTICS FIX: Dedicated event logging system
 */

import sql from "@/app/api/utils/sql";

// Event Types for Analytics
const EVENT_TYPES = {
  TASK_SUBMITTED: "task_submitted",
  TASK_APPROVED: "task_approved",
  TASK_REJECTED: "task_rejected",
  WITHDRAWAL_REQUESTED: "withdrawal_requested",
  WITHDRAWAL_APPROVED: "withdrawal_approved",
  WITHDRAWAL_COMPLETED: "withdrawal_completed",
  DEPOSIT_MADE: "deposit_made",
  USER_REGISTERED: "user_registered",
  USER_SUSPENDED: "user_suspended",
  COMMISSION_DEDUCTED: "commission_deducted",
  AI_REJECTION: "ai_rejection",
  HUMAN_REVIEW_REQUESTED: "human_review_requested",
};

export async function POST(request) {
  try {
    const {
      eventType,
      userId,
      adminId,
      taskId,
      submissionId,
      withdrawalId,
      depositId,
      amount,
      commissionAmount,
      metadata,
    } = await request.json();

    if (!eventType) {
      return Response.json({ error: "eventType is required" }, { status: 400 });
    }

    // Validate event type
    if (!Object.values(EVENT_TYPES).includes(eventType)) {
      return Response.json({ error: "Invalid eventType" }, { status: 400 });
    }

    // Log event to analytics_logs
    await sql`
      INSERT INTO analytics_logs (
        metric_type,
        metric_value,
        date_recorded,
        hour_recorded
      ) VALUES (
        ${eventType},
        ${amount || 0},
        CURRENT_DATE,
        EXTRACT(HOUR FROM CURRENT_TIMESTAMP)
      )
    `;

    // Also log to transaction_logs for detailed tracking
    const transactionDetails = {
      eventType,
      userId,
      adminId,
      taskId,
      submissionId,
      withdrawalId,
      depositId,
      amount,
      commissionAmount,
      metadata,
      timestamp: new Date().toISOString(),
    };

    await sql`
      INSERT INTO transaction_logs (
        user_id,
        admin_id,
        transaction_type,
        amount,
        transaction_details
      ) VALUES (
        ${userId || null},
        ${adminId || null},
        ${eventType},
        ${amount || null},
        ${transactionDetails}
      )
    `;

    return Response.json(
      {
        success: true,
        message: "Event logged successfully",
        eventType,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Error logging event:", error);
    return Response.json(
      { error: error.message || "Failed to log event" },
      { status: 500 },
    );
  }
}

/**
 * GET /api/analytics/event-log
 * Retrieve event logs with filtering
 */
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const eventType = searchParams.get("eventType");
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");
    const limit = parseInt(searchParams.get("limit")) || 100;

    let query = `
      SELECT 
        id,
        metric_type as "eventType",
        metric_value as "amount",
        date_recorded as "dateRecorded",
        hour_recorded as "hourRecorded",
        created_at as "createdAt"
      FROM analytics_logs
      WHERE 1=1
    `;

    const params = [];

    if (eventType) {
      params.push(eventType);
      query += ` AND metric_type = $${params.length}`;
    }

    if (startDate) {
      params.push(startDate);
      query += ` AND date_recorded >= $${params.length}`;
    }

    if (endDate) {
      params.push(endDate);
      query += ` AND date_recorded <= $${params.length}`;
    }

    params.push(limit);
    query += ` ORDER BY created_at DESC LIMIT $${params.length}`;

    const events = await sql(query, params);

    return Response.json(
      {
        success: true,
        count: events.length,
        events: events.map((e) => ({
          id: e.id,
          eventType: e.eventType,
          amount: parseFloat(e.amount || 0),
          dateRecorded: e.dateRecorded,
          hourRecorded: e.hourRecorded,
          createdAt: e.createdAt,
        })),
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error fetching event logs:", error);
    return Response.json(
      { error: error.message || "Failed to fetch events" },
      { status: 500 },
    );
  }
}
