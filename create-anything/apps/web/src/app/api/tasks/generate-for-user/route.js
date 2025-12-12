/**
 * POST /api/tasks/generate-for-user
 * AI-powered task generation based on user's active package tier
 * Generates daily tasks for the user's current package level
 */

import sql from "@/app/api/utils/sql";
import { formatPhoneNumber } from "@/app/api/utils/phone-auth";

const FICTIONAL_COMPANIES = [
  "Shopora Brands Ltd",
  "MobiCash Kenya",
  "KlikiPay Digital",
  "Pamoja Telecoms",
  "TwendeGo Rides",
  "SafraHub",
  "AfriNest Media",
  "QuickServ Logistics",
  "NetX Technologies",
  "HustleKart Africa",
  "SnapBiz Solutions",
  "DashFlow Finance",
  "ZumaConnect",
  "PulseAds Kenya",
  "VenturePay East Africa",
  "GrowthHub Africa",
  "ClickCart Digital",
  "BrightPath Solutions",
  "SwiftServe Kenya",
  "PrimeWorks Agency",
];

const TASK_TEMPLATES = {
  survey: [
    {
      title: "Share Your Opinion: {company} Customer Feedback Survey",
      description:
        "Help {company} improve by sharing your customer experience feedback",
      instructions:
        "1. Click the survey link\n2. Answer 5-10 quick questions\n3. Submit your responses\n4. Take a screenshot of completion\n5. Submit your feedback",
    },
    {
      title: "Product Preference Poll - {company}",
      description: "Vote on {company} product features and win rewards",
      instructions:
        "1. Open the poll link\n2. Choose your preferences\n3. Leave optional comments\n4. Screenshot the final screen\n5. Submit screenshot as proof",
    },
  ],
  app_interaction: [
    {
      title: "Test & Review: {company} Mobile App",
      description:
        "Download and test {company}'s new mobile app, then share feedback",
      instructions:
        "1. Search for '{company}' on Play Store\n2. Install the app\n3. Open and explore features (5-10 mins)\n4. Take a screenshot of the app\n5. Submit your experience",
    },
    {
      title: "Help Beta Test: {company} Platform",
      description: "Be among the first to try {company}'s latest features",
      instructions:
        "1. Visit {company} website\n2. Sign up for beta access\n3. Test 2-3 features\n4. Screenshot your test results\n5. Share your thoughts",
    },
  ],
  translation: [
    {
      title: "Translate: English to Swahili - {company}",
      description:
        "Translate marketing content from English to accurate Swahili",
      instructions:
        "1. Read the English text provided\n2. Translate to Swahili accurately\n3. Ensure grammar and flow are natural\n4. Verify no meaning is lost\n5. Submit your translation",
    },
    {
      title: "Swahili Localization: {company}",
      description: "Help localize {company} content into proper Kenyan Swahili",
      instructions:
        "1. Review the English content\n2. Create a Swahili version\n3. Use natural, local language\n4. Check for cultural fit\n5. Submit your version",
    },
  ],
  feedback: [
    {
      title: "Rate {company}'s New Design",
      description: "Give feedback on {company}'s user interface redesign",
      instructions:
        "1. Open the new {company} design\n2. Explore all main sections\n3. Rate usability (1-5)\n4. Leave detailed feedback\n5. Submit your rating",
    },
    {
      title: "Product Review: {company}",
      description: "Test and review {company}'s product or service",
      instructions:
        "1. Use or experience {company}'s offering\n2. Write a 50+ word review\n3. Rate quality and value\n4. Screenshot your review\n5. Submit proof",
    },
  ],
  engagement: [
    {
      title: "Content Engagement: Read & Share {company} Article",
      description: "Read {company}'s blog and share key insights",
      instructions:
        "1. Click the article link\n2. Read the full article (5+ mins)\n3. Summarize 2-3 key points\n4. Screenshot the article\n5. Submit summary",
    },
    {
      title: "Watch & Review: {company} Video Content",
      description: "Watch {company}'s video and provide feedback",
      instructions:
        "1. Click the video link\n2. Watch the full video (3-5 mins)\n3. Write review of content\n4. Rate the video (1-5)\n5. Submit your review",
    },
  ],
  social_follow: [
    {
      title: "Follow & Engage: {company} on Social Media",
      description: "Follow {company} and engage with their latest post",
      instructions:
        "1. Find {company} on Instagram/Facebook\n2. Follow or subscribe to their account\n3. Like and comment on latest post\n4. Screenshot proof of following\n5. Submit screenshot",
    },
    {
      title: "Social Media Challenge: {company}",
      description: "Participate in {company}'s social media challenge",
      instructions:
        "1. Visit {company} social media\n2. Find the challenge details\n3. Complete the challenge\n4. Screenshot your participation\n5. Submit screenshot",
    },
  ],
};

const DIFFICULTY_REWARDS = {
  easy: { min: 15, max: 35 },
  medium: { min: 35, max: 60 },
  hard: { min: 60, max: 120 },
};

function getRandomItem(array) {
  return array[Math.floor(Math.random() * array.length)];
}

function getCompanyName(index, total) {
  // Distribute companies across all tasks
  const companyIndex = (index * 7) % FICTIONAL_COMPANIES.length;
  return FICTIONAL_COMPANIES[companyIndex];
}

function generateTaskText(template, company) {
  return template
    .replace(/{company}/g, company)
    .replace(/{link}/g, "https://example.com");
}

function generateReward(difficulty) {
  const range = DIFFICULTY_REWARDS[difficulty];
  return Math.floor(Math.random() * (range.max - range.min + 1)) + range.min;
}

