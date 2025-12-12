/**
 * GET /api/admin/tasks/check-providers
 * Check which AI providers are configured and available
 */

export async function GET(request) {
  try {
    // Check environment variables directly
    const GEMINI_API_KEY = process.env.GEMINI_API;
    const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
    const GROK_API_KEY = process.env.GROK_API_KEY;

    const providers = {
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

    const availableCount = Object.values(providers).filter(
      (p) => p.available,
    ).length;

    return Response.json({
      success: true,
      providers: providers,
      availableCount: availableCount,
      hasAnyProvider: availableCount > 0,
      message:
        availableCount > 0
          ? `${availableCount} AI provider(s) configured and ready`
          : "No AI providers configured. Please set up API keys.",
    });
  } catch (error) {
    console.error("Error checking providers:", error);
    return Response.json(
      {
        success: false,
        error: error.message,
      },
      { status: 500 },
    );
  }
}
