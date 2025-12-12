"use client";

import { useState, useEffect } from "react";
import {
  Loader,
  AlertCircle,
  CheckCircle,
  XCircle,
  Eye,
  MessageSquare,
} from "lucide-react";
import Navigation from "@/components/Navigation";

export default function AdminDisputesPage() {
  const [admin, setAdmin] = useState(null);
  const [disputes, setDisputes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [filterStatus, setFilterStatus] = useState("pending");
  const [selectedDispute, setSelectedDispute] = useState(null);
  const [processingId, setProcessingId] = useState(null);

  const loadDisputes = async () => {
    try {
      const adminPhone = localStorage.getItem("adminPhone");
      if (!adminPhone) {
        window.location.href = "/admin/login";
        return;
      }

      // Verify admin authentication
      const authResponse = await fetch("/api/admin/verify-auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: adminPhone }),
      });

      if (!authResponse.ok) {
        if (authResponse.status === 401) {
          localStorage.removeItem("adminPhone");
          localStorage.removeItem("adminId");
          window.location.href = "/admin/login";
        } else {
          throw new Error("Failed to verify admin authentication");
        }
        return;
      }

      const authData = await authResponse.json();

      if (!authData.authenticated) {
        localStorage.removeItem("adminPhone");
        localStorage.removeItem("adminId");
        window.location.href = "/admin/login";
        return;
      }

      setAdmin(authData.admin);

      // Load disputes
      const response = await fetch(
        `/api/admin/disputes?status=${filterStatus}`,
        {
          headers: {
            "x-admin-phone": adminPhone,
          },
        },
      );
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setDisputes(data.disputes);
    } catch (err) {
      console.error("Error loading disputes:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDisputes();
  }, [filterStatus]);

  const handleLogout = () => {
    localStorage.removeItem("adminPhone");
    localStorage.removeItem("adminId");
    window.location.href = "/admin/login";
  };

  const handleResolveDispute = async (disputeId, action) => {
    const adminNotes = prompt(`Enter admin notes for this resolution:`);
    if (!adminNotes) return;

    let resolutionDetails = "";
    if (action !== "under_review") {
      resolutionDetails = prompt(`Enter resolution details for the user:`);
      if (!resolutionDetails) return;
    }

    setProcessingId(disputeId);
    setError("");

    try {
      const adminPhone = localStorage.getItem("adminPhone");
      const response = await fetch("/api/admin/disputes", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-admin-phone": adminPhone,
        },
        body: JSON.stringify({
          disputeId,
          action,
          adminNotes,
          resolutionDetails,
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error);

      setSuccessMsg("Dispute resolved successfully!");
      loadDisputes();
      setSelectedDispute(null);
    } catch (err) {
      console.error("Error resolving dispute:", err);
      setError(err.message);
    } finally {
      setProcessingId(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader className="animate-spin text-purple-600" size={40} />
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
            ⚖️ Dispute Management
          </h1>
          <p className="text-gray-600 mt-2">
            Review and resolve user disputes (Legal Compliance: Human Review)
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
            {["pending", "under_review", "all"].map((status) => (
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
                {status === "under_review" && "👁 Under Review"}
                {status === "all" && "📋 All"}
              </button>
            ))}
          </div>
          <p className="text-sm text-gray-600 mt-4">
            Total disputes: <span className="font-bold">{disputes.length}</span>
          </p>
        </div>

        {/* Disputes List */}
        <div className="space-y-6">
          {disputes.length === 0 ? (
            <div className="bg-white rounded-lg shadow p-12 text-center">
              <p className="text-gray-600">No disputes to display</p>
            </div>
          ) : (
            disputes.map((dispute) => (
              <div
                key={dispute.id}
                className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition border-l-4 border-yellow-500"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-xl font-bold text-gray-900">
                        {dispute.taskTitle}
                      </h3>
                      <span
                        className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                          dispute.status === "pending"
                            ? "bg-yellow-100 text-yellow-700"
                            : dispute.status === "under_review"
                              ? "bg-blue-100 text-blue-700"
                              : dispute.status === "resolved_favor_user"
                                ? "bg-green-100 text-green-700"
                                : "bg-red-100 text-red-700"
                        }`}
                      >
                        {dispute.status.replace(/_/g, " ").toUpperCase()}
                      </span>
                      <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-purple-100 text-purple-700">
                        {dispute.disputeType.toUpperCase()}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
                      <div>
                        <p className="text-gray-600">User</p>
                        <p className="font-semibold text-gray-900">
                          {dispute.userName || "N/A"}
                        </p>
                        <p className="text-xs text-gray-500 font-mono">
                          {dispute.userPhone}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-600">Task Reward</p>
                        <p className="font-semibold text-green-600">
                          KSH {dispute.taskReward}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-600">Submitted</p>
                        <p className="text-xs text-gray-700">
                          {new Date(dispute.createdAt).toLocaleString()}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-600">Dispute ID</p>
                        <p className="text-xs font-mono text-gray-700">
                          #{dispute.id}
                        </p>
                      </div>
                    </div>

                    <div className="bg-gray-50 rounded p-4 mb-4">
                      <p className="text-sm font-semibold text-gray-700 mb-2">
                        User's Reason:
                      </p>
                      <p className="text-sm text-gray-600">
                        {dispute.disputeReason}
                      </p>
                      {dispute.userEvidence && (
                        <div className="mt-2">
                          <p className="text-sm font-semibold text-gray-700">
                            Evidence:
                          </p>
                          <p className="text-sm text-gray-600">
                            {dispute.userEvidence}
                          </p>
                        </div>
                      )}
                    </div>

                    {dispute.adminNotes && (
                      <div className="bg-blue-50 rounded p-4 mb-4">
                        <p className="text-sm font-semibold text-blue-700 mb-2">
                          Admin Notes:
                        </p>
                        <p className="text-sm text-blue-600">
                          {dispute.adminNotes}
                        </p>
                      </div>
                    )}

                    {dispute.resolutionDetails && (
                      <div className="bg-green-50 rounded p-4">
                        <p className="text-sm font-semibold text-green-700 mb-2">
                          Resolution:
                        </p>
                        <p className="text-sm text-green-600">
                          {dispute.resolutionDetails}
                        </p>
                      </div>
                    )}
                  </div>

                  {dispute.status === "pending" ||
                  dispute.status === "under_review" ? (
                    <div className="flex flex-col gap-2 ml-4">
                      {dispute.status === "pending" && (
                        <button
                          onClick={() =>
                            handleResolveDispute(dispute.id, "under_review")
                          }
                          disabled={processingId === dispute.id}
                          className="inline-flex items-center gap-2 px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700 font-semibold text-sm transition disabled:opacity-50"
                        >
                          <Eye size={16} />
                          Start Review
                        </button>
                      )}
                      <button
                        onClick={() =>
                          handleResolveDispute(
                            dispute.id,
                            "resolved_favor_user",
                          )
                        }
                        disabled={processingId === dispute.id}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded bg-green-600 text-white hover:bg-green-700 font-semibold text-sm transition disabled:opacity-50"
                      >
                        <CheckCircle size={16} />
                        Favor User
                      </button>
                      <button
                        onClick={() =>
                          handleResolveDispute(
                            dispute.id,
                            "resolved_favor_platform",
                          )
                        }
                        disabled={processingId === dispute.id}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded bg-red-600 text-white hover:bg-red-700 font-semibold text-sm transition disabled:opacity-50"
                      >
                        <XCircle size={16} />
                        Uphold Decision
                      </button>
                    </div>
                  ) : (
                    <div className="ml-4">
                      <span className="inline-flex items-center gap-2 px-4 py-2 rounded bg-gray-100 text-gray-700 font-semibold text-sm">
                        ✓ Resolved
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Legal Compliance Notice */}
        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h3 className="text-lg font-bold text-blue-900 mb-2">
            🛡️ Legal Compliance
          </h3>
          <p className="text-sm text-blue-800">
            <strong>Human Review Requirement:</strong> All disputes are reviewed
            by human administrators within 3 business days, ensuring compliance
            with Data Protection Act (Automated Decision-Making) requirements.
            Users have the right to dispute automated task assignment and
            rejection decisions.
          </p>
        </div>
      </div>
    </div>
  );
}
