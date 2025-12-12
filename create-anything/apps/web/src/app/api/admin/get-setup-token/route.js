/**
 * GET /api/admin/get-setup-token
 * Returns the ADMIN_SETUP_TOKEN for easy access
 * WARNING: Only use in development!
 */

export async function GET(request) {
  try {
    const setupToken = process.env.ADMIN_SETUP_TOKEN;

    if (!setupToken) {
      return Response.json(
        {
          error: "ADMIN_SETUP_TOKEN is not set in environment variables",
          help: "You need to set the ADMIN_SETUP_TOKEN environment variable in your project settings",
        },
        { status: 404 },
      );
    }

    return Response.json(
      {
        success: true,
        token: setupToken,
        message: "Use this token to seed admin accounts",
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error getting setup token:", error);
    return Response.json(
      { error: "Failed to get setup token" },
      { status: 500 },
    );
  }
}
