/**
 * POST /api/tasks/generate-initial-package-tasks
 * Generate initial tasks immediately when package is activated
 * Called by admin after approving deposit - users get tasks right away!
 * Body: { userId, packageTier }
 */

import sql from "@/app/api/utils/sql";

const GEMINI_API_KEY = process.env.GEMINI_API;

// Package configuration with exact task counts and earnings distribution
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

export async function POST(request) {
  try {
    const { userId, packageTier } = await request.json();

    if (!userId || !packageTier) {
      return Response.json(
        { error: "userId and packageTier are required" },
        { status: 400 },
      );
    }

    const config = PACKAGE_CONFIG[packageTier];
    if (!config) {
      return Response.json({ error: "Invalid package tier" }, { status: 400 });
    }

    const taskCount = config.tasks;
    const rewardPerTask = (config.dailyEarning / taskCount).toFixed(2);
    const tier = config.tier;

    console.log(
      `🎯 Generating ${taskCount} initial tasks for Package ${packageTier} (Tier ${tier})`,
    );

    const generatedTasks = [];

    // Generate tasks based on tier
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

        const taskData = {
          question: parsed.question,
          correctAnswer: parsed.correctAnswer,
          type: taskType,
          options: options,
        };

        // Insert task into database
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
            brand_name
          )
          VALUES (
            ${`Testing AI: ${parsed.question.substring(0, 50)}...`},
            ${parsed.question},
            ${taskType},
            'Testing AI Models',
            ${parseFloat(rewardPerTask)},
            ${`Select the correct answer. This task helps test AI model accuracy.`},
            'auto',
            true,
            ${tier},
            5,
            ${(parseFloat(rewardPerTask) / 5).toFixed(2)},
            ${submissionType},
            ${JSON.stringify(options)},
            ${parsed.correctAnswer},
            CURRENT_DATE,
            CURRENT_DATE + INTERVAL '10 days',
            ${packageTier},
            true,
            'TaskPesa AI Lab'
          )
          RETURNING id, title
        `;

        generatedTasks.push({
          id: insertResult[0].id,
          title: insertResult[0].title,
          reward: parseFloat(rewardPerTask),
        });

        console.log(`✅ Generated task ${i + 1}/${taskCount}`);
      } catch (err) {
        console.error(`❌ Failed to generate task ${i + 1}:`, err);
        // Continue with next task
      }
    }

    // Create notification for user
    await sql`
      INSERT INTO notifications (user_id, type, title, description, is_read)
      VALUES (
        ${userId},
        'package_activated',
        'Package Activated! 🎉',
        ${`Your Package ${packageTier} is now active! You have ${taskCount} tasks available to complete today. Start earning now!`},
        false
      )
    `;

    return Response.json(
      {
        success: true,
        message: `Successfully generated ${generatedTasks.length} initial tasks for Package ${packageTier}`,
        tasksGenerated: generatedTasks.length,
        tasksExpected: taskCount,
        packageTier: packageTier,
        dailyEarning: config.dailyEarning,
        tasks: generatedTasks,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error generating initial package tasks:", error);
    return Response.json(
      { error: error.message || "Failed to generate initial tasks" },
      { status: 500 },
    );
  }
}
