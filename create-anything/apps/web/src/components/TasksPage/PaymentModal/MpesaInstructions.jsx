import { Copy, Check } from "lucide-react";

export function MpesaInstructions({
  selectedPackage,
  mpesaTill,
  copiedTill,
  onCopyTill,
}) {
  return (
    <div>
      <h3 className="font-bold text-gray-900 dark:text-white mb-4">
        💳 M-Pesa Payment Instructions
      </h3>
      <div className="bg-gradient-to-r from-green-600 to-emerald-600 rounded-xl p-4 text-white space-y-3">
        <div className="flex items-start gap-3">
          <span className="text-2xl font-bold flex-shrink-0">1</span>
          <span>Open M-Pesa on your phone</span>
        </div>
        <div className="flex items-start gap-3">
          <span className="text-2xl font-bold flex-shrink-0">2</span>
          <span>Select "Lipa na M-Pesa Online"</span>
        </div>
        <div className="flex items-start gap-3">
          <span className="text-2xl font-bold flex-shrink-0">3</span>
          <div>
            <p>Paste this till code:</p>
            <div className="bg-white bg-opacity-20 rounded p-2 mt-1 flex items-center justify-between gap-2">
              <code className="font-mono text-lg font-bold">{mpesaTill}</code>
              <button
                onClick={onCopyTill}
                className="bg-white bg-opacity-20 hover:bg-opacity-30 px-3 py-1 rounded transition-all text-sm flex items-center gap-1"
              >
                {copiedTill ? (
                  <>
                    <Check size={16} />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy size={16} />
                    Copy
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <span className="text-2xl font-bold flex-shrink-0">4</span>
          <span>Enter amount: KSH {selectedPackage.amount}</span>
        </div>
        <div className="flex items-start gap-3">
          <span className="text-2xl font-bold flex-shrink-0">5</span>
          <span>Complete transaction and copy the confirmation code</span>
        </div>
      </div>
    </div>
  );
}
