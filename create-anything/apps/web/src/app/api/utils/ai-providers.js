/**
 * AI Provider Utilities for Task Generation
 * Supports: Gemini, ChatGPT (GPT-4), Grok 4
 * Smart auto-detection of available providers
 */

const GEMINI_API_KEY = process.env.GEMINI_API;
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const GROK_API_KEY = process.env.GROK_API_KEY;

/**
 * Check which AI providers are available based on environment variables
 */
export function getAvailableProviders() {
  return {
    gemini: {
      available: !!GEMINI_API_KEY,
      name: "Google Gemini",
      model: "gemini-1.5-flash",
    },
    chatgpt: {
      available: !!OPENAI_API_KEY,
      name: "OpenAI ChatGPT",
      model: "gpt-4",
    },
    grok: {
      available: !!GROK_API_KEY,
      name: "xAI Grok",
      model: "grok-4",
    },
  };
}

/**
 * Get the best available provider (priority: ChatGPT > Gemini > Grok)
 */
export function getBestAvailableProvider() {
  const providers = getAvailableProviders();

  if (providers.chatgpt.available) return "chatgpt";
  if (providers.gemini.available) return "gemini";
  if (providers.grok.available) return "grok";

  return null;
}

/**
 * Generate tasks using Google Gemini
 */
