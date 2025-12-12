"use client";

import { useState, useEffect } from "react";
import { Loader, AlertCircle, Copy, Check, Users } from "lucide-react";
import Navigation from "@/components/Navigation";

export default function ReferralsPage() {
  const [user, setUser] = useState(null);
  const [referralInfo, setReferralInfo] = useState(null);
  const [referredUsers, setReferredUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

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

        // Load referral info
        const referralResponse = await fetch(
          `/api/referrals?phone=${userPhone}`,
        );
        const referralData = await referralResponse.json();
        if (!referralResponse.ok) throw new Error(referralData.error);
        setReferralInfo(referralData.referralInfo);
        setReferredUsers(referralData.referredUsers);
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

  const handleCopyCode = async () => {
    if (typeof window === "undefined" || typeof navigator === "undefined")
      return;
    if (referralInfo?.referralCode) {
      await navigator.clipboard.writeText(referralInfo.referralCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader className="animate-spin text-blue-600" size={40} />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50">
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
    <div className="min-h-screen bg-gray-50">
      <Navigation user={user} isLoggedIn={true} onLogout={handleLogout} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900">
            Referral Program 🤝
          </h1>
          <p className="text-gray-600 mt-2">
            Earn bonus money by referring friends
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
            <AlertCircle
              className="text-red-600 flex-shrink-0 mt-0.5"
              size={20}
            />
            <p className="text-red-700 text-sm">{error}</p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Referral Code Section */}
            <div className="bg-gradient-to-br from-purple-600 to-purple-800 rounded-lg shadow-lg p-8 text-white mb-8">
              <h2 className="text-2xl font-bold mb-4">Your Referral Code</h2>
              <p className="text-purple-100 mb-6">
                Share this code with friends. They'll get a bonus when they sign
                up!
              </p>

              <div className="bg-white bg-opacity-10 backdrop-blur-sm rounded-lg p-6 flex items-center justify-between">
                <div>
                  <p className="text-sm text-purple-100 mb-1">Referral Code</p>
                  <p className="text-3xl font-bold font-mono">
                    {referralInfo?.referralCode || "N/A"}
                  </p>
                </div>
                <button
                  onClick={handleCopyCode}
                  className="flex items-center gap-2 bg-white hover:bg-purple-50 text-purple-600 font-bold py-3 px-4 rounded-lg transition"
                >
                  {copied ? (
                    <>
                      <Check size={20} />
                      Copied!
                    </>
                  ) : (
                    <>
                      <Copy size={20} />
                      Copy
                    </>
                  )}
                </button>
              </div>

              {/* Share Instructions */}
              <div className="mt-6 pt-6 border-t border-purple-400 border-opacity-30">
                <p className="text-sm text-purple-100 mb-3">How to share:</p>
                <ul className="text-sm text-purple-100 space-y-2">
                  <li>✓ Give your referral code to friends</li>
                  <li>✓ They enter it when creating their account</li>
                  <li>✓ They get a signup bonus, you get a referral bonus!</li>
                </ul>
              </div>
            </div>

            {/* Referred Users Table */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Users size={24} className="text-purple-600" />
                Your Referrals ({referredUsers.length})
              </h3>

              {referredUsers.length === 0 ? (
                <div className="text-center py-12">
                  <Users className="mx-auto text-gray-400 mb-3" size={48} />
                  <p className="text-gray-600">
                    No referrals yet. Share your code to get started!
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50 border-b border-gray-200">
                      <tr>
                        <th className="px-4 py-3 text-left font-semibold text-gray-900">
                          Name
                        </th>
                        <th className="px-4 py-3 text-left font-semibold text-gray-900">
                          Phone
                        </th>
                        <th className="px-4 py-3 text-left font-semibold text-gray-900">
                          Status
                        </th>
                        <th className="px-4 py-3 text-left font-semibold text-gray-900">
                          Bonus
                        </th>
                        <th className="px-4 py-3 text-left font-semibold text-gray-900">
                          Referral Date
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {referredUsers.map((user) => (
                        <tr
                          key={user.id}
                          className="hover:bg-gray-50 transition"
                        >
                          <td className="px-4 py-4 font-semibold text-gray-900">
                            {user.fullName || "Anonymous"}
                          </td>
                          <td className="px-4 py-4 text-gray-600 font-mono">
                            {user.phone}
                          </td>
                          <td className="px-4 py-4">
                            <span
                              className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                                user.accountActivated
                                  ? "bg-green-100 text-green-700"
                                  : "bg-yellow-100 text-yellow-700"
                              }`}
                            >
                              {user.accountActivated
                                ? "✓ Active"
                                : "⏳ Pending"}
                            </span>
                          </td>
                          <td className="px-4 py-4">
                            <span
                              className={`font-semibold ${
                                user.bonusStatus === "credited"
                                  ? "text-green-600"
                                  : "text-orange-600"
                              }`}
                            >
                              KSH {(user.bonusAmount || 0).toFixed(2)}
                            </span>
                          </td>
                          <td className="px-4 py-4 text-gray-600">
                            {new Date(user.referralDate).toLocaleDateString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div>
            {/* Stats Card */}
            <div className="bg-white rounded-lg shadow p-6 mb-6">
              <h3 className="font-bold text-gray-900 mb-4">Referral Stats</h3>
              <div className="space-y-4">
                <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
                  <p className="text-gray-600 text-sm">Total Referrals</p>
                  <p className="text-3xl font-bold text-purple-600 mt-1">
                    {referralInfo?.totalReferrals || 0}
                  </p>
                </div>

                <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                  <p className="text-gray-600 text-sm">Credited Bonuses</p>
                  <p className="text-3xl font-bold text-green-600 mt-1">
                    KSH {(referralInfo?.creditedBonuses || 0).toFixed(2)}
                  </p>
                </div>

                <div className="p-4 bg-orange-50 rounded-lg border border-orange-200">
                  <p className="text-gray-600 text-sm">Pending Bonuses</p>
                  <p className="text-3xl font-bold text-orange-600 mt-1">
                    KSH {(referralInfo?.pendingBonuses || 0).toFixed(2)}
                  </p>
                </div>
              </div>
            </div>

            {/* How It Works */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
              <h3 className="font-bold text-blue-900 mb-3">How It Works</h3>
              <ol className="space-y-2 text-sm text-blue-800">
                <li className="flex gap-2">
                  <span className="font-bold">1.</span>
                  <span>Share your referral code</span>
                </li>
                <li className="flex gap-2">
                  <span className="font-bold">2.</span>
                  <span>Friend signs up with code</span>
                </li>
                <li className="flex gap-2">
                  <span className="font-bold">3.</span>
                  <span>Friend activates account</span>
                </li>
                <li className="flex gap-2">
                  <span className="font-bold">4.</span>
                  <span>You get bonus credited</span>
                </li>
              </ol>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
