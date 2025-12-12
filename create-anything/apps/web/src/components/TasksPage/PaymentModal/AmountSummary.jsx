export function AmountSummary({ selectedPackage }) {
  return (
    <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
      <div className="flex items-center justify-between mb-2">
        <span className="text-gray-700 dark:text-gray-300 font-semibold">
          Amount to Pay:
        </span>
        <span className="text-3xl font-bold text-blue-600 dark:text-blue-400">
          KSH {selectedPackage.amount}
        </span>
      </div>
      <p className="text-xs text-blue-600 dark:text-blue-400">
        You will earn up to KSH {selectedPackage.totalEarning} over 10 days
      </p>
    </div>
  );
}
