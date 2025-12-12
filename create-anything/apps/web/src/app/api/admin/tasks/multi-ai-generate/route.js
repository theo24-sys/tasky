/**
 * POST /api/admin/tasks/multi-ai-generate
 * Generate tasks using selected AI provider (Gemini, ChatGPT, or Grok)
 * Admin can choose which AI to use for task generation
 */

import sql from "@/app/api/utils/sql";
import {
  generateWithAI,
  parseTaskJSON,
  calculateQualityMetrics,
  generateTaskPrompt,
} from "@/app/api/utils/ai-providers";

export async function POST(request) {
  console.log("=== MULTI-AI TASK GENERATION START ===");

  try {
    const body = await request.json();
    const {
      provider = "gemini", // gemini, chatgpt, or grok
      tier = 1,
      count = 5,
      packageTier = null, // Optional: generate for specific package
    } = body;

    console.log(
      `Generating ${count} tasks using ${provider.toUpperCase()} for Tier ${tier}`,
    );

    // Validate environment variables based on provider
    if (provider.toLowerCase() === "gemini" && !process.env.GEMINI_API) {
      console.error("ERROR: GEMINI_API environment variable not set");
      return Response.json(
        {
          success: false,
          error:
            "Gemini API key not configured. Please set the GEMINI_API environment variable.",
          provider: provider.toUpperCase(),
        },
        { status: 500 },
      );
    }

    // Define tier requirements
    const tierConfig = {
      1: {
        minEPR: 3.0,
        maxReward: 100,
        categories: ["social_media", "surveys", "content_review", "data_entry"],
        tier: 1,
      },
      2: {
        minEPR: 9.0,
        maxReward: 400,
        categories: ["testing", "content_creation", "research", "translation"],
        tier: 2,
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
        tier: 3,
      },
    };

    const config = tierConfig[tier];
    if (!config) {
      console.error(`ERROR: Invalid tier: ${tier}`);
      return Response.json(
        { success: false, error: "Invalid tier" },
        { status: 400 },
      );
    }

    // Generate prompt
    const prompt = generateTaskPrompt(config, count);
    console.log("Generated prompt:", prompt.substring(0, 200) + "...");

    // Call selected AI provider
    console.log(`Calling ${provider} API...`);
    const aiResponse = await generateWithAI(provider, prompt);

    console.log("AI Response received:", {
      success: aiResponse.success,
      provider: aiResponse.provider,
      responseTime: aiResponse.responseTime,
      hasRawResponse: !!aiResponse.rawResponse,
      error: aiResponse.error,
    });

    if (!aiResponse.success) {
      console.error(`${provider} generation failed:`, aiResponse.error);
      return Response.json(
        {
          success: false,
          error: `${provider} generation failed: ${aiResponse.error}`,
          responseTime: aiResponse.responseTime,
          provider: provider.toUpperCase(),
          details: aiResponse.error,
        },
        { status: 500 },
      );
    }

    console.log(
      `${provider} response received in ${aiResponse.responseTime}ms, parsing tasks...`,
    );
    console.log(
      "Raw AI response (first 500 chars):",
      aiResponse.rawResponse?.substring(0, 500),
    );

    // Parse tasks from AI response
    let tasksData;
    try {
      tasksData = parseTaskJSON(aiResponse.rawResponse);
      console.log(`Successfully parsed ${tasksData?.length || 0} tasks`);
    } catch (parseError) {
      console.error("Failed to parse AI response:", parseError.message);
      console.error("Raw response:", aiResponse.rawResponse?.substring(0, 500));
      return Response.json(
        {
          success: false,
          error: "Invalid JSON from AI: " + parseError.message,
          rawResponse: aiResponse.rawResponse?.substring(0, 500),
          provider: provider.toUpperCase(),
        },
        { status: 500 },
      );
    }

    // Validate tasks array
    if (!Array.isArray(tasksData) || tasksData.length === 0) {
      console.error("No tasks generated or invalid format");
      return Response.json(
        {
          success: false,
          error: "No tasks generated or invalid format",
          provider: provider.toUpperCase(),
        },
        { status: 500 },
      );
    }

    // Calculate quality metrics
    const metrics = calculateQualityMetrics(tasksData, config.minEPR);
    console.log("Quality metrics:", metrics);

    // Insert tasks into database
    const insertedTasks = [];

    for (const task of tasksData) {
      try {
        const epr = task.reward / task.estimatedMinutes;

        // Validate and adjust EPR if needed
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
            source_ai_model,
            task_origin,
            requires_human_review,
            is_active,
            daily_limit,
            task_type,
            generated_date,
            package_id
          ) VALUES (
            ${task.title},
            ${task.description},
            ${task.instructions},
            ${task.category},
            ${task.reward},
            ${task.estimatedMinutes},
            ${tier},
            ${tier},
            ${finalEPR},
            'manual',
            ${task.brandName || "Partner Business"},
            ${task.externalLink || "https://taskpesa.com"},
            true,
            ${provider.charAt(0).toUpperCase() + provider.slice(1)},
            'internal',
            true,
            true,
            50,
            ${task.category},
            CURRENT_DATE,
            ${packageTier}
          )
          RETURNING id, title, reward_amount, estimated_time_minutes, task_tier, effective_payout_rate, source_ai_model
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
      `Successfully generated ${insertedTasks.length} tasks using ${provider}`,
    );

    return Response.json({
      success: true,
      message: `Generated ${insertedTasks.length} tasks using ${provider.toUpperCase()}`,
      tasks: insertedTasks,
      tier,
      provider: provider.toUpperCase(),
      model: aiResponse.model,
      metrics: {
        ...metrics,
        responseTime: aiResponse.responseTime,
        minEPR: config.minEPR,
        categories: config.categories,
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("=== MULTI-AI TASK GENERATION ERROR ===");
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
