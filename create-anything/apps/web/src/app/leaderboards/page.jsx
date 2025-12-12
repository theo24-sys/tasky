"use client";

import { useState, useEffect } from "react";
import { Loader, AlertCircle, Trophy, TrendingUp, Users } from "lucide-react";
import Navigation from "@/components/Navigation";

export default function LeaderboardsPage() {
  const [user, setUser] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);
  const [activeTab, setActiveTab] = useState("earners");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadData = async () => {
      try {
        // SSR safety check
        if (typeof window === "undefined") return;

        const userPhone = localStorage.getItem("userPhone");
        if (!userPhone) {
          window.location.href = "/auth/signin";
          return;
        }

        // Load user data
        const userResponse = await fetch(
          `/api/users/profile?phone=${userPhone}`,
        );
        const userData = await userResponse.json();
        if (!userResponse.ok) throw new Error(userData.error);
        setUser(userData.user);

        // Load leaderboard
        const leaderboardResponse = await fetch(
          `/api/leaderboards?type=${activeTab === "earners" ? "top_earners" : "top_referrers"}&limit=50`,
        );
        const leaderboardData = await leaderboardResponse.json();
        if (!leaderboardResponse.ok) throw new Error(leaderboardData.error);

        setLeaderboard(leaderboardData.leaderboard);
      } catch (err) {
        console.error("Error loading data:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    setLoading(true);
    loadData();
  }, [activeTab]);

  const handleLogout = () => {
    if (typeof window === "undefined") return;
    localStorage.removeItem("userPhone");
    window.location.href = "/auth/signin";
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-purple-50 to-white dark:from-[#0A0A0A] dark:via-[#1A1A2E] dark:to-[#0A0A0A] flex items-center justify-center">
        <Loader className="animate-spin text-purple-600" size={40} />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-purple-50 to-white dark:from-[#0A0A0A] dark:via-[#1A1A2E] dark:to-[#0A0A0A]">
        <Navigation isLoggedIn={false} />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
            <AlertCircle
              className="text-red-600 flex-shrink-0 mt-0.5"
              size={20}
            />
            <p className="text-red-700">Failed to load user data</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-50 to-white dark:from-[#0A0A0A] dark:via-[#1A1A2E] dark:to-[#0A0A0A]">
      <Navigation user={user} isLoggedIn={true} onLogout={handleLogout} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="mb-12">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-14 h-14 bg-gradient-to-br from-purple-600 to-pink-600 rounded-xl flex items-center justify-center">
              <Trophy className="text-white" size={28} />
            </div>
            <div>
              <h1 className="text-4xl font-bold text-gray-900 dark:text-white">
                Leaderboards
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mt-1">
                See who's leading in TaskPesa
              </p>
            </div>
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg flex items-start gap-3">
            <AlertCircle
              className="text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5"
              size={20}
            />
            <p className="text-red-700 dark:text-red-300 text-sm">{error}</p>
          </div>
        )}

        {/* Tab Buttons */}
        <div className="flex gap-4 mb-8">
          <button
            onClick={() => setActiveTab("earners")}
            className={`px-6 py-3 rounded-xl font-semibold transition ${
              activeTab === "earners"
                ? "bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg"
                : "bg-white dark:bg-[#1A1A1A] border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white hover:shadow-lg"
            }`}
          >
            <TrendingUp className="inline mr-2" size={20} />
            Top Earners
          </button>
          <button
            onClick={() => setActiveTab("referrers")}
            className={`px-6 py-3 rounded-xl font-semibold transition ${
              activeTab === "referrers"
                ? "bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg"
                : "bg-white dark:bg-[#1A1A1A] border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white hover:shadow-lg"
            }`}
          >
            <Users className="inline mr-2" size={20} />
            Top Referrers
          </button>
        </div>

        {/* Leaderboard List */}
        <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
          <div className="divide-y divide-gray-200 dark:divide-gray-700">
            {leaderboard.map((entry, idx) => {
              const medalColor =
                idx === 0
                  ? "from-yellow-400 to-yellow-500"
                  : idx === 1
                    ? "from-gray-400 to-gray-500"
                    : idx === 2
                      ? "from-orange-400 to-orange-500"
                      : null;

              return (
                <div
                  key={entry.user_id || idx}
                  className="p-6 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition flex items-center gap-6"
                >
                  <div className="flex-shrink-0 w-12 text-center">
                    {medalColor ? (
                      <div
                        className={`w-12 h-12 rounded-full bg-gradient-to-br ${medalColor} flex items-center justify-center text-white font-bold text-xl`}
                      >
                        {idx + 1}
                      </div>
                    ) : (
                      <span className="text-2xl font-bold text-gray-600 dark:text-gray-400">
                        {idx + 1}
                      </span>
                    )}
                  </div>

                  <div className="flex-1">
                    <p className="font-bold text-gray-900 dark:text-white">
                      {entry.full_name}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {entry.phone_number}
                    </p>
                  </div>

                  <div className="text-right">
                    {activeTab === "earners" ? (
                      <div>
                        <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                          KSH {(entry.total_earnings || 0).toLocaleString()}
                        </p>
                        <p className="text-xs text-gray-600 dark:text-gray-400">
                          Total Earnings
                        </p>
                      </div>
                    ) : (
                      <div>
                        <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                          {entry.referral_count || 0}
                        </p>
                        <p className="text-xs text-gray-600 dark:text-gray-400">
                          Referrals
                        </p>
                        <p className="text-sm font-semibold text-green-600 dark:text-green-400 mt-1">
                          +KSH{" "}
                          {(entry.total_referral_bonus || 0).toLocaleString()}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {leaderboard.length === 0 && (
            <div className="p-12 text-center">
              <Trophy size={48} className="mx-auto text-gray-400 mb-4" />
              <p className="text-gray-600 dark:text-gray-400">
                No data available yet. Keep earning to join the leaderboard!
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
