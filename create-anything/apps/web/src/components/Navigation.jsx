import { useState } from "react";
import { Menu, X, LogOut } from "lucide-react";

export default function Navigation({
  user,
  isLoggedIn,
  onLogout,
  userRole = "user",
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const userMenuItems = [
    { label: "Dashboard", href: "/dashboard" },
    { label: "Tasks", href: "/tasks" },
    { label: "Available Tasks", href: "/available-tasks" },
    { label: "Task History", href: "/task-history" },
    { label: "Bonuses", href: "/bonuses" },
    { label: "Leaderboards", href: "/leaderboards" },
    { label: "Withdraw", href: "/withdraw" },
    { label: "Referrals", href: "/referrals" },
  ];

  const adminMenuItems = [
    { label: "Dashboard", href: "/admin/dashboard" },
    { label: "Users", href: "/admin/users" },
    { label: "Tasks", href: "/admin/tasks" },
    { label: "Deposits", href: "/admin/deposits" },
    { label: "Withdrawals", href: "/admin/withdrawals" },
    { label: "Partners", href: "/admin/partners" },
    { label: "Reports", href: "/admin/reports" },
  ];

  const menuItems = userRole === "admin" ? adminMenuItems : userMenuItems;

  return (
    <nav className="bg-green-600 text-white shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <a
            href={
              isLoggedIn
                ? userRole === "admin"
                  ? "/admin/dashboard"
                  : "/dashboard"
                : "/"
            }
            className="text-2xl font-bold"
          >
            💚 TaskPesa
          </a>

          {/* Desktop Menu */}
          {isLoggedIn && (
            <div className="hidden md:flex gap-8">
              {menuItems.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="hover:bg-green-700 px-3 py-2 rounded-md text-sm font-medium transition"
                >
                  {item.label}
                </a>
              ))}
            </div>
          )}

          {/* User Info & Logout */}
          <div className="hidden md:flex items-center gap-4">
            {isLoggedIn && user && (
              <>
                <div className="text-right text-sm">
                  <p className="font-semibold">{user.fullName || user.phone}</p>
                  <p className="text-green-100">
                    KSH {user.balances?.main?.toFixed(2) || "0.00"}
                  </p>
                </div>
                <button
                  onClick={onLogout}
                  className="flex items-center gap-2 bg-red-600 hover:bg-red-700 px-4 py-2 rounded-md text-sm font-medium transition"
                >
                  <LogOut size={18} /> Logout
                </button>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center gap-4">
            {isLoggedIn && user && (
              <button
                onClick={onLogout}
                className="p-2 rounded-md hover:bg-green-700 transition"
              >
                <LogOut size={20} />
              </button>
            )}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-md hover:bg-green-700 transition"
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && isLoggedIn && (
          <div className="md:hidden pb-4 space-y-2">
            {menuItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="block hover:bg-green-700 px-3 py-2 rounded-md text-sm font-medium transition"
                onClick={() => setMobileMenuOpen(false)}
              >
                {item.label}
              </a>
            ))}
          </div>
        )}
      </div>
    </nav>
  );
}
