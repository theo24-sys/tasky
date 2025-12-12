"use client";

import { useState, useEffect } from "react";
import { Loader, AlertCircle, Check, X } from "lucide-react";
import Navigation from "@/components/Navigation";

export default function AdminWithdrawalsPage() {
  const [admin, setAdmin] = useState(null);
  const [withdrawals, setWithdrawals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [filterStatus, setFilterStatus] = useState("pending"); // pending, approved, completed, rejected
  const [actioningWithdrawalId, setActioningWithdrawalId] = useState(null);

  // SECURITY FIX: Helper function to get auth headers
  const getAuthHeaders = () => {
    const adminPhone = localStorage.getItem("adminPhone");
    const sessionToken = localStorage.getItem("adminSession") || "temp-session";

    return {
      "Content-Type": "application/json",
      "x-admin-phone": adminPhone,
      "x-admin-session": sessionToken,
    };
  };

  useEffect(() => {
    const loadData = async () => {
      try {
        const adminPhone = localStorage.getItem("adminPhone");
        if (!adminPhone) {
          window.location.href = "/admin/login";
          return;
        }

        setAdmin({ phone: adminPhone, role: "admin" });

        // SECURITY FIX: Include auth headers
        const response = await fetch(
          `/api/admin/withdrawals?status=${filterStatus}`,
          {
            headers: getAuthHeaders(),
          },
        );

        const data = await response.json();

        // SECURITY FIX: Handle unauthorized error
        if (response.status === 401 || response.status === 403) {
          setError(
            "⚠️ Unauthorized Access: You don't have permission to view withdrawals. Contact your administrator.",
          );
          setLoading(false);
          return;
        }

        if (!response.ok) throw new Error(data.error);

        setWithdrawals(data.withdrawals);

        // Display admin role info
        if (data.adminRole) {
          setAdmin((prev) => ({ ...prev, role: data.adminRole }));
        }
      } catch (err) {
        console.error("Error loading data:", err);
        setError(err.message || "Failed to load withdrawal data");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [filterStatus]);

  const handleLogout = () => {
    localStorage.removeItem("adminPhone");
    window.location.href = "/admin/login";
  };

  const handleApproveWithdrawal = async (withdrawalId) => {
    setActioningWithdrawalId(withdrawalId);
    setError("");
    try {
      const response = await fetch("/api/admin/withdrawals/approve", {
        method: "POST",
        headers: getAuthHeaders(), // SECURITY FIX: Add auth headers
        body: JSON.stringify({ withdrawalId }),
      });

      const data = await response.json();

      // SECURITY FIX: Handle permission errors
      if (response.status === 403) {
        setError("⚠️ " + data.error);
        setActioningWithdrawalId(null);
        return;
      }

      if (!response.ok) throw new Error(data.error);

      setSuccessMsg("Withdrawal approved successfully!");
      // Reload withdrawals
      const withdrawalsResponse = await fetch(
        `/api/admin/withdrawals?status=${filterStatus}`,
        { headers: getAuthHeaders() },
      );
      const withdrawalsData = await withdrawalsResponse.json();
      setWithdrawals(withdrawalsData.withdrawals);
    } catch (err) {
      console.error("Error approving withdrawal:", err);
      setError(err.message);
    } finally {
      setActioningWithdrawalId(null);
    }
  };

  const handleCompleteWithdrawal = async (withdrawalId) => {
    setActioningWithdrawalId(withdrawalId);
    setError("");
    try {
      const response = await fetch("/api/admin/withdrawals/complete", {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({ withdrawalId }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error);

      setSuccessMsg("Withdrawal completed successfully!");
      // Reload withdrawals
      const withdrawalsResponse = await fetch(
        `/api/admin/withdrawals?status=${filterStatus}`,
        { headers: getAuthHeaders() },
      );
      const withdrawalsData = await withdrawalsResponse.json();
      setWithdrawals(withdrawalsData.withdrawals);
    } catch (err) {
      console.error("Error completing withdrawal:", err);
      setError(err.message);
    } finally {
      setActioningWithdrawalId(null);
    }
  };

  const handleRejectWithdrawal = async (withdrawalId) => {
    const reason = prompt("Enter rejection reason:");
    if (!reason) return;

    setActioningWithdrawalId(withdrawalId);
    setError("");
    try {
      const response = await fetch("/api/admin/withdrawals/reject", {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({ withdrawalId, reason }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error);

      setSuccessMsg("Withdrawal rejected and refunded successfully");
      // Reload withdrawals
      const withdrawalsResponse = await fetch(
        `/api/admin/withdrawals?status=${filterStatus}`,
        { headers: getAuthHeaders() },
      );
      const withdrawalsData = await withdrawalsResponse.json();
      setWithdrawals(withdrawalsData.withdrawals);
    } catch (err) {
      console.error("Error rejecting withdrawal:", err);
      setError(err.message);
    } finally {
      setActioningWithdrawalId(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader className="animate-spin text-purple-600" size={40} />
      </div>
    );
  }

  // SECURITY FIX: Better error display for unauthorized access
  if (
    error &&
    (error.includes("Unauthorized") || error.includes("permission"))
  ) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation isLoggedIn={false} />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="bg-red-50 border border-red-200 rounded-lg p-8 text-center">
            <AlertCircle className="text-red-600 mx-auto mb-4" size={48} />
            <h2 className="text-2xl font-bold text-red-900 mb-2">
              Access Denied
            </h2>
            <p className="text-red-700 mb-4">{error}</p>
            <p className="text-sm text-red-600">
              This page requires Finance Admin or Super Admin role.
            </p>
            <button
              onClick={() => (window.location.href = "/admin/dashboard")}
              className="mt-4 px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
            >
              Return to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation
        user={admin}
        isLoggedIn={true}
        onLogout={handleLogout}
        userRole="admin"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900">
            💸 Withdrawal Processing
          </h1>
          <p className="text-gray-600 mt-2">
            Approve and process user withdrawal requests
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

        {successMsg && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
            <p className="text-green-700 text-sm">{successMsg}</p>
          </div>
        )}

        {/* Filter Tabs */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="flex gap-4 flex-wrap">
            {["pending", "approved", "completed", "rejected"].map((status) => (
              <button
                key={status}
                onClick={() => setFilterStatus(status)}
                className={`px-4 py-2 rounded-lg font-semibold transition capitalize ${
                  filterStatus === status
                    ? "bg-purple-600 text-white"
                    : "bg-gray-100 text-gray-900 hover:bg-gray-200"
                }`}
              >
                {status === "pending" && "⏳ Pending"}
                {status === "approved" && "👍 Approved"}
                {status === "completed" && "✓ Completed"}
                {status === "rejected" && "✗ Rejected"}
              </button>
            ))}
          </div>
          <p className="text-sm text-gray-600 mt-4">
            Total withdrawals ({filterStatus}):{" "}
            <span className="font-bold">{withdrawals.length}</span>
          </p>
        </div>

        {/* Withdrawals List */}
        <div className="space-y-4">
          {withdrawals.length === 0 ? (
            <div className="bg-white rounded-lg shadow p-12 text-center">
              <p className="text-gray-600">No withdrawals to display</p>
            </div>
          ) : (
            withdrawals.map((withdrawal) => (
              <div
                key={withdrawal.id}
                className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition border-l-4 border-orange-600"
              >
                <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
                  {/* User Info */}
                  <div>
                    <p className="text-gray-600 text-sm">User</p>
                    <p className="text-gray-900 font-semibold mt-1">
                      {withdrawal.userName}
                    </p>
                    <p className="text-gray-600 text-sm font-mono">
                      {withdrawal.userPhone}
                    </p>
                  </div>

                  {/* Amount & Commission */}
                  <div>
                    <p className="text-gray-600 text-sm">Amount</p>
                    <p className="text-xl font-bold text-gray-900 mt-1">
                      KSH {(withdrawal.withdrawalAmount || 0).toFixed(2)}
                    </p>
                    <p className="text-xs text-gray-600 mt-1">
                      Commission: KSH{" "}
                      {(withdrawal.commissionAmount || 0).toFixed(2)}(
                      {withdrawal.commissionPercentage}%)
                    </p>
                  </div>

                  {/* Net Amount */}
                  <div>
                    <p className="text-gray-600 text-sm">Net Amount</p>
                    <p className="text-2xl font-bold text-green-600 mt-1">
                      KSH {(withdrawal.netAmount || 0).toFixed(2)}
                    </p>
                    <p className="text-xs text-gray-600 mt-1">
                      To{" "}
                      {withdrawal.paymentMethod === "mpesa" ? "M-Pesa" : "Bank"}
                    </p>
                  </div>

                  {/* Details */}
                  <div>
                    <p className="text-gray-600 text-sm">Payment Details</p>
                    {withdrawal.mpesaPhone && (
                      <p className="text-gray-900 font-mono text-sm mt-1">
                        {withdrawal.mpesaPhone}
                      </p>
                    )}
                    <p className="text-xs text-gray-600 mt-2">
                      {new Date(withdrawal.createdAt).toLocaleDateString()}
                    </p>
                  </div>

                  {/* Status & Actions */}
                  <div>
                    <p className="text-gray-600 text-sm mb-2">Status</p>
                    <span
                      className={`inline-block px-3 py-1 rounded-full text-xs font-semibold mb-3 ${
                        withdrawal.status === "completed"
                          ? "bg-green-100 text-green-700"
                          : withdrawal.status === "approved"
                            ? "bg-blue-100 text-blue-700"
                            : withdrawal.status === "rejected"
                              ? "bg-red-100 text-red-700"
                              : "bg-yellow-100 text-yellow-700"
                      }`}
                    >
                      {withdrawal.status === "completed" && "✓ Completed"}
                      {withdrawal.status === "approved" && "👍 Approved"}
                      {withdrawal.status === "pending" && "⏳ Pending"}
                      {withdrawal.status === "rejected" && "✗ Rejected"}
                    </span>

                    <div className="flex flex-col gap-2 mt-2">
                      {withdrawal.status === "pending" && (
                        <>
                          <button
                            onClick={() =>
                              handleApproveWithdrawal(withdrawal.id)
                            }
                            disabled={actioningWithdrawalId === withdrawal.id}
                            className="w-full inline-flex items-center justify-center gap-2 px-3 py-1 rounded bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-semibold text-xs transition"
                          >
                            {actioningWithdrawalId === withdrawal.id ? (
                              <Loader size={14} className="animate-spin" />
                            ) : (
                              <Check size={14} />
                            )}
                            Approve
                          </button>
                          <button
                            onClick={() =>
                              handleRejectWithdrawal(withdrawal.id)
                            }
                            disabled={actioningWithdrawalId === withdrawal.id}
                            className="w-full inline-flex items-center justify-center gap-2 px-3 py-1 rounded bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white font-semibold text-xs transition"
                          >
                            {actioningWithdrawalId === withdrawal.id ? (
                              <Loader size={14} className="animate-spin" />
                            ) : (
                              <X size={14} />
                            )}
                            Reject
                          </button>
                        </>
                      )}

                      {withdrawal.status === "approved" && (
                        <button
                          onClick={() =>
                            handleCompleteWithdrawal(withdrawal.id)
                          }
                          disabled={actioningWithdrawalId === withdrawal.id}
                          className="w-full inline-flex items-center justify-center gap-2 px-3 py-1 rounded bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white font-semibold text-xs transition"
                        >
                          {actioningWithdrawalId === withdrawal.id ? (
                            <Loader size={14} className="animate-spin" />
                          ) : (
                            <Check size={14} />
                          )}
                          Mark Complete
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {withdrawal.adminNotes && (
                  <div className="mt-4 p-3 bg-gray-50 rounded border border-gray-200">
                    <p className="text-xs text-gray-600 font-semibold">
                      Admin Notes:
                    </p>
                    <p className="text-sm text-gray-700">
                      {withdrawal.adminNotes}
                    </p>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
