export function BottomCTA() {
  return (
    <div className="mt-16 bg-gradient-to-r from-purple-600 to-purple-700 rounded-2xl p-8 text-center text-white">
      <h2 className="text-3xl font-bold mb-4">Ready to Start Earning?</h2>
      <p className="text-purple-100 mb-6 max-w-2xl mx-auto">
        Choose your package, complete the M-Pesa transfer, and start working
        within minutes. Withdraw your earnings every Friday.
      </p>
      <a
        href="/dashboard"
        className="inline-block bg-white text-purple-600 font-bold py-3 px-8 rounded-lg hover:shadow-lg hover:scale-105 transition-all duration-300"
      >
        View Your Dashboard
      </a>
    </div>
  );
}
