import React from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../utils/api";
import { Sofa } from "lucide-react";

function Header() {
  // Get current staff or chef from localStorage
  let userName = "";
  let userPosition = "";
  let isChef = false;

  try {
    const chef = JSON.parse(localStorage.getItem("currentChef"));
    if (chef) {
      userName = chef.name || chef.fullName || chef.email || "Chef";
      userPosition = "Chef";
      isChef = true;
    } else {
      const staff = JSON.parse(localStorage.getItem("currentStaff"));
      if (staff) {
        userName = staff.name || staff.fullName || staff.email || "Staff";
        userPosition = staff.position || "Staff";
      }
    }
  } catch {}

  const navigate = useNavigate();

  const handleLogout = () => {
    try {
      api.utils.clearAuth();
      localStorage.removeItem("currentStaff");
      localStorage.removeItem("isStaffAuthenticated");
      localStorage.removeItem("currentChef");
      localStorage.removeItem("isChefAuthenticated");
      localStorage.removeItem("chefIdToken");
      navigate("/");
    } catch (e) {
      navigate("/");
    }
  };

  const isAuthed = Boolean(
    typeof window !== "undefined" &&
      (localStorage.getItem("idToken") ||
        localStorage.getItem("staffIdToken") ||
        localStorage.getItem("chefIdToken"))
  );

  return (
    <header className="glass-effect shadow-lg border-b border-white/20 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex justify-between items-center">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-3 group">
            <div className="w-12 h-12 bg-gradient-to-br from-red-600 to-red-700 rounded-xl flex items-center justify-center shadow-lg group-hover:shadow-xl transition-all duration-300 group-hover:scale-105">
              <Sofa className="w-7 h-7 text-white" />
            </div>
            <div>
              <span className="text-2xl font-bold bg-gradient-to-r from-red-600 via-red-700 to-red-800 bg-clip-text text-transparent">
                SmartServe
              </span>
              <p className="text-xs text-gray-600 -mt-1 font-medium">
                Restaurant Management
              </p>
            </div>
          </Link>

          {/* Staff Profile & Navigation */}
          <nav className="flex items-center space-x-2">
            {isAuthed ? (
              <>
                <div className="flex items-center space-x-2 sm:space-x-3 bg-white/50 backdrop-blur-sm rounded-xl px-3 sm:px-4 py-2 border border-white/20">
                  <div
                    className={`w-8 h-8 bg-gradient-to-br ${
                      isChef
                        ? "from-orange-500 to-orange-600"
                        : "from-blue-500 to-purple-600"
                    } rounded-full flex items-center justify-center`}
                  >
                    {isChef ? (
                      <span className="text-sm">👨‍🍳</span>
                    ) : (
                      <Sofa className="w-4 h-4 text-white" />
                    )}
                  </div>
                  <div className="text-sm hidden sm:block">
                    <p className="font-semibold text-gray-900">{userName}</p>
                    <p className="text-gray-500 text-xs">{userPosition}</p>
                  </div>
                </div>
                <Link to="/" className="btn-ghost hidden sm:block">
                  Home
                </Link>
                {isChef ? (
                  <Link
                    to="/chef-dashboard"
                    className="btn-ghost hidden sm:block"
                  >
                    Dashboard
                  </Link>
                ) : (
                  <Link
                    to="/staff/dashboard"
                    className="btn-ghost hidden sm:block"
                  >
                    Dashboard
                  </Link>
                )}
                <button
                  onClick={handleLogout}
                  className="btn-ghost text-red-600 hover:text-red-700 hover:bg-red-50"
                >
                  <span className="hidden sm:inline">Logout</span>
                  <span className="sm:hidden">Exit</span>
                </button>
              </>
            ) : (
              <div className="flex items-center space-x-2 sm:space-x-3">
                <Link
                  to="/login"
                  className="btn-secondary text-xs sm:text-sm px-3 sm:px-4 py-2"
                >
                  <span className="hidden sm:inline">👤 Admin Login</span>
                  <span className="sm:hidden">👤</span>
                </Link>
                <Link
                  to="/chef-login"
                  className="bg-gradient-to-r from-orange-600 to-orange-700 hover:from-orange-700 hover:to-orange-800 text-white text-xs sm:text-sm px-3 sm:px-4 py-2 rounded-xl font-semibold transition-all duration-300 shadow-md hover:shadow-lg"
                >
                  <span className="hidden sm:inline">👨‍🍳 Chef Login</span>
                  <span className="sm:hidden">👨‍🍳</span>
                </Link>
                <Link
                  to="/staff-login"
                  className="btn-primary text-xs sm:text-sm px-3 sm:px-4 py-2"
                >
                  <span className="hidden sm:inline">👔 Staff Login</span>
                  <span className="sm:hidden">👔</span>
                </Link>
              </div>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
}

export default Header;
