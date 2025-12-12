"use client";

import { useState } from "react";
import {
  Menu,
  X,
  Bell,
  LogOut,
  User,
  Settings,
  ChevronDown,
} from "lucide-react";

export default function ProfessionalHeader({
  user,
  isLoggedIn,
  onLogout,
  userRole = "user",
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

  return (
    <header className="bg-white dark:bg-[#0F0F0F] border-b border-gray-200 dark:border-[#222222] sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Brand */}
          <div className="flex items-center gap-3">
            <img
              src="https://ucarecdn.com/54eace67-de98-4fc0-a236-c955685359d5/-/format/auto/"
              alt="TaskPesa Logo"
              className="h-8 sm:h-10 object-contain rounded-lg"
            />
            <div>
              <h1 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white font-inter">
                TaskPesa
              </h1>
              <p className="text-xs text-gray-500 dark:text-gray-400 font-poppins">
                {userRole === "admin" ? "Admin Panel" : "Earn More"}
              </p>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-6">
            {isLoggedIn && user && (
              <>
                <a
                  href={
                    userRole === "admin" ? "/admin/dashboard" : "/dashboard"
                  }
                  className="text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 font-medium text-sm transition-colors"
                >
                  Dashboard
                </a>
                {userRole !== "admin" && (
                  <>
                    <a
                      href="/tasks"
                      className="text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 font-medium text-sm transition-colors"
                    >
                      Tasks
                    </a>
                    <a
                      href="/referrals"
                      className="text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 font-medium text-sm transition-colors"
                    >
                      Referrals
                    </a>
                    <a
                      href="/withdraw"
                      className="text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 font-medium text-sm transition-colors"
                    >
                      Withdraw
                    </a>
                  </>
                )}
              </>
            )}
          </nav>

          {/* Right Side */}
          <div className="flex items-center gap-4">
            {isLoggedIn && user && (
              <>
                {/* Notification Icon */}
                <button className="relative w-10 h-10 rounded-lg bg-gray-100 dark:bg-[#1A1A1A] hover:bg-gray-200 dark:hover:bg-[#222222] flex items-center justify-center transition-colors">
                  <Bell
                    size={20}
                    className="text-gray-700 dark:text-gray-300"
                  />
                  <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full"></span>
                </button>

                {/* Profile Dropdown */}
                <div className="relative">
                  <button
                    onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                    className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-[#1A1A1A] transition-colors"
                  >
                    <div className="w-8 h-8 bg-gradient-to-br from-blue-400 to-purple-500 rounded-lg flex items-center justify-center text-white font-bold text-sm">
                      {user.fullName?.charAt(0).toUpperCase() || "U"}
                    </div>
                    <ChevronDown
                      size={18}
                      className="text-gray-600 dark:text-gray-400"
                    />
                  </button>

                  {profileDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-[#1A1A1A] rounded-lg shadow-xl border border-gray-200 dark:border-[#333333] py-2 z-50">
                      <div className="px-4 py-2 border-b border-gray-200 dark:border-[#333333]">
                        <p className="font-semibold text-gray-900 dark:text-white text-sm">
                          {user.fullName}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {user.phone}
                        </p>
                      </div>

                      <a
                        href={
                          userRole === "admin"
                            ? "/admin/dashboard"
                            : "/dashboard"
                        }
                        className="flex items-center gap-3 px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-[#222222] text-sm transition-colors"
                      >
                        <User size={16} />
                        Profile
                      </a>

                      <a
                        href="#"
                        className="flex items-center gap-3 px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-[#222222] text-sm transition-colors"
                      >
                        <Settings size={16} />
                        Settings
                      </a>

                      <button
                        onClick={() => {
                          setProfileDropdownOpen(false);
                          onLogout();
                        }}
                        className="w-full flex items-center gap-3 px-4 py-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-[#222222] text-sm transition-colors border-t border-gray-200 dark:border-[#333333]"
                      >
                        <LogOut size={16} />
                        Logout
                      </button>
                    </div>
                  )}
                </div>
              </>
            )}

            {!isLoggedIn && (
              <div className="flex items-center gap-2">
                <a
                  href="/auth/signin"
                  className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 font-medium text-sm transition-colors"
                >
                  Sign In
                </a>
                <a
                  href="/auth/signup"
                  className="px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:shadow-lg hover:scale-105 font-medium text-sm transition-all"
                >
                  Get Started
                </a>
              </div>
            )}

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden w-10 h-10 rounded-lg bg-gray-100 dark:bg-[#1A1A1A] hover:bg-gray-200 dark:hover:bg-[#222222] flex items-center justify-center transition-colors"
            >
              {mobileMenuOpen ? (
                <X size={20} className="text-gray-700 dark:text-gray-300" />
              ) : (
                <Menu size={20} className="text-gray-700 dark:text-gray-300" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <nav className="md:hidden pb-4 space-y-2">
            {isLoggedIn && user && (
              <>
                <a
                  href={
                    userRole === "admin" ? "/admin/dashboard" : "/dashboard"
                  }
                  className="block px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-[#1A1A1A] rounded-lg transition-colors"
                >
                  Dashboard
                </a>
                {userRole !== "admin" && (
                  <>
                    <a
                      href="/tasks"
                      className="block px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-[#1A1A1A] rounded-lg transition-colors"
                    >
                      Tasks
                    </a>
                    <a
                      href="/referrals"
                      className="block px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-[#1A1A1A] rounded-lg transition-colors"
                    >
                      Referrals
                    </a>
                    <a
                      href="/withdraw"
                      className="block px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-[#1A1A1A] rounded-lg transition-colors"
                    >
                      Withdraw
                    </a>
                  </>
                )}
              </>
            )}
          </nav>
        )}
      </div>
    </header>
  );
}
