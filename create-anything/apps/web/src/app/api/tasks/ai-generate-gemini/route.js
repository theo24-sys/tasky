/**
 * POST /api/tasks/ai-generate-gemini
 * AI-Powered Task Generation using Google Gemini 2.5
 * This endpoint uses AI to generate creative, high-quality tasks
 */

import sql from "@/app/api/utils/sql";

const MIN_EPR_BY_TIER = {
  1: 3.0, // Tier 1: 3 KES/min
  2: 9.0, // Tier 2: 9 KES/min
  3: 18.0, // Tier 3: 18 KES/min
};

export async function POST(request) {
  console.log("=== AI TASK GENERATION (GEMINI) START ===");

  try {
    // Parse request
    const body = await request.json();
    const {
      taskCount = 5,
      targetTier = 1,
      categories = ["social_media", "surveys", "content_review"],
    } = body;

    console.log(`Generating ${taskCount} AI tasks for Tier ${targetTier}`);
    console.log(`Categories: ${categories.join(", ")}`);

    // Check if Gemini API key is available
    if (!process.env.GEMINI_API) {
      console.log("⚠️ GEMINI_API not configured, falling back to templates");

      // Fallback to template generation
      const fallbackResponse = await fetch(
        `${process.env.APP_URL}/api/tasks/daily-generate`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ taskCount, targetTier, categories }),
        },
      );

      return fallbackResponse;
    }

    const minEPR = MIN_EPR_BY_TIER[targetTier];

    // Build AI prompt
    const aiPrompt = `You are a task generation expert for an earning platform in Kenya. Generate ${taskCount} high-quality micro-tasks that users can complete online.

Requirements:
- Target Tier: ${targetTier} (Minimum EPR: ${minEPR} KES/min)
- Categories: ${categories.join(", ")}
- Each task must be completable in 10-30 minutes
- Tasks should be interesting and varied
- Rewards must meet minimum EPR (Earnings Per Minute)

For each task, provide:
1. Title (short, clear, engaging)
2. Description (2-3 sentences)
3. Instructions (clear step-by-step)
4. Category (from: ${categories.join(", ")})
5. Estimated time in minutes (10-30)
6. Suggested reward in KES (must meet ${minEPR} KES/min minimum)

Generate creative, real-world tasks like:
- Social media engagement
- Product reviews
- Data verification
- Research tasks
- Content testing

Ensure tasks are:
- Feasible to complete remotely
- Have clear success criteria
- Are appropriate for Kenyan users
- Meet the minimum earnings rate

Return as JSON array.`;

    console.log("🤖 Calling Google Gemini 2.5 Pro...");

    // Call Gemini API
    const geminiResponse = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent?key=${process.env.GEMINI_API}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: aiPrompt,
                },
              ],
            },
          ],
          generationConfig: {
            temperature: 0.9,
            topK: 40,
            topP: 0.95,
            maxOutputTokens: 2048,
          },
        }),
      },
    );

    if (!geminiResponse.ok) {
      const errorText = await geminiResponse.text();
      console.error("Gemini API error:", errorText);
      throw new Error(`Gemini API failed: ${geminiResponse.statusText}`);
    }

    const geminiData = await geminiResponse.json();
    console.log("✅ Gemini response received");

    // Extract AI response
    const aiText = geminiData.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!aiText) {
      throw new Error("No content in Gemini response");
    }

    // Parse JSON from AI response (handle markdown code blocks)
    let aiTasks = [];
    try {
      // Remove markdown code blocks if present
      const cleanedText = aiText
        .replace(/```json\n?/g, "")
        .replace(/```\n?/g, "")
        .trim();
      aiTasks = JSON.parse(cleanedText);
    } catch (parseError) {
      console.error("Failed to parse AI response:", aiText);
      throw new Error("AI response was not valid JSON");
    }

    console.log(`✅ Parsed ${aiTasks.length} tasks from AI`);

    // Validate and insert tasks
    const insertedTasks = [];
    const eprWarnings = [];

    for (const aiTask of aiTasks) {
      try {
        const estimatedMinutes =
          aiTask.estimatedTime || aiTask.estimated_time || 15;
        const suggestedReward = aiTask.reward || aiTask.suggested_reward || 50;

        // Calculate EPR
        let epr = suggestedReward / estimatedMinutes;
        let finalReward = suggestedReward;

        // Validate EPR compliance
        if (epr < minEPR) {
          // Auto-adjust reward to meet minimum EPR
          finalReward = Math.ceil(minEPR * estimatedMinutes);
          epr = finalReward / estimatedMinutes;

          eprWarnings.push({
            title: aiTask.title,
            originalReward: suggestedReward,
            adjustedReward: finalReward,
            originalEpr: (suggestedReward / estimatedMinutes).toFixed(2),
            adjustedEpr: epr.toFixed(2),
            reason: `Below minimum ${minEPR} KES/min for Tier ${targetTier}`,
          });

          console.log(
            `⚠️ Adjusted ${aiTask.title}: ${suggestedReward} → ${finalReward} KES`,
          );
        }

        // Insert task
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
            task_type
          ) VALUES (
            ${aiTask.title},
            ${aiTask.description},
            ${aiTask.instructions},
            ${aiTask.category},
            ${finalReward},
            ${estimatedMinutes},
            2,
            ${targetTier},
            ${epr},
            'manual',
            'AI Generated Partner',
            'https://example.com',
            true,
            'internal',
            true,
            true,
            50,
            ${aiTask.category}
          )
          RETURNING id, title, reward_amount, estimated_time_minutes, task_tier
        `;

        if (result && result[0]) {
          insertedTasks.push({
            id: result[0].id,
            title: result[0].title,
            rewardAmount: result[0].reward_amount,
            estimatedMinutes: result[0].estimated_time_minutes,
            taskTier: result[0].task_tier,
            effectivePayoutRate: epr,
          });
          console.log(`✓ Inserted AI task ID ${result[0].id}`);
        }
      } catch (insertError) {
        console.error(
          `✗ Insert failed for ${aiTask.title}:`,
          insertError.message,
        );
      }
    }

    console.log(
      `✅ Successfully inserted ${insertedTasks.length} AI-generated tasks`,
    );

    // Log AI usage
    await sql`
      INSERT INTO analytics_logs (metric_type, metric_value, date_recorded)
      VALUES ('ai_task_generation', ${insertedTasks.length}, CURRENT_DATE)
    `;

    return Response.json({
      success: true,
      message: `Generated ${insertedTasks.length} AI-powered tasks`,
      tasks: insertedTasks,
      aiProvider: "Google Gemini 2.5 Flash",
      usedAI: true,
      eprCompliance: {
        warnings: eprWarnings.length,
        autoAdjusted: eprWarnings.length > 0,
        details: eprWarnings,
      },
      metadata: {
        targetTier: targetTier,
        minEPR: minEPR,
        categories: categories,
        aiModel: "gemini-2.0-flash-exp",
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error("=== AI GENERATION ERROR ===");
    console.error("Error:", error.message);
    console.error("Stack:", error.stack);

    return Response.json(
      {
        success: false,
        error: "AI task generation failed",
        message: error.message,
        fallbackAvailable: true,
        hint: "You can use /api/tasks/daily-generate for template-based generation",
      },
      { status: 500 },
    );
  }
}
