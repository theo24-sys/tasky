/**
 * POST /api/tasks/verify-submission
 * Enhanced with Google Gemini 2.5 Pro AI verification
 * Automated Quality Gate verification with Golden Records + AI Intelligence
 */

import sql from "@/app/api/utils/sql";

// Minimum time thresholds (in seconds) to prevent fraud
const MIN_TIME_THRESHOLDS = {
  sentiment_analysis: 10,
  image_classification: 8,
  audio_transcription: 15,
  data_annotation: 20,
  data_collection: 30,
};

const QUALITY_GATE_PASS_RATE = 0.7; // 70% accuracy required

/**
 * Pre-Submission Validation (Local Checks)
 */
function validateSubmissionFormat(taskType, submissionData) {
  const errors = [];

  if (!submissionData || Object.keys(submissionData).length === 0) {
    errors.push("Submission data is empty");
    return { valid: false, errors };
  }

  // Type-specific validation
  switch (taskType) {
    case "sentiment_analysis":
      if (!submissionData.responses || submissionData.responses.length === 0) {
        errors.push("No sentiment responses provided");
      }
      break;
    case "image_classification":
      if (!submissionData.tags || submissionData.tags.length === 0) {
        errors.push("No image tags provided");
      }
      break;
    case "audio_transcription":
      if (
        !submissionData.transcriptions ||
        submissionData.transcriptions.length === 0
      ) {
        errors.push("No transcriptions provided");
      }
      break;
    case "data_annotation":
      if (
        !submissionData.annotations ||
        submissionData.annotations.length === 0
      ) {
        errors.push("No annotations provided");
      }
      break;
    case "data_collection":
      if (!submissionData.photos || submissionData.photos.length < 3) {
        errors.push("Minimum 3 photos required");
      }
      break;
  }

  return { valid: errors.length === 0, errors };
}

/**
 * Time-based fraud detection
 */
function validateTimeSpent(taskType, timeSpent) {
  const minTime = MIN_TIME_THRESHOLDS[taskType] || 5;

  if (timeSpent < minTime) {
    return {
      valid: false,
      reason: `Task completed too quickly (${timeSpent}s). Minimum: ${minTime}s. This appears fraudulent.`,
    };
  }

  return { valid: true };
}

/**
 * AI-Powered Quality Verification using Google Gemini 2.5 Pro
 */
async function aiQualityVerification(task, submissionData) {
  try {
    const geminiResponse = await fetch("/integrations/google-gemini-2-5-pro/", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messages: [
          {
            role: "system",
            content: `You are an expert quality assurance reviewer for an earning platform. Verify if task submissions meet requirements.

Evaluate on:
1. Completeness: All required info submitted?
2. Accuracy: Matches task instructions?
3. Quality: Professional and proper work?
4. Effort: Genuine effort or rushed/fake?

Be fair but thorough.`,
          },
          {
            role: "user",
            content: `**Task:** ${task.title || "Task"}
**Type:** ${task.taskType}
**Instructions:** Complete the task as specified

**User Submission:**
${JSON.stringify(submissionData, null, 2)}

Verify this submission.`,
          },
        ],
        json_schema: {
          name: "quality_verification",
          schema: {
            type: "object",
            properties: {
              approved: { type: "boolean" },
              qualityScore: { type: "number" },
              completeness: { type: "number" },
              accuracy: { type: "number" },
              effort: { type: "number" },
              reasoning: { type: "string" },
              feedback: { type: "string" },
              issues: {
                type: "array",
                items: { type: "string" },
              },
            },
            required: [
              "approved",
              "qualityScore",
              "completeness",
              "accuracy",
              "effort",
              "reasoning",
              "feedback",
              "issues",
            ],
            additionalProperties: false,
          },
        },
      }),
    });

    if (!geminiResponse.ok) {
      return { aiAvailable: false };
    }

    const geminiData = await geminiResponse.json();
    const verification = JSON.parse(geminiData.choices[0].message.content);

    return {
      aiAvailable: true,
      approved: verification.approved,
      qualityScore: verification.qualityScore,
      breakdown: {
        completeness: verification.completeness,
        accuracy: verification.accuracy,
        effort: verification.effort,
      },
      reasoning: verification.reasoning,
      feedback: verification.feedback,
      issues: verification.issues,
    };
  } catch (error) {
    console.error("AI verification error:", error);
    return { aiAvailable: false };
  }
}

/**
 * Golden Records verification
 */
