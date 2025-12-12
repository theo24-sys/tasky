"use client";

import { useState } from "react";
import { Sparkles, CheckCircle, XCircle } from "lucide-react";

export default function TestInitialTasksPage() {
  const [userId, setUserId] = useState("");
  const [packageTier, setPackageTier] = useState("1");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  async function handleGenerateTasks() {
    if (!userId) {
      setError("Please enter a user ID");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await fetch(
        "/api/tasks/generate-initial-package-tasks",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userId: parseInt(userId),
            packageTier: parseInt(packageTier),
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to generate tasks");
      }

      setResult(data);
    } catch (err) {
      console.error("Error:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <div className="flex items-center gap-3 mb-6">
            <Sparkles className="w-8 h-8 text-indigo-600" />
            <h1 className="text-3xl font-bold text-gray-900">
              Test Initial Task Generation
            </h1>
          </div>

          <p className="text-gray-600 mb-8">
            This tool generates initial tasks for a specific user and package
            tier. Use this to test the immediate task generation when a package
            is activated.
          </p>

          {/* Form */}
          <div className="space-y-6 mb-8">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                User ID
              </label>
              <input
                type="number"
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="Enter user ID (e.g., 1)"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Package Tier
              </label>
              <select
                value={packageTier}
                onChange={(e) => setPackageTier(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                <option value="1">Package 1 - 2 tasks (KES 18/day)</option>
                <option value="2">Package 2 - 3 tasks (KES 36/day)</option>
                <option value="3">Package 3 - 4 tasks (KES 54/day)</option>
                <option value="4">Package 4 - 5 tasks (KES 90/day)</option>
                <option value="5">Package 5 - 6 tasks (KES 180/day)</option>
                <option value="6">Package 6 - 7 tasks (KES 270/day)</option>
                <option value="7">Package 7 - 8 tasks (KES 360/day)</option>
                <option value="8">Package 8 - 9 tasks (KES 540/day)</option>
                <option value="9">Package 9 - 10 tasks (KES 630/day)</option>
              </select>
            </div>

            <button
              onClick={handleGenerateTasks}
              disabled={loading || !userId}
              className={`w-full py-4 rounded-xl font-bold text-white transition-all ${
                loading || !userId
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-indigo-600 hover:bg-indigo-700"
              }`}
            >
              {loading ? "Generating Tasks..." : "Generate Initial Tasks"}
            </button>
          </div>

          {/* Error Display */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6 flex items-start gap-3">
              <XCircle className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-red-900 mb-1">Error</p>
                <p className="text-red-700">{error}</p>
              </div>
            </div>
          )}

          {/* Success Display */}
          {result && (
            <div className="bg-green-50 border border-green-200 rounded-xl p-6">
              <div className="flex items-start gap-3 mb-4">
                <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-green-900 mb-1">Success!</p>
                  <p className="text-green-700">{result.message}</p>
                </div>
              </div>

              <div className="bg-white rounded-lg p-4 space-y-3">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">Tasks Generated</p>
                    <p className="text-2xl font-bold text-indigo-600">
                      {result.tasksGenerated}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Package Tier</p>
                    <p className="text-2xl font-bold text-indigo-600">
                      {result.packageTier}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Daily Earning</p>
                    <p className="text-2xl font-bold text-green-600">
                      KES {result.dailyEarning}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Tasks Expected</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {result.tasksExpected}
                    </p>
                  </div>
                </div>

                {result.tasks && result.tasks.length > 0 && (
                  <div className="mt-4">
                    <p className="text-sm font-semibold text-gray-700 mb-2">
                      Generated Tasks:
                    </p>
                    <div className="space-y-2">
                      {result.tasks.map((task, index) => (
                        <div
                          key={task.id}
                          className="bg-gray-50 rounded-lg p-3 text-sm"
                        >
                          <p className="font-medium text-gray-900">
                            {index + 1}. {task.title}
                          </p>
                          <p className="text-gray-600">
                            Task ID: {task.id} • Reward: KES {task.reward}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Info Box */}
          <div className="mt-8 bg-blue-50 border border-blue-200 rounded-xl p-6">
            <h3 className="font-bold text-blue-900 mb-2">How It Works</h3>
            <ul className="text-blue-800 space-y-2 text-sm">
              <li>
                ✅ Initial tasks are generated IMMEDIATELY when admin approves a
                package
              </li>
              <li>✅ User can start earning right away without waiting</li>
              <li>
                ✅ Tasks are labeled as "Testing AI Models" to feel professional
              </li>
              <li>
                ✅ Each package tier gets progressively harder tasks (Tier 1 =
                YES/NO, Tier 2 = Categories, Tier 3 = Tenses)
              </li>
              <li>
                ✅ Tasks refresh daily at 12 AM with new Gemini-generated
                content
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
