import React from "react";

const InlineLoader = ({
  message = "Loading...",
  size = "sm",
  variant = "primary",
}) => {
  const sizeClasses = {
    sm: "w-6 h-6",
    md: "w-8 h-8",
    lg: "w-10 h-10",
  };

  const variantClasses = {
    primary: {
      spinner: "border-red-600",
      accent: "border-red-300",
      dots: "bg-red-600",
    },
    secondary: {
      spinner: "border-blue-600",
      accent: "border-blue-300",
      dots: "bg-blue-600",
    },
    success: {
      spinner: "border-green-600",
      accent: "border-green-300",
      dots: "bg-green-600",
    },
  };

  const colors = variantClasses[variant];

  return (
    <div className="text-center py-8">
      <div className="relative mb-6">
        <div
          className={`${sizeClasses[size]} border-3 border-gray-200 border-t-${
            colors.spinner.split("-")[1]
          }-${colors.spinner.split("-")[2]} rounded-full animate-spin mx-auto`}
        ></div>
        <div
          className={`absolute inset-0 ${
            sizeClasses[size]
          } border-3 border-transparent border-r-${
            colors.accent.split("-")[1]
          }-${colors.accent.split("-")[2]} rounded-full animate-spin mx-auto`}
          style={{ animationDirection: "reverse", animationDuration: "1.5s" }}
        ></div>
      </div>

      <div className="space-y-3">
        <p className="text-gray-700 font-medium animate-pulse">{message}</p>
        <div className="flex items-center justify-center space-x-1">
          <div
            className={`w-1.5 h-1.5 ${colors.dots} rounded-full animate-bounce`}
          ></div>
          <div
            className={`w-1.5 h-1.5 ${colors.dots} rounded-full animate-bounce`}
            style={{ animationDelay: "0.1s" }}
          ></div>
          <div
            className={`w-1.5 h-1.5 ${colors.dots} rounded-full animate-bounce`}
            style={{ animationDelay: "0.2s" }}
          ></div>
        </div>
        <div className="mt-4 w-32 bg-gray-200 rounded-full h-1 mx-auto">
          <div
            className={`bg-gradient-to-r from-${
              colors.spinner.split("-")[1]
            }-500 to-${
              colors.spinner.split("-")[1]
            }-600 h-1 rounded-full animate-pulse`}
            style={{ width: "75%" }}
          ></div>
        </div>
      </div>
    </div>
  );
};

const CardLoader = ({ title = "Loading data...", rows = 3 }) => {
  return (
    <div className="bg-white rounded-2xl shadow-lg p-8">
      {/* Header skeleton */}
      <div className="flex items-center justify-between mb-6">
        <div className="space-y-2">
          <div className="h-6 w-48 bg-gray-200 rounded animate-pulse"></div>
          <div className="h-4 w-32 bg-gray-100 rounded animate-pulse"></div>
        </div>
        <div className="h-10 w-24 bg-gray-200 rounded-lg animate-pulse"></div>
      </div>

      {/* Content skeleton */}
      <div className="space-y-4">
        {Array(rows)
          .fill(0)
          .map((_, i) => (
            <div
              key={i}
              className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg"
            >
              <div className="w-10 h-10 bg-gray-200 rounded-full animate-pulse"></div>
              <div className="flex-1 space-y-2">
                <div className="h-4 w-3/4 bg-gray-200 rounded animate-pulse"></div>
                <div className="h-3 w-1/2 bg-gray-100 rounded animate-pulse"></div>
              </div>
              <div className="h-6 w-16 bg-gray-200 rounded-full animate-pulse"></div>
            </div>
          ))}
      </div>

      {/* Footer skeleton */}
      <div className="mt-6 pt-4 border-t border-gray-100">
        <div className="h-10 w-full bg-gray-100 rounded-lg animate-pulse"></div>
      </div>
    </div>
  );
};

const StatsLoader = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {Array(3)
        .fill(0)
        .map((_, i) => (
          <div key={i} className="bg-white rounded-xl p-6">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gray-200 rounded-lg animate-pulse"></div>
              <div className="flex-1 space-y-2">
                <div className="h-3 w-20 bg-gray-200 rounded animate-pulse"></div>
                <div className="h-6 w-12 bg-gray-300 rounded animate-pulse"></div>
              </div>
            </div>
          </div>
        ))}
    </div>
  );
};

export { InlineLoader, CardLoader, StatsLoader };
export default InlineLoader;
