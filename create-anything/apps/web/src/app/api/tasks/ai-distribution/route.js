/**
 * GET /api/tasks/ai-distribution
 * AI-powered task distribution with tier-based access control
 * LEGAL REQUIREMENT: Package-Based Filtering ensures paid packages retain exclusive value
 */

import sql from "@/app/api/utils/sql";

// Platform configuration
const PLATFORM_CONFIG = {
  MIN_PAYOUT_RATE_PER_MINUTE: 5.0, // KES 5 per minute minimum
  MAX_TASK_REPETITION_24H: 5, // Max times same task type in 24 hours
  DIFFICULTY_IPS_RANGES: {
    1: { min: 0, max: 40 }, // Easy tasks for lower IPS
    2: { min: 30, max: 70 }, // Medium tasks for mid IPS
    3: { min: 60, max: 100 }, // Hard tasks for higher IPS
  },
};

/**
 * Calculate User Internal Performance Score (IPS)
 */
function calculateIPS(user) {
  let ips = 50; // Base score

  // Factor 1: Task completion rate (0-40 points)
  const completionRate = parseFloat(user.taskCompletionRate || 0);
  ips += (completionRate / 100) * 40;

  // Factor 2: Package tier (0-30 points)
  // Higher packages = more commitment = higher IPS
  if (user.accountActivated) {
    ips += 20; // Activated account bonus
  }

  // Factor 3: Experience (0-15 points)
  const tasksCompleted = parseInt(user.tasksCompletedCount || 0);
  if (tasksCompleted > 100) ips += 15;
  else if (tasksCompleted > 50) ips += 10;
  else if (tasksCompleted > 20) ips += 5;

  // Factor 4: Recent activity bonus (0-15 points)
  // Users with recent successful completions get priority
  const rejectionRate =
    parseInt(user.tasksRejectedCount || 0) /
    ((tasksCompleted || 1) + parseInt(user.tasksRejectedCount || 0));
  if (rejectionRate < 0.1) ips += 15;
  else if (rejectionRate < 0.2) ips += 10;
  else if (rejectionRate < 0.3) ips += 5;

  // Normalize to 0-100
  return Math.max(0, Math.min(100, ips));
}

/**
 * Check if user has exceeded task repetition limit
 */
async function checkAntiConcentration(userId, taskId, taskType) {
  const twentyFourHoursAgo = new Date();
  twentyFourHoursAgo.setHours(twentyFourHoursAgo.getHours() - 24);

  const limits = await sql`
    SELECT completion_count, last_completed_at
    FROM task_distribution_limits
    WHERE user_id = ${userId} 
      AND task_id = ${taskId}
      AND reset_at > ${twentyFourHoursAgo.toISOString()}
  `;

  if (limits.length > 0) {
    const limit = limits[0];
    if (limit.completion_count >= PLATFORM_CONFIG.MAX_TASK_REPETITION_24H) {
      return {
        allowed: false,
        reason: `Task limit reached: ${limit.completion_count}/${PLATFORM_CONFIG.MAX_TASK_REPETITION_24H} in 24h`,
      };
    }
  }

  return { allowed: true };
}

/**
 * Validate payout rate is fair
 */
function validatePayoutRate(task) {
  const payoutRate = parseFloat(task.payoutRatePerMinute || 0);

  if (
    task.estimatedTimeMinutes &&
    payoutRate < PLATFORM_CONFIG.MIN_PAYOUT_RATE_PER_MINUTE
  ) {
    return {
      valid: false,
      reason: `Payout rate (KES ${payoutRate.toFixed(2)}/min) below minimum (KES ${PLATFORM_CONFIG.MIN_PAYOUT_RATE_PER_MINUTE}/min)`,
      flagForAdmin: true,
    };
  }

  return { valid: true };
}

/**
 * Calculate skill-difficulty match score
 */
