import React from "react";
import { Header } from "../components";
import { Link } from "react-router-dom";

function Home() {
  return (
    <div className="min-h-screen restaurant-bg">
      <Header />

      {/* Hero Section */}
      <div className="relative overflow-hidden">
        {/* Enhanced Background Elements */}
        <div className="absolute top-10 left-10 w-96 h-96 bg-red-300/10 rounded-full blur-3xl animate-pulse" />
        <div
          className="absolute bottom-10 right-10 w-80 h-80 bg-red-400/8 rounded-full blur-3xl animate-pulse"
          style={{ animationDelay: "1s" }}
        />
        <div
          className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-red-200/6 rounded-full blur-3xl animate-pulse"
          style={{ animationDelay: "2s" }}
        />
        <div
          className="absolute top-1/4 right-1/4 w-48 h-48 bg-red-500/5 rounded-full blur-2xl animate-pulse"
          style={{ animationDelay: "0.5s" }}
        />

        {/* Main Content */}
        <div className="relative flex items-center justify-center min-h-[calc(100vh-120px)] px-8 py-16">
          <div className="text-center max-w-5xl animate-fade-in">
            <div className="mb-8">
              <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold mb-6">
                <span className="bg-gradient-to-r from-red-600 via-red-700 to-red-800 bg-clip-text text-transparent">
                  Welcome to SmartServe
                </span>
              </h1>
              <p className="text-lg sm:text-xl md:text-2xl text-gray-600 mb-8 max-w-3xl mx-auto leading-relaxed px-4">
                Your intelligent restaurant management platform designed to
                streamline operations, enhance customer experiences, and boost
                your business growth.
              </p>
            </div>

            {/* Feature Highlights */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12 max-w-4xl mx-auto">
              <div className="card p-6 text-center group hover:scale-105 transition-all duration-300">
                <div className="w-16 h-16 bg-gradient-to-br from-red-500 to-red-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl">🤖</span>
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">AI-Powered</h3>
                <p className="text-sm text-gray-600">
                  Smart table detection and customer analytics
                </p>
              </div>
              <div className="card p-6 text-center group hover:scale-105 transition-all duration-300">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl">📊</span>
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">
                  Real-time Analytics
                </h3>
                <p className="text-sm text-gray-600">
                  Monitor performance and make data-driven decisions
                </p>
              </div>
              <div className="card p-6 text-center group hover:scale-105 transition-all duration-300">
                <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-green-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl">⚡</span>
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">
                  Streamlined Operations
                </h3>
                <p className="text-sm text-gray-600">
                  Efficient staff and menu management
                </p>
              </div>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col items-center space-y-6 px-4">
              {/* Main Actions */}
              <div className="flex flex-col sm:flex-row justify-center items-center space-y-4 sm:space-y-0 sm:space-x-6 w-full">
                <Link
                  to="/login"
                  className="btn-primary text-base sm:text-lg px-6 sm:px-8 py-3 sm:py-4 w-full sm:w-auto"
                >
                  Owner Login
                </Link>
                <Link
                  to="/dashboard"
                  className="btn-secondary text-base sm:text-lg px-6 sm:px-8 py-3 sm:py-4 w-full sm:w-auto"
                >
                  Go to Dashboard
                </Link>
              </div>

              {/* Staff & Chef Login Links */}
              <div className="flex flex-col sm:flex-row items-center space-y-3 sm:space-y-0 sm:space-x-6 text-sm">
                <Link
                  to="/staff-login"
                  className="text-gray-600 hover:text-red-600 font-medium transition-colors duration-200 flex items-center space-x-2"
                >
                  <span>👨‍💼</span>
                  <span>Staff Login</span>
                </Link>
                <span className="hidden sm:inline text-gray-300">|</span>
                <Link
                  to="/chef-login"
                  className="text-gray-600 hover:text-red-600 font-medium transition-colors duration-200 flex items-center space-x-2"
                >
                  <span>👨‍🍳</span>
                  <span>Chef Login</span>
                </Link>
              </div>
            </div>

            {/* Trust Indicators */}
            <div className="mt-16 pt-8 border-t border-gray-200">
              <p className="text-sm text-gray-500 mb-4">
                Trusted by restaurants worldwide
              </p>
              <div className="flex justify-center items-center space-x-8 opacity-60">
                <div className="text-2xl font-bold text-gray-400">500+</div>
                <div className="text-2xl font-bold text-gray-400">
                  Restaurants
                </div>
                <div className="text-2xl font-bold text-gray-400">50K+</div>
                <div className="text-2xl font-bold text-gray-400">Orders</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Home;