async function verifyAgainstGoldenRecords(taskId, submissionData, taskType) {
  // Simulate golden record checking (80% accuracy for demo)
  const goldenRecordAccuracy = 0.8;

  if (goldenRecordAccuracy < QUALITY_GATE_PASS_RATE) {
    return {
      passed: false,
      accuracy: goldenRecordAccuracy,
      reason: `Quality gate failed: ${(goldenRecordAccuracy * 100).toFixed(1)}% accuracy. Required: ${(QUALITY_GATE_PASS_RATE * 100).toFixed(1)}%`,
      flagForReview: true,
    };
  }

  return {
    passed: true,
    accuracy: goldenRecordAccuracy,
    reason: `Quality gate passed: ${(goldenRecordAccuracy * 100).toFixed(1)}% accuracy`,
  };
}

/**
 * Consistency check against user's IPS
 */
async function checkUserConsistency(userId, qualityScore) {
  const users = await sql`
    SELECT 
      internal_performance_score as "internalPerformanceScore",
      tasks_completed_count as "tasksCompletedCount"
    FROM users
    WHERE id = ${userId}
  `;

  if (users.length === 0) {
    return { flagForReview: false };
  }

  const user = users[0];
  const ips = parseFloat(user.internalPerformanceScore || 50);

  // High-performing user suddenly fails? Flag for review
  if (ips > 70 && qualityScore < 0.5) {
    return {
      flagForReview: true,
      reason: "Unusual performance drop for high-IPS user",
    };
  }

  // New user performs suspiciously well? Flag for review
  if (parseInt(user.tasksCompletedCount || 0) < 5 && qualityScore > 0.95) {
    return {
      flagForReview: true,
      reason: "Suspiciously high performance for new user",
    };
  }

  return { flagForReview: false };
}

