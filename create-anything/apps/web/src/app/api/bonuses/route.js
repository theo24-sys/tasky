/**
 * GET /api/bonuses
 * Get all bonuses for a user
 * Query: { phone }
 */

import sql from "@/app/api/utils/sql";
import { formatPhoneNumber } from "@/app/api/utils/phone-auth";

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

    // Get all bonuses
    const bonuses = await sql`
      SELECT 
        id,
        bonus_type,
        bonus_amount,
        description,
        status,
        milestone_threshold,
        created_at,
        credited_at
      FROM bonuses
      WHERE user_id = ${userId}
      ORDER BY created_at DESC
    `;

    // Calculate bonus stats
    const stats = await sql`
      SELECT 
        SUM(bonus_amount) as total_bonus,
        COUNT(*) as total_bonuses
      FROM bonuses
      WHERE user_id = ${userId} AND status = 'credited'
    `;

    return Response.json(
      {
        success: true,
        bonuses: bonuses.map((b) => ({
          id: b.id,
          type: b.bonus_type,
          amount: parseFloat(b.bonus_amount),
          description: b.description,
          status: b.status,
          milestoneThreshold: b.milestone_threshold,
          createdAt: b.created_at,
          creditedAt: b.credited_at,
        })),
        stats: {
          totalBonus: parseFloat(stats[0]?.total_bonus || 0),
          totalBonuses: parseInt(stats[0]?.total_bonuses || 0),
        },
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error fetching bonuses:", error);
    return Response.json(
      { error: error.message || "Failed to fetch bonuses" },
      { status: 500 },
    );
  }
}
