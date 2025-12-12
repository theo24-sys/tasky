"use client";

import {
  AlertCircle,
  Users,
  Calendar,
  CheckCircle,
  DollarSign,
  Repeat,
  Zap,
  ShieldAlert,
} from "lucide-react";
import ProfessionalHeader from "@/components/ProfessionalHeader";

export default function PlatformRulesPage() {
  const rules = [
    {
      icon: Users,
      title: "One Account Per User",
      severity: "Critical",
      description:
        "Each person can only have one active account. Multiple accounts will result in immediate suspension.",
      color: "red",
    },
    {
      icon: Calendar,
      title: "Withdrawals on Fridays",
      severity: "Important",
      description:
        "All withdrawals are processed only on Fridays. Other days are blocked for system maintenance and security.",
      color: "amber",
    },
    {
      icon: CheckCircle,
      title: "Tasks Must Be Completed Correctly",
      severity: "Critical",
      description:
        "Fake or incomplete submissions will result in account suspension. Admin reviews all task proofs.",
      color: "red",
    },
    {
      icon: DollarSign,
      title: "Non-Refundable Commissions",
      severity: "Notice",
      description:
        "All commissions and platform fees are auto-deducted and non-refundable. Reviewed in your transaction history.",
      color: "blue",
    },
    {
      icon: Repeat,
      title: "Withdraw Before Re-Depositing",
      severity: "Important",
      description:
        "You must withdraw your balance before making a new deposit. This prevents balance confusion.",
      color: "amber",
    },
    {
      icon: Users,
      title: "Genuine Referrals Only",
      severity: "Critical",
      description:
        "Referral bonuses are paid only for genuine users. Fake referrals result in bonus cancellation and account ban.",
      color: "red",
    },
    {
      icon: ShieldAlert,
      title: "Zero Tolerance for Fraud",
      severity: "Critical",
      description:
        "Any fraud, manipulation, or multiple accounts result in permanent ban and possible legal action.",
      color: "red",
    },
    {
      icon: Zap,
      title: "Admin Rate Changes",
      severity: "Notice",
      description:
        "Morggy Technologies reserves the right to update task rates or commissions at any time with notice.",
      color: "blue",
    },
  ];

  const getSeverityColor = (color) => {
    const colors = {
      red: "border-l-4 border-red-500 bg-red-50 dark:bg-red-900/10",
      amber: "border-l-4 border-amber-500 bg-amber-50 dark:bg-amber-900/10",
      blue: "border-l-4 border-blue-500 bg-blue-50 dark:bg-blue-900/10",
    };
    return colors[color] || colors.blue;
  };

  const getSeverityBadge = (severity) => {
    const badges = {
      Critical: "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400",
      Important:
        "bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400",
      Notice:
        "bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400",
    };
    return badges[severity] || badges.Notice;
  };

  const handleLogout = () => {
    localStorage.removeItem("userPhone");
    window.location.href = "/";
  };

  const isLoggedIn =
    typeof window !== "undefined" && !!localStorage.getItem("userPhone");

  return (
    <div className="min-h-screen bg-white dark:bg-[#0A0A0A]">
      <ProfessionalHeader isLoggedIn={isLoggedIn} onLogout={handleLogout} />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 dark:text-white mb-4">
            Platform Rules & Regulations
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-400">
            These guidelines ensure a fair, secure, and trustworthy platform for
            all users. Violation of any rule may result in account suspension or
            permanent ban.
          </p>
        </div>

        {/* Rules Grid */}
        <div className="space-y-6 mb-12">
          {rules.map((rule, idx) => {
            const Icon = rule.icon;
            return (
              <div
                key={idx}
                className={`p-6 rounded-lg ${getSeverityColor(rule.color)}`}
              >
                <div className="flex items-start gap-4">
                  <Icon
                    size={24}
                    className="text-gray-700 dark:text-gray-300 flex-shrink-0 mt-1"
                  />
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                        {rule.title}
                      </h3>
                      <span
                        className={`text-xs font-semibold px-2.5 py-1 rounded ${getSeverityBadge(rule.severity)}`}
                      >
                        {rule.severity}
                      </span>
                    </div>
                    <p className="text-gray-700 dark:text-gray-300">
                      {rule.description}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Your Compliance Section */}
        <div className="bg-blue-50 dark:bg-blue-900/10 border border-blue-200 dark:border-blue-800 rounded-lg p-8 mb-12">
          <div className="flex items-start gap-4">
            <AlertCircle
              size={24}
              className="text-blue-600 dark:text-blue-400 flex-shrink-0 mt-1"
            />
            <div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                Your Compliance
              </h2>
              <p className="text-gray-700 dark:text-gray-300 mb-4">
                By using TaskPesa, you agree to:
              </p>
              <ul className="space-y-2 text-gray-700 dark:text-gray-300">
                <li className="flex items-start gap-2">
                  <CheckCircle
                    size={20}
                    className="text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5"
                  />
                  <span>Comply with all platform rules and regulations</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle
                    size={20}
                    className="text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5"
                  />
                  <span>
                    Not engage in any fraudulent or manipulative activities
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle
                    size={20}
                    className="text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5"
                  />
                  <span>Maintain only one active account</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle
                    size={20}
                    className="text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5"
                  />
                  <span>
                    Accept all admin decisions regarding task verification and
                    disputes
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Contact Section */}
        <div className="bg-gray-50 dark:bg-gray-900/50 rounded-lg p-8 text-center">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            Questions About Our Rules?
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Contact our support team for clarification on any rules or
            guidelines.
          </p>
          <div className="space-y-2">
            <a
              href="mailto:morggytechnologies@gmail.com"
              className="inline-block text-blue-600 dark:text-blue-400 hover:underline"
            >
              📧 morggytechnologies@gmail.com
            </a>
            <br />
            <a
              href="https://wa.me/254714042946"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block text-blue-600 dark:text-blue-400 hover:underline"
            >
              💬 +254 714 042 946 (WhatsApp)
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
