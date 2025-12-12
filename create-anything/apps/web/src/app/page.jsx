"use client";

import { useState, useEffect } from "react";
import {
  ArrowRight,
  Zap,
  Users,
  TrendingUp,
  Lock,
  CheckCircle,
  Star,
  Building2,
} from "lucide-react";
import ProfessionalHeader from "../components/ProfessionalHeader";

export default function HomePage() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    // Only run in browser environment
    if (typeof window === "undefined") return;

    const userPhone = localStorage.getItem("userPhone");
    setIsLoggedIn(!!userPhone);

    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleLogout = () => {
    if (typeof window === "undefined") return;
    localStorage.removeItem("userPhone");
    window.location.href = "/";
  };

  const features = [
    {
      icon: Zap,
      title: "Lightning Fast",
      description:
        "Complete tasks and earn money instantly with our optimized platform",
      gradient: "from-green-500 to-green-600",
    },
    {
      icon: Users,
      title: "Task Variety",
      description:
        "Choose from multiple task packages that match your skills and interests",
      gradient: "from-green-600 to-emerald-600",
    },
    {
      icon: TrendingUp,
      title: "Grow Your Skills",
      description:
        "Build experience and increase your earning potential with each completed task",
      gradient: "from-yellow-500 to-yellow-600",
    },
    {
      icon: Lock,
      title: "100% Secure",
      description:
        "Your work and payments are protected with industry-standard security",
      gradient: "from-green-600 to-green-700",
    },
  ];

  const steps = [
    {
      number: "1",
      title: "Create Account",
      description: "Sign up with your phone number in seconds",
    },
    {
      number: "2",
      title: "Complete Profile",
      description: "Fill in your details to start accepting tasks",
    },
    {
      number: "3",
      title: "Browse Tasks",
      description: "Choose from available task packages and start working",
    },
    {
      number: "4",
      title: "Get Paid",
      description: "Withdraw your earnings to M-Pesa anytime",
    },
  ];

  const stats = [
    { value: "487", label: "Active Users", suffix: "earning daily" },
    { value: "1,245", label: "Tasks Available", suffix: "to complete" },
    { value: "KSH 142K", label: "Paid Out", suffix: "to users" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-blue-50 to-white dark:from-[#0A0A0A] dark:via-[#1A1A2E] dark:to-[#0A0A0A]">
      <ProfessionalHeader isLoggedIn={isLoggedIn} onLogout={handleLogout} />

      {/* Hero Section */}
      <section className="relative overflow-hidden px-4 sm:px-6 lg:px-8 py-20 sm:py-32">
        {/* Animated Background Elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 dark:opacity-10 animate-pulse"></div>
          <div
            className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 dark:opacity-10 animate-pulse"
            style={{ animationDelay: "2s" }}
          ></div>
        </div>

        <div className="relative max-w-7xl mx-auto">
          <div className="text-center mb-12 sm:mb-16">
            {/* TaskPesa Logo */}
            <div className="mb-6 flex justify-center">
              <img
                src="https://ucarecdn.com/54eace67-de98-4fc0-a236-c955685359d5/-/format/auto/"
                alt="TaskPesa Logo"
                className="h-20 sm:h-24 object-contain"
              />
            </div>
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-green-600 via-emerald-600 to-green-600 mb-6 font-inter leading-tight">
              Earn Money. Simple. Fast. Secure.
            </h1>
            <p className="text-xl sm:text-2xl text-gray-600 dark:text-gray-300 mb-8 max-w-2xl mx-auto font-poppins">
              Complete flexible online tasks and get paid instantly. Choose from
              our curated task packages and work at your own pace. TaskPesa -
              Powered by Morggy Technologies.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
              {!isLoggedIn ? (
                <>
                  <a
                    href="/auth/signup"
                    className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-green-600 to-green-700 text-white font-bold py-4 px-8 rounded-xl hover:shadow-2xl hover:scale-105 transition-all duration-300 group text-lg"
                  >
                    Start Earning Now
                    <ArrowRight
                      size={24}
                      className="group-hover:translate-x-1 transition-transform"
                    />
                  </a>
                  <a
                    href="/partners"
                    className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-purple-600 to-purple-700 text-white font-bold py-4 px-8 rounded-xl hover:shadow-2xl hover:scale-105 transition-all duration-300 group text-lg border-2 border-purple-500"
                  >
                    <Building2 size={24} />
                    Become a Partner
                    <ArrowRight
                      size={24}
                      className="group-hover:translate-x-1 transition-transform"
                    />
                  </a>
                  <a
                    href="/auth/signin"
                    className="inline-flex items-center justify-center gap-2 bg-white dark:bg-[#1A1A1A] text-green-600 dark:text-white font-bold py-4 px-8 rounded-xl border-2 border-green-600 dark:border-green-500 hover:bg-green-50 dark:hover:bg-[#222222] transition-all duration-300 text-lg"
                  >
                    Sign In
                  </a>
                </>
              ) : (
                <>
                  <a
                    href="/dashboard"
                    className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-green-600 to-green-700 text-white font-bold py-4 px-8 rounded-xl hover:shadow-2xl hover:scale-105 transition-all duration-300 group text-lg"
                  >
                    Go to Dashboard
                    <ArrowRight
                      size={24}
                      className="group-hover:translate-x-1 transition-transform"
                    />
                  </a>
                  <a
                    href="/partners"
                    className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-purple-600 to-purple-700 text-white font-bold py-4 px-8 rounded-xl hover:shadow-2xl hover:scale-105 transition-all duration-300 group text-lg border-2 border-purple-500"
                  >
                    <Building2 size={24} />
                    Become a Partner
                    <ArrowRight
                      size={24}
                      className="group-hover:translate-x-1 transition-transform"
                    />
                  </a>
                </>
              )}
            </div>

            {/* Trust Badges */}
            <div className="flex flex-wrap items-center justify-center gap-6 text-sm text-gray-600 dark:text-gray-400">
              <div className="flex items-center gap-2">
                <CheckCircle size={18} className="text-green-500" />
                <span>SSL Encrypted</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle size={18} className="text-green-500" />
                <span>M-Pesa Verified</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle size={18} className="text-green-500" />
                <span>Instant Payouts</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-[#1A1A2E] dark:to-[#16213E]">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
            {stats.map((stat, idx) => (
              <div key={idx} className="text-center">
                <div className="text-4xl sm:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600 mb-2 font-inter">
                  {stat.value}
                </div>
                <div className="text-gray-600 dark:text-gray-400 font-medium">
                  {stat.label}
                </div>
                <div className="text-sm text-gray-500 dark:text-gray-500">
                  {stat.suffix}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 sm:py-32 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl sm:text-5xl font-bold text-gray-900 dark:text-white mb-4 font-inter">
              Why Choose TaskPesa?
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto font-poppins">
              A comprehensive platform designed to maximize your earning
              potential
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, idx) => {
              const Icon = feature.icon;
              return (
                <div
                  key={idx}
                  className="group bg-white dark:bg-[#1A1A1A] rounded-2xl border border-gray-200 dark:border-[#333333] p-8 hover:border-blue-500 dark:hover:border-blue-500 hover:shadow-xl transition-all duration-300 hover:-translate-y-2"
                >
                  <div
                    className={`w-14 h-14 bg-gradient-to-br ${feature.gradient} rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}
                  >
                    <Icon size={28} className="text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2 font-inter">
                    {feature.title}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20 sm:py-32 px-4 sm:px-6 lg:px-8 bg-gray-50 dark:bg-[#0F0F0F]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl sm:text-5xl font-bold text-gray-900 dark:text-white mb-4 font-inter">
              Get Started in 4 Simple Steps
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto font-poppins">
              Start earning money within minutes
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map((step, idx) => (
              <div key={idx} className="relative">
                <div className="flex flex-col items-center">
                  <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-purple-600 rounded-full flex items-center justify-center text-white text-2xl font-bold mb-4 font-inter shadow-lg">
                    {step.number}
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2 text-center font-inter">
                    {step.title}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 text-center text-sm">
                    {step.description}
                  </p>
                </div>
                {idx < steps.length - 1 && (
                  <div className="hidden lg:block absolute top-8 -right-3 w-6 h-1 bg-gradient-to-r from-blue-500 to-purple-500"></div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 sm:py-32 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-green-600 to-green-700 opacity-90 dark:opacity-80"></div>
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-white rounded-full mix-blend-multiply filter blur-3xl opacity-10"></div>
        </div>

        <div className="relative max-w-4xl mx-auto text-center">
          <h2 className="text-4xl sm:text-5xl font-bold text-white mb-6 font-inter">
            Ready to Start Earning?
          </h2>
          <p className="text-xl text-blue-100 mb-8 font-poppins">
            Join thousands of Kenyans who are already making money on TaskPesa
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            {!isLoggedIn ? (
              <>
                <a
                  href="/auth/signup"
                  className="inline-flex items-center justify-center gap-2 bg-white text-green-600 font-bold py-4 px-8 rounded-xl hover:shadow-2xl hover:scale-105 transition-all duration-300 group text-lg"
                >
                  Sign Up Free
                  <ArrowRight
                    size={24}
                    className="group-hover:translate-x-1 transition-transform"
                  />
                </a>
                <a
                  href="/auth/signin"
                  className="inline-flex items-center justify-center gap-2 border-2 border-white text-white font-bold py-4 px-8 rounded-xl hover:bg-white hover:text-green-600 transition-all duration-300 text-lg"
                >
                  Sign In
                </a>
              </>
            ) : (
              <a
                href="/dashboard"
                className="inline-flex items-center justify-center gap-2 bg-white text-green-600 font-bold py-4 px-8 rounded-xl hover:shadow-2xl hover:scale-105 transition-all duration-300 group text-lg"
              >
                Go to Dashboard
                <ArrowRight
                  size={24}
                  className="group-hover:translate-x-1 transition-transform"
                />
              </a>
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 dark:bg-[#0A0A0A] text-gray-400 py-12 px-4 sm:px-6 lg:px-8 border-t border-gray-800">
        <div className="max-w-7xl mx-auto">
          {/* Footer Top Section */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div>
              <img
                src="https://ucarecdn.com/54eace67-de98-4fc0-a236-c955685359d5/-/format/auto/"
                alt="TaskPesa Logo"
                className="h-12 object-contain mb-3 rounded-lg"
              />
              <p className="text-sm mb-2">
                <strong className="text-white">Built for Kenyans</strong>{" "}
                earning daily income through verified tasks
              </p>
              <p className="text-xs text-gray-500">
                Powered by Morggy Technologies
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-4">Platform</h4>
              <ul className="space-y-2 text-sm">
                <li>
                  <a
                    href="/dashboard"
                    className="hover:text-white transition-colors"
                  >
                    Dashboard
                  </a>
                </li>
                <li>
                  <a
                    href="/tasks"
                    className="hover:text-white transition-colors"
                  >
                    Available Tasks
                  </a>
                </li>
                <li>
                  <a
                    href="/leaderboards"
                    className="hover:text-white transition-colors"
                  >
                    Leaderboards
                  </a>
                </li>
                <li>
                  <a
                    href="/referrals"
                    className="hover:text-white transition-colors"
                  >
                    Referral Program
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-4">Support</h4>
              <ul className="space-y-2 text-sm">
                <li>
                  <a
                    href="/partners"
                    className="hover:text-white transition-colors"
                  >
                    Become a Partner
                  </a>
                </li>
                <li>
                  <a
                    href="/platform-rules"
                    className="hover:text-white transition-colors"
                  >
                    Platform Rules
                  </a>
                </li>
                <li>
                  <a
                    href="/privacy-policy"
                    className="hover:text-white transition-colors"
                  >
                    Privacy Policy
                  </a>
                </li>
                <li>
                  <a
                    href="/terms-of-service"
                    className="hover:text-white transition-colors"
                  >
                    Terms of Service
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    Contact Support
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-4">Contact</h4>
              <ul className="space-y-2 text-sm">
                <li>
                  <a
                    href="mailto:morggytechnologies@gmail.com"
                    className="hover:text-white transition-colors"
                  >
                    📧 morggytechnologies@gmail.com
                  </a>
                </li>
                <li>
                  <a
                    href="https://wa.me/254714042946"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white transition-colors"
                  >
                    💬 +254 714 042 946 (WhatsApp)
                  </a>
                </li>
                <li className="pt-2 border-t border-gray-700">
                  <p className="text-xs text-gray-500">
                    <strong>Reg:</strong> BN-AYSMKO9W
                  </p>
                </li>
              </ul>
            </div>
          </div>

          {/* Footer Bottom */}
          <div className="border-t border-gray-800 pt-8">
            <div className="text-center mb-4">
              <p className="text-xs text-gray-500 mb-2">
                © 2025 TaskPesa. All rights reserved.
              </p>
              <p className="text-xs text-gray-600">
                Registered under Business Number: <strong>BN-AYSMKO9W</strong>
              </p>
            </div>
            <p className="text-xs text-gray-600 text-center">
              TaskPesa is a verified earning platform for Kenyans. Work at your
              own pace, earn real money.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
