/**
 * POST /api/tasks/daily-auto-generate
 * CRON JOB: Generates fresh package-specific AI testing tasks daily at 12 AM EAT
 *
 * ✅ FLOW:
 * 1. Delete yesterday's AI-generated tasks
 * 2. Reset all users' daily counters to 0
 * 3. Generate NEW tasks for ALL 9 packages (for users with active packages)
 *
 * 📌 IMPORTANT:
 * - NEW users get initial tasks IMMEDIATELY on package activation (via /api/tasks/generate-initial-package-tasks)
 * - This cron ONLY refreshes tasks for existing active packages
 * - Tasks are labeled as "Testing AI Models" to make users feel like AI testers
 * - Each package gets exact task count with distributed daily earning
 *
 * Package Task Counts:
 * - Package 1: 2 tasks/day (KES 18)
 * - Package 2: 3 tasks/day (KES 36)
 * - Package 3: 4 tasks/day (KES 54)
 * - Package 4: 5 tasks/day (KES 90)
 * - Package 5: 6 tasks/day (KES 180)
 * - Package 6: 7 tasks/day (KES 270)
 * - Package 7: 8 tasks/day (KES 360)
 * - Package 8: 9 tasks/day (KES 540)
 * - Package 9: 10 tasks/day (KES 630)
 */

import sql from "@/app/api/utils/sql";

// Package configuration with task counts and daily earnings
const PACKAGE_CONFIG = [
  { id: 1, taskCount: 2, dailyEarning: 18, tier: 1, difficulty: "Basic" },
  { id: 2, taskCount: 3, dailyEarning: 36, tier: 1, difficulty: "Standard" },
  { id: 3, taskCount: 4, dailyEarning: 54, tier: 2, difficulty: "Advanced" },
  {
    id: 4,
    taskCount: 5,
    dailyEarning: 90,
    tier: 2,
    difficulty: "Professional",
  },
  { id: 5, taskCount: 6, dailyEarning: 180, tier: 2, difficulty: "Elite" },
  { id: 6, taskCount: 7, dailyEarning: 270, tier: 3, difficulty: "Platinum" },
  { id: 7, taskCount: 8, dailyEarning: 360, tier: 3, difficulty: "Premium" },
  { id: 8, taskCount: 9, dailyEarning: 540, tier: 3, difficulty: "Diamond" },
  { id: 9, taskCount: 10, dailyEarning: 630, tier: 3, difficulty: "Sovereign" },
];

