import { AlertCircle } from "lucide-react";

export function PendingDepositsBanner({ pendingDeposits }) {
  if (!pendingDeposits || pendingDeposits.length === 0) return null;

  return (
    <div className="mb-8 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-6">
      <div className="flex items-start gap-3">
        <AlertCircle className="text-yellow-600 dark:text-yellow-400 flex-shrink-0 mt-0.5" />
        <div>
          <h3 className="font-bold text-yellow-900 dark:text-yellow-200 mb-2">
            ⏳ Pending Verification
          </h3>
          <p className="text-sm text-yellow-800 dark:text-yellow-300 mb-3">
            You have {pendingDeposits.length} activation request(s) awaiting
            admin verification:
          </p>
          <div className="space-y-2">
            {pendingDeposits.map((deposit) => (
              <p
                key={deposit.id}
                className="text-sm text-yellow-700 dark:text-yellow-400"
              >
                • KSH {parseFloat(deposit.amount).toFixed(2)} | Ref:{" "}
                <code className="font-mono bg-black/10 px-2 py-1 rounded">
                  {deposit.mpesa_reference}
                </code>{" "}
                (submitted {new Date(deposit.created_at).toLocaleDateString()})
              </p>
            ))}
          </div>
          <p className="text-xs text-yellow-600 dark:text-yellow-500 mt-3">
            Admin will verify and activate your package within 2 hours
          </p>
        </div>
      </div>
    </div>
  );
}
