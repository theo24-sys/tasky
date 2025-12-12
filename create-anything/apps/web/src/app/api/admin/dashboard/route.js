/**
 * GET /api/admin/dashboard
 * Get dashboard statistics for admin
 */

import sql from "@/app/api/utils/sql";

export async function GET(request) {
  try {
    // Get total users
    const totalUsersResult = await sql`SELECT COUNT(*) as count FROM users`;
    const totalUsers = parseInt(totalUsersResult[0]?.count || 0);

    // Get active users
    const activeUsersResult =
      await sql`SELECT COUNT(*) as count FROM users WHERE is_active = true AND account_activated = true`;
    const activeUsers = parseInt(activeUsersResult[0]?.count || 0);

    // Get total deposits
    const totalDepositsResult =
      await sql`SELECT COALESCE(SUM(amount), 0) as total FROM deposits WHERE status = 'completed'`;
    const totalDeposits = parseFloat(totalDepositsResult[0]?.total || 0);

    // Get pending deposits
    const pendingDepositsResult =
      await sql`SELECT COALESCE(SUM(amount), 0) as total, COUNT(*) as count FROM deposits WHERE status = 'pending'`;
    const pendingDeposits = parseFloat(pendingDepositsResult[0]?.total || 0);
    const pendingDepositCount = parseInt(pendingDepositsResult[0]?.count || 0);

    // Get total withdrawals
    const totalWithdrawalsResult =
      await sql`SELECT COALESCE(SUM(net_amount), 0) as total FROM withdrawals WHERE status = 'completed'`;
    const totalWithdrawals = parseFloat(totalWithdrawalsResult[0]?.total || 0);

    // Get pending withdrawals
    const pendingWithdrawalsResult =
      await sql`SELECT COALESCE(SUM(net_amount), 0) as total, COUNT(*) as count FROM withdrawals WHERE status IN ('pending', 'approved')`;
    const pendingWithdrawals = parseFloat(
      pendingWithdrawalsResult[0]?.total || 0,
    );
    const pendingWithdrawalCount = parseInt(
      pendingWithdrawalsResult[0]?.count || 0,
    );

    // Get total tasks completed
    const tasksCompletedResult =
      await sql`SELECT COUNT(*) as count FROM task_history WHERE status = 'approved'`;
    const totalTasksCompleted = parseInt(tasksCompletedResult[0]?.count || 0);

    // Get total earnings paid
    const totalEarningsResult =
      await sql`SELECT COALESCE(SUM(reward_amount), 0) as total FROM task_history WHERE status = 'approved'`;
    const totalEarningsPaid = parseFloat(totalEarningsResult[0]?.total || 0);

    // Get active and total tasks
    const tasksResult =
      await sql`SELECT COUNT(*) as total, SUM(CASE WHEN is_active = true THEN 1 ELSE 0 END) as active FROM tasks`;
    const activeTasks = parseInt(tasksResult[0]?.active || 0);
    const totalTasks = parseInt(tasksResult[0]?.total || 0);

    // Get recent activity
    const recentActivityResult = await sql`
      SELECT 
        'deposit' as type, 
        u.full_name as user, 
        d.amount, 
        d.status, 
        d.created_at
      FROM deposits d
      JOIN users u ON d.user_id = u.id
      ORDER BY d.created_at DESC
      LIMIT 5
    `;

    const recentActivity = recentActivityResult.map((item) => ({
      id: Math.random(),
      type: item.type,
      user: item.user || "Unknown User",
      amount: parseFloat(item.amount || 0),
      status: item.status,
      time: new Date(item.created_at).toLocaleString(),
    }));

    return Response.json(
      {
        stats: {
          totalUsers,
          activeUsers,
          totalDeposits,
          pendingDeposits,
          totalWithdrawals,
          pendingWithdrawals,
          totalTasksCompleted,
          totalEarningsPaid,
          pendingDepositCount,
          pendingWithdrawalCount,
          activeTasks,
          totalTasks,
        },
        recentActivity,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error fetching dashboard stats:", error);
    return Response.json(
      { error: error.message || "Failed to fetch stats" },
      { status: 500 },
    );
  }
}
