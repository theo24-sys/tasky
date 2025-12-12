"use client";

export default function CronSetupPage() {
  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">
            Vercel Cron Job Setup Instructions
          </h1>

          <div className="space-y-6">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
              <h2 className="text-xl font-bold text-blue-900 mb-3">
                📅 Daily Task Generation Schedule
              </h2>
              <p className="text-blue-800 mb-4">
                Tasks auto-generate at <strong>00:00 EAT (21:00 UTC)</strong>{" "}
                every day
              </p>
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
              <h2 className="text-xl font-bold text-yellow-900 mb-3">
                ⚙️ Setup Instructions
              </h2>
              <ol className="list-decimal list-inside space-y-3 text-yellow-800">
                <li>
                  Create a{" "}
                  <code className="bg-yellow-100 px-2 py-1 rounded">
                    vercel.json
                  </code>{" "}
                  file in the root of your project
                </li>
                <li>Add the cron configuration (see below)</li>
                <li>Deploy to Vercel</li>
                <li>Verify in Vercel Dashboard → Settings → Cron Jobs</li>
              </ol>
            </div>

            <div className="bg-gray-900 rounded-lg p-6">
              <h3 className="text-white font-bold mb-3">
                vercel.json Configuration:
              </h3>
              <pre className="bg-gray-800 text-green-400 p-4 rounded overflow-x-auto">
                {`{
  "crons": [
    {
      "path": "/api/tasks/daily-auto-generate",
      "schedule": "0 21 * * *"
    }
  ]
}`}
              </pre>
            </div>

            <div className="bg-green-50 border border-green-200 rounded-lg p-6">
              <h3 className="text-green-900 font-bold mb-3">
                ✅ Schedule Breakdown:
              </h3>
              <ul className="space-y-2 text-green-800">
                <li>
                  <strong>0 21 * * *</strong> = Runs at 21:00 UTC every day
                </li>
                <li>
                  <strong>21:00 UTC</strong> = 00:00 EAT (East Africa Time)
                </li>
                <li>
                  <strong>Endpoint:</strong>{" "}
                  <code className="bg-green-100 px-2 py-1 rounded">
                    /api/tasks/daily-auto-generate
                  </code>
                </li>
              </ul>
            </div>

            <div className="bg-purple-50 border border-purple-200 rounded-lg p-6">
              <h3 className="text-purple-900 font-bold mb-3">
                🔧 Manual Trigger (For Testing)
              </h3>
              <p className="text-purple-800 mb-4">
                You can manually trigger task generation by calling this
                endpoint:
              </p>
              <code className="block bg-purple-100 px-4 py-2 rounded text-sm">
                POST /api/tasks/daily-auto-generate
              </code>
              <p className="text-purple-700 mt-3 text-sm">
                Body:{" "}
                <code className="bg-purple-100 px-2 py-1 rounded">
                  {JSON.stringify({ userId: 1, tier: 1, count: 5 })}
                </code>
              </p>
            </div>

            <div className="bg-red-50 border border-red-200 rounded-lg p-6">
              <h3 className="text-red-900 font-bold mb-3">⚠️ Important Notes</h3>
              <ul className="space-y-2 text-red-800 list-disc list-inside">
                <li>Vercel Cron Jobs only work on Pro plans</li>
                <li>Free plans have limited cron execution minutes</li>
                <li>The endpoint must be deployed and publicly accessible</li>
                <li>
                  Monitor the Vercel Dashboard for cron job execution logs
                </li>
              </ul>
            </div>

            <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-6">
              <h3 className="text-indigo-900 font-bold mb-3">
                📊 What Happens Daily:
              </h3>
              <ol className="list-decimal list-inside space-y-2 text-indigo-800">
                <li>
                  Delete old Regular AI Generated tasks from previous days
                </li>
                <li>Reset all users' daily task counters to 0</li>
                <li>Generate 50 Tier 1 tasks (Easy: YES/NO)</li>
                <li>Generate 40 Tier 2 tasks (Medium: Categories)</li>
                <li>Generate 30 Tier 3 tasks (Hard: Tenses)</li>
                <li>All tasks active for 10 days</li>
                <li>Tasks auto-verified on submission</li>
              </ol>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
