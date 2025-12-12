/**
 * POST /api/tasks/daily-generate
 * Real AI Task Generation using Gemini API based on User Package Tier
 */

import sql from "@/app/api/utils/sql";

export async function POST(request) {
  console.log("=== AI TASK GENERATION START ===");

  try {
    const body = await request.json();
    const { userId, tier = 1, count = 5 } = body;

    if (!userId) {
      console.error("ERROR: User ID not provided");
      return Response.json(
        { success: false, error: "User ID required" },
        { status: 400 },
      );
    }

    // Get user's qualification tier
    const userResult = await sql`
      SELECT qualification_tier, full_name FROM users WHERE id = ${userId}
    `;

    if (!userResult || userResult.length === 0) {
      console.error(`ERROR: User not found with ID: ${userId}`);
      return Response.json(
        { success: false, error: "User not found" },
        { status: 404 },
      );
    }

    const userTier = userResult[0].qualification_tier;
    const userName = userResult[0].full_name;

    console.log(
      `Generating ${count} tasks for User: ${userName} (ID: ${userId}), Tier: ${userTier}`,
    );

    // Define tier requirements
    const tierConfig = {
      1: {
        minEPR: 3.0,
        maxReward: 100,
        categories: ["social_media", "surveys", "content_review", "data_entry"],
      },
      2: {
        minEPR: 9.0,
        maxReward: 400,
        categories: ["testing", "content_creation", "research", "translation"],
      },
      3: {
        minEPR: 18.0,
        maxReward: 1500,
        categories: [
          "professional_services",
          "development",
          "design",
          "expert_analysis",
        ],
      },
    };

    const config = tierConfig[userTier];

    // Use Gemini API to generate tasks
    const geminiKey = process.env.GEMINI_API;

    if (!geminiKey) {
      console.error("ERROR: GEMINI_API environment variable not configured");
      return Response.json(
        {
          success: false,
          error:
            "Gemini API key not configured. Please set the GEMINI_API environment variable.",
        },
        { status: 500 },
      );
    }

    const prompt = `Generate ${count} realistic micro-tasks for a Kenyan gig work platform.

Tier Level: ${userTier}
Minimum Earning Rate: ${config.minEPR} KES/minute
Categories: ${config.categories.join(", ")}
Maximum Reward: ${config.maxReward} KES

Requirements:
- Each task must be completable by a Kenyan worker
- Tasks should be realistic and practical
- Include detailed, numbered instructions
- Specify exact time estimates (5-90 minutes)
- Rewards must meet minimum EPR of ${config.minEPR} KES/min

Return ONLY valid JSON array with this structure:
[{
  "title": "Task name",
  "description": "Brief description",
  "instructions": "1. Step one\\n2. Step two\\n3. Step three",
  "category": "category_name",
  "reward": 60,
  "estimatedMinutes": 15,
  "brandName": "Brand or company name",
  "externalLink": "https://example.com"
}]`;

    console.log("Calling Gemini API...");
    console.log("Prompt (first 200 chars):", prompt.substring(0, 200) + "...");

    const geminiResponse = await fetch(
      `https://generativelanguage.googleapis.com/v1/models/gemini-1.5-flash:generateContent?key=${geminiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.9,
            maxOutputTokens: 4096,
          },
        }),
      },
    );

    if (!geminiResponse.ok) {
      const errorText = await geminiResponse.text();
      console.error(
        `Gemini API error: ${geminiResponse.status} ${geminiResponse.statusText}`,
      );
      console.error("Error details:", errorText);
      throw new Error(
        `Gemini API error: ${geminiResponse.status} - ${errorText}`,
      );
    }

    const geminiData = await geminiResponse.json();
    const generatedText = geminiData.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!generatedText) {
      console.error("No content generated from Gemini");
      console.error("Gemini response:", JSON.stringify(geminiData, null, 2));
      throw new Error("No content generated from Gemini");
    }

    console.log("Gemini response received, parsing tasks...");
    console.log(
      "Generated text (first 500 chars):",
      generatedText.substring(0, 500),
    );

    // Extract JSON from response
    let tasksData;
    try {
      const jsonMatch = generatedText.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        tasksData = JSON.parse(jsonMatch[0]);
        console.log(
          `Successfully parsed ${tasksData.length} tasks from Gemini response`,
        );
      } else {
        console.error("No JSON array found in Gemini response");
        console.error("Full response:", generatedText);
        throw new Error("No JSON array found in response");
      }
    } catch (parseError) {
      console.error("Failed to parse Gemini response:", parseError.message);
      console.error("Generated text:", generatedText.substring(0, 1000));
      throw new Error("Invalid JSON from AI: " + parseError.message);
    }

    // Validate tasks array
    if (!Array.isArray(tasksData) || tasksData.length === 0) {
      console.error("No tasks generated or invalid format");
      throw new Error("No tasks generated or invalid format");
    }

    // Insert tasks into database
    const insertedTasks = [];

    for (const task of tasksData) {
      try {
        const epr = task.reward / task.estimatedMinutes;

        // Validate EPR
        if (epr < config.minEPR) {
          console.warn(
            `Task "${task.title}" EPR too low: ${epr.toFixed(2)} < ${config.minEPR}`,
          );
          task.reward = Math.ceil(task.estimatedMinutes * config.minEPR);
        }

        const finalEPR = task.reward / task.estimatedMinutes;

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
            generated_date
          ) VALUES (
            ${task.title},
            ${task.description},
            ${task.instructions},
            ${task.category},
            ${task.reward},
            ${task.estimatedMinutes},
            ${userTier},
            ${userTier},
            ${finalEPR},
            'manual',
            ${task.brandName || "Partner Business"},
            ${task.externalLink || "https://taskpesa.com"},
            true,
            'internal',
            true,
            true,
            50,
            ${task.category},
            CURRENT_DATE
          )
          RETURNING id, title, reward_amount, estimated_time_minutes, task_tier, effective_payout_rate
        `;

        if (result?.[0]) {
          insertedTasks.push(result[0]);
          console.log(`✓ Created Task ID ${result[0].id}: ${task.title}`);
        }
      } catch (dbError) {
        console.error(
          `Failed to insert task "${task.title}":`,
          dbError.message,
        );
        // Continue with other tasks even if one fails
      }
    }

    console.log(
      `Successfully generated ${insertedTasks.length} AI-powered tasks`,
    );

    return Response.json({
      success: true,
      message: `Generated ${insertedTasks.length} real tasks using AI`,
      tasks: insertedTasks,
      userTier,
      aiProvider: "Google Gemini 1.5 Flash",
      metadata: {
        minEPR: config.minEPR,
        categories: config.categories,
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error("=== TASK GENERATION ERROR ===");
    console.error("Error message:", error.message);
    console.error("Error stack:", error.stack);
    return Response.json(
      {
        success: false,
        error: error.message,
        stack: process.env.NODE_ENV === "development" ? error.stack : undefined,
        timestamp: new Date().toISOString(),
      },
      { status: 500 },
    );
  }
}