export async function generateWithGemini(prompt, config = {}) {
  if (!GEMINI_API_KEY) {
    return {
      success: false,
      provider: "Gemini",
      error:
        "Gemini API key not configured. Set GEMINI_API environment variable.",
      notConfigured: true,
      responseTime: 0,
    };
  }

  const startTime = Date.now();

  try {
    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`;

    console.log("Calling Gemini API...");

    const response = await fetch(apiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: config.temperature || 0.9,
          maxOutputTokens: config.maxTokens || 4096,
        },
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Gemini API Error Response:", errorText);
      throw new Error(
        `Gemini API error: ${response.status} ${response.statusText} - ${errorText}`,
      );
    }

    const data = await response.json();
    const generatedText = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!generatedText) {
      console.error(
        "No content in Gemini response:",
        JSON.stringify(data, null, 2),
      );
      throw new Error(
        "No content generated from Gemini - API key may be invalid",
      );
    }

    const responseTime = Date.now() - startTime;

    return {
      success: true,
      provider: "Gemini",
      rawResponse: generatedText,
      responseTime,
      model: "gemini-1.5-flash",
    };
  } catch (error) {
    const responseTime = Date.now() - startTime;
    console.error("Gemini generation failed:", error.message);
    return {
      success: false,
      provider: "Gemini",
      error: error.message,
      responseTime,
    };
  }
}

/**
 * Generate tasks using ChatGPT (GPT-4)
 */
export async function generateWithChatGPT(prompt, config = {}) {
  if (!OPENAI_API_KEY) {
    return {
      success: false,
      provider: "ChatGPT",
      error:
        "OpenAI API key not configured. Set OPENAI_API_KEY environment variable.",
      notConfigured: true,
      responseTime: 0,
    };
  }

  const startTime = Date.now();

  try {
    console.log("Using OpenAI API directly with GPT-4...");

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: "gpt-4",
        messages: [
          {
            role: "system",
            content:
              "You are an expert task generator for a Kenyan gig work platform. Generate realistic, practical tasks that Kenyan workers can complete.",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
        temperature: config.temperature || 0.9,
        max_tokens: config.maxTokens || 4096,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("OpenAI API Error:", errorText);
      throw new Error(
        `OpenAI API error: ${response.status} ${response.statusText} - ${errorText}`,
      );
    }

    const data = await response.json();
    const generatedText = data.choices?.[0]?.message?.content;

    if (!generatedText) {
      throw new Error("No content generated from ChatGPT");
    }

    const responseTime = Date.now() - startTime;

    return {
      success: true,
      provider: "ChatGPT",
      rawResponse: generatedText,
      responseTime,
      model: data.model || "gpt-4",
    };
  } catch (error) {
    const responseTime = Date.now() - startTime;
    console.error("ChatGPT generation failed:", error.message);
    return {
      success: false,
      provider: "ChatGPT",
      error: error.message,
      responseTime,
    };
  }
}

/**
 * Generate tasks using Grok 4
 */
export async function generateWithGrok(prompt, config = {}) {
  if (!GROK_API_KEY) {
    return {
      success: false,
      provider: "Grok",
      error:
        "Grok API key not configured. Set GROK_API_KEY environment variable.",
      notConfigured: true,
      responseTime: 0,
    };
  }

  const startTime = Date.now();

  try {
    // Grok integration would go here when available
    throw new Error(
      "Grok integration not implemented yet. Use Gemini or ChatGPT instead.",
    );
  } catch (error) {
    const responseTime = Date.now() - startTime;
    console.error("Grok generation failed:", error.message);
    return {
      success: false,
      provider: "Grok",
      error: error.message,
      responseTime,
    };
  }
}

/**
 * Parse AI response to extract task JSON
 */
export function parseTaskJSON(rawResponse) {
  try {
    // Try to extract JSON array from markdown code blocks or plain text
    const jsonMatch = rawResponse.match(/\[[\s\S]*\]/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }

    // Try parsing as direct JSON
    return JSON.parse(rawResponse);
  } catch (error) {
    throw new Error(`Failed to parse task JSON: ${error.message}`);
  }
}

/**
 * Calculate task quality metrics
 */
export function calculateQualityMetrics(tasks, minEPR) {
  let totalScore = 0;
  let eprCompliantCount = 0;

  tasks.forEach((task) => {
    const epr = task.reward / task.estimatedMinutes;

    // EPR Compliance
    if (epr >= minEPR) {
      eprCompliantCount++;
    }

    // Quality score based on multiple factors
    let taskScore = 0;

    // Has clear title (1 point)
    if (task.title && task.title.length > 10) taskScore += 1;

    // Has description (1 point)
    if (task.description && task.description.length > 20) taskScore += 1;

    // Has instructions (2 points)
    if (task.instructions && task.instructions.length > 30) taskScore += 2;

    // Has category (1 point)
    if (task.category) taskScore += 1;

    // Valid reward (1 point)
    if (task.reward > 0 && task.reward < 10000) taskScore += 1;

    // Valid time estimate (1 point)
    if (task.estimatedMinutes > 0 && task.estimatedMinutes < 120)
      taskScore += 1;

    // Has brand name (1 point)
    if (task.brandName) taskScore += 1;

    // Has external link (1 point)
    if (task.externalLink && task.externalLink.startsWith("http"))
      taskScore += 1;

    totalScore += taskScore;
  });

  const avgQualityScore =
    tasks.length > 0 ? ((totalScore / tasks.length / 10) * 100).toFixed(2) : 0;
  const eprComplianceRate =
    tasks.length > 0
      ? ((eprCompliantCount / tasks.length) * 100).toFixed(2)
      : 0;

  return {
    qualityScore: parseFloat(avgQualityScore),
    eprComplianceRate: parseFloat(eprComplianceRate),
    tasksGenerated: tasks.length,
  };
}

/**
 * Generate task prompt based on tier configuration
 */
export function generateTaskPrompt(tierConfig, count) {
  return `Generate ${count} realistic micro-tasks for a Kenyan gig work platform.

Tier Level: ${tierConfig.tier || 1}
Minimum Earning Rate: ${tierConfig.minEPR} KES/minute
Categories: ${tierConfig.categories.join(", ")}
Maximum Reward: ${tierConfig.maxReward} KES

Requirements:
- Each task must be completable by a Kenyan worker
- Tasks should be realistic and practical
- Include detailed, numbered instructions
- Specify exact time estimates (5-90 minutes)
- Rewards must meet minimum EPR of ${tierConfig.minEPR} KES/min
- Use appropriate brand names and realistic external links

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
}

/**
 * Unified AI generation function - auto-selects best provider if requested provider unavailable
 */
export async function generateWithAI(provider, prompt, config = {}) {
  const providers = getAvailableProviders();

  // If requested provider isn't available, use best available
  if (!provider || !providers[provider.toLowerCase()]?.available) {
    const bestProvider = getBestAvailableProvider();
    if (!bestProvider) {
      return {
        success: false,
        error:
          "No AI providers configured. Set GEMINI_API, OPENAI_API_KEY, or GROK_API_KEY.",
        responseTime: 0,
      };
    }
    provider = bestProvider;
  }

  switch (provider.toLowerCase()) {
    case "gemini":
      return await generateWithGemini(prompt, config);
    case "chatgpt":
    case "gpt-4":
      return await generateWithChatGPT(prompt, config);
    case "grok":
    case "grok-4":
      return await generateWithGrok(prompt, config);
    default:
      return {
        success: false,
        error: `Unknown AI provider: ${provider}`,
        responseTime: 0,
      };
  }
}