export async function POST(request) {
  console.log("=== DAILY AUTO TASK GENERATION START ===");
  console.log("Time:", new Date().toISOString());

  try {
    // STEP 1: Delete old AI-generated tasks from previous days
    const deletedTasks = await sql`
      DELETE FROM tasks
      WHERE is_ai_generated = true
        AND task_origin = 'internal'
        AND task_generation_date < CURRENT_DATE
      RETURNING id
    `;
    console.log(`✓ Deleted ${deletedTasks.length} old tasks`);

    // STEP 2: Reset all users' daily task counters
    const resetUsers = await sql`
      UPDATE users
      SET tasks_completed_today = 0,
          last_task_reset_date = CURRENT_DATE
      WHERE last_task_reset_date < CURRENT_DATE OR last_task_reset_date IS NULL
      RETURNING id
    `;
    console.log(`✓ Reset ${resetUsers.length} user counters`);

    // Check for Gemini API key
    const geminiKey = process.env.GEMINI_API;
    if (!geminiKey) {
      return Response.json(
        { success: false, error: "Gemini API key not configured" },
        { status: 500 },
      );
    }

    const allGeneratedTasks = [];

    // STEP 3: Generate tasks for each package
    for (const pkg of PACKAGE_CONFIG) {
      console.log(`\n--- Generating Package ${pkg.id} (${pkg.difficulty}) ---`);

      // Calculate reward per task (distributed daily earning)
      const rewardPerTask = Math.floor(pkg.dailyEarning / pkg.taskCount);
      const estimatedTimePerTask = Math.ceil(
        rewardPerTask / (pkg.tier === 1 ? 3 : pkg.tier === 2 ? 9 : 18),
      );

      // Determine task type based on tier
      let taskType, prompt;

      if (pkg.tier === 1) {
        // Tier 1: YES/NO questions
        taskType = "yes_no";
        prompt = `Generate ${pkg.taskCount} simple YES/NO general knowledge questions for AI model testing.

Difficulty: ${pkg.difficulty} level
Reward per task: ${rewardPerTask} KES
Time per task: ${estimatedTimePerTask} minutes

Instructions:
- Create factual questions that can be answered with YES or NO
- Questions should be clear and unambiguous
- Mix categories: Science, History, Geography, General Knowledge
- Appropriate for ${pkg.difficulty} level testers
- Label as "Testing AI Response Models"

Return ONLY valid JSON array:
[{
  "title": "Testing AI: [Question]",
  "description": "Help us validate AI model responses by answering this question",
  "instructions": "Read the question carefully and select YES or NO based on factual accuracy.",
  "question": "The actual question text",
  "category": "Testing AI Models",
  "options": ["YES", "NO"],
  "correctAnswer": "YES or NO",
  "brandName": "AI Research Lab",
  "difficulty": "${pkg.difficulty}"
}]`;
      } else if (pkg.tier === 2) {
        // Tier 2: Categorization (Animal/Vegetable/Mineral)
        taskType = "categorization";
        prompt = `Generate ${pkg.taskCount} categorization tasks for testing AI classification models.

Difficulty: ${pkg.difficulty} level
Reward per task: ${rewardPerTask} KES
Time per task: ${estimatedTimePerTask} minutes

Instructions:
- Present items that need to be categorized
- Use clear categories: Animal, Vegetable, Mineral
- Appropriate for ${pkg.difficulty} level testers
- Some should be tricky but fair
- Label as "Testing AI Classification"

Return ONLY valid JSON array:
[{
  "title": "Testing AI: Classify [Item]",
  "description": "Help validate AI classification accuracy by categorizing this item",
  "instructions": "Select the correct category for the given item.",
  "question": "Categorize: [Item Name]",
  "category": "Testing AI Models",
  "options": ["Animal", "Vegetable", "Mineral"],
  "correctAnswer": "Animal/Vegetable/Mineral",
  "brandName": "AI Classification Lab",
  "difficulty": "${pkg.difficulty}"
}]`;
      } else {
        // Tier 3: Tense Identification
        taskType = "tense_identification";
        prompt = `Generate ${pkg.taskCount} tense identification tasks for testing AI language understanding.

Difficulty: ${pkg.difficulty} level
Reward per task: ${rewardPerTask} KES
Time per task: ${estimatedTimePerTask} minutes

Instructions:
- Provide sentences in different tenses
- Testers identify: Past, Present, or Future tense
- Appropriate for ${pkg.difficulty} level (can be complex)
- Test AI's grammar understanding
- Label as "Testing AI Language Models"

Return ONLY valid JSON array:
[{
  "title": "Testing AI: Identify Tense",
  "description": "Help validate AI grammar understanding by identifying the sentence tense",
  "instructions": "Read the sentence and identify its grammatical tense.",
  "question": "Identify the tense: [Sentence]",
  "category": "Testing AI Models",
  "options": ["Past Tense", "Present Tense", "Future Tense"],
  "correctAnswer": "Past/Present/Future Tense",
  "brandName": "AI Language Lab",
  "difficulty": "${pkg.difficulty}"
}]`;
      }

      // Call Gemini API
      console.log(`Calling Gemini API for Package ${pkg.id}...`);

      const geminiResponse = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${geminiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              temperature: 0.8,
              maxOutputTokens: 4096,
            },
          }),
        },
      );

      if (!geminiResponse.ok) {
        console.error(
          `Gemini API error for Package ${pkg.id}: ${geminiResponse.status}`,
        );
        continue;
      }

      const geminiData = await geminiResponse.json();
      const generatedText =
        geminiData.candidates?.[0]?.content?.parts?.[0]?.text;

      if (!generatedText) {
        console.error(`No content generated for Package ${pkg.id}`);
        continue;
      }

      // Parse JSON response
      let tasksData;
      try {
        const jsonMatch = generatedText.match(/\[[\s\S]*\]/);
        if (jsonMatch) {
          tasksData = JSON.parse(jsonMatch[0]);
        } else {
          throw new Error("No JSON array found");
        }
      } catch (parseError) {
        console.error(`Failed to parse Gemini response for Package ${pkg.id}`);
        continue;
      }

      // Insert tasks into database
      for (const task of tasksData) {
        const result = await sql`
          INSERT INTO tasks (
            title,
            description,
            instructions,
            task_category,
            reward_amount,
            estimated_time_minutes,
            admin_assigned_difficulty,
            task_tier,
            effective_payout_rate,
            verification_method,
            brand_name,
            external_link,
            is_ai_generated,
            task_origin,
            requires_human_review,
            is_active,
            daily_limit,
            task_type,
            generated_date,
            submission_type,
            submission_options,
            correct_answer,
            task_generation_date,
            task_active_period_end_date,
            package_id,
            task_clarity_score,
            source_ai_model
          ) VALUES (
            ${task.title},
            ${task.description},
            ${task.instructions},
            'Testing AI Models',
            ${rewardPerTask},
            ${estimatedTimePerTask},
            ${pkg.tier},
            ${pkg.tier},
            ${(rewardPerTask / estimatedTimePerTask).toFixed(2)},
            'auto',
            ${task.brandName || "AI Research Lab"},
            'https://taskpesa.com/ai-testing',
            true,
            'internal',
            false,
            true,
            1,
            ${taskType},
            CURRENT_DATE,
            'radio',
            ${JSON.stringify(task.options)},
            ${task.correctAnswer},
            CURRENT_DATE,
            CURRENT_DATE + INTERVAL '10 days',
            ${pkg.id},
            ${8.0 + pkg.tier * 0.5},
            'Google Gemini Pro'
          )
          RETURNING id, title, package_id
        `;

        if (result?.[0]) {
          allGeneratedTasks.push(result[0]);
          console.log(`✓ Package ${pkg.id} Task: ${result[0].title}`);
        }
      }
    }

    console.log(`\n✅ TOTAL TASKS GENERATED: ${allGeneratedTasks.length}`);

    return Response.json({
      success: true,
      message: `Daily task generation complete`,
      totalTasks: allGeneratedTasks.length,
      packagesProcessed: PACKAGE_CONFIG.length,
      deletedOldTasks: deletedTasks.length,
      resetUsers: resetUsers.length,
      timestamp: new Date().toISOString(),
      tasks: allGeneratedTasks,
    });
  } catch (error) {
    console.error("Daily task generation error:", error);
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
