import { AlertCircle, CheckCircle, Loader, Send } from "lucide-react";

export function ReferenceForm({
  mpesaReference,
  setMpesaReference,
  submitting,
  submitError,
  submitSuccess,
  onSubmit,
  onClose,
}) {
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {submitError && (
        <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg flex items-start gap-3">
          <AlertCircle className="text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
          <p className="text-red-700 dark:text-red-300 text-sm">
            {submitError}
          </p>
        </div>
      )}

      {submitSuccess && (
        <div className="p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg flex items-start gap-3">
          <CheckCircle className="text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" />
          <p className="text-green-700 dark:text-green-300 text-sm">
            ✓ Activation request submitted! Admin will verify within 2 hours.
            Once verified, your 10-day earning period starts.
          </p>
        </div>
      )}

      {!submitSuccess && (
        <>
          <div>
            <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-3">
              📝 M-Pesa Reference Number
            </label>
            <input
              type="text"
              value={mpesaReference}
              onChange={(e) => setMpesaReference(e.target.value.toUpperCase())}
              placeholder="e.g., ABC123DEF456"
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-[#111] text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
              maxLength="20"
              required
            />
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
              This is the confirmation code from your M-Pesa message
            </p>
          </div>

          {/* Important Note */}
          <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
            <p className="text-sm text-yellow-800 dark:text-yellow-300">
              <strong>⚠️ Important:</strong> Only submit after you've completed
              the M-Pesa payment. Admin will verify your transaction within 2
              hours and activate your package.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 border-2 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-900/50 font-bold py-3 px-4 rounded-lg transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || !mpesaReference.trim()}
              className="flex-1 bg-gradient-to-r from-green-600 to-green-700 hover:shadow-lg disabled:from-gray-400 disabled:to-gray-400 text-white font-bold py-3 px-4 rounded-lg transition-all flex items-center justify-center gap-2"
            >
              {submitting ? (
                <>
                  <Loader size={20} className="animate-spin" />
                  Submitting...
                </>
              ) : (
                <>
                  <Send size={20} />
                  Submit for Verification
                </>
              )}
            </button>
          </div>
        </>
      )}
    </form>
  );
}