async function getUserActivePackage(userId) {
  const result = await sql`
    SELECT 
      amount,
      verified_at,
      verified_at + INTERVAL '10 days' as expires_at
    FROM deposits
    WHERE 
      user_id = ${userId}
      AND status = 'completed'
      AND verified_at + INTERVAL '10 days' > CURRENT_TIMESTAMP
      AND deposit_type = 'activation'
    ORDER BY verified_at DESC
    LIMIT 1
  `;

  return result.length > 0 ? result[0] : null;
}

function getPackageTierConfig(amount) {
  const tiers = [
    { min: 0, max: 100, tasks: 2, difficulty: ["easy"] },
    { min: 101, max: 200, tasks: 3, difficulty: ["easy", "medium"] },
    { min: 201, max: 300, tasks: 4, difficulty: ["easy", "medium", "medium"] },
    { min: 301, max: 500, tasks: 5, difficulty: ["medium", "medium", "hard"] },
    { min: 501, max: 1000, tasks: 6, difficulty: ["medium", "hard", "hard"] },
    { min: 1001, max: 1500, tasks: 7, difficulty: ["hard", "hard", "hard"] },
    { min: 1501, max: 2000, tasks: 8, difficulty: ["hard", "hard", "hard"] },
    { min: 2001, max: 3000, tasks: 9, difficulty: ["hard", "hard", "hard"] },
    {
      min: 3001,
      max: Infinity,
      tasks: 10,
      difficulty: ["hard", "hard", "hard"],
    },
  ];

  for (const tier of tiers) {
    if (amount >= tier.min && amount <= tier.max) {
      return tier;
    }
  }
  return tiers[0];
}

export async function POST(request) {
  try {
    const { phone } = await request.json();

    if (!phone) {
      return Response.json(
        { error: "Phone number is required" },
        { status: 400 },
      );
    }

    const formattedPhone = formatPhoneNumber(phone);

    // Get user
    const users = await sql`
      SELECT id, is_suspended FROM users WHERE phone_number = ${formattedPhone}
    `;

    if (users.length === 0) {
      return Response.json({ error: "User not found" }, { status: 404 });
    }

    const user = users[0];

    if (user.is_suspended) {
      return Response.json({ error: "Account is suspended" }, { status: 403 });
    }

    // Get user's active package
    const activePackage = await getUserActivePackage(user.id);

    if (!activePackage) {
      return Response.json(
        {
          error: "No active package found. Please activate a package first.",
        },
        { status: 400 },
      );
    }

    // Get tier config based on package amount
    const tierConfig = getPackageTierConfig(parseFloat(activePackage.amount));

    const today = new Date().toISOString().split("T")[0];

    // Check if tasks already generated for user today
    const existingTasks = await sql`
      SELECT COUNT(*) as count 
      FROM task_instances 
      WHERE user_id = ${user.id} 
      AND task_date = ${today}
    `;

    if (existingTasks[0].count > 0) {
      // Return existing tasks for today
      const tasks = await sql`
        SELECT 
          ti.id,
          ti.task_id,
          t.title,
          t.description,
          t.reward_amount,
          t.task_type,
          t.instructions,
          t.brand_name,
          t.difficulty_level,
          ti.submission_status
        FROM task_instances ti
        JOIN tasks t ON ti.task_id = t.id
        WHERE ti.user_id = ${user.id}
        AND ti.task_date = ${today}
        ORDER BY ti.created_at ASC
      `;

      return Response.json(
        {
          message: "Tasks already generated for today",
          tasksCount: tasks.length,
          tasks: tasks,
        },
        { status: 200 },
      );
    }

    // Generate new tasks for user's tier
    const generatedTasks = [];
    const taskCategories = Object.keys(TASK_TEMPLATES);

    for (let i = 0; i < tierConfig.tasks; i++) {
      const category = taskCategories[i % taskCategories.length];
      const template = getRandomItem(TASK_TEMPLATES[category]);
      const company = getCompanyName(i, tierConfig.tasks);
      const difficulty =
        tierConfig.difficulty[i % tierConfig.difficulty.length];
      const reward = generateReward(difficulty);

      const task = {
        title: generateTaskText(template.title, company),
        description: generateTaskText(template.description, company),
        instructions: generateTaskText(template.instructions, company),
        taskType: category,
        rewardAmount: reward,
        verificationMethod: "auto", // AI verified
        difficulty: difficulty,
        brandName: company,
        isActive: true,
        generatedDate: today,
      };

      // Create task in database
      const createdTask = await sql`
        INSERT INTO tasks (
          title,
          description,
          task_type,
          reward_amount,
          instructions,
          verification_method,
          difficulty_level,
          brand_name,
          is_active,
          generated_date,
          is_ai_generated
        )
        VALUES (
          ${task.title},
          ${task.description},
          ${task.taskType},
          ${task.rewardAmount},
          ${task.instructions},
          ${task.verificationMethod},
          ${task.difficulty},
          ${task.brandName},
          ${task.isActive},
          ${task.generatedDate},
          true
        )
        RETURNING id, created_at
      `;

      // Create task instance for user
      const taskInstance = await sql`
        INSERT INTO task_instances (
          task_id,
          user_id,
          task_date,
          submission_status
        )
        VALUES (
          ${createdTask[0].id},
          ${user.id},
          ${today},
          'pending'
        )
        RETURNING id
      `;

      generatedTasks.push({
        id: createdTask[0].id,
        instanceId: taskInstance[0].id,
        ...task,
      });
    }

    return Response.json(
      {
        success: true,
        message: `Generated ${generatedTasks.length} tasks for your ${tierConfig.tasks}-task tier`,
        packageAmount: parseFloat(activePackage.amount),
        tasksCount: generatedTasks.length,
        tasks: generatedTasks,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Error generating tasks:", error);
    return Response.json(
      { error: error.message || "Failed to generate tasks" },
      { status: 500 },
    );
  }
}
