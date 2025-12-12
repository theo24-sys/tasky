import { AlertCircle } from "lucide-react";

export function ErrorBanner({ error }) {
  if (!error) return null;

  return (
    <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg flex items-start gap-3">
      <AlertCircle
        className="text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5"
        size={20}
      />
      <p className="text-red-700 dark:text-red-300 text-sm">{error}</p>
    </div>
  );
}
