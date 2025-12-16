import React from "react";
import { Header } from "../components";
import StaffLoginForm from "../components/StaffLoginForm";

function StaffLogin() {
  return (
    <div className="min-h-screen restaurant-bg">
      <Header />

      {/* Main Content */}
      <div className="flex min-h-[calc(100vh-120px)] relative overflow-hidden">
        {/* Enhanced Background Elements */}
        <div className="absolute top-20 left-20 w-72 h-72 bg-red-300/12 rounded-full blur-3xl animate-pulse" />
        <div
          className="absolute bottom-20 right-20 w-96 h-96 bg-red-400/8 rounded-full blur-3xl animate-pulse"
          style={{ animationDelay: "1.5s" }}
        />
        <div
          className="absolute top-1/3 right-1/3 w-56 h-56 bg-red-200/6 rounded-full blur-2xl animate-pulse"
          style={{ animationDelay: "0.8s" }}
        />
        <div
          className="absolute bottom-1/3 left-1/3 w-48 h-48 bg-red-500/5 rounded-full blur-2xl animate-pulse"
          style={{ animationDelay: "2.2s" }}
        />

        {/* Left Section - Login Form */}
        <div className="flex-1 flex items-center justify-center px-8 py-12 relative z-10">
          <div className="w-full max-w-md animate-fade-in">
            {/* Welcome Section */}
            <div className="text-center mb-8">
              <div className="w-24 h-24 bg-gradient-to-br from-red-600 to-red-700 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-2xl">
                <svg
                  className="w-12 h-12 text-white"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                  />
                </svg>
              </div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-red-600 via-red-700 to-red-800 bg-clip-text text-transparent mb-3">
                Staff Login
              </h1>
              <p className="text-gray-600 text-lg">
                Sign in to your staff account
              </p>
            </div>

            {/* Login Form Card */}
            <div className="card p-8 animate-slide-up">
              <StaffLoginForm />
            </div>

            {/* Additional Info */}
            <div className="mt-8 text-center">
              <p className="text-sm text-gray-500">
                Need help with your account?{" "}
                <a
                  href="#"
                  className="text-red-600 hover:text-red-700 font-medium transition-colors duration-200"
                >
                  Contact your manager
                </a>
              </p>
            </div>
          </div>
        </div>

        {/* Right Section - Staff Features */}
        <div className="hidden lg:flex flex-1 items-center justify-center px-12 relative z-10">
          <div className="max-w-md space-y-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Staff Portal Features
              </h2>
              <p className="text-gray-600">
                Everything you need for efficient service
              </p>
            </div>

            <div className="space-y-6">
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center flex-shrink-0">
                  <span className="text-xl">📋</span>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">
                    Order Management
                  </h3>
                  <p className="text-sm text-gray-600">
                    Take orders, manage tables, and track service progress
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center flex-shrink-0">
                  <span className="text-xl">⏰</span>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">
                    Shift Scheduling
                  </h3>
                  <p className="text-sm text-gray-600">
                    View your schedule and manage your working hours
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center flex-shrink-0">
                  <span className="text-xl">💬</span>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">
                    Team Communication
                  </h3>
                  <p className="text-sm text-gray-600">
                    Stay connected with your team and management
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default StaffLogin;
