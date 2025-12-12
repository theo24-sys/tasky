/**
 * Dummy session endpoint to prevent 404 errors
 * This app uses custom phone-based authentication
 */
export async function GET(request) {
  return Response.json(
    { user: null },
    {
      status: 200,
      headers: {
        "Content-Type": "application/json",
      },
    },
  );
}
