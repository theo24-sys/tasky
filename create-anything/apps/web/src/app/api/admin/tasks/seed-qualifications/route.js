/**
 * POST /api/admin/tasks/seed-qualifications
 * Seed initial qualification tests for tier unlocking
 * Admin-only endpoint
 */

import sql from "@/app/api/utils/sql";

const QUALIFICATION_TESTS = [
  {
    testName: "Basic Transcription Skills",
    testType: "audio_transcription",
    tierUnlocked: 2, // Unlocks Advanced tier
    passThreshold: 70.0,
    testDurationMinutes: 15,
    instructions: `**Welcome to the Transcription Qualification Test**

This test will determine if you can access Tier 2 (Advanced) tasks with 3-5x higher payouts.

**Instructions:**
1. Listen to 5 short audio clips (30 seconds each)
2. Type EXACTLY what you hear
3. Include punctuation if you can identify it
4. You must score 70% or higher to pass

**Pass this test to unlock:**
- Access to Qualified Pool tasks
- Minimum KES 9/minute payout rate
- Specialized transcription tasks
- Priority approval times

**Note:** If you fail, you will be locked out for 7 days. Use that time to practice Level 1 tasks.`,
    sampleTasks: [
      {
        id: 1,
        audioUrl: "https://example.com/audio1.mp3",
        text: "Welcome to our customer service line. How may I help you today?",
        correctAnswer:
          "Welcome to our customer service line. How may I help you today?",
        difficulty: "easy",
      },
      {
        id: 2,
        audioUrl: "https://example.com/audio2.mp3",
        text: "Please hold while I transfer you to the billing department.",
        correctAnswer:
          "Please hold while I transfer you to the billing department.",
        difficulty: "easy",
      },
      {
        id: 3,
        audioUrl: "https://example.com/audio3.mp3",
        text: "Your order has been shipped and will arrive within three to five business days.",
        correctAnswer:
          "Your order has been shipped and will arrive within three to five business days.",
        difficulty: "medium",
      },
      {
        id: 4,
        audioUrl: "https://example.com/audio4.mp3",
        text: "I understand your frustration, let me see what I can do to resolve this.",
        correctAnswer:
          "I understand your frustration, let me see what I can do to resolve this.",
        difficulty: "medium",
      },
      {
        id: 5,
        audioUrl: "https://example.com/audio5.mp3",
        text: "Thank you for calling. Is there anything else I can assist you with?",
        correctAnswer:
          "Thank you for calling. Is there anything else I can assist you with?",
        difficulty: "easy",
      },
    ],
  },
  {
    testName: "Advanced Data Annotation",
    testType: "data_annotation",
    tierUnlocked: 3, // Unlocks Premium tier
    passThreshold: 75.0,
    testDurationMinutes: 20,
    instructions: `**Welcome to the Data Annotation Mastery Test**

This test will determine if you can access Tier 3 (Premium) tasks with the highest payouts.

**Instructions:**
1. Review 5 complex images
2. Draw accurate bounding boxes around specified objects
3. Boxes must tightly fit the objects (no excess background)
4. You must score 75% or higher to pass

**Pass this test to unlock:**
- Access to Expert Pool tasks
- Minimum KES 18/minute payout rate (6x Level 1)
- Complex annotation projects
- Fastest approval times
- Priority task distribution

**Note:** If you fail, you will be locked out for 7 days. Practice Tier 1-2 tasks to improve your skills.`,
    sampleTasks: [
      {
        id: 1,
        imageUrl: "https://example.com/image1.jpg",
        objectsToAnnotate: ["car", "pedestrian", "traffic_light"],
        correctAnswer: {
          boxes: [
            { object: "car", x: 100, y: 150, width: 200, height: 150 },
            { object: "pedestrian", x: 350, y: 200, width: 80, height: 180 },
            { object: "traffic_light", x: 500, y: 50, width: 40, height: 100 },
          ],
        },
        difficulty: "medium",
      },
      {
        id: 2,
        imageUrl: "https://example.com/image2.jpg",
        objectsToAnnotate: ["bicycle", "person", "car"],
        correctAnswer: {
          boxes: [
            { object: "bicycle", x: 120, y: 180, width: 150, height: 120 },
            { object: "person", x: 300, y: 150, width: 70, height: 160 },
            { object: "car", x: 450, y: 200, width: 220, height: 160 },
          ],
        },
        difficulty: "hard",
      },
      {
        id: 3,
        imageUrl: "https://example.com/image3.jpg",
        objectsToAnnotate: ["person", "person", "car", "traffic_light"],
        correctAnswer: {
          boxes: [
            { object: "person", x: 80, y: 170, width: 65, height: 150 },
            { object: "person", x: 200, y: 160, width: 70, height: 155 },
            { object: "car", x: 350, y: 190, width: 210, height: 145 },
            { object: "traffic_light", x: 550, y: 60, width: 35, height: 95 },
          ],
        },
        difficulty: "hard",
      },
      {
        id: 4,
        imageUrl: "https://example.com/image4.jpg",
        objectsToAnnotate: ["car", "car", "pedestrian"],
        correctAnswer: {
          boxes: [
            { object: "car", x: 100, y: 200, width: 190, height: 140 },
            { object: "car", x: 400, y: 180, width: 200, height: 155 },
            { object: "pedestrian", x: 320, y: 190, width: 75, height: 170 },
          ],
        },
        difficulty: "medium",
      },
      {
        id: 5,
        imageUrl: "https://example.com/image5.jpg",
        objectsToAnnotate: ["traffic_light", "car", "person", "bicycle"],
        correctAnswer: {
          boxes: [
            { object: "traffic_light", x: 520, y: 50, width: 40, height: 100 },
            { object: "car", x: 150, y: 210, width: 205, height: 150 },
            { object: "person", x: 380, y: 180, width: 68, height: 165 },
            { object: "bicycle", x: 280, y: 190, width: 140, height: 115 },
          ],
        },
        difficulty: "hard",
      },
    ],
  },
];

export async function POST(request) {
  try {
    // Check admin auth
    const adminPhone = request.headers.get("x-admin-phone");
    if (!adminPhone) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const adminCheck = await sql`
      SELECT id FROM admin_users 
      WHERE phone_number = ${adminPhone} AND is_active = true
    `;

    if (adminCheck.length === 0) {
      return Response.json({ error: "Admin not found" }, { status: 401 });
    }

    // Check if tests already exist
    const existing = await sql`
      SELECT COUNT(*) as count FROM qualification_tests
    `;

    if (parseInt(existing[0].count) > 0) {
      return Response.json(
        { message: "Qualification tests already seeded" },
        { status: 200 },
      );
    }

    // Insert qualification tests
    const createdTests = [];

    for (const test of QUALIFICATION_TESTS) {
      const result = await sql`
        INSERT INTO qualification_tests (
          test_name,
          test_type,
          tier_unlocked,
          pass_threshold,
          test_duration_minutes,
          instructions,
          sample_tasks,
          is_active
        ) VALUES (
          ${test.testName},
          ${test.testType},
          ${test.tierUnlocked},
          ${test.passThreshold},
          ${test.testDurationMinutes},
          ${test.instructions},
          ${JSON.stringify(test.sampleTasks)},
          true
        )
        RETURNING id, test_name as "testName", tier_unlocked as "tierUnlocked"
      `;

      createdTests.push(result[0]);
    }

    return Response.json(
      {
        success: true,
        message: `Successfully seeded ${createdTests.length} qualification tests`,
        tests: createdTests,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Error seeding qualification tests:", error);
    return Response.json(
      { error: error.message || "Failed to seed tests" },
      { status: 500 },
    );
  }
}
