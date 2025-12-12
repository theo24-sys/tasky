"use client";

import { useState, useEffect } from "react";
import { Loader, AlertCircle, Check, X } from "lucide-react";
import Navigation from "@/components/Navigation";

export default function AdminDepositsPage() {
  const [admin, setAdmin] = useState(null);
  const [deposits, setDeposits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [filterStatus, setFilterStatus] = useState("pending"); // pending, completed, rejected
  const [actioningDepositId, setActioningDepositId] = useState(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        const adminPhone = localStorage.getItem("adminPhone");
        if (!adminPhone) {
          window.location.href = "/admin/login";
          return;
        }

        // Verify admin authentication with backend
        const authResponse = await fetch("/api/admin/verify-auth", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ phone: adminPhone }),
        });

        if (!authResponse.ok) {
          localStorage.removeItem("adminPhone");
          window.location.href = "/admin/login";
          return;
        }

        const authData = await authResponse.json();
        setAdmin(authData.admin);

        // Load deposits - send admin phone in header
        const response = await fetch(
          `/api/admin/deposits?status=${filterStatus}`,
          {
            headers: {
              "x-admin-phone": adminPhone,
            },
          },
        );
        const data = await response.json();
        if (!response.ok) throw new Error(data.error);
        setDeposits(data.deposits);
      } catch (err) {
        console.error("Error loading data:", err);
        setError(err.message);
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

  const handleApproveDeposit = async (depositId) => {
    setActioningDepositId(depositId);
    setError("");
    try {
      const adminPhone = localStorage.getItem("adminPhone");
      const response = await fetch("/api/admin/deposits/approve", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-admin-phone": adminPhone,
        },
        body: JSON.stringify({ depositId }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error);

      setSuccessMsg("Deposit approved successfully!");
      // Reload deposits with header
      const depositsResponse = await fetch(
        `/api/admin/deposits?status=${filterStatus}`,
        {
          headers: {
            "x-admin-phone": adminPhone,
          },
        },
      );
      const depositsData = await depositsResponse.json();
      setDeposits(depositsData.deposits);
    } catch (err) {
      console.error("Error approving deposit:", err);
      setError(err.message);
    } finally {
      setActioningDepositId(null);
    }
  };

  const handleRejectDeposit = async (depositId) => {
    const reason = prompt("Enter rejection reason:");
    if (!reason) return;

    setActioningDepositId(depositId);
    setError("");
    try {
      const adminPhone = localStorage.getItem("adminPhone");
      const response = await fetch("/api/admin/deposits/reject", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-admin-phone": adminPhone,
        },
        body: JSON.stringify({ depositId, reason }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error);

      setSuccessMsg("Deposit rejected successfully");
      // Reload deposits with header
      const depositsResponse = await fetch(
        `/api/admin/deposits?status=${filterStatus}`,
        {
          headers: {
            "x-admin-phone": adminPhone,
          },
        },
      );
      const depositsData = await depositsResponse.json();
      setDeposits(depositsData.deposits);
    } catch (err) {
      console.error("Error rejecting deposit:", err);
      setError(err.message);
    } finally {
      setActioningDepositId(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader className="animate-spin text-purple-600" size={40} />
      </div>
    );
  }

  if (!admin) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation isLoggedIn={false} />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
            <AlertCircle
              className="text-red-600 flex-shrink-0 mt-0.5"
              size={20}
            />
            <p className="text-red-700">Failed to load admin data</p>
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
            💳 Deposit Verification
          </h1>
          <p className="text-gray-600 mt-2">
            Verify user deposits and activate accounts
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
          <div className="flex gap-4">
            {["pending", "completed", "rejected"].map((status) => (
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
                {status === "completed" && "✓ Approved"}
                {status === "rejected" && "✗ Rejected"}
              </button>
            ))}
          </div>
          <p className="text-sm text-gray-600 mt-4">
            Total deposits ({filterStatus}):{" "}
            <span className="font-bold">{deposits.length}</span>
          </p>
        </div>

        {/* Deposits List */}
        <div className="space-y-4">
          {deposits.length === 0 ? (
            <div className="bg-white rounded-lg shadow p-12 text-center">
              <p className="text-gray-600">No deposits to display</p>
            </div>
          ) : (
            deposits.map((deposit) => (
              <div
                key={deposit.id}
                className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition border-l-4 border-purple-600"
              >
                <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
                  {/* User Info */}
                  <div>
                    <p className="text-gray-600 text-sm">User</p>
                    <p className="text-gray-900 font-semibold mt-1">
                      {deposit.userName}
                    </p>
                    <p className="text-gray-600 text-sm font-mono">
                      {deposit.userPhone}
                    </p>
                  </div>

                  {/* Deposit Details */}
                  <div>
                    <p className="text-gray-600 text-sm">Amount</p>
                    <p className="text-2xl font-bold text-green-600 mt-1">
                      KSH {(deposit.amount || 0).toFixed(2)}
                    </p>
                  </div>

                  {/* Payment Method */}
                  <div>
                    <p className="text-gray-600 text-sm">Method</p>
                    <p className="text-gray-900 font-semibold mt-1 capitalize">
                      {deposit.paymentMethod === "mpesa"
                        ? "📱 M-Pesa"
                        : "🏦 Bank Transfer"}
                    </p>
                    {deposit.mpesaReference && (
                      <p className="text-gray-600 text-xs font-mono mt-1">
                        {deposit.mpesaReference}
                      </p>
                    )}
                  </div>

                  {/* Date */}
                  <div>
                    <p className="text-gray-600 text-sm">Date</p>
                    <p className="text-gray-900 font-semibold mt-1">
                      {new Date(deposit.createdAt).toLocaleDateString()}
                    </p>
                    <p className="text-gray-600 text-xs">
                      {new Date(deposit.createdAt).toLocaleTimeString()}
                    </p>
                  </div>

                  {/* Status & Actions */}
                  <div>
                    <p className="text-gray-600 text-sm mb-2">Status</p>
                    <span
                      className={`inline-block px-3 py-1 rounded-full text-xs font-semibold mb-3 ${
                        deposit.status === "completed"
                          ? "bg-green-100 text-green-700"
                          : deposit.status === "rejected"
                            ? "bg-red-100 text-red-700"
                            : "bg-yellow-100 text-yellow-700"
                      }`}
                    >
                      {deposit.status === "completed" && "✓ Verified"}
                      {deposit.status === "pending" && "⏳ Pending"}
                      {deposit.status === "rejected" && "✗ Rejected"}
                    </span>

                    {deposit.status === "pending" && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleApproveDeposit(deposit.id)}
                          disabled={actioningDepositId === deposit.id}
                          className="flex-1 inline-flex items-center justify-center gap-2 px-3 py-1 rounded bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white font-semibold text-xs transition"
                        >
                          {actioningDepositId === deposit.id ? (
                            <Loader size={14} className="animate-spin" />
                          ) : (
                            <Check size={14} />
                          )}
                          Approve
                        </button>
                        <button
                          onClick={() => handleRejectDeposit(deposit.id)}
                          disabled={actioningDepositId === deposit.id}
                          className="flex-1 inline-flex items-center justify-center gap-2 px-3 py-1 rounded bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white font-semibold text-xs transition"
                        >
                          {actioningDepositId === deposit.id ? (
                            <Loader size={14} className="animate-spin" />
                          ) : (
                            <X size={14} />
                          )}
                          Reject
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {deposit.adminNotes && (
                  <div className="mt-4 p-3 bg-gray-50 rounded border border-gray-200">
                    <p className="text-xs text-gray-600 font-semibold">
                      Admin Notes:
                    </p>
                    <p className="text-sm text-gray-700">
                      {deposit.adminNotes}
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
