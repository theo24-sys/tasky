"use client";

import { useState, useEffect } from "react";
import { Loader, AlertCircle, Gift, Award, Zap } from "lucide-react";
import Navigation from "@/components/Navigation";

export default function BonusesPage() {
  const [user, setUser] = useState(null);
  const [bonuses, setBonuses] = useState([]);
  const [stats, setStats] = useState({ totalBonus: 0, totalBonuses: 0 });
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

        // Load bonuses
        const bonusesResponse = await fetch(`/api/bonuses?phone=${userPhone}`);
        const bonusesData = await bonusesResponse.json();
        if (!bonusesResponse.ok) throw new Error(bonusesData.error);

        setBonuses(bonusesData.bonuses);
        setStats(bonusesData.stats);
      } catch (err) {
        console.error("Error loading data:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const handleLogout = () => {
    if (typeof window === "undefined") return;
    localStorage.removeItem("userPhone");
    window.location.href = "/auth/signin";
  };

  const getBonusIcon = (type) => {
    switch (type) {
      case "daily_login":
        return <Zap size={24} className="text-yellow-500" />;
      case "referral_milestone":
        return <Award size={24} className="text-purple-500" />;
      case "top_earner":
        return <Gift size={24} className="text-red-500" />;
      default:
        return <Gift size={24} className="text-blue-500" />;
    }
  };

  const getBonusTitle = (type) => {
    switch (type) {
      case "daily_login":
        return "Daily Login Bonus";
      case "referral_milestone":
        return "Referral Milestone Bonus";
      case "top_earner":
        return "Top Earner Bonus";
      default:
        return "Bonus";
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-orange-50 to-white dark:from-[#0A0A0A] dark:via-[#1A1A2E] dark:to-[#0A0A0A] flex items-center justify-center">
        <Loader className="animate-spin text-orange-600" size={40} />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-orange-50 to-white dark:from-[#0A0A0A] dark:via-[#1A1A2E] dark:to-[#0A0A0A]">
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
    <div className="min-h-screen bg-gradient-to-b from-orange-50 to-white dark:from-[#0A0A0A] dark:via-[#1A1A2E] dark:to-[#0A0A0A]">
      <Navigation user={user} isLoggedIn={true} onLogout={handleLogout} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="mb-12">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-14 h-14 bg-gradient-to-br from-orange-600 to-red-600 rounded-xl flex items-center justify-center">
              <Gift className="text-white" size={28} />
            </div>
            <div>
              <h1 className="text-4xl font-bold text-gray-900 dark:text-white">
                Your Bonuses
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mt-1">
                Earn extra rewards from daily logins, referrals & achievements
              </p>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="bg-gradient-to-br from-orange-600 to-red-600 rounded-2xl shadow-lg p-8 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-orange-100 text-sm font-semibold">
                  Total Bonuses Earned
                </p>
                <p className="text-4xl font-bold mt-2">
                  KSH {stats.totalBonus.toFixed(2)}
                </p>
              </div>
              <Gift size={48} className="opacity-30" />
            </div>
          </div>

          <div className="bg-gradient-to-br from-yellow-500 to-orange-500 rounded-2xl shadow-lg p-8 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-yellow-100 text-sm font-semibold">
                  Total Bonus Credits
                </p>
                <p className="text-4xl font-bold mt-2">{stats.totalBonuses}</p>
              </div>
              <Award size={48} className="opacity-30" />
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

        {/* Bonus Types Info */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {/* Daily Login */}
          <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl border border-gray-200 dark:border-gray-700 shadow-lg p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-yellow-100 dark:bg-yellow-900/20 rounded-lg flex items-center justify-center">
                <Zap
                  size={24}
                  className="text-yellow-600 dark:text-yellow-500"
                />
              </div>
              <h3 className="font-bold text-gray-900 dark:text-white">
                Daily Login
              </h3>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
              Get KSH 10 every day you log in. Log in 7 consecutive days for a
              bonus!
            </p>
            <div className="p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
              <p className="text-xs font-semibold text-yellow-800 dark:text-yellow-300">
                Next Bonus: KSH 10
              </p>
            </div>
          </div>

          {/* Referral Milestones */}
          <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl border border-gray-200 dark:border-gray-700 shadow-lg p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/20 rounded-lg flex items-center justify-center">
                <Award
                  size={24}
                  className="text-purple-600 dark:text-purple-500"
                />
              </div>
              <h3 className="font-bold text-gray-900 dark:text-white">
                Referral Milestones
              </h3>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
              Earn bonuses when your referrals reach milestones: 5, 10, 25, 50+
              active referrals.
            </p>
            <div className="p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
              <p className="text-xs font-semibold text-purple-800 dark:text-purple-300">
                Current Referrals: {user.referralCount || 0}
              </p>
            </div>
          </div>

          {/* Top Earner */}
          <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl border border-gray-200 dark:border-gray-700 shadow-lg p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-red-100 dark:bg-red-900/20 rounded-lg flex items-center justify-center">
                <Gift size={24} className="text-red-600 dark:text-red-500" />
              </div>
              <h3 className="font-bold text-gray-900 dark:text-white">
                Top Earner
              </h3>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
              Earn KSH 500+ monthly and get a bonus. Top 100 earners get extra
              rewards!
            </p>
            <div className="p-3 bg-red-50 dark:bg-red-900/20 rounded-lg">
              <p className="text-xs font-semibold text-red-800 dark:text-red-300">
                This Month: KSH {(user.balances?.monthly || 0).toFixed(2)}
              </p>
            </div>
          </div>
        </div>

        {/* Bonuses List */}
        <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700">
          <div className="border-b border-gray-200 dark:border-gray-700 px-6 py-4">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              Recent Bonuses
            </h2>
          </div>

          {bonuses.length === 0 ? (
            <div className="p-12 text-center">
              <Gift size={48} className="mx-auto text-gray-400 mb-4" />
              <p className="text-gray-600 dark:text-gray-400">
                No bonuses yet. Keep earning and completing tasks to unlock
                bonuses!
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-200 dark:divide-gray-700">
              {bonuses.map((bonus) => (
                <div
                  key={bonus.id}
                  className="p-6 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center flex-shrink-0">
                        {getBonusIcon(bonus.type)}
                      </div>
                      <div>
                        <h3 className="font-bold text-gray-900 dark:text-white">
                          {getBonusTitle(bonus.type)}
                        </h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                          {bonus.description}
                        </p>
                        {bonus.milestoneThreshold && (
                          <p className="text-xs text-gray-500 dark:text-gray-500 mt-2">
                            Milestone: {bonus.milestoneThreshold}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                        +KSH {bonus.amount.toFixed(2)}
                      </p>
                      <span
                        className={`inline-block mt-2 text-xs font-semibold px-3 py-1 rounded-full ${
                          bonus.status === "credited"
                            ? "bg-green-100 dark:bg-green-900/20 text-green-700 dark:text-green-400"
                            : "bg-yellow-100 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-400"
                        }`}
                      >
                        {bonus.status}
                      </span>
                      <p className="text-xs text-gray-500 dark:text-gray-500 mt-2">
                        {new Date(bonus.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Bonus Tips */}
        <div className="mt-12 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-2xl p-8">
          <h3 className="text-xl font-bold text-blue-900 dark:text-blue-300 mb-4">
            💡 Tips to Maximize Bonuses
          </h3>
          <ul className="space-y-2 text-blue-800 dark:text-blue-200 text-sm">
            <li>
              ✓ Log in every day to collect daily bonuses - 7 consecutive logins
              = extra reward
            </li>
            <li>
              ✓ Invite friends and build your referral network for milestone
              bonuses
            </li>
            <li>
              ✓ Complete tasks daily to maintain your earning streak and reach
              top earner status
            </li>
            <li>✓ Task earnings count towards monthly bonus calculations</li>
            <li>
              ✓ Bonuses are automatically credited to your main account balance
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
