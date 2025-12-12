import sql from "@/app/api/utils/sql";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type") || "top_earners"; // top_earners, top_referrers
    const period = searchParams.get("period") || "all_time"; // all_time, monthly, weekly
    const limit = parseInt(searchParams.get("limit")) || 100;

    let query;

    if (type === "top_earners") {
      if (period === "monthly") {
        const currentMonth = new Date().toISOString().slice(0, 7);
        query = sql`
          SELECT 
            l.*, u.full_name, u.phone_number,
            COALESCE(u.main_balance + u.task_earnings, 0) as total_earnings
          FROM leaderboards l
          JOIN users u ON l.user_id = u.id
          WHERE l.type = 'top_earner' AND l.period = 'monthly' AND l.month_year = ${currentMonth}
          ORDER BY l.rank ASC
          LIMIT ${limit}
        `;
      } else {
        query = sql`
          SELECT 
            ROW_NUMBER() OVER (ORDER BY (u.main_balance + u.task_earnings) DESC) as rank,
            u.id as user_id, u.full_name, u.phone_number,
            COALESCE(u.main_balance + u.task_earnings, 0) as total_earnings
          FROM users u
          WHERE u.is_active = true AND u.account_activated = true
          ORDER BY total_earnings DESC
          LIMIT ${limit}
        `;
      }
    } else if (type === "top_referrers") {
      query = sql`
        SELECT 
          ROW_NUMBER() OVER (ORDER BY COUNT(r.id) DESC) as rank,
          u.id as user_id, u.full_name, u.phone_number,
          COUNT(r.id) as referral_count,
          COALESCE(SUM(CASE WHEN r.bonus_status = 'credited' THEN r.bonus_amount ELSE 0 END), 0) as total_referral_bonus
        FROM users u
        LEFT JOIN referrals r ON u.id = r.referrer_id
        WHERE u.is_active = true
        GROUP BY u.id
        HAVING COUNT(r.id) > 0
        ORDER BY referral_count DESC
        LIMIT ${limit}
      `;
    }

    const leaderboard = await query;
    return Response.json({
      success: true,
      type,
      period,
      leaderboard,
    });
  } catch (error) {
    console.error("Error fetching leaderboard:", error);
    return Response.json(
      { error: error.message || "Failed to fetch leaderboard" },
      { status: 500 },
    );
  }
}
