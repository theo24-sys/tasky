import { Zap } from "lucide-react";

export function PageHeader() {
  return (
    <div className="mb-12">
      <div className="flex items-center gap-4 mb-4">
        <div className="w-14 h-14 bg-gradient-to-br from-purple-600 to-purple-700 rounded-xl flex items-center justify-center">
          <Zap className="text-white" size={28} />
        </div>
        <div>
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white">
            Work Packages
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Choose your earning tier • 10-day work cycles
          </p>
        </div>
      </div>
    </div>
  );
}
