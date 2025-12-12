/**
 * POST /api/qualifications/submit
 * Submit qualification test and determine pass/fail
 * Failed tests lock user out for 7 days
 */

import sql from "@/app/api/utils/sql";

const LOCKOUT_DAYS = 7; // 7-day cooldown on failed tests

export async function POST(request) {
  try {
    const { userId, attemptId, answers } = await request.json();

    if (!userId || !attemptId || !answers) {
      return Response.json(
        { error: "userId, attemptId, and answers required" },
        { status: 400 },
      );
    }

    // Get attempt details
    const attempts = await sql`
      SELECT 
        qa.id,
        qa.test_id as "testId",
        qa.status,
        qa.started_at as "startedAt",
        qt.test_name as "testName",
        qt.tier_unlocked as "tierUnlocked",
        qt.pass_threshold as "passThreshold",
        qt.sample_tasks as "sampleTasks"
      FROM qualification_attempts qa
      JOIN qualification_tests qt ON qa.test_id = qt.id
      WHERE qa.id = ${attemptId} AND qa.user_id = ${userId}
    `;

    if (attempts.length === 0) {
      return Response.json({ error: "Attempt not found" }, { status: 404 });
    }

    const attempt = attempts[0];

    if (attempt.status !== "in_progress") {
      return Response.json(
        { error: "This test has already been submitted" },
        { status: 400 },
      );
    }

    // Calculate score based on golden record answers
    const sampleTasks = attempt.sampleTasks || [];
    let correctAnswers = 0;
    const totalQuestions = sampleTasks.length;

    sampleTasks.forEach((task, idx) => {
      if (task.correctAnswer && answers[idx] === task.correctAnswer) {
        correctAnswers++;
      }
    });

    const score =
      totalQuestions > 0 ? (correctAnswers / totalQuestions) * 100 : 0;
    const passed = score >= parseFloat(attempt.passThreshold);

    // Update attempt record
    await sql`
      UPDATE qualification_attempts
      SET 
        score = ${score},
        status = ${passed ? "passed" : "failed"},
        completed_at = CURRENT_TIMESTAMP
      WHERE id = ${attemptId}
    `;

    if (passed) {
      // User passed - unlock tier and update tests_passed
      const users = await sql`
        SELECT 
          qualification_tier as "qualificationTier",
          qualification_tests_passed as "testsPassed"
        FROM users
        WHERE id = ${userId}
      `;

      const currentTier = users[0].qualificationTier || 1;
      const testsPassed = users[0].testsPassed || [];

      // Add this test to passed tests
      const updatedTests = [
        ...testsPassed,
        {
          testId: attempt.testId,
          testName: attempt.testName,
          passedAt: new Date().toISOString(),
          score: score,
        },
      ];

      // Update user tier if this unlocks a higher tier
      const newTier = Math.max(currentTier, attempt.tierUnlocked);

      await sql`
        UPDATE users
        SET 
          qualification_tier = ${newTier},
          qualification_tests_passed = ${JSON.stringify(updatedTests)},
          internal_performance_score = LEAST(internal_performance_score + 5, 100)
        WHERE id = ${userId}
      `;

      // Create notification
      await sql`
        INSERT INTO notifications (user_id, type, title, description)
        VALUES (
          ${userId},
          'qualification_passed',
          '🎉 Qualification Test Passed!',
          'Congratulations! You passed the ${attempt.testName} test with ${score.toFixed(1)}%. You now have access to Tier ${newTier} tasks with higher payouts.'
        )
      `;

      return Response.json(
        {
          success: true,
          passed: true,
          score: score,
          message: `Congratulations! You passed with ${score.toFixed(1)}%`,
          tierUnlocked: newTier,
          benefits: {
            minPayoutRate:
              newTier === 2
                ? "KES 9/min"
                : newTier === 3
                  ? "KES 18/min"
                  : "KES 3/min",
            taskAccess:
              newTier === 1
                ? "General Pool"
                : newTier === 2
                  ? "Qualified Pool"
                  : "Expert Pool",
          },
        },
        { status: 200 },
      );
    } else {
      // User failed - set 7-day lockout
      const lockoutDate = new Date();
      lockoutDate.setDate(lockoutDate.getDate() + LOCKOUT_DAYS);

      const users = await sql`
        SELECT qualification_failed_lockouts as "failedLockouts"
        FROM users
        WHERE id = ${userId}
      `;

      const failedLockouts = users[0].failedLockouts || {};
      failedLockouts[`test_${attempt.testId}`] = lockoutDate.toISOString();

      await sql`
        UPDATE users
        SET qualification_failed_lockouts = ${JSON.stringify(failedLockouts)}
        WHERE id = ${userId}
      `;

      // Update attempt with lockout date
      await sql`
        UPDATE qualification_attempts
        SET locked_until = ${lockoutDate.toISOString()}
        WHERE id = ${attemptId}
      `;

      // Create notification
      await sql`
        INSERT INTO notifications (user_id, type, title, description)
        VALUES (
          ${userId},
          'qualification_failed',
          'Test Not Passed',
          'You scored ${score.toFixed(1)}% on the ${attempt.testName} test. You need ${attempt.passThreshold}% to pass. You can retake this test in 7 days. Use this time to practice with Level 1 tasks to improve your skills.'
        )
      `;

      return Response.json(
        {
          success: true,
          passed: false,
          score: score,
          passThreshold: attempt.passThreshold,
          message: `You scored ${score.toFixed(1)}%. Required: ${attempt.passThreshold}%`,
          lockedUntil: lockoutDate.toISOString(),
          lockoutDays: LOCKOUT_DAYS,
          recommendation:
            "Practice with Level 1 tasks to improve your Internal Performance Score (IPS) before retaking this test.",
        },
        { status: 200 },
      );
    }
  } catch (error) {
    console.error("Error submitting qualification test:", error);
    return Response.json(
      { error: error.message || "Failed to submit test" },
      { status: 500 },
    );
  }
}
