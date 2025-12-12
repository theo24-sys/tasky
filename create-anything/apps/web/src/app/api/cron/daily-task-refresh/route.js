/**
 * CRON JOB: Daily Task Refresh at 00:00 (Midnight)
 * - Delete tasks from previous day (expired at 23:59)
 * - Generate fresh tasks for users with active packages
 * - Reset daily task counters
 *
 * Schedule: Run at 00:00 EAT daily
 */

import sql from "@/app/api/utils/sql";

const GEMINI_API_KEY = process.env.GEMINI_API;

// Package configuration
const PACKAGE_CONFIG = {
  1: { tasks: 2, dailyEarning: 18, tier: 1, difficulty: "Basic" },
  2: { tasks: 3, dailyEarning: 36, tier: 1, difficulty: "Standard" },
  3: { tasks: 4, dailyEarning: 54, tier: 2, difficulty: "Advanced" },
  4: { tasks: 5, dailyEarning: 90, tier: 2, difficulty: "Professional" },
  5: { tasks: 6, dailyEarning: 180, tier: 2, difficulty: "Elite" },
  6: { tasks: 7, dailyEarning: 270, tier: 3, difficulty: "Platinum" },
  7: { tasks: 8, dailyEarning: 360, tier: 3, difficulty: "Premium" },
  8: { tasks: 9, dailyEarning: 540, tier: 3, difficulty: "Diamond" },
  9: { tasks: 10, dailyEarning: 630, tier: 3, difficulty: "Sovereign" },
};

async function generateWithGemini(prompt) {
  if (!GEMINI_API_KEY) {
    throw new Error("Gemini API key not configured");
  }

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${GEMINI_API_KEY}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.9,
          maxOutputTokens: 1000,
        },
      }),
    },
  );

  if (!response.ok) {
    throw new Error(`Gemini API error: ${response.statusText}`);
  }

  const data = await response.json();
  return data.candidates[0].content.parts[0].text;
}

