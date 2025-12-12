export function InfoBanner({ mpesaTill }) {
  return (
    <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-6 mb-12">
      <h3 className="font-bold text-blue-900 dark:text-blue-300 mb-2">
        How It Works
      </h3>
      <ul className="text-sm text-blue-800 dark:text-blue-200 space-y-1">
        <li>✓ Select a package below and click "Activate Package"</li>
        <li>
          ✓ Send payment via M-Pesa to Till: <strong>{mpesaTill}</strong>
        </li>
        <li>✓ Submit your M-Pesa reference for instant admin verification</li>
        <li>
          ✓ Once verified, your 10-day earning period starts automatically
        </li>
        <li>✓ Tasks refresh daily at midnight (00:00) with fresh content</li>
      </ul>
    </div>
  );
}
