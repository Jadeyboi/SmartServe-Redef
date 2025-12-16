import React from "react";
import { Header } from "../components";
import ChefLoginForm from "../components/ChefLoginForm";

function ChefLogin() {
  return (
    <div className="min-h-screen restaurant-bg">
      <Header />

      {/* Main Content */}
      <div className="flex min-h-[calc(100vh-120px)] relative overflow-hidden">
        {/* Enhanced Background Elements */}
        <div className="absolute top-20 left-20 w-72 h-72 bg-orange-300/12 rounded-full blur-3xl animate-pulse" />
        <div
          className="absolute bottom-20 right-20 w-96 h-96 bg-orange-400/8 rounded-full blur-3xl animate-pulse"
          style={{ animationDelay: "1.5s" }}
        />
        <div
          className="absolute top-1/3 right-1/3 w-56 h-56 bg-orange-200/6 rounded-full blur-2xl animate-pulse"
          style={{ animationDelay: "0.8s" }}
        />
        <div
          className="absolute bottom-1/3 left-1/3 w-48 h-48 bg-orange-500/5 rounded-full blur-2xl animate-pulse"
          style={{ animationDelay: "2.2s" }}
        />

        {/* Left Section - Login Form */}
        <div className="flex-1 flex items-center justify-center px-8 py-12 relative z-10">
          <div className="w-full max-w-md animate-fade-in">
            {/* Welcome Section */}
            <div className="text-center mb-8">
              <div className="w-24 h-24 bg-gradient-to-br from-orange-600 to-orange-700 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-2xl">
                <span className="text-5xl">👨‍🍳</span>
              </div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-orange-600 via-orange-700 to-orange-800 bg-clip-text text-transparent mb-3">
                Chef Portal
              </h1>
              <p className="text-gray-600 text-lg">
                Sign in to manage your kitchen orders
              </p>
            </div>

            {/* Login Form Card */}
            <div className="card p-8 animate-slide-up">
              <ChefLoginForm />
            </div>

            {/* Additional Info */}
            <div className="mt-8 text-center">
              <p className="text-sm text-gray-500">
                Having trouble signing in?{" "}
                <a
                  href="#"
                  className="text-orange-600 hover:text-orange-700 font-medium transition-colors duration-200"
                >
                  Contact your administrator
                </a>
              </p>
            </div>
          </div>
        </div>

        {/* Right Section - Features */}
        <div className="hidden lg:flex flex-1 items-center justify-center px-12 relative z-10">
          <div className="max-w-md space-y-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Chef Dashboard Features
              </h2>
              <p className="text-gray-600">
                Streamline your kitchen operations
              </p>
            </div>

            <div className="space-y-6">
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center flex-shrink-0">
                  <span className="text-xl">📋</span>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">
                    Order Management
                  </h3>
                  <p className="text-sm text-gray-600">
                    View and manage all incoming orders in real-time
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center flex-shrink-0">
                  <span className="text-xl">🔥</span>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">
                    Kitchen Workflow
                  </h3>
                  <p className="text-sm text-gray-600">
                    Track order status from pending to completed
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center flex-shrink-0">
                  <span className="text-xl">⚡</span>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">
                    Priority Handling
                  </h3>
                  <p className="text-sm text-gray-600">
                    Identify and prioritize urgent orders instantly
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

export default ChefLogin;