export async function GET(request) {
  console.log("=== DAILY TASK REFRESH START ===");
  console.log("Time:", new Date().toISOString());

  try {
    // STEP 1: Delete expired tasks (from previous day)
    const deletedTasks = await sql`
      DELETE FROM tasks
      WHERE task_generation_date < CURRENT_DATE
        AND is_ai_generated = true
        AND task_origin = 'internal'
      RETURNING id
    `;
    console.log(
      `✓ Deleted ${deletedTasks.length} expired tasks from previous day`,
    );

    // STEP 2: Reset all users' daily task counters
    const resetUsers = await sql`
      UPDATE users
      SET tasks_completed_today = 0,
          last_task_reset_date = CURRENT_DATE
      RETURNING id
    `;
    console.log(`✓ Reset ${resetUsers.length} user daily counters`);

    // STEP 3: Get all users with ACTIVE packages (not expired)
    const activeUsers = await sql`
      SELECT id, current_package_id, full_name, package_expiration_date
      FROM users
      WHERE account_activated = true
        AND is_active = true
        AND package_expiration_date > NOW()
        AND current_package_id IS NOT NULL
      ORDER BY id
    `;

    console.log(`✓ Found ${activeUsers.length} users with active packages`);

    let totalTasksGenerated = 0;

    // STEP 4: Generate new tasks for each active user
    for (const user of activeUsers) {
      const userId = user.id;
      const packageId = user.current_package_id;
      const config = PACKAGE_CONFIG[packageId];

      if (!config) {
        console.warn(`⚠️ Invalid package ${packageId} for user ${userId}`);
        continue;
      }

      const taskCount = config.tasks;
      const rewardPerTask = (config.dailyEarning / taskCount).toFixed(2);
      const tier = config.tier;

      console.log(
        `\n🔄 Generating ${taskCount} tasks for User ${userId} (Package ${packageId}, Tier ${tier})`,
      );

      for (let i = 0; i < taskCount; i++) {
        let prompt, taskType, submissionType, options;

        if (tier === 1) {
          // Tier 1: YES/NO Questions
          taskType = "yes_no_verification";
          submissionType = "radio";
          prompt = `Generate a simple yes/no question for AI model testing. 
          Difficulty: ${config.difficulty}
          Examples: 
          - "Is the sky blue during a clear day?"
          - "Does water boil at 100°C at sea level?"
          
          Return ONLY in this exact JSON format:
          {
            "question": "Your question here?",
            "correctAnswer": "Yes" or "No"
          }`;

          options = ["Yes", "No"];
        } else if (tier === 2) {
          // Tier 2: Categorization (Animal/Vegetable/Mineral)
          taskType = "categorization";
          submissionType = "radio";
          prompt = `Generate a categorization question for AI testing.
          Difficulty: ${config.difficulty}
          
          Give an item and ask to classify as Animal, Vegetable, or Mineral.
          Examples:
          - "Classify: Oak Tree" (Answer: Vegetable)
          - "Classify: Diamond" (Answer: Mineral)
          - "Classify: Dolphin" (Answer: Animal)
          
          Return ONLY in this exact JSON format:
          {
            "question": "Classify: [Item Name]",
            "correctAnswer": "Animal" or "Vegetable" or "Mineral"
          }`;

          options = ["Animal", "Vegetable", "Mineral"];
        } else {
          // Tier 3: Tense Identification (Past/Present/Future)
          taskType = "tense_identification";
          submissionType = "radio";
          prompt = `Generate a sentence and ask to identify its tense.
          Difficulty: ${config.difficulty}
          
          Examples:
          - "I am eating lunch" (Answer: Present)
          - "She walked to school yesterday" (Answer: Past)
          - "They will travel next week" (Answer: Future)
          
          Return ONLY in this exact JSON format:
          {
            "question": "Identify the tense: [Sentence]",
            "correctAnswer": "Past" or "Present" or "Future"
          }`;

          options = ["Past", "Present", "Future"];
        }

        try {
          const geminiResponse = await generateWithGemini(prompt);
          const cleanJson = geminiResponse
            .replace(/```json\n?/g, "")
            .replace(/```\n?/g, "")
            .trim();
          const parsed = JSON.parse(cleanJson);

          // Insert task - expires at 23:59 TODAY
          const insertResult = await sql`
            INSERT INTO tasks (
              title,
              description,
              task_type,
              task_category,
              reward_amount,
              instructions,
              verification_method,
              is_active,
              task_tier,
              estimated_time_minutes,
              effective_payout_rate,
              submission_type,
              submission_options,
              correct_answer,
              task_generation_date,
              task_active_period_end_date,
              package_id,
              is_ai_generated,
              brand_name,
              task_origin
            )
            VALUES (
              ${`Testing AI: ${parsed.question.substring(0, 50)}...`},
              ${parsed.question},
              ${taskType},
              'Testing AI Models',
              ${parseFloat(rewardPerTask)},
              'Select the correct answer. This task helps test AI model accuracy.',
              'auto',
              true,
              ${tier},
              5,
              ${(parseFloat(rewardPerTask) / 5).toFixed(2)},
              ${submissionType},
              ${JSON.stringify(options)},
              ${parsed.correctAnswer},
              CURRENT_DATE,
              CURRENT_DATE + TIME '23:59:59',
              ${packageId},
              true,
              'TaskPesa AI Lab',
              'internal'
            )
            RETURNING id
          `;

          totalTasksGenerated++;
          console.log(
            `✅ Task ${i + 1}/${taskCount} created for user ${userId}`,
          );
        } catch (err) {
          console.error(
            `❌ Failed to generate task ${i + 1} for user ${userId}:`,
            err.message,
          );
          // Continue with next task
        }
      }

      // Notify user
      await sql`
        INSERT INTO notifications (user_id, type, title, description, is_read)
        VALUES (
          ${userId},
          'daily_tasks_refreshed',
          '🌅 New Tasks Available!',
          ${`Your daily ${taskCount} tasks are ready! Complete them before 23:59 to earn KES ${config.dailyEarning}.`},
          false
        )
      `;
    }

    console.log(`\n✅ DAILY REFRESH COMPLETE!`);
    console.log(`- Deleted: ${deletedTasks.length} expired tasks`);
    console.log(`- Reset: ${resetUsers.length} user counters`);
    console.log(`- Active users: ${activeUsers.length}`);
    console.log(`- New tasks generated: ${totalTasksGenerated}`);

    return Response.json({
      success: true,
      message: "Daily task refresh completed",
      stats: {
        deletedTasks: deletedTasks.length,
        resetUsers: resetUsers.length,
        activeUsers: activeUsers.length,
        tasksGenerated: totalTasksGenerated,
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Daily task refresh error:", error);
    return Response.json(
      {
        success: false,
        error: error.message,
        stack: error.stack,
      },
      { status: 500 },
    );
  }
}

export async function POST(request) {
  // Allow manual trigger via POST
  return GET(request);
}
