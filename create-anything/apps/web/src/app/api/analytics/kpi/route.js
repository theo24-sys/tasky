/**
 * GET /api/analytics/kpi
 * Real-Time KPI Dashboard with Critical Compliance Metrics
 * ANALYTICS FIX: Real-time data without querying main database heavily
 */

import sql from "@/app/api/utils/sql";

export async function GET(request) {
  try {
    // Verify admin (basic check)
    const adminPhone = request.headers.get("x-admin-phone");
    if (!adminPhone) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const period = searchParams.get("period") || "today"; // today, week, month, all

    // Calculate date range
    let startDate = new Date();
    if (period === "today") {
      startDate.setHours(0, 0, 0, 0);
    } else if (period === "week") {
      startDate.setDate(startDate.getDate() - 7);
    } else if (period === "month") {
      startDate.setMonth(startDate.getMonth() - 1);
    } else {
      startDate = new Date("2020-01-01"); // All time
    }

    // KPI 1: Total Tasks Completed
    const tasksCompleted = await sql`
      SELECT COUNT(*) as count
      FROM task_history
      WHERE status = 'approved' 
        AND approved_at >= ${startDate.toISOString()}
    `;

    // KPI 2: Total Commissions Collected
    const commissionsCollected = await sql`
      SELECT 
        COALESCE(SUM(commission_amount), 0) as total,
        COUNT(*) as count
      FROM withdrawals
      WHERE status IN ('completed', 'approved')
        AND created_at >= ${startDate.toISOString()}
    `;

    // KPI 3: AI Rejection Rate (CRITICAL - Must be <10% for fairness)
    const aiRejectionRate = await sql`
      SELECT 
        COUNT(*) FILTER (WHERE status = 'rejected') as rejected,
        COUNT(*) as total
      FROM task_submissions
      WHERE submitted_at >= ${startDate.toISOString()}
    `;

    const rejectionRate =
      aiRejectionRate[0].total > 0
        ? (aiRejectionRate[0].rejected / aiRejectionRate[0].total) * 100
        : 0;

    // KPI 4: Average Payout Rate Per Task
    const avgPayoutRate = await sql`
      SELECT 
        COALESCE(AVG(reward_amount), 0) as "avgReward",
        COALESCE(AVG(estimated_time_minutes), 0) as "avgTime"
      FROM tasks
      WHERE is_active = true
    `;

    const effectivePayoutRate =
      avgPayoutRate[0].avgTime > 0
        ? avgPayoutRate[0].avgReward / avgPayoutRate[0].avgTime
        : 0;

    // KPI 5: Active Users (Last 24 Hours)
    const activeUsers = await sql`
      SELECT COUNT(DISTINCT user_id) as count
      FROM task_submissions
      WHERE submitted_at >= NOW() - INTERVAL '24 hours'
    `;

    // KPI 6: Pending Withdrawals (Financial Liability)
    const pendingWithdrawals = await sql`
      SELECT 
        COALESCE(SUM(withdrawal_amount), 0) as total,
        COUNT(*) as count
      FROM withdrawals
      WHERE status = 'pending'
    `;

    // KPI 7: Total Platform Revenue (Deposits)
    const platformRevenue = await sql`
      SELECT COALESCE(SUM(amount), 0) as total
      FROM deposits
      WHERE status = 'approved'
        AND created_at >= ${startDate.toISOString()}
    `;

    // KPI 8: Total Platform Costs (Payouts)
    const platformCosts = await sql`
      SELECT COALESCE(SUM(net_amount), 0) as total
      FROM withdrawals
      WHERE status = 'completed'
        AND created_at >= ${startDate.toISOString()}
    `;

    // Calculate Net Profit
    const netProfit =
      parseFloat(platformRevenue[0].total) -
      parseFloat(platformCosts[0].total) +
      parseFloat(commissionsCollected[0].total);

    // COMPLIANCE CHECK: AI Rejection Rate
    const rejectionRateStatus =
      rejectionRate < 10
        ? "healthy"
        : rejectionRate < 15
          ? "warning"
          : "critical";

    return Response.json(
      {
        success: true,
        period,
        generatedAt: new Date().toISOString(),
        kpis: {
          tasksCompleted: {
            value: parseInt(tasksCompleted[0].count),
            label: "Total Tasks Completed",
            icon: "✅",
          },
          commissionsCollected: {
            value: parseFloat(commissionsCollected[0].total),
            count: parseInt(commissionsCollected[0].count),
            label: "Total Commissions Collected",
            icon: "💰",
          },
          aiRejectionRate: {
            value: rejectionRate,
            percentage: rejectionRate.toFixed(2) + "%",
            status: rejectionRateStatus,
            label: "AI Rejection Rate",
            icon:
              rejectionRateStatus === "healthy"
                ? "✅"
                : rejectionRateStatus === "warning"
                  ? "⚠️"
                  : "🚨",
            complianceNote:
              rejectionRate >= 10
                ? "⚠️ Rejection rate above 10% - review AI accuracy"
                : "✅ Rejection rate healthy",
          },
          avgPayoutRate: {
            value: effectivePayoutRate,
            perMinute: effectivePayoutRate.toFixed(2) + " KES/min",
            label: "Average Payout Rate",
            icon: "📊",
          },
          activeUsers: {
            value: parseInt(activeUsers[0].count),
            label: "Active Users (24h)",
            icon: "👥",
          },
          pendingWithdrawals: {
            value: parseFloat(pendingWithdrawals[0].total),
            count: parseInt(pendingWithdrawals[0].count),
            label: "Pending Withdrawals (Liability)",
            icon: "⏳",
          },
          platformRevenue: {
            value: parseFloat(platformRevenue[0].total),
            label: "Platform Revenue",
            icon: "💵",
          },
          platformCosts: {
            value: parseFloat(platformCosts[0].total),
            label: "Platform Costs",
            icon: "💸",
          },
          netProfit: {
            value: netProfit,
            label: "Net Profit",
            icon: netProfit >= 0 ? "📈" : "📉",
            status: netProfit >= 0 ? "positive" : "negative",
          },
        },
        complianceStatus: {
          aiRejectionRate: rejectionRateStatus === "healthy" ? "PASS" : "FAIL",
          financialHealth: netProfit >= 0 ? "PASS" : "WARNING",
        },
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error fetching KPI dashboard:", error);
    return Response.json(
      { error: error.message || "Failed to fetch KPIs" },
      { status: 500 },
    );
  }
}
