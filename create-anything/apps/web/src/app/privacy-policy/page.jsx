"use client";

import { Shield, Lock, Share2, Eye, Trash2, AlertCircle } from "lucide-react";
import ProfessionalHeader from "@/components/ProfessionalHeader";

export default function PrivacyPolicyPage() {
  const handleLogout = () => {
    localStorage.removeItem("userPhone");
    window.location.href = "/";
  };

  const isLoggedIn =
    typeof window !== "undefined" && !!localStorage.getItem("userPhone");

  const sections = [
    {
      icon: Eye,
      title: "1. Information We Collect",
      items: [
        "Phone number (for M-Pesa payments)",
        "Email address (for account and communications)",
        "Transaction history (deposits, withdrawals, earnings)",
        "Task completion records and submission proofs",
        "IP address and device information (for security)",
        "Referral data and bonus history",
      ],
    },
    {
      icon: Share2,
      title: "2. How We Use Your Data",
      items: [
        "Processing payments and withdrawals via M-Pesa",
        "Managing your account and earnings",
        "Verifying task completion",
        "Preventing fraud and duplicate accounts",
        "Improving platform features and user experience",
        "Communicating important updates and support responses",
      ],
    },
    {
      icon: Lock,
      title: "3. Data Security",
      items: [
        "Encrypted data transmission (HTTPS/SSL)",
        "Secure database storage with access controls",
        "Regular security audits and updates",
        "Restricted employee access to personal data",
        "No sharing of data with unauthorized third parties",
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-white dark:bg-[#0A0A0A]">
      <ProfessionalHeader isLoggedIn={isLoggedIn} onLogout={handleLogout} />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 dark:text-white mb-4">
            Privacy Policy
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-400">
            Last updated: November 2024
          </p>
        </div>

        {/* Sections */}
        <div className="space-y-8 mb-12">
          {sections.map((section, idx) => {
            const Icon = section.icon;
            return (
              <div
                key={idx}
                className="bg-gray-50 dark:bg-gray-900/50 rounded-lg p-8"
              >
                <div className="flex items-start gap-4 mb-4">
                  <Icon
                    size={28}
                    className="text-blue-600 dark:text-blue-400 flex-shrink-0 mt-1"
                  />
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                    {section.title}
                  </h2>
                </div>
                <ul className="space-y-3 ml-12">
                  {section.items.map((item, itemIdx) => (
                    <li
                      key={itemIdx}
                      className="flex items-start gap-2 text-gray-700 dark:text-gray-300"
                    >
                      <span className="text-blue-600 dark:text-blue-400 font-bold mt-0.5">
                        •
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>

        {/* Data Sharing */}
        <div className="bg-blue-50 dark:bg-blue-900/10 border border-blue-200 dark:border-blue-800 rounded-lg p-8 mb-8">
          <div className="flex items-start gap-4 mb-4">
            <Share2
              size={28}
              className="text-blue-600 dark:text-blue-400 flex-shrink-0"
            />
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              4. Data Sharing
            </h2>
          </div>
          <p className="text-gray-700 dark:text-gray-300 mb-4">
            Your information is NOT publicly shared. We only share data with:
          </p>
          <ul className="space-y-2 ml-12 text-gray-700 dark:text-gray-300">
            <li className="flex items-start gap-2">
              <span className="text-blue-600 dark:text-blue-400 font-bold mt-0.5">
                •
              </span>
              <span>
                <strong>Safaricom/M-Pesa</strong> for payment processing
                (essential)
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-600 dark:text-blue-400 font-bold mt-0.5">
                •
              </span>
              <span>
                <strong>Our admin team</strong> for task verification and
                account management
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-600 dark:text-blue-400 font-bold mt-0.5">
                •
              </span>
              <span>
                <strong>Legal authorities</strong> if required by law
              </span>
            </li>
          </ul>
        </div>

        {/* Your Rights */}
        <div className="bg-green-50 dark:bg-green-900/10 border border-green-200 dark:border-green-800 rounded-lg p-8 mb-8">
          <div className="flex items-start gap-4 mb-4">
            <Shield
              size={28}
              className="text-green-600 dark:text-green-400 flex-shrink-0"
            />
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              5. Your Rights
            </h2>
          </div>
          <p className="text-gray-700 dark:text-gray-300 mb-4">
            You have the right to:
          </p>
          <ul className="space-y-2 ml-12 text-gray-700 dark:text-gray-300">
            <li className="flex items-start gap-2">
              <span className="text-green-600 dark:text-green-400 font-bold mt-0.5">
                ✓
              </span>
              <span>Access your personal data anytime</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-green-600 dark:text-green-400 font-bold mt-0.5">
                ✓
              </span>
              <span>Request a data export in readable format</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-green-600 dark:text-green-400 font-bold mt-0.5">
                ✓
              </span>
              <span>Update or correct your information</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-green-600 dark:text-green-400 font-bold mt-0.5">
                ✓
              </span>
              <span>
                Delete your account (subject to 90-day retention for compliance)
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-green-600 dark:text-green-400 font-bold mt-0.5">
                ✓
              </span>
              <span>Opt-out of marketing communications</span>
            </li>
          </ul>
        </div>

        {/* Misuse & Termination */}
        <div className="bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-800 rounded-lg p-8 mb-8">
          <div className="flex items-start gap-4 mb-4">
            <AlertCircle
              size={28}
              className="text-red-600 dark:text-red-400 flex-shrink-0"
            />
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              6. Misuse & Account Termination
            </h2>
          </div>
          <p className="text-gray-700 dark:text-gray-300 mb-4">
            We reserve the right to terminate accounts and delete data if we
            detect:
          </p>
          <ul className="space-y-2 ml-12 text-gray-700 dark:text-gray-300">
            <li className="flex items-start gap-2">
              <span className="text-red-600 dark:text-red-400 font-bold mt-0.5">
                •
              </span>
              <span>Fraudulent activity or fake submissions</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-red-600 dark:text-red-400 font-bold mt-0.5">
                •
              </span>
              <span>Multiple accounts from the same person</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-red-600 dark:text-red-400 font-bold mt-0.5">
                •
              </span>
              <span>Violation of platform rules</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-red-600 dark:text-red-400 font-bold mt-0.5">
                •
              </span>
              <span>Abusive behavior or harassment</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-red-600 dark:text-red-400 font-bold mt-0.5">
                •
              </span>
              <span>Unauthorized access attempts</span>
            </li>
          </ul>
        </div>

        {/* Contact Section */}
        <div className="bg-gray-50 dark:bg-gray-900/50 rounded-lg p-8 text-center">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            7. Contact Us
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            For privacy concerns or data requests, contact:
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
          </div>
        </div>
      </div>
    </div>
  );
}