function calculateMatchScore(userIPS, taskDifficulty) {
  const difficultyRange = PLATFORM_CONFIG.DIFFICULTY_IPS_RANGES[taskDifficulty];

  if (!difficultyRange) return 0;

  // Perfect match: user IPS within the difficulty range
  if (userIPS >= difficultyRange.min && userIPS <= difficultyRange.max) {
    // Higher score for being closer to the middle of the range
    const rangeMiddle = (difficultyRange.min + difficultyRange.max) / 2;
    const distanceFromMiddle = Math.abs(userIPS - rangeMiddle);
    const maxDistance = (difficultyRange.max - difficultyRange.min) / 2;
    return 100 - (distanceFromMiddle / maxDistance) * 50; // 50-100 score
  }

  // Partial match: close to range
  const distanceToRange = Math.min(
    Math.abs(userIPS - difficultyRange.min),
    Math.abs(userIPS - difficultyRange.max),
  );

  if (distanceToRange < 20) return 40 - distanceToRange; // 20-40 score

  return 0; // No match
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");
    const limit = parseInt(searchParams.get("limit")) || 20;

    if (!userId) {
      return Response.json({ error: "User ID required" }, { status: 400 });
    }

    // Get user data including qualification tier - LEGAL REQUIREMENT
    const users = await sql`
      SELECT 
        id,
        account_activated as "accountActivated",
        qualification_tier as "qualificationTier",
        task_completion_rate as "taskCompletionRate",
        tasks_completed_count as "tasksCompletedCount",
        tasks_rejected_count as "tasksRejectedCount",
        internal_performance_score as "internalPerformanceScore"
      FROM users
      WHERE id = ${userId}
    `;

    if (users.length === 0) {
      return Response.json({ error: "User not found" }, { status: 404 });
    }

    const user = users[0];
    const userTier = user.qualificationTier || 1;

    // Calculate or update IPS
    const calculatedIPS = calculateIPS(user);

    await sql`
      UPDATE users 
      SET internal_performance_score = ${calculatedIPS}
      WHERE id = ${userId}
    `;

    // LEGAL REQUIREMENT: Only fetch tasks user is qualified for (tier <= user's tier)
    const accessibleTasks = await sql`
      SELECT 
        id,
        title,
        description,
        task_type as "taskType",
        reward_amount as "rewardAmount",
        admin_assigned_difficulty as "adminAssignedDifficulty",
        estimated_time_minutes as "estimatedTimeMinutes",
        task_tier as "taskTier",
        effective_payout_rate as "effectivePayoutRate",
        task_origin as "taskOrigin",
        partner_name as "partnerName",
        payout_rate_per_minute as "payoutRatePerMinute",
        requires_human_review as "requiresHumanReview",
        verification_method as "verificationMethod",
        instructions,
        daily_limit as "dailyLimit",
        total_submissions as "totalSubmissions"
      FROM tasks
      WHERE is_active = true
        AND task_tier <= ${userTier}
      ORDER BY created_at DESC
    `;

    // Get locked tasks (higher tiers) for upgrade prompts
    const lockedTasks = await sql`
      SELECT 
        id,
        title,
        task_tier as "taskTier",
        effective_payout_rate as "effectivePayoutRate",
        reward_amount as "rewardAmount",
        requires_qualification as "requiresQualification"
      FROM tasks
      WHERE is_active = true
        AND task_tier > ${userTier}
      ORDER BY effective_payout_rate DESC
      LIMIT 3
    `;

    // Score and filter accessible tasks
    const scoredTasks = [];

    for (const task of accessibleTasks) {
      // Step A: Skill-Difficulty Match
      const matchScore = calculateMatchScore(
        calculatedIPS,
        task.adminAssignedDifficulty || 2,
      );

      if (matchScore === 0) continue;

      // Step B: Anti-Concentration Check
      const concentrationCheck = await checkAntiConcentration(
        userId,
        task.id,
        task.taskType,
      );

      if (!concentrationCheck.allowed) continue;

      // Step C: Payout Rate Validation
      const payoutValidation = validatePayoutRate(task);

      if (!payoutValidation.valid && payoutValidation.flagForAdmin) {
        await sql`
          INSERT INTO analytics_logs (metric_type, metric_value, date_recorded)
          VALUES ('low_payout_rate_flagged', ${task.id}, CURRENT_DATE)
        `;
        continue;
      }

      // Calculate final distribution score
      const distributionScore =
        matchScore * 0.7 + (payoutValidation.valid ? 30 : 0);

      scoredTasks.push({
        ...task,
        distributionScore,
        matchScore,
        userIPS: calculatedIPS,
        userTier: userTier,
        difficultyLabel:
          task.adminAssignedDifficulty === 1
            ? "Easy"
            : task.adminAssignedDifficulty === 3
              ? "Hard"
              : "Medium",
        originLabel: task.taskOrigin === "partner" ? "Sponsored" : "Internal",
      });
    }

    scoredTasks.sort((a, b) => b.distributionScore - a.distributionScore);
    const distributedTasks = scoredTasks.slice(0, limit);

    return Response.json(
      {
        success: true,
        userIPS: calculatedIPS,
        userTier: userTier,
        tasksDistributed: distributedTasks.length,
        tasks: distributedTasks,
        lockedTasks: lockedTasks.map((task) => ({
          ...task,
          isLocked: true,
          unlockMessage: `Pass Tier ${task.taskTier} qualification test to access this ${task.effectivePayoutRate ? `KES ${task.effectivePayoutRate}/min` : "higher-paying"} task`,
          upgradePrompt:
            task.requiresQualification ||
            `Tier ${task.taskTier} Qualification Required`,
        })),
        transparencyNote:
          "Tasks are matched to your qualification tier and Internal Performance Score (IPS) to ensure fair difficulty and payment rates.",
        legalCompliance: {
          packageBasedFiltering: true,
          tierAccessControl: true,
          valuePropositionMaintained: true,
        },
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error in AI task distribution:", error);
    return Response.json(
      { error: error.message || "Failed to distribute tasks" },
      { status: 500 },
    );
  }
}
