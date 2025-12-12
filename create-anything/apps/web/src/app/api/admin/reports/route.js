/**
 * GET /api/admin/reports
 * Get comprehensive analytics and financial reports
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

    // Get total revenue from deposits
    const depositStats = await sql`
      SELECT 
        COALESCE(SUM(amount), 0) as "totalDeposits",
        COALESCE(COUNT(*), 0) as "depositCount",
        COALESCE(SUM(CASE WHEN status = 'pending' THEN amount ELSE 0 END), 0) as "pendingDeposits"
      FROM deposits
      WHERE status IN ('approved', 'pending')
    `;

    // Get withdrawal stats
    const withdrawalStats = await sql`
      SELECT 
        COALESCE(SUM(withdrawal_amount), 0) as "totalWithdrawals",
        COALESCE(SUM(commission_amount), 0) as "totalCommissions",
        COALESCE(SUM(net_amount), 0) as "totalPaidOut",
        COALESCE(COUNT(*), 0) as "withdrawalCount",
        COALESCE(SUM(CASE WHEN status = 'pending' THEN withdrawal_amount ELSE 0 END), 0) as "pendingWithdrawals",
        COALESCE(SUM(CASE WHEN status = 'pending' THEN commission_amount ELSE 0 END), 0) as "pendingCommissions"
      FROM withdrawals
    `;

    // Get user stats
    const userStats = await sql`
      SELECT 
        COALESCE(COUNT(*), 0) as "totalUsers",
        COALESCE(COUNT(*) FILTER (WHERE account_activated = true), 0) as "activeUsers",
        COALESCE(COUNT(*) FILTER (WHERE is_suspended = true), 0) as "suspendedUsers",
        COALESCE(SUM(main_balance), 0) as "totalUserBalances",
        COALESCE(SUM(pending_earnings), 0) as "totalPendingEarnings"
      FROM users
    `;

    // Get task completion stats
    const taskStats = await sql`
      SELECT 
        COALESCE(COUNT(*), 0) as "totalTasks",
        COALESCE(COUNT(*) FILTER (WHERE is_active = true), 0) as "activeTasks",
        COALESCE(SUM(total_submissions), 0) as "totalSubmissions"
      FROM tasks
    `;

    // Get partner application stats
    const partnerStats = await sql`
      SELECT 
        COALESCE(COUNT(*), 0) as "totalApplications",
        COALESCE(COUNT(*) FILTER (WHERE status = 'pending'), 0) as "pendingApplications",
        COALESCE(COUNT(*) FILTER (WHERE status = 'approved'), 0) as "approvedApplications"
      FROM partner_applications
    `;

    // Calculate financial metrics
    const totalRevenue = parseFloat(depositStats[0].totalDeposits);
    const totalWithdrawals = parseFloat(withdrawalStats[0].totalWithdrawals);
    const totalCommissions = parseFloat(withdrawalStats[0].totalCommissions);
    const totalPaidOut = parseFloat(withdrawalStats[0].totalPaidOut);
    const totalUserBalances = parseFloat(userStats[0].totalUserBalances);
    const totalPendingEarnings = parseFloat(userStats[0].totalPendingEarnings);
    const pendingWithdrawals = parseFloat(
      withdrawalStats[0].pendingWithdrawals,
    );
    const pendingCommissions = parseFloat(
      withdrawalStats[0].pendingCommissions,
    );
    const pendingDeposits = parseFloat(depositStats[0].pendingDeposits);

    // Calculate profit and liabilities
    const grossProfit = totalRevenue - totalPaidOut;
    const netProfit = grossProfit + totalCommissions;
    const totalLiabilities =
      totalUserBalances + totalPendingEarnings + pendingWithdrawals;
    const cashFlow = totalRevenue - totalPaidOut - totalLiabilities;

    // Get recent transactions (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const recentDeposits = await sql`
      SELECT 
        DATE(created_at) as date,
        COALESCE(SUM(amount), 0) as amount
      FROM deposits
      WHERE status = 'approved' AND created_at >= ${thirtyDaysAgo.toISOString()}
      GROUP BY DATE(created_at)
      ORDER BY DATE(created_at) DESC
    `;

    const recentWithdrawals = await sql`
      SELECT 
        DATE(created_at) as date,
        COALESCE(SUM(withdrawal_amount), 0) as amount,
        COALESCE(SUM(commission_amount), 0) as commission
      FROM withdrawals
      WHERE status IN ('completed', 'approved') AND created_at >= ${thirtyDaysAgo.toISOString()}
      GROUP BY DATE(created_at)
      ORDER BY DATE(created_at) DESC
    `;

    return Response.json(
      {
        success: true,
        reports: {
          // Revenue Overview
          revenue: {
            totalDeposits: totalRevenue,
            pendingDeposits: pendingDeposits,
            depositCount: parseInt(depositStats[0].depositCount),
            avgDepositSize:
              totalRevenue / (parseInt(depositStats[0].depositCount) || 1),
          },
          // Withdrawal Overview
          withdrawals: {
            totalWithdrawals: totalWithdrawals,
            totalCommissions: totalCommissions,
            totalPaidOut: totalPaidOut,
            withdrawalCount: parseInt(withdrawalStats[0].withdrawalCount),
            pendingWithdrawals: pendingWithdrawals,
            pendingCommissions: pendingCommissions,
            avgWithdrawalSize:
              totalWithdrawals /
              (parseInt(withdrawalStats[0].withdrawalCount) || 1),
            avgCommissionRate:
              (totalCommissions / (totalWithdrawals || 1)) * 100,
          },
          // Financial Health
          financial: {
            grossProfit: grossProfit,
            netProfit: netProfit,
            totalLiabilities: totalLiabilities,
            cashFlow: cashFlow,
            profitMargin: (netProfit / (totalRevenue || 1)) * 100,
          },
          // User Statistics
          users: {
            totalUsers: parseInt(userStats[0].totalUsers),
            activeUsers: parseInt(userStats[0].activeUsers),
            suspendedUsers: parseInt(userStats[0].suspendedUsers),
            activationRate:
              (parseInt(userStats[0].activeUsers) /
                (parseInt(userStats[0].totalUsers) || 1)) *
              100,
            totalUserBalances: totalUserBalances,
            totalPendingEarnings: totalPendingEarnings,
          },
          // Task Statistics
          tasks: {
            totalTasks: parseInt(taskStats[0].totalTasks),
            activeTasks: parseInt(taskStats[0].activeTasks),
            totalSubmissions: parseInt(taskStats[0].totalSubmissions),
            avgSubmissionsPerTask:
              parseInt(taskStats[0].totalSubmissions) /
              (parseInt(taskStats[0].totalTasks) || 1),
          },
          // Partner Applications
          partners: {
            totalApplications: parseInt(partnerStats[0].totalApplications),
            pendingApplications: parseInt(partnerStats[0].pendingApplications),
            approvedApplications: parseInt(
              partnerStats[0].approvedApplications,
            ),
            approvalRate:
              (parseInt(partnerStats[0].approvedApplications) /
                (parseInt(partnerStats[0].totalApplications) || 1)) *
              100,
          },
          // Recent Activity (30 days)
          recentActivity: {
            deposits: recentDeposits.map((d) => ({
              date: d.date,
              amount: parseFloat(d.amount),
            })),
            withdrawals: recentWithdrawals.map((w) => ({
              date: w.date,
              amount: parseFloat(w.amount),
              commission: parseFloat(w.commission),
            })),
          },
        },
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error fetching reports:", error);
    return Response.json(
      { error: error.message || "Failed to fetch reports" },
      { status: 500 },
    );
  }
}
