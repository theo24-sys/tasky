"use client";

import { useState, useEffect } from "react";
import {
  Loader,
  AlertCircle,
  CheckCircle,
  Key,
  Copy,
  Eye,
  EyeOff,
  ArrowRight,
} from "lucide-react";
import ProfessionalHeader from "@/components/ProfessionalHeader";

export default function SetupTokenPage() {
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(null);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [showToken, setShowToken] = useState(false);

  useEffect(() => {
    loadToken();
  }, []);

  const loadToken = async () => {
    try {
      const response = await fetch("/api/admin/get-setup-token");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to get setup token");
      }

      setToken(data.token);
    } catch (err) {
      console.error("Error loading token:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(token);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 dark:from-[#0A0A0A] dark:via-[#1A1A2E] dark:to-[#0A0A0A]">
      <ProfessionalHeader isLoggedIn={false} onLogout={() => {}} />

      <div className="flex items-center justify-center px-4 sm:px-6 lg:px-8 py-12 min-h-[calc(100vh-64px)]">
        <div className="w-full max-w-2xl">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-br from-purple-600 to-pink-600 rounded-2xl flex items-center justify-center mb-4 mx-auto">
              <Key className="text-white" size={32} />
            </div>
            <h1 className="text-4xl font-bold text-white mb-3 font-inter">
              Admin Setup Token
            </h1>
            <p className="text-gray-300 max-w-2xl mx-auto">
              Your ADMIN_SETUP_TOKEN from environment variables
            </p>
          </div>

          {/* Main Card */}
          <div className="bg-gray-800/90 backdrop-blur-xl rounded-2xl border border-gray-700 shadow-2xl p-8">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <Loader className="animate-spin text-purple-400" size={40} />
              </div>
            ) : error ? (
              <>
                {/* Error State */}
                <div className="mb-6 p-4 bg-red-500/20 border border-red-500/50 rounded-lg flex items-start gap-3">
                  <AlertCircle
                    className="text-red-400 flex-shrink-0 mt-0.5"
                    size={20}
                  />
                  <div className="flex-1">
                    <p className="text-red-300 text-sm font-semibold mb-1">
                      Token Not Found
                    </p>
                    <p className="text-red-300 text-sm">{error}</p>
                  </div>
                </div>

                {/* Instructions */}
                <div className="bg-gray-900/50 rounded-lg p-6 border border-gray-700">
                  <h3 className="text-white font-bold mb-4 flex items-center gap-2">
                    <Key size={20} />
                    How to Set Your Token
                  </h3>
                  <ol className="space-y-3 text-gray-300 text-sm">
                    <li className="flex gap-3">
                      <span className="bg-purple-600 text-white w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold">
                        1
                      </span>
                      <span>
                        In your project settings, add a new environment variable
                      </span>
                    </li>
                    <li className="flex gap-3">
                      <span className="bg-purple-600 text-white w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold">
                        2
                      </span>
                      <span>
                        Name it:{" "}
                        <code className="bg-gray-800 px-2 py-1 rounded font-mono text-purple-400">
                          ADMIN_SETUP_TOKEN
                        </code>
                      </span>
                    </li>
                    <li className="flex gap-3">
                      <span className="bg-purple-600 text-white w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold">
                        3
                      </span>
                      <span>
                        Set the value to any secure string (e.g.,{" "}
                        <code className="bg-gray-800 px-2 py-1 rounded font-mono text-purple-400">
                          my-secret-token-123
                        </code>
                        )
                      </span>
                    </li>
                    <li className="flex gap-3">
                      <span className="bg-purple-600 text-white w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold">
                        4
                      </span>
                      <span>Save and refresh this page</span>
                    </li>
                  </ol>
                </div>
              </>
            ) : (
              <>
                {/* Success State */}
                <div className="mb-6 p-4 bg-green-500/20 border border-green-500/50 rounded-lg flex items-start gap-3">
                  <CheckCircle
                    className="text-green-400 flex-shrink-0 mt-0.5"
                    size={20}
                  />
                  <p className="text-green-300 text-sm font-semibold">
                    Token found! Use this to create admin accounts.
                  </p>
                </div>

                {/* Token Display */}
                <div className="bg-gray-900/80 border border-purple-500/30 rounded-lg p-6 mb-6">
                  <div className="flex items-center justify-between mb-3">
                    <label className="text-sm font-semibold text-gray-300">
                      Your Setup Token
                    </label>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setShowToken(!showToken)}
                        className="text-gray-400 hover:text-white transition-colors p-2 hover:bg-gray-700 rounded"
                        title={showToken ? "Hide token" : "Show token"}
                      >
                        {showToken ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                      <button
                        onClick={copyToClipboard}
                        className="text-gray-400 hover:text-white transition-colors p-2 hover:bg-gray-700 rounded"
                        title="Copy to clipboard"
                      >
                        <Copy size={18} />
                      </button>
                    </div>
                  </div>

                  <div className="bg-gray-800 rounded-lg px-4 py-3 border border-gray-700">
                    <code className="text-purple-400 font-mono text-sm break-all">
                      {showToken ? token : "•".repeat(token.length)}
                    </code>
                  </div>

                  {copied && (
                    <p className="text-green-400 text-xs mt-2 flex items-center gap-1">
                      <CheckCircle size={14} />
                      Copied to clipboard!
                    </p>
                  )}
                </div>

                {/* Next Steps */}
                <div className="bg-gray-900/50 rounded-lg p-6 border border-gray-700 mb-6">
                  <h3 className="text-white font-bold mb-4">
                    What to do next:
                  </h3>
                  <div className="space-y-3">
                    <div className="flex items-start gap-3">
                      <span className="bg-purple-600 text-white w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold mt-0.5">
                        1
                      </span>
                      <div>
                        <p className="text-gray-200 font-semibold mb-1">
                          Copy your token
                        </p>
                        <p className="text-gray-400 text-sm">
                          Click the copy button above to copy the token
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <span className="bg-purple-600 text-white w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold mt-0.5">
                        2
                      </span>
                      <div>
                        <p className="text-gray-200 font-semibold mb-1">
                          Go to Seed Accounts page
                        </p>
                        <p className="text-gray-400 text-sm">
                          Visit /admin/seed-accounts and paste your token
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <span className="bg-purple-600 text-white w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold mt-0.5">
                        3
                      </span>
                      <div>
                        <p className="text-gray-200 font-semibold mb-1">
                          Create admin accounts
                        </p>
                        <p className="text-gray-400 text-sm">
                          Click "Seed Test Accounts" to create admins
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Action Button */}
                <a
                  href="/admin/seed-accounts"
                  className="flex items-center justify-center gap-2 w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-bold py-3 px-4 rounded-lg transition-all duration-300"
                >
                  Continue to Seed Accounts
                  <ArrowRight size={20} />
                </a>
              </>
            )}
          </div>

          {/* Back Link */}
          <div className="text-center mt-6">
            <a
              href="/"
              className="text-gray-400 hover:text-white font-medium transition-colors"
            >
              ← Back to Home
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
