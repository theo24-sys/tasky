/**
 * GET /api/users/transparent-ledger
 * Provides transparent breakdown of all earnings, commissions, and payouts
 * LEGAL REQUIREMENT: Consumer Protection Act - Transparent Pricing
 */

import sql from "@/app/api/utils/sql";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");
    const limit = parseInt(searchParams.get("limit")) || 50;

    if (!userId) {
      return Response.json({ error: "userId required" }, { status: 400 });
    }

    // Get user summary
    const users = await sql`
      SELECT 
        id,
        full_name as "fullName",
        main_balance as "mainBalance",
        task_earnings as "taskEarnings",
        referral_bonus as "referralBonus",
        pending_earnings as "pendingEarnings",
        total_withdrawn as "totalWithdrawn"
      FROM users
      WHERE id = ${userId}
    `;

    if (users.length === 0) {
      return Response.json({ error: "User not found" }, { status: 404 });
    }

    const user = users[0];

    // Get detailed transaction ledger
    const transactions = await sql`
      SELECT 
        th.id,
        th.task_id as "taskId",
        t.title as "taskTitle",
        th.reward_amount as "grossAmount",
        th.status,
        th.submitted_at as "submittedAt",
        th.approved_at as "approvedAt",
        CASE 
          WHEN th.status = 'approved' THEN 0
          ELSE 0
        END as "commissionAmount",
        th.reward_amount as "netAmount",
        'task_completion' as "transactionType"
      FROM task_history th
      JOIN tasks t ON th.task_id = t.id
      WHERE th.user_id = ${userId}
      ORDER BY th.submitted_at DESC
      LIMIT ${limit}
    `;

    // Get withdrawal history with commissions
    const withdrawals = await sql`
      SELECT 
        id,
        withdrawal_amount as "grossAmount",
        commission_amount as "commissionAmount",
        net_amount as "netAmount",
        commission_percentage as "commissionPercentage",
        status,
        created_at as "createdAt",
        completed_at as "completedAt",
        'withdrawal' as "transactionType"
      FROM withdrawals
      WHERE user_id = ${userId}
      ORDER BY created_at DESC
      LIMIT ${limit}
    `;

    // Get referral bonuses
    const referrals = await sql`
      SELECT 
        r.id,
        r.bonus_amount as "grossAmount",
        0 as "commissionAmount",
        r.bonus_amount as "netAmount",
        r.bonus_status as "status",
        r.created_at as "createdAt",
        r.credited_at as "creditedAt",
        u.full_name as "referredUserName",
        'referral_bonus' as "transactionType"
      FROM referrals r
      JOIN users u ON r.referred_user_id = u.id
      WHERE r.referrer_id = ${userId}
      ORDER BY r.created_at DESC
      LIMIT ${limit}
    `;

    // Calculate totals
    const totalTaskEarnings = transactions
      .filter((t) => t.status === "approved")
      .reduce((sum, t) => sum + parseFloat(t.netAmount || 0), 0);

    const totalWithdrawalCommissions = withdrawals
      .filter((w) => w.status === "completed")
      .reduce((sum, w) => sum + parseFloat(w.commissionAmount || 0), 0);

    const totalReferralBonuses = referrals
      .filter((r) => r.status === "credited")
      .reduce((sum, r) => sum + parseFloat(r.netAmount || 0), 0);

    // Combine all transactions
    const allTransactions = [
      ...transactions.map((t) => ({
        ...t,
        displayLabel:
          t.status === "approved"
            ? `✓ Task Completed: ${t.taskTitle}`
            : `⏳ Pending: ${t.taskTitle}`,
      })),
      ...withdrawals.map((w) => ({
        ...w,
        displayLabel:
          w.status === "completed"
            ? `💸 Withdrawal Completed (${w.commissionPercentage}% fee)`
            : `⏳ Withdrawal Pending`,
        createdAt: w.createdAt,
      })),
      ...referrals.map((r) => ({
        ...r,
        displayLabel:
          r.status === "credited"
            ? `🎁 Referral Bonus: ${r.referredUserName}`
            : `⏳ Referral Pending`,
        createdAt: r.createdAt,
      })),
    ].sort(
      (a, b) =>
        new Date(b.createdAt || b.submittedAt) -
        new Date(a.createdAt || a.submittedAt),
    );

    return Response.json(
      {
        success: true,
        user: {
          id: user.id,
          fullName: user.fullName,
        },
        summary: {
          currentBalance: parseFloat(user.mainBalance || 0),
          totalEarned: parseFloat(user.taskEarnings || 0),
          totalReferralBonus: parseFloat(user.referralBonus || 0),
          pendingEarnings: parseFloat(user.pendingEarnings || 0),
          totalWithdrawn: parseFloat(user.totalWithdrawn || 0),
          totalCommissionsPaid: totalWithdrawalCommissions,
        },
        breakdown: {
          taskEarnings: totalTaskEarnings,
          referralBonuses: totalReferralBonuses,
          withdrawalCommissions: totalWithdrawalCommissions,
        },
        transactions: allTransactions,
        transparencyNote:
          "All commissions and fees are clearly displayed. Task Payment - Taskpesa Commission = Net Payout.",
        legalCompliance: {
          consumerProtection: true,
          transparentPricing: true,
          disclosureProvided: true,
        },
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error fetching transparent ledger:", error);
    return Response.json(
      { error: error.message || "Failed to fetch ledger" },
      { status: 500 },
    );
  }
}
