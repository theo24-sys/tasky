import { AlertCircle } from "lucide-react";
import Navigation from "@/components/Navigation";

export function ErrorState() {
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
