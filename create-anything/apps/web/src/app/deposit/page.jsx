"use client";

import { useEffect } from "react";

export default function DepositRedirectPage() {
  useEffect(() => {
    // Redirect to tasks page which now handles both tasks and deposits
    window.location.href = "/tasks";
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <p>Redirecting to tasks page...</p>
    </div>
  );
}
