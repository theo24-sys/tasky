"use client";

import { useState, useEffect } from "react";
import {
  Loader,
  AlertCircle,
  CheckCircle,
  Send,
  TrendingDown,
  Info,
} from "lucide-react";
import Navigation from "@/components/Navigation";

export default function WithdrawPage() {
  const [user, setUser] = useState(null);
  const [withdrawals, setWithdrawals] = useState([]);
  const [amount, setAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("mpesa");
  const [mpesaPhone, setMpesaPhone] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const MIN_WITHDRAWAL = 750;
  const MAX_WITHDRAWAL_DAILY = 10000;

  useEffect(() => {
    const loadData = async () => {
      try {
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

        // Load withdrawals
        const withdrawalsResponse = await fetch(
          `/api/withdrawals?phone=${userPhone}`,
        );
        const withdrawalsData = await withdrawalsResponse.json();
        if (!withdrawalsResponse.ok) throw new Error(withdrawalsData.error);
        setWithdrawals(withdrawalsData.withdrawals);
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
    localStorage.removeItem("userPhone");
    window.location.href = "/auth/signin";
  };

  const handleSubmitWithdrawal = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");
    setSubmitting(true);

    try {
      if (!amount || parseFloat(amount) <= 0) {
        throw new Error("Please enter a valid amount");
      }

      if (parseFloat(amount) > (user.balances?.main || 0)) {
        throw new Error("Insufficient balance");
      }

      const response = await fetch("/api/withdrawals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: user.phone,
          amount: parseFloat(amount),
          paymentMethod,
          mpesaPhone: paymentMethod === "mpesa" ? mpesaPhone : null,
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error);

      setSuccessMsg(
        `Withdrawal request submitted successfully! You'll receive KSH ${parseFloat(amount).toFixed(2)}`,
      );
      setAmount("");
      setMpesaPhone("");

      // Reload withdrawals and user data
      const userResponse = await fetch(
        `/api/users/profile?phone=${user.phone}`,
      );
      const userData = await userResponse.json();
      setUser(userData.user);

      const withdrawalsResponse = await fetch(
        `/api/withdrawals?phone=${user.phone}`,
      );
      const withdrawalsData = await withdrawalsResponse.json();
      setWithdrawals(withdrawalsData.withdrawals);
    } catch (err) {
      console.error("Error submitting withdrawal:", err);
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const availableBalance = user?.balances?.main || 0;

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
            <div className="w-14 h-14 bg-gradient-to-br from-purple-600 to-purple-700 rounded-xl flex items-center justify-center">
              <TrendingDown className="text-white" size={28} />
            </div>
            <div>
              <h1 className="text-4xl font-bold text-gray-900 dark:text-white">
                Request Withdrawal
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mt-1">
                Withdraw your earnings to M-Pesa • Every Friday
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Withdrawal Form */}
          <div className="lg:col-span-2">
            {/* Important Notice */}
            <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-2xl p-6 mb-8 flex items-start gap-4">
              <Info className="text-blue-600 dark:text-blue-400 flex-shrink-0 mt-1" />
              <div>
                <h3 className="font-bold text-blue-900 dark:text-blue-300 mb-2">
                  Withdrawal Information
                </h3>
                <ul className="text-sm text-blue-800 dark:text-blue-200 space-y-1">
                  <li>✓ Withdrawals are processed every Friday only</li>
                  <li>✓ Minimum: KSH {MIN_WITHDRAWAL}</li>
                  <li>
                    ✓ Maximum per day: KSH{" "}
                    {MAX_WITHDRAWAL_DAILY.toLocaleString()}
                  </li>
                  <li>✓ Processing fees may apply</li>
                  <li>✓ Funds usually arrive within 1-2 hours</li>
                </ul>
              </div>
            </div>

            {/* Withdrawal Form */}
            <form
              onSubmit={handleSubmitWithdrawal}
              className="bg-white dark:bg-[#1A1A1A] rounded-2xl shadow-lg p-8 space-y-6 border border-gray-200 dark:border-gray-700"
            >
              {error && (
                <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg flex items-start gap-3">
                  <AlertCircle className="text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
                  <p className="text-red-700 dark:text-red-300 text-sm">
                    {error}
                  </p>
                </div>
              )}

              {successMsg && (
                <div className="p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg flex items-start gap-3">
                  <CheckCircle className="text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" />
                  <p className="text-green-700 dark:text-green-300 text-sm">
                    {successMsg}
                  </p>
                </div>
              )}

              {/* Amount */}
              <div>
                <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-3">
                  Withdrawal Amount (KSH)
                </label>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="Enter amount"
                  min={MIN_WITHDRAWAL}
                  step="0.01"
                  max={availableBalance}
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-purple-600 focus:border-transparent transition-all"
                  required
                />
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                  Minimum: KSH {MIN_WITHDRAWAL} • Available: KSH{" "}
                  {availableBalance.toFixed(2)}
                </p>
              </div>

              {/* Payment Method */}
              <div>
                <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-3">
                  Payment Method
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-purple-600 focus:border-transparent transition-all"
                >
                  <option value="mpesa">M-Pesa</option>
                  <option value="bank_transfer">Bank Transfer</option>
                </select>
              </div>

              {/* M-Pesa Phone */}
              {paymentMethod === "mpesa" && (
                <div>
                  <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-3">
                    M-Pesa Phone Number
                  </label>
                  <input
                    type="tel"
                    value={mpesaPhone}
                    onChange={(e) =>
                      setMpesaPhone(e.target.value.replace(/\D/g, ""))
                    }
                    placeholder="0712345678"
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-purple-600 focus:border-transparent transition-all"
                    required={paymentMethod === "mpesa"}
                  />
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                    Phone number to receive M-Pesa funds
                  </p>
                </div>
              )}

              {/* Amount Summary - No Commission Display */}
              {amount && parseFloat(amount) >= MIN_WITHDRAWAL && (
                <div className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-900/10 border border-green-200 dark:border-green-800 rounded-2xl p-6">
                  <div className="flex justify-between items-center">
                    <span className="text-lg font-bold text-gray-900 dark:text-white">
                      Amount to Withdraw
                    </span>
                    <span className="text-3xl font-bold text-green-600 dark:text-green-400">
                      KSH {parseFloat(amount).toFixed(2)}
                    </span>
                  </div>
                  <p className="text-xs text-gray-600 dark:text-gray-400 mt-2">
                    Standard processing fees apply
                  </p>
                </div>
              )}

              <button
                type="submit"
                disabled={
                  submitting ||
                  !amount ||
                  parseFloat(amount) < MIN_WITHDRAWAL ||
                  parseFloat(amount) > availableBalance
                }
                className="w-full bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 disabled:from-gray-400 disabled:to-gray-400 text-white font-bold py-3 px-4 rounded-lg transition-all duration-300 flex items-center justify-center gap-2"
              >
                {submitting ? (
                  <>
                    <Loader size={20} className="animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Send size={20} />
                    Request Withdrawal
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Balance Summary */}
            <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
              <h3 className="font-bold text-gray-900 dark:text-white mb-4">
                Your Balances
              </h3>
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Available Balance
                  </p>
                  <p className="text-3xl font-bold text-green-600">
                    KSH {availableBalance.toFixed(2)}
                  </p>
                </div>
                <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Pending Earnings
                  </p>
                  <p className="text-2xl font-bold text-orange-600 dark:text-orange-400">
                    KSH {(user.balances?.pending || 0).toFixed(2)}
                  </p>
                </div>
                <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Total Withdrawn
                  </p>
                  <p className="text-xl font-bold text-gray-900 dark:text-white">
                    KSH {(user.totalWithdrawn || 0).toFixed(2)}
                  </p>
                </div>
              </div>
            </div>

            {/* Recent Withdrawals */}
            {withdrawals.length > 0 && (
              <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
                <h3 className="font-bold text-gray-900 dark:text-white mb-4">
                  Recent Withdrawals
                </h3>
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {withdrawals.slice(0, 5).map((withdrawal) => (
                    <div
                      key={withdrawal.id}
                      className="p-3 bg-gray-50 dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700"
                    >
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <p className="font-semibold text-gray-900 dark:text-white">
                            KSH {withdrawal.withdrawalAmount.toFixed(2)}
                          </p>
                          <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                            {new Date(
                              withdrawal.createdAt,
                            ).toLocaleDateString()}
                          </p>
                        </div>
                        <span
                          className={`text-xs font-semibold px-2 py-1 rounded-full ${
                            withdrawal.status === "completed"
                              ? "bg-green-100 dark:bg-green-900/20 text-green-700 dark:text-green-400"
                              : withdrawal.status === "approved"
                                ? "bg-blue-100 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400"
                                : withdrawal.status === "pending"
                                  ? "bg-yellow-100 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-400"
                                  : "bg-red-100 dark:bg-red-900/20 text-red-700 dark:text-red-400"
                          }`}
                        >
                          {withdrawal.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
