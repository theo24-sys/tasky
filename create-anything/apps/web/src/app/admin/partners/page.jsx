"use client";

import { useState, useEffect } from "react";
import {
  Loader,
  AlertCircle,
  CheckCircle,
  Building2,
  Mail,
  Phone,
  Calendar,
  DollarSign,
  FileText,
  Filter,
} from "lucide-react";
import Navigation from "@/components/Navigation";

export default function AdminPartnersPage() {
  const [admin, setAdmin] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [filterStatus, setFilterStatus] = useState("pending");
  const [selectedApp, setSelectedApp] = useState(null);

  useEffect(() => {
    const loadData = async () => {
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
          // Only clear auth and redirect on 401 (unauthorized)
          if (authResponse.status === 401) {
            localStorage.removeItem("adminPhone");
            localStorage.removeItem("adminId");
            window.location.href = "/admin/login";
          } else {
            // For other errors, show error but don't logout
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

        // Load partnership applications
        const response = await fetch(
          `/api/partners/applications?status=${filterStatus}`,
          {
            headers: {
              "x-admin-phone": adminPhone,
            },
          },
        );
        const data = await response.json();
        if (!response.ok) throw new Error(data.error);
        setApplications(data.applications);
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

  const getStatusBadge = (status) => {
    switch (status) {
      case "pending":
        return (
          <span className="inline-flex items-center gap-1 bg-yellow-100 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-400 px-3 py-1 rounded-full text-xs font-semibold">
            ⏳ Pending Review
          </span>
        );
      case "approved":
        return (
          <span className="inline-flex items-center gap-1 bg-green-100 dark:bg-green-900/20 text-green-700 dark:text-green-400 px-3 py-1 rounded-full text-xs font-semibold">
            <CheckCircle size={12} /> Approved
          </span>
        );
      case "rejected":
        return (
          <span className="inline-flex items-center gap-1 bg-red-100 dark:bg-red-900/20 text-red-700 dark:text-red-400 px-3 py-1 rounded-full text-xs font-semibold">
            ✗ Rejected
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-400 px-3 py-1 rounded-full text-xs font-semibold">
            {status}
          </span>
        );
    }
  };

  const getPartnershipTypeLabel = (type) => {
    const types = {
      "task-publishing": "Task Publishing",
      marketing: "Marketing & Promotion",
      community: "Community Impact",
      integration: "Platform Integration",
      other: "Other",
    };
    return types[type] || type;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-[#0A0A0A] dark:via-[#1A1A2E] dark:to-[#0A0A0A] flex items-center justify-center">
        <Loader className="animate-spin text-purple-600" size={40} />
      </div>
    );
  }

  if (!admin) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-[#0A0A0A] dark:via-[#1A1A2E] dark:to-[#0A0A0A]">
        <Navigation isLoggedIn={false} />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 flex items-start gap-3">
            <AlertCircle
              className="text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5"
              size={20}
            />
            <p className="text-red-700 dark:text-red-300">
              Failed to load admin data
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-[#0A0A0A] dark:via-[#1A1A2E] dark:to-[#0A0A0A]">
      <Navigation
        user={admin}
        isLoggedIn={true}
        onLogout={handleLogout}
        userRole="admin"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="mb-12">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-14 h-14 bg-gradient-to-br from-purple-600 to-purple-700 rounded-xl flex items-center justify-center">
              <Building2 className="text-white" size={28} />
            </div>
            <div>
              <h1 className="text-4xl font-bold text-gray-900 dark:text-white">
                Partnership Applications
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mt-1">
                Review and manage business partnership requests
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

        {successMsg && (
          <div className="mb-6 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg flex items-start gap-3">
            <CheckCircle
              className="text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5"
              size={20}
            />
            <p className="text-green-700 dark:text-green-300 text-sm">
              {successMsg}
            </p>
          </div>
        )}

        {/* Filter Tabs */}
        <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6 mb-8">
          <div className="flex items-center gap-3 mb-6">
            <Filter size={20} className="text-gray-600 dark:text-gray-400" />
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">
              Filter Applications
            </h3>
          </div>
          <div className="flex flex-wrap gap-4">
            {["pending", "approved", "rejected", "all"].map((status) => (
              <button
                key={status}
                onClick={() => setFilterStatus(status)}
                className={`px-6 py-2 rounded-lg font-semibold transition capitalize ${
                  filterStatus === status
                    ? "bg-gradient-to-r from-purple-600 to-purple-700 text-white shadow-lg"
                    : "bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white hover:bg-gray-200 dark:hover:bg-gray-700"
                }`}
              >
                {status === "pending" && "⏳ Pending"}
                {status === "approved" && "✓ Approved"}
                {status === "rejected" && "✗ Rejected"}
                {status === "all" && "📋 All"}
              </button>
            ))}
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-4">
            Total applications ({filterStatus}):{" "}
            <span className="font-bold">{applications.length}</span>
          </p>
        </div>

        {/* Applications List */}
        <div className="space-y-6">
          {applications.length === 0 ? (
            <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-12 text-center">
              <Building2
                size={64}
                className="text-gray-400 dark:text-gray-600 mx-auto mb-4"
              />
              <p className="text-gray-600 dark:text-gray-400 text-lg">
                No partnership applications to display
              </p>
            </div>
          ) : (
            applications.map((app) => (
              <div
                key={app.id}
                className="bg-white dark:bg-[#1A1A1A] rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-8 hover:shadow-xl hover:border-purple-500 dark:hover:border-purple-500 transition-all"
              >
                <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
                  {/* Main Info */}
                  <div className="flex-1 space-y-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                          {app.businessName}
                        </h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Application ID: #{app.id}
                        </p>
                      </div>
                      {getStatusBadge(app.status)}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="flex items-start gap-3">
                        <Mail
                          className="text-blue-600 dark:text-blue-400 flex-shrink-0 mt-1"
                          size={18}
                        />
                        <div>
                          <p className="text-xs text-gray-600 dark:text-gray-400">
                            Email
                          </p>
                          <a
                            href={`mailto:${app.email}`}
                            className="text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                          >
                            {app.email}
                          </a>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <Phone
                          className="text-green-600 dark:text-green-400 flex-shrink-0 mt-1"
                          size={18}
                        />
                        <div>
                          <p className="text-xs text-gray-600 dark:text-gray-400">
                            Phone
                          </p>
                          <a
                            href={`tel:${app.phone}`}
                            className="text-sm font-semibold text-green-600 dark:text-green-400 hover:underline"
                          >
                            {app.phone}
                          </a>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <Building2
                          className="text-purple-600 dark:text-purple-400 flex-shrink-0 mt-1"
                          size={18}
                        />
                        <div>
                          <p className="text-xs text-gray-600 dark:text-gray-400">
                            Contact Person
                          </p>
                          <p className="text-sm font-semibold text-gray-900 dark:text-white">
                            {app.contactPerson}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <Calendar
                          className="text-orange-600 dark:text-orange-400 flex-shrink-0 mt-1"
                          size={18}
                        />
                        <div>
                          <p className="text-xs text-gray-600 dark:text-gray-400">
                            Submitted
                          </p>
                          <p className="text-sm font-semibold text-gray-900 dark:text-white">
                            {new Date(app.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div>
                          <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">
                            Partnership Type
                          </p>
                          <span className="inline-block bg-blue-100 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 px-3 py-1 rounded-full text-sm font-semibold">
                            {getPartnershipTypeLabel(app.partnershipType)}
                          </span>
                        </div>
                        <div>
                          <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">
                            Estimated Budget
                          </p>
                          <div className="flex items-center gap-2">
                            <DollarSign
                              size={16}
                              className="text-green-600 dark:text-green-400"
                            />
                            <span className="text-sm font-semibold text-gray-900 dark:text-white">
                              {app.estimatedBudget}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <FileText
                            size={16}
                            className="text-gray-600 dark:text-gray-400"
                          />
                          <p className="text-xs text-gray-600 dark:text-gray-400 font-semibold">
                            Task/Campaign Description
                          </p>
                        </div>
                        <p className="text-sm text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-900 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                          {app.taskDescription}
                        </p>
                      </div>
                    </div>

                    {app.adminNotes && (
                      <div className="bg-yellow-50 dark:bg-yellow-900/10 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
                        <p className="text-xs text-yellow-800 dark:text-yellow-300 font-semibold mb-2">
                          Admin Notes:
                        </p>
                        <p className="text-sm text-yellow-900 dark:text-yellow-200">
                          {app.adminNotes}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  {app.status === "pending" && (
                    <div className="flex lg:flex-col gap-3 lg:w-48">
                      <button className="flex-1 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white font-bold py-3 px-4 rounded-lg transition-all duration-300 flex items-center justify-center gap-2">
                        <CheckCircle size={18} />
                        Approve
                      </button>
                      <button className="flex-1 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white font-bold py-3 px-4 rounded-lg transition-all duration-300 flex items-center justify-center gap-2">
                        <AlertCircle size={18} />
                        Reject
                      </button>
                      <button className="flex-1 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-bold py-3 px-4 rounded-lg transition-all duration-300 flex items-center justify-center gap-2">
                        <FileText size={18} />
                        Add Notes
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
