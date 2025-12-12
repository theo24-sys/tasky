import { CheckCircle } from "lucide-react";

export function ActivePackageBanner({ activePackage }) {
  if (!activePackage) return null;

  return (
    <div className="mb-8 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 border border-green-200 dark:border-green-800 rounded-lg p-6">
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle className="text-green-600 dark:text-green-400" />
            <h3 className="text-lg font-bold text-green-900 dark:text-green-200">
              ✓ Active Package
            </h3>
          </div>
          <p className="text-green-800 dark:text-green-300 mb-2">
            Your package is active and earning!
          </p>
          <p className="text-sm text-green-700 dark:text-green-400">
            Amount: KSH {parseFloat(activePackage.amount).toFixed(2)} | Expires
            in <strong>{activePackage.days_remaining} days</strong>
          </p>
        </div>
        <div className="text-center">
          <p className="text-4xl font-bold text-green-600 dark:text-green-400">
            {activePackage.days_remaining}
          </p>
          <p className="text-xs text-green-700 dark:text-green-400">
            Days Left
          </p>
        </div>
      </div>
    </div>
  );
}
