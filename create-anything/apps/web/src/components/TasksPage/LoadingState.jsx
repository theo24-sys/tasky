import { Loader } from "lucide-react";

export function LoadingState() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-50 to-white dark:from-[#0A0A0A] dark:via-[#1A1A2E] dark:to-[#0A0A0A] flex items-center justify-center">
      <Loader className="animate-spin text-purple-600" size={40} />
    </div>
  );
}