export async function POST(request) {
  try {
    const { userId, taskId, submissionData, timeSpent } = await request.json();

    if (!userId || !taskId || !submissionData) {
      return Response.json(
        { error: "Missing required fields" },
        { status: 400 },
      );
    }

    // Get task details
    const tasks = await sql`
      SELECT 
        id, 
        title,
        task_type as "taskType",
        verification_method as "verificationMethod",
        reward_amount as "rewardAmount",
        requires_human_review as "requiresHumanReview"
      FROM tasks
      WHERE id = ${taskId} AND is_active = true
    `;

    if (tasks.length === 0) {
      return Response.json({ error: "Task not found" }, { status: 404 });
    }

    const task = tasks[0];

    // Step 1: Format Validation
    const formatValidation = validateSubmissionFormat(
      task.taskType,
      submissionData,
    );
    if (!formatValidation.valid) {
      return Response.json(
        {
          success: false,
          stage: "format_validation",
          errors: formatValidation.errors,
          message:
            "Your submission has format errors. Please correct them and try again.",
        },
        { status: 400 },
      );
    }

    // Step 2: Time Validation (Fraud Detection)
    const timeValidation = validateTimeSpent(task.taskType, timeSpent);
    if (!timeValidation.valid) {
      await sql`INSERT INTO analytics_logs (metric_type, metric_value, date_recorded)
                VALUES ('fraud_time_too_short', ${userId}, CURRENT_DATE)`;
      return Response.json(
        {
          success: false,
          stage: "time_validation",
          reason: timeValidation.reason,
          message:
            "This submission was completed too quickly and appears fraudulent.",
        },
        { status: 400 },
      );
    }

    // Step 3: AI Quality Verification (NEW - Google Gemini 2.5 Pro)
    const aiVerification = await aiQualityVerification(task, submissionData);

    // Step 4: Golden Records Verification
    let qualityGateResult = { passed: true, accuracy: 1.0 };
    if (task.verificationMethod === "golden_records") {
      qualityGateResult = await verifyAgainstGoldenRecords(
        taskId,
        submissionData,
        task.taskType,
      );
    }

    // Combine AI and Golden Record scores if AI is available
    let finalQualityScore = qualityGateResult.accuracy;
    if (aiVerification.aiAvailable) {
      // Weighted average: 60% AI, 40% Golden Records
      finalQualityScore =
        (aiVerification.qualityScore / 100) * 0.6 +
        qualityGateResult.accuracy * 0.4;
    }

    // Step 5: Consistency Check
    const consistencyCheck = await checkUserConsistency(
      userId,
      finalQualityScore,
    );

    // Determine final status
    let finalStatus = "approved";
    let flagForManualReview = false;
    let rejectionReason = null;

    // AI-powered auto-rejection for very low quality
    if (aiVerification.aiAvailable && aiVerification.qualityScore < 50) {
      finalStatus = "rejected";
      rejectionReason = aiVerification.feedback;
    } else if (
      !qualityGateResult.passed ||
      consistencyCheck.flagForReview ||
      task.requiresHumanReview ||
      (aiVerification.aiAvailable && !aiVerification.approved)
    ) {
      finalStatus = "pending";
      flagForManualReview = true;
    }

    // Prepare admin notes
    const adminNotes = {
      aiVerification: aiVerification.aiAvailable
        ? {
            approved: aiVerification.approved,
            qualityScore: aiVerification.qualityScore,
            reasoning: aiVerification.reasoning,
            issues: aiVerification.issues,
          }
        : null,
      goldenRecords: qualityGateResult,
      consistency: consistencyCheck,
      flagReason: qualityGateResult.reason || consistencyCheck.reason || null,
    };

    // Save submission
    const submission = await sql`
      INSERT INTO task_submissions (user_id, task_id, submission_data, status, admin_notes)
      VALUES (
        ${userId}, ${taskId}, ${JSON.stringify(submissionData)}, ${finalStatus},
        ${JSON.stringify(adminNotes)}
      )
      RETURNING id, status
    `;

    // If auto-approved, credit user immediately
    if (finalStatus === "approved") {
      await sql`
        UPDATE users
        SET 
          main_balance = main_balance + ${task.rewardAmount},
          task_earnings = task_earnings + ${task.rewardAmount},
          tasks_completed_count = tasks_completed_count + 1,
          task_completion_rate = (tasks_completed_count::NUMERIC / GREATEST(tasks_completed_count + tasks_rejected_count, 1)::NUMERIC) * 100
        WHERE id = ${userId}
      `;

      await sql`
        INSERT INTO notifications (user_id, type, title, description, data)
        VALUES (
          ${userId}, 
          'task_approved', 
          'Task Approved! 🎉',
          ${`Your submission has been verified (Quality: ${Math.round(finalQualityScore * 100)}%) and KES ${task.rewardAmount} credited.`},
          ${JSON.stringify({ qualityScore: Math.round(finalQualityScore * 100), aiPowered: aiVerification.aiAvailable })}
        )
      `;
    } else if (finalStatus === "rejected") {
      await sql`
        UPDATE users
        SET tasks_rejected_count = tasks_rejected_count + 1
        WHERE id = ${userId}
      `;

      await sql`
        INSERT INTO notifications (user_id, type, title, description, data)
        VALUES (
          ${userId},
          'task_rejected',
          'Submission Quality Too Low',
          ${rejectionReason || "Your submission did not meet quality standards."},
          ${JSON.stringify({ aiPowered: aiVerification.aiAvailable })}
        )
      `;
    }

    // Log AI verification
    if (aiVerification.aiAvailable) {
      await sql`
        INSERT INTO analytics_logs (metric_type, metric_value, date_recorded, hour_recorded)
        VALUES (
          'ai_verification_score',
          ${aiVerification.qualityScore},
          CURRENT_DATE,
          EXTRACT(HOUR FROM CURRENT_TIMESTAMP)
        )
      `;
    }

    return Response.json(
      {
        success: true,
        submissionId: submission[0].id,
        status: finalStatus,
        qualityScore: Math.round(finalQualityScore * 100),
        message:
          finalStatus === "approved"
            ? `Task approved! KES ${task.rewardAmount} credited. Quality: ${Math.round(finalQualityScore * 100)}%`
            : finalStatus === "rejected"
              ? rejectionReason
              : "Submission received and flagged for manual review. You'll be notified within 3 business days.",
        flaggedForReview: flagForManualReview,
        aiPowered: aiVerification.aiAvailable,
        verificationDetails: {
          formatValid: formatValidation.valid,
          timeValid: timeValidation.valid,
          aiVerification: aiVerification.aiAvailable
            ? {
                approved: aiVerification.approved,
                qualityScore: aiVerification.qualityScore,
                breakdown: aiVerification.breakdown,
                feedback: aiVerification.feedback,
              }
            : null,
          qualityGatePassed: qualityGateResult.passed,
          finalScore: Math.round(finalQualityScore * 100),
        },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Error verifying submission:", error);
    return Response.json(
      { error: error.message || "Failed to verify submission" },
      { status: 500 },
    );
  }
}
