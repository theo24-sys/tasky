import { CheckCircle, Clock, Zap, Star } from "lucide-react";

export function PackageCard({ pkg, onActivate }) {
  const Icon = pkg.icon;

  return (
    <div
      className={`relative bg-white dark:bg-[#1A1A1A] rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-xl hover:border-purple-500 dark:hover:border-purple-500 transition-all group`}
    >
      {/* Badge */}
      {pkg.badge && (
        <div
          className={`absolute top-0 right-0 ${pkg.bgColor} px-4 py-2 rounded-bl-lg`}
        >
          <span className="text-xs font-bold text-gray-900 dark:text-white">
            {pkg.badge}
          </span>
        </div>
      )}

      {/* Header */}
      <div className={`bg-gradient-to-r ${pkg.color} p-6 text-white`}>
        <div className="flex items-start justify-between mb-4">
          <div>
            <h3 className="text-2xl font-bold">{pkg.title}</h3>
            <p className="text-sm opacity-90 mt-1">{pkg.tagline}</p>
          </div>
          <Icon size={32} className="opacity-80" />
        </div>
        <p className="text-3xl font-bold">KSH {pkg.amount.toLocaleString()}</p>
        <p className="text-sm opacity-75">10-day work period</p>
      </div>

      {/* Body */}
      <div className="p-6 space-y-4">
        {/* Earnings Summary */}
        <div className="bg-gray-50 dark:bg-gray-900/50 rounded-lg p-4 space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600 dark:text-gray-400">
              Daily Earning
            </span>
            <span className="font-bold text-gray-900 dark:text-white">
              KSH {pkg.dailyEarning}/day
            </span>
          </div>
          <div className="h-px bg-gray-200 dark:bg-gray-700"></div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600 dark:text-gray-400">
              Total Earnings
            </span>
            <span className="font-bold text-2xl text-green-600 dark:text-green-400">
              KSH {pkg.totalEarning}
            </span>
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-500 pt-2">
            Over 10-day period
          </p>
        </div>

        {/* Details */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
            <CheckCircle size={16} className="text-blue-600 flex-shrink-0" />
            <span>{pkg.taskCount}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
            <Clock size={16} className="text-orange-600 flex-shrink-0" />
            <span>{pkg.timePerDay}</span>
          </div>
          <div className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-300">
            <Zap size={16} className="text-yellow-600 flex-shrink-0 mt-0.5" />
            <span className="text-xs">{pkg.workType}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
            <Star size={16} className="text-purple-600 flex-shrink-0" />
            <span className="text-xs italic">{pkg.recommendation}</span>
          </div>
        </div>

        {/* Features List */}
        <div className="bg-blue-50 dark:bg-blue-900/10 rounded-lg p-3">
          <p className="text-xs font-bold text-gray-900 dark:text-white mb-2">
            What's Included:
          </p>
          <ul className="space-y-1">
            {pkg.features.map((feature, idx) => (
              <li
                key={idx}
                className="text-xs text-gray-700 dark:text-gray-400 flex items-start gap-2"
              >
                <span className="text-blue-600 dark:text-blue-400 font-bold">
                  •
                </span>
                <span>{feature}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* CTA Button */}
      <div className="px-6 pb-6">
        <button
          onClick={() => onActivate(pkg)}
          className={`w-full bg-gradient-to-r ${pkg.color} hover:shadow-lg text-white font-bold py-3 px-4 rounded-lg transition-all duration-300 group`}
        >
          Activate Package
        </button>
      </div>
    </div>
  );
}
