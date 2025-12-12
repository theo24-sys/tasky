"use client";

import {
  AlertCircle,
  CheckCircle,
  AlertTriangle,
  DollarSign,
} from "lucide-react";
import ProfessionalHeader from "@/components/ProfessionalHeader";

export default function TermsOfServicePage() {
  const handleLogout = () => {
    localStorage.removeItem("userPhone");
    window.location.href = "/";
  };

  const isLoggedIn =
    typeof window !== "undefined" && !!localStorage.getItem("userPhone");

  const packages = [
    {
      amount: "KES 100",
      tasks: "2 tasks/day",
      earnings: "KES 18/day",
      total: "KES 180",
    },
    {
      amount: "KES 250",
      tasks: "3 tasks/day",
      earnings: "KES 45/day",
      total: "KES 450",
    },
    {
      amount: "KES 500",
      tasks: "4 tasks/day",
      earnings: "KES 90/day",
      total: "KES 900",
    },
    {
      amount: "KES 1,000",
      tasks: "5 tasks/day",
      earnings: "KES 180/day",
      total: "KES 1,800",
    },
  ];

  return (
    <div className="min-h-screen bg-white dark:bg-[#0A0A0A]">
      <ProfessionalHeader isLoggedIn={isLoggedIn} onLogout={handleLogout} />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 dark:text-white mb-4">
            Terms of Service
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-400">
            Last updated: November 2024
          </p>
        </div>

        {/* Acceptance of Terms */}
        <div className="bg-blue-50 dark:bg-blue-900/10 border border-blue-200 dark:border-blue-800 rounded-lg p-8 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">
            1. Acceptance of Terms
          </h2>
          <p className="text-gray-700 dark:text-gray-300">
            By accessing and using TaskPesa, you accept and agree to be bound by
            the terms and provision of this agreement. If you do not agree to
            abide by the above, please do not use this service.
          </p>
        </div>

        {/* User Eligibility */}
        <div className="bg-gray-50 dark:bg-gray-900/50 rounded-lg p-8 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            2. User Eligibility
          </h2>
          <p className="text-gray-700 dark:text-gray-300 mb-4">
            To use TaskPesa, you must:
          </p>
          <ul className="space-y-2 ml-12 text-gray-700 dark:text-gray-300">
            <li className="flex items-start gap-2">
              <CheckCircle
                size={20}
                className="text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5"
              />
              <span>Be at least 18 years old</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle
                size={20}
                className="text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5"
              />
              <span>Be a resident of Kenya</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle
                size={20}
                className="text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5"
              />
              <span>Have a valid M-Pesa account for payments</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle
                size={20}
                className="text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5"
              />
              <span>Provide accurate and truthful information</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle
                size={20}
                className="text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5"
              />
              <span>
                Not be a competitor or related to Morggy Technologies management
              </span>
            </li>
          </ul>
        </div>

        {/* Earnings Disclaimer */}
        <div className="bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-800 rounded-lg p-8 mb-8">
          <div className="flex items-start gap-4">
            <AlertTriangle
              size={28}
              className="text-amber-600 dark:text-amber-400 flex-shrink-0"
            />
            <div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                3. Earnings Disclaimer
              </h2>
              <p className="text-gray-700 dark:text-gray-300 mb-3">
                <strong>Important Notice:</strong>
              </p>
              <ul className="space-y-2 text-gray-700 dark:text-gray-300">
                <li className="flex items-start gap-2">
                  <span className="text-amber-600 dark:text-amber-400 font-bold mt-0.5">
                    •
                  </span>
                  <span>
                    TaskPesa does NOT guarantee fixed returns or income
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-amber-600 dark:text-amber-400 font-bold mt-0.5">
                    •
                  </span>
                  <span>
                    All earnings are based on task completion and participation
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-amber-600 dark:text-amber-400 font-bold mt-0.5">
                    •
                  </span>
                  <span>
                    Your income depends on task availability and quality of work
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-amber-600 dark:text-amber-400 font-bold mt-0.5">
                    •
                  </span>
                  <span>
                    Platform reserves the right to adjust task rates or task
                    availability
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-amber-600 dark:text-amber-400 font-bold mt-0.5">
                    •
                  </span>
                  <span>
                    Previous earnings do not guarantee future earnings
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Packages */}
        <div className="bg-gray-50 dark:bg-gray-900/50 rounded-lg p-8 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
            6. Packages & Activation
          </h2>
          <p className="text-gray-700 dark:text-gray-300 mb-6">
            Task packages are 10-day validity periods:
          </p>
          <div className="space-y-3 mb-6">
            {packages.map((pkg, idx) => (
              <div
                key={idx}
                className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <div>
                    <p className="font-bold text-gray-900 dark:text-white">
                      {pkg.amount}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {pkg.tasks} • {pkg.earnings} earnings/day
                    </p>
                  </div>
                  <p className="text-lg font-bold text-green-600 dark:text-green-400">
                    {pkg.total} total
                  </p>
                </div>
              </div>
            ))}
          </div>
          <div className="bg-blue-50 dark:bg-blue-900/10 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
            <p className="text-sm text-gray-700 dark:text-gray-300 mb-2">
              <strong>Activation:</strong> Each package activation is via M-Pesa
              Till Number: <strong>4567052</strong>
            </p>
            <p className="text-sm text-gray-700 dark:text-gray-300">
              <strong>Renewal:</strong> After 10 days, you must activate a new
              package to continue earning
            </p>
          </div>
        </div>

        {/* Payments & Withdrawals */}
        <div className="bg-gray-50 dark:bg-gray-900/50 rounded-lg p-8 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            7. Payments & Withdrawals
          </h2>

          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
              Payment Terms:
            </h3>
            <ul className="space-y-2 ml-6 text-gray-700 dark:text-gray-300">
              <li className="flex items-start gap-2">
                <span className="text-blue-600 dark:text-blue-400 font-bold mt-0.5">
                  •
                </span>
                <span>All payments are processed via M-Pesa only</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-600 dark:text-blue-400 font-bold mt-0.5">
                  •
                </span>
                <span>Withdrawals are processed only on Fridays</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-600 dark:text-blue-400 font-bold mt-0.5">
                  •
                </span>
                <span>Minimum withdrawal: KES 750</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-600 dark:text-blue-400 font-bold mt-0.5">
                  •
                </span>
                <span>Maximum per day: KES 10,000</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-600 dark:text-blue-400 font-bold mt-0.5">
                  •
                </span>
                <span>Standard processing fees apply to all withdrawals</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-600 dark:text-blue-400 font-bold mt-0.5">
                  •
                </span>
                <span>Processing time: 24-48 hours after approval</span>
              </li>
            </ul>
          </div>

          <div className="bg-blue-50 dark:bg-blue-900/10 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
            <p className="text-sm text-gray-700 dark:text-gray-300">
              <strong>Note:</strong> All processing fees are automatically
              calculated and deducted at the time of withdrawal. The amount you
              receive will reflect standard industry processing fees.
            </p>
          </div>
        </div>

        {/* Prohibited Activities */}
        <div className="bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-800 rounded-lg p-8 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            8. Prohibited Activities
          </h2>
          <p className="text-gray-700 dark:text-gray-300 mb-4">
            You are strictly prohibited from:
          </p>
          <ul className="space-y-2 ml-6 text-gray-700 dark:text-gray-300">
            <li className="flex items-start gap-2">
              <span className="text-red-600 dark:text-red-400 font-bold mt-0.5">
                ✗
              </span>
              <span>Creating multiple accounts</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-red-600 dark:text-red-400 font-bold mt-0.5">
                ✗
              </span>
              <span>Using fake or stolen information</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-red-600 dark:text-red-400 font-bold mt-0.5">
                ✗
              </span>
              <span>Submitting fraudulent task completions</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-red-600 dark:text-red-400 font-bold mt-0.5">
                ✗
              </span>
              <span>Hacking or attempting unauthorized access</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-red-600 dark:text-red-400 font-bold mt-0.5">
                ✗
              </span>
              <span>Sharing your account with others</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-red-600 dark:text-red-400 font-bold mt-0.5">
                ✗
              </span>
              <span>Using bots or automation tools</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-red-600 dark:text-red-400 font-bold mt-0.5">
                ✗
              </span>
              <span>Harassing other users or staff</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-red-600 dark:text-red-400 font-bold mt-0.5">
                ✗
              </span>
              <span>Scraping or copying platform content</span>
            </li>
          </ul>
        </div>

        {/* Limitation of Liability */}
        <div className="bg-gray-50 dark:bg-gray-900/50 rounded-lg p-8 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            10. Limitation of Liability
          </h2>

          <div className="space-y-4 text-gray-700 dark:text-gray-300">
            <p>
              TaskPesa is provided "as is" without warranties of any kind,
              either express or implied. While we strive to maintain a reliable
              platform, we cannot guarantee uninterrupted or error-free service.
            </p>

            <div className="bg-blue-50 dark:bg-blue-900/10 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
              <h3 className="font-bold text-gray-900 dark:text-white mb-3">
                Platform Availability & Technical Issues:
              </h3>
              <ul className="space-y-2">
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 dark:text-blue-400 font-bold mt-0.5">
                    •
                  </span>
                  <span>
                    <strong>Service Interruptions:</strong> We are not liable
                    for temporary service disruptions, scheduled maintenance, or
                    technical issues beyond our control.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 dark:text-blue-400 font-bold mt-0.5">
                    •
                  </span>
                  <span>
                    <strong>Notification Requirement:</strong> TaskPesa will
                    provide at least <strong>48 hours advance notice</strong>
                    for any planned maintenance or known technical issues that
                    may affect earnings or withdrawals.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 dark:text-blue-400 font-bold mt-0.5">
                    •
                  </span>
                  <span>
                    <strong>Emergency Fixes:</strong> In cases of critical
                    security issues or system failures, notice may be provided
                    immediately after the issue is detected.
                  </span>
                </li>
              </ul>
            </div>

            <div className="bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-800 rounded-lg p-4">
              <h3 className="font-bold text-gray-900 dark:text-white mb-3">
                Platform Closure or Permanent Discontinuation:
              </h3>
              <ul className="space-y-2">
                <li className="flex items-start gap-2">
                  <span className="text-amber-600 dark:text-amber-400 font-bold mt-0.5">
                    •
                  </span>
                  <span>
                    <strong>90-Day Notice:</strong> In the unlikely event that
                    TaskPesa must permanently close or discontinue operations,
                    we will provide a minimum of{" "}
                    <strong>90 days advance notice</strong>
                    to all active users.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-amber-600 dark:text-amber-400 font-bold mt-0.5">
                    •
                  </span>
                  <span>
                    <strong>Withdrawal Deadline:</strong> During the 90-day
                    closure period, users will have
                    <strong>
                      {" "}
                      at least 60 days to withdraw all earned balances
                    </strong>{" "}
                    before the final shutdown date.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-amber-600 dark:text-amber-400 font-bold mt-0.5">
                    •
                  </span>
                  <span>
                    <strong>Balance Protection:</strong> All pending earnings
                    will be processed and made available for withdrawal during
                    the closure period.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-amber-600 dark:text-amber-400 font-bold mt-0.5">
                    •
                  </span>
                  <span>
                    <strong>Multiple Channels:</strong> Closure notices will be
                    sent via SMS, email, in-app notifications, and posted
                    prominently on the website.
                  </span>
                </li>
              </ul>
            </div>

            <div className="bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-800 rounded-lg p-4">
              <h3 className="font-bold text-gray-900 dark:text-white mb-3">
                Exclusions & Limitations:
              </h3>
              <p className="mb-2">TaskPesa is not liable for:</p>
              <ul className="space-y-2">
                <li className="flex items-start gap-2">
                  <span className="text-red-600 dark:text-red-400 font-bold mt-0.5">
                    ✗
                  </span>
                  <span>
                    Lost earnings due to user error, missed deadlines, or
                    failure to complete tasks correctly
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-red-600 dark:text-red-400 font-bold mt-0.5">
                    ✗
                  </span>
                  <span>
                    M-Pesa transaction failures, delays, or fees charged by
                    Safaricom
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-red-600 dark:text-red-400 font-bold mt-0.5">
                    ✗
                  </span>
                  <span>
                    Internet connectivity issues or device compatibility
                    problems
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-red-600 dark:text-red-400 font-bold mt-0.5">
                    ✗
                  </span>
                  <span>
                    Losses incurred due to account suspension for policy
                    violations
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-red-600 dark:text-red-400 font-bold mt-0.5">
                    ✗
                  </span>
                  <span>
                    Changes in task availability, pricing, or commission rates
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-red-600 dark:text-red-400 font-bold mt-0.5">
                    ✗
                  </span>
                  <span>
                    Force majeure events (natural disasters, government actions,
                    pandemics, etc.)
                  </span>
                </li>
              </ul>
            </div>

            <div className="bg-green-50 dark:bg-green-900/10 border border-green-200 dark:border-green-800 rounded-lg p-4">
              <h3 className="font-bold text-gray-900 dark:text-white mb-2">
                User Responsibilities:
              </h3>
              <p className="text-sm">
                Users are responsible for backing up their account information,
                keeping track of earnings, and withdrawing funds regularly.
                TaskPesa recommends withdrawing earnings at least once per
                month.
              </p>
            </div>

            <p className="pt-4 font-semibold text-gray-900 dark:text-white">
              Maximum Liability: In any case, TaskPesa's total liability shall
              not exceed the total amount of fees or commissions you have paid
              to the platform in the 90 days preceding the claim.
            </p>

            <p className="text-sm italic pt-2">
              By using TaskPesa, you acknowledge that you understand and accept
              these limitations. Use the platform at your own risk.
            </p>
          </div>
        </div>

        {/* Contact & Support */}
        <div className="bg-blue-50 dark:bg-blue-900/10 border border-blue-200 dark:border-blue-800 rounded-lg p-8 text-center">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            12. Contact & Support
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            For questions or support, contact:
          </p>
          <div className="space-y-3">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                Email
              </p>
              <a
                href="mailto:morggytechnologies@gmail.com"
                className="text-blue-600 dark:text-blue-400 hover:underline font-semibold"
              >
                morggytechnologies@gmail.com
              </a>
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                WhatsApp
              </p>
              <a
                href="https://wa.me/254714042946"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 dark:text-blue-400 hover:underline font-semibold"
              >
                +254 714 042 946
              </a>
            </div>
            <div className="pt-3 border-t border-blue-200 dark:border-blue-800">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                <strong>Registration Number:</strong> BN-AYSMKO9W
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
