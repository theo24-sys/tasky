import { useState, useEffect } from "react";

export function useTasksData() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activePackage, setActivePackage] = useState(null);
  const [pendingDeposits, setPendingDeposits] = useState([]);

  useEffect(() => {
    const loadData = async () => {
      try {
        // SSR safety check
        if (typeof window === "undefined") return;

        const userPhone = localStorage.getItem("userPhone");
        if (!userPhone) {
          window.location.href = "/auth/signin";
          return;
        }

        // Fetch user data
        const userResponse = await fetch(
          `/api/users/profile?phone=${userPhone}`,
        );
        const userData = await userResponse.json();
        if (!userResponse.ok) throw new Error(userData.error);
        setUser(userData.user);

        // Fetch active package and pending deposits
        const packageResponse = await fetch(
          `/api/deposits/activate-package?phone=${userPhone}`,
        );
        const packageData = await packageResponse.json();
        setActivePackage(packageData.activePackage);
        setPendingDeposits(packageData.pendingDeposits || []);
      } catch (err) {
        console.error("Error loading data:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const handleLogout = () => {
    if (typeof window === "undefined") return;
    localStorage.removeItem("userPhone");
    window.location.href = "/auth/signin";
  };

  return {
    user,
    loading,
    error,
    activePackage,
    pendingDeposits,
    handleLogout,
  };
}
