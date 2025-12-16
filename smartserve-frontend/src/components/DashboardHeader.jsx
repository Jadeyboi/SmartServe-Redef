import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { ChefHat, User, LogOut } from "lucide-react";

function DashboardHeader() {
  // Get current user from localStorage
  let ownerName = "";
  let ownerPosition = "";
  try {
    const user = JSON.parse(localStorage.getItem("currentUser"));
    if (user) {
      ownerName = user.name || user.fullName || user.email || "Owner";
      ownerPosition = user.position || "Restaurant Owner";
    }
  } catch {}
  const navigate = useNavigate();

  const handleLogout = () => {
    try {
      localStorage.removeItem("idToken");
      localStorage.removeItem("access_token");
      localStorage.removeItem("currentUser");
      localStorage.removeItem("currentStaff");
      localStorage.removeItem("staffIdToken");
      localStorage.removeItem("isAuthenticated");
      localStorage.removeItem("isStaffAuthenticated");
    } finally {
      navigate("/");
    }
  };

  return (
    <header className="glass-effect shadow-lg border-b border-white/20 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex justify-between items-center">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-3 group">
            <div className="w-12 h-12 bg-gradient-to-br from-red-600 to-red-700 rounded-xl flex items-center justify-center shadow-lg group-hover:shadow-xl transition-all duration-300 group-hover:scale-105">
              <ChefHat className="w-7 h-7 text-white" />
            </div>
            <div>
              <span className="text-2xl font-bold bg-gradient-to-r from-red-600 via-red-700 to-red-800 bg-clip-text text-transparent">
                SmartServe
              </span>
              <p className="text-xs text-gray-600 -mt-1 font-medium">
                Dashboard
              </p>
            </div>
          </Link>

          {/* User Profile */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            <div className="flex items-center space-x-2 sm:space-x-3 bg-white/50 backdrop-blur-sm rounded-xl px-3 sm:px-4 py-2 border border-white/20">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                <User className="w-4 h-4 text-white" />
              </div>
              <div className="text-sm hidden sm:block">
                <p className="font-semibold text-gray-900">{ownerName}</p>
                <p className="text-gray-500 text-xs">{ownerPosition}</p>
              </div>
            </div>

            {/* Logout Button */}
            <button
              onClick={handleLogout}
              className="btn-ghost text-red-600 hover:text-red-700 hover:bg-red-50 flex items-center space-x-2"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}

export default DashboardHeader;
