/**
 * GET /api/analytics/heatmap
 * Visual heatmap of user activity by hour and day
 * ANALYTICS FIX: Helps identify peak times for maintenance scheduling
 */

import sql from "@/app/api/utils/sql";

export async function GET(request) {
  try {
    // Verify admin
    const adminPhone = request.headers.get("x-admin-phone");
    if (!adminPhone) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const days = parseInt(searchParams.get("days")) || 7; // Last 7 days

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    // Get hourly activity for task submissions
    const taskActivity = await sql`
      SELECT 
        DATE(submitted_at) as date,
        EXTRACT(HOUR FROM submitted_at) as hour,
        COUNT(*) as count
      FROM task_submissions
      WHERE submitted_at >= ${startDate.toISOString()}
      GROUP BY DATE(submitted_at), EXTRACT(HOUR FROM submitted_at)
      ORDER BY date, hour
    `;

    // Get hourly activity for withdrawals
    const withdrawalActivity = await sql`
      SELECT 
        DATE(created_at) as date,
        EXTRACT(HOUR FROM created_at) as hour,
        COUNT(*) as count
      FROM withdrawals
      WHERE created_at >= ${startDate.toISOString()}
      GROUP BY DATE(created_at), EXTRACT(HOUR FROM created_at)
      ORDER BY date, hour
    `;

    // Create heatmap data structure
    const heatmapData = {};
    const hourLabels = Array.from({ length: 24 }, (_, i) => `${i}:00`);

    // Initialize heatmap with zeros
    for (let i = 0; i < days; i++) {
      const date = new Date(startDate);
      date.setDate(date.getDate() + i);
      const dateKey = date.toISOString().split("T")[0];

      heatmapData[dateKey] = {
        date: dateKey,
        dayOfWeek: date.toLocaleDateString("en-US", { weekday: "short" }),
        hourlyActivity: Array.from({ length: 24 }, () => ({
          taskSubmissions: 0,
          withdrawalRequests: 0,
          totalActivity: 0,
        })),
      };
    }

    // Fill in task activity
    taskActivity.forEach((row) => {
      const dateKey = row.date;
      const hour = parseInt(row.hour);

      if (heatmapData[dateKey]) {
        heatmapData[dateKey].hourlyActivity[hour].taskSubmissions = parseInt(
          row.count,
        );
        heatmapData[dateKey].hourlyActivity[hour].totalActivity += parseInt(
          row.count,
        );
      }
    });

    // Fill in withdrawal activity
    withdrawalActivity.forEach((row) => {
      const dateKey = row.date;
      const hour = parseInt(row.hour);

      if (heatmapData[dateKey]) {
        heatmapData[dateKey].hourlyActivity[hour].withdrawalRequests = parseInt(
          row.count,
        );
        heatmapData[dateKey].hourlyActivity[hour].totalActivity += parseInt(
          row.count,
        );
      }
    });

    // Calculate peak hours
    const allHourlyData = Object.values(heatmapData).flatMap((day) =>
      day.hourlyActivity.map((hour, index) => ({
        hour: index,
        activity: hour.totalActivity,
      })),
    );

    const peakHours = allHourlyData
      .sort((a, b) => b.activity - a.activity)
      .slice(0, 5)
      .map((h) => ({
        hour: `${h.hour}:00 - ${h.hour + 1}:00`,
        activity: h.activity,
      }));

    // Calculate recommended maintenance window (lowest activity)
    const lowActivityHours = allHourlyData
      .sort((a, b) => a.activity - b.activity)
      .slice(0, 3)
      .map((h) => h.hour);

    const maintenanceWindow = {
      recommendedHours: lowActivityHours.map((h) => `${h}:00 - ${h + 1}:00`),
      reason: "Lowest user activity detected during these hours",
    };

    return Response.json(
      {
        success: true,
        period: `Last ${days} days`,
        generatedAt: new Date().toISOString(),
        heatmap: Object.values(heatmapData),
        hourLabels,
        insights: {
          peakHours,
          maintenanceWindow,
        },
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error generating activity heatmap:", error);
    return Response.json(
      { error: error.message || "Failed to generate heatmap" },
      { status: 500 },
    );
  }
}
