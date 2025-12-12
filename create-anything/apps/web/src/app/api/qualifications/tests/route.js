/**
 * Qualification Test System
 * Users must pass tests to unlock higher tier task pools
 * POST /api/qualifications/tests - Start a qualification test
 * GET /api/qualifications/tests - Get available tests for user
 */

import sql from "@/app/api/utils/sql";

// Minimum EPR (Effective Payout Rate) per tier in KES/minute
const MIN_EPR_BY_TIER = {
  1: 3.0, // Starter: minimum KES 3/minute
  2: 9.0, // Advanced: minimum KES 9/minute (3x Level 1)
  3: 18.0, // Premium: minimum KES 18/minute (6x Level 1)
};

/**
 * GET - Get available qualification tests for user
 */
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");

    if (!userId) {
      return Response.json({ error: "userId required" }, { status: 400 });
    }

    // Get user's current qualification status
    const users = await sql`
      SELECT 
        id,
        qualification_tier as "qualificationTier",
        qualification_tests_passed as "testsPassed",
        qualification_failed_lockouts as "failedLockouts"
      FROM users
      WHERE id = ${userId}
    `;

    if (users.length === 0) {
      return Response.json({ error: "User not found" }, { status: 404 });
    }

    const user = users[0];

    // Get all active qualification tests
    const tests = await sql`
      SELECT 
        id,
        test_name as "testName",
        test_type as "testType",
        tier_unlocked as "tierUnlocked",
        pass_threshold as "passThreshold",
        test_duration_minutes as "durationMinutes",
        instructions
      FROM qualification_tests
      WHERE is_active = true
      ORDER BY tier_unlocked ASC
    `;

    // Check lockout status for each test
    const availableTests = [];
    const now = new Date();

    for (const test of tests) {
      const testKey = `test_${test.id}`;
      const lockoutDate = user.failedLockouts?.[testKey];
      const isLocked = lockoutDate && new Date(lockoutDate) > now;

      // Check if already passed
      const hasPassed =
        user.testsPassed && user.testsPassed.some((t) => t.testId === test.id);

      availableTests.push({
        ...test,
        isLocked: isLocked,
        lockedUntil: isLocked ? lockoutDate : null,
        isPassed: hasPassed,
        canTake: !isLocked && !hasPassed,
        currentUserTier: user.qualificationTier,
      });
    }

    return Response.json(
      {
        success: true,
        currentTier: user.qualificationTier,
        tests: availableTests,
        minEPRByTier: MIN_EPR_BY_TIER,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error fetching qualification tests:", error);
    return Response.json(
      { error: error.message || "Failed to fetch tests" },
      { status: 500 },
    );
  }
}

/**
 * POST - Start a qualification test attempt
 */
export async function POST(request) {
  try {
    const { userId, testId } = await request.json();

    if (!userId || !testId) {
      return Response.json(
        { error: "userId and testId required" },
        { status: 400 },
      );
    }

    // Get user
    const users = await sql`
      SELECT 
        id,
        qualification_tier as "qualificationTier",
        qualification_failed_lockouts as "failedLockouts"
      FROM users
      WHERE id = ${userId}
    `;

    if (users.length === 0) {
      return Response.json({ error: "User not found" }, { status: 404 });
    }

    const user = users[0];

    // Check if test is locked
    const testKey = `test_${testId}`;
    const lockoutDate = user.failedLockouts?.[testKey];
    const now = new Date();

    if (lockoutDate && new Date(lockoutDate) > now) {
      return Response.json(
        {
          error: "Test is locked due to recent failure",
          lockedUntil: lockoutDate,
          message:
            "You must wait 7 days before retaking this test. Use this time to improve your skills with Level 1 tasks.",
        },
        { status: 403 },
      );
    }

    // Get test details
    const tests = await sql`
      SELECT 
        id,
        test_name as "testName",
        tier_unlocked as "tierUnlocked",
        sample_tasks as "sampleTasks",
        test_duration_minutes as "durationMinutes"
      FROM qualification_tests
      WHERE id = ${testId} AND is_active = true
    `;

    if (tests.length === 0) {
      return Response.json({ error: "Test not found" }, { status: 404 });
    }

    const test = tests[0];

    // Get attempt count
    const attempts = await sql`
      SELECT COUNT(*) as count
      FROM qualification_attempts
      WHERE user_id = ${userId} AND test_id = ${testId}
    `;

    const attemptNumber = parseInt(attempts[0].count) + 1;

    // Create attempt record
    const attempt = await sql`
      INSERT INTO qualification_attempts (
        user_id,
        test_id,
        status,
        attempt_number
      ) VALUES (
        ${userId},
        ${testId},
        'in_progress',
        ${attemptNumber}
      )
      RETURNING id, started_at as "startedAt"
    `;

    return Response.json(
      {
        success: true,
        message: "Qualification test started",
        attemptId: attempt[0].id,
        test: {
          id: test.id,
          name: test.testName,
          tierUnlocked: test.tierUnlocked,
          durationMinutes: test.durationMinutes,
          sampleTasks: test.sampleTasks,
        },
        startedAt: attempt[0].startedAt,
        attemptNumber: attemptNumber,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Error starting qualification test:", error);
    return Response.json(
      { error: error.message || "Failed to start test" },
      { status: 500 },
    );
  }
}
