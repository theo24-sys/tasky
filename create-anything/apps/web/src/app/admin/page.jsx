"use client";

import { useEffect } from "react";
import { Loader } from "lucide-react";

export default function AdminPage() {
  useEffect(() => {
    // Check if admin is already logged in
    const adminPhone = localStorage.getItem("adminPhone");

    if (adminPhone) {
      // Redirect to dashboard if logged in
      window.location.href = "/admin/dashboard";
    } else {
      // Redirect to login if not logged in
      window.location.href = "/admin/login";
    }
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900 dark:from-[#0A0A0A] dark:via-[#1A1A2E] dark:to-[#0A0A0A]">
      <div className="text-center">
        <Loader className="animate-spin text-white mx-auto mb-4" size={40} />
        <p className="text-white text-lg">Loading admin panel...</p>
      </div>
    </div>
  );
}
