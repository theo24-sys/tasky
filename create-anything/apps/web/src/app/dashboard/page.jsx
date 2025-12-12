"use client";

import { useState, useEffect } from "react";
import {
  TrendingUp,
  Wallet,
  Users,
  CheckCircle,
  AlertCircle,
  Loader,
} from "lucide-react";
import Navigation from "@/components/Navigation";

export default function DashboardPage() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadUserData = async () => {
      try {
        // SSR safety check
        if (typeof window === "undefined") return;

        const userPhone = localStorage.getItem("userPhone");
        if (!userPhone) {
          window.location.href = "/auth/signin";
          return;
        }

        const response = await fetch(`/api/users/profile?phone=${userPhone}`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Failed to load profile");
        }

        setUser(data.user);
      } catch (err) {
        console.error("Error loading user data:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadUserData();
  }, []);

  const handleLogout = () => {
    if (typeof window === "undefined") return;
    localStorage.removeItem("userPhone");
    window.location.href = "/auth/signin";
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader className="animate-spin text-blue-600" size={40} />
      </div>
    );
  }

  if (error || !user) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation isLoggedIn={false} />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
            <AlertCircle
              className="text-red-600 flex-shrink-0 mt-0.5"
              size={20}
            />
            <p className="text-red-700">
              {error || "Failed to load user data"}
            </p>
          </div>
        </div>
      </div>
    );
  }

  const balances = user.balances || {};
  const totalBalance = (balances.main || 0) + (balances.pending || 0);

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation user={user} isLoggedIn={true} onLogout={handleLogout} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900">
            Welcome back, {user.fullName || "User"}! 👋
          </h1>
          <p className="text-gray-600 mt-2">
            Manage your earnings and complete tasks
          </p>
        </div>

        {/* Account Status Alert */}
        {user.isSuspended ? (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <div className="flex items-start gap-3">
              <AlertCircle
                className="text-red-600 flex-shrink-0 mt-0.5"
                size={20}
              />
              <div>
                <h3 className="font-semibold text-red-900">
                  Account Suspended
                </h3>
                <p className="text-red-700 text-sm">{user.suspensionReason}</p>
              </div>
            </div>
          </div>
        ) : !user.accountActivated ? (
          <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-3">
                <AlertCircle
                  className="text-yellow-600 flex-shrink-0 mt-0.5"
                  size={20}
                />
                <div>
                  <h3 className="font-semibold text-yellow-900">
                    Account Not Activated
                  </h3>
                  <p className="text-yellow-700 text-sm">
                    Make a deposit to activate your account and start earning
                  </p>
                </div>
              </div>
              <a
                href="/deposit"
                className="ml-4 inline-block bg-yellow-600 hover:bg-yellow-700 text-white font-semibold py-2 px-4 rounded-lg transition"
              >
                Make Deposit
              </a>
            </div>
          </div>
        ) : (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-start gap-3">
            <CheckCircle
              className="text-green-600 flex-shrink-0 mt-0.5"
              size={20}
            />
            <div>
              <h3 className="font-semibold text-green-900">Account Active</h3>
              <p className="text-green-700 text-sm">
                Your account is activated and ready to earn
              </p>
            </div>
          </div>
        )}

        {/* Balance Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Main Balance */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">
                  Main Balance
                </p>
                <p className="text-3xl font-bold text-blue-600 mt-2">
                  KSH {(balances.main || 0).toFixed(2)}
                </p>
              </div>
              <Wallet className="text-blue-600" size={32} />
            </div>
          </div>

          {/* Task Earnings */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">
                  Task Earnings
                </p>
                <p className="text-3xl font-bold text-green-600 mt-2">
                  KSH {(balances.taskEarnings || 0).toFixed(2)}
                </p>
              </div>
              <CheckCircle className="text-green-600" size={32} />
            </div>
          </div>

          {/* Referral Bonus */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">
                  Referral Bonus
                </p>
                <p className="text-3xl font-bold text-purple-600 mt-2">
                  KSH {(balances.referralBonus || 0).toFixed(2)}
                </p>
              </div>
              <Users className="text-purple-600" size={32} />
            </div>
          </div>

          {/* Pending Earnings */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">
                  Pending Earnings
                </p>
                <p className="text-3xl font-bold text-orange-600 mt-2">
                  KSH {(balances.pending || 0).toFixed(2)}
                </p>
              </div>
              <TrendingUp className="text-orange-600" size={32} />
            </div>
          </div>
        </div>

        {/* Total & Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Total Balance Summary */}
          <div className="lg:col-span-2 bg-gradient-to-br from-blue-600 to-blue-800 rounded-lg shadow-lg p-8 text-white">
            <p className="text-blue-100 text-sm font-medium">TOTAL BALANCE</p>
            <p className="text-5xl font-bold mt-2">
              KSH {totalBalance.toFixed(2)}
            </p>
            <p className="text-blue-100 text-sm mt-4">
              Total Withdrawn: KSH {(user.totalWithdrawn || 0).toFixed(2)}
            </p>
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="font-bold text-gray-900 mb-4">Quick Actions</h3>
            <div className="space-y-3">
              <a
                href="/tasks"
                className="block w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-4 rounded-lg text-center transition"
              >
                Complete Tasks
              </a>
              <a
                href="/deposit"
                className="block w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg text-center transition"
              >
                Deposit
              </a>
              <a
                href="/withdraw"
                className="block w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold py-2 px-4 rounded-lg text-center transition"
              >
                Withdraw
              </a>
              <a
                href="/referrals"
                className="block w-full bg-orange-600 hover:bg-orange-700 text-white font-semibold py-2 px-4 rounded-lg text-center transition"
              >
                Referrals
              </a>
            </div>
          </div>
        </div>

        {/* Account Info */}
        <div className="mt-8 bg-white rounded-lg shadow p-6">
          <h3 className="font-bold text-gray-900 mb-4">Account Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <p className="text-gray-600 text-sm">Phone Number</p>
              <p className="text-gray-900 font-semibold mt-1">{user.phone}</p>
            </div>
            <div>
              <p className="text-gray-600 text-sm">Full Name</p>
              <p className="text-gray-900 font-semibold mt-1">
                {user.fullName || "Not set"}
              </p>
            </div>
            <div>
              <p className="text-gray-600 text-sm">Referral Code</p>
              <p className="text-gray-900 font-semibold mt-1 font-mono">
                {user.referralCode}
              </p>
            </div>
            <div>
              <p className="text-gray-600 text-sm">Member Since</p>
              <p className="text-gray-900 font-semibold mt-1">
                {new Date(user.createdAt).toLocaleDateString()}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
