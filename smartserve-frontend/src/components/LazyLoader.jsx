import React, { useState, useEffect } from "react";

function LazyLoader({
  isLoading = true,
  children,
  size = "medium",
  text = "Loading...",
  showText = true,
  className = "",
}) {
  const [showLoader, setShowLoader] = useState(false);

  useEffect(() => {
    if (isLoading) {
      // Small delay to prevent flash for fast loading
      const timer = setTimeout(() => setShowLoader(true), 100);
      return () => clearTimeout(timer);
    } else {
      setShowLoader(false);
    }
  }, [isLoading]);

  const sizeClasses = {
    small: "w-6 h-6",
    medium: "w-8 h-8",
    large: "w-12 h-12",
    xlarge: "w-16 h-16",
  };

  const textSizeClasses = {
    small: "text-sm",
    medium: "text-base",
    large: "text-lg",
    xlarge: "text-xl",
  };

  if (!isLoading) {
    return children;
  }

  if (!showLoader) {
    return null;
  }

  return (
    <div
      className={`flex flex-col items-center justify-center p-8 ${className}`}
    >
      {/* Enhanced Animated Spinner */}
      <div className="relative">
        {/* Outer Glow Ring */}
        <div
          className={`${sizeClasses[size]} absolute inset-0 bg-gradient-to-r from-red-400/20 to-red-600/20 rounded-full blur-sm animate-glow`}
        ></div>

        {/* Main Spinner Ring */}
        <div
          className={`${sizeClasses[size]} relative border-4 border-red-100 rounded-full`}
        >
          <div className="absolute inset-0 border-4 border-transparent border-t-red-600 rounded-full animate-spin"></div>
          <div
            className="absolute inset-0 border-4 border-transparent border-r-red-500 rounded-full animate-spin"
            style={{ animationDelay: "0.2s" }}
          ></div>
        </div>

        {/* Inner Counter Ring */}
        <div
          className={`absolute inset-2 ${sizeClasses[size]} border-2 border-transparent border-b-red-400 rounded-full animate-spin`}
          style={{ animationDirection: "reverse", animationDuration: "1.2s" }}
        ></div>

        {/* Center Pulsing Dot */}
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-3 h-3 bg-gradient-to-r from-red-500 to-red-600 rounded-full animate-pulse shadow-lg"></div>

        {/* Orbiting Dots */}
        <div
          className="absolute inset-0 animate-orbit"
          style={{ animationDuration: "2s" }}
        >
          <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-1.5 h-1.5 bg-red-400 rounded-full shadow-sm"></div>
        </div>
        <div
          className="absolute inset-0 animate-orbit"
          style={{ animationDuration: "2s", animationDelay: "0.5s" }}
        >
          <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-1.5 h-1.5 bg-red-500 rounded-full shadow-sm"></div>
        </div>
      </div>

      {/* Enhanced Loading Text */}
      {showText && (
        <div className="mt-6 text-center">
          <p className={`${textSizeClasses[size]} text-gray-700 font-semibold`}>
            {text}
          </p>
          <div className="flex justify-center space-x-2 mt-3">
            <div
              className="w-2.5 h-2.5 bg-gradient-to-r from-red-400 to-red-500 rounded-full animate-bounce shadow-sm"
              style={{ animationDelay: "0ms" }}
            ></div>
            <div
              className="w-2.5 h-2.5 bg-gradient-to-r from-red-500 to-red-600 rounded-full animate-bounce shadow-sm"
              style={{ animationDelay: "200ms" }}
            ></div>
            <div
              className="w-2.5 h-2.5 bg-gradient-to-r from-red-600 to-red-700 rounded-full animate-bounce shadow-sm"
              style={{ animationDelay: "400ms" }}
            ></div>
          </div>
        </div>
      )}
    </div>
  );
}

// Full Page Loader Component
export function FullPageLoader({ text = "Loading SmartServe..." }) {
  return (
    <div className="min-h-screen restaurant-bg flex items-center justify-center">
      <div className="text-center">
        {/* Logo */}
        <div className="w-20 h-20 bg-gradient-to-br from-red-600 to-red-700 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-2xl">
          <svg
            className="w-10 h-10 text-white"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z"
            />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M8 5a2 2 0 012-2h4a2 2 0 012 2v2H8V5z"
            />
          </svg>
        </div>

        {/* Brand Name */}
        <h1 className="text-3xl font-bold bg-gradient-to-r from-red-600 via-red-700 to-red-800 bg-clip-text text-transparent mb-4">
          SmartServe
        </h1>

        {/* Loader */}
        <LazyLoader
          isLoading={true}
          size="large"
          text={text}
          className="mt-6"
        />
      </div>
    </div>
  );
}

// Inline Loader Component
export function InlineLoader({ text = "Loading...", size = "small" }) {
  return (
    <LazyLoader isLoading={true} size={size} text={text} className="py-4" />
  );
}

// Button Loader Component
export function ButtonLoader({ size = "small" }) {
  const spinnerSize = size === "small" ? "w-4 h-4" : "w-5 h-5";

  return (
    <div className="flex items-center justify-center space-x-2">
      <div className="relative">
        {/* Outer glow ring */}
        <div
          className={`${spinnerSize} absolute inset-0 bg-white/30 rounded-full blur-sm animate-glow`}
        ></div>

        {/* Main spinner with multiple rings */}
        <div
          className={`${spinnerSize} relative border-2 border-white/20 rounded-full`}
        >
          <div className="absolute inset-0 border-2 border-transparent border-t-white rounded-full animate-spin"></div>
          <div
            className="absolute inset-0 border-2 border-transparent border-r-white/60 rounded-full animate-spin"
            style={{ animationDelay: "0.2s", animationDuration: "0.8s" }}
          ></div>
          <div
            className="absolute inset-0 border-2 border-transparent border-b-white/40 rounded-full animate-spin"
            style={{ animationDelay: "0.4s", animationDuration: "1.2s" }}
          ></div>
        </div>

        {/* Center pulsing dot */}
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 bg-white rounded-full animate-pulse shadow-sm"></div>

        {/* Orbiting mini dots */}
        <div
          className="absolute inset-0 animate-orbit"
          style={{ animationDuration: "1.5s" }}
        >
          <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-0.5 h-0.5 bg-white/80 rounded-full"></div>
        </div>
      </div>
      <span className="text-sm font-medium">Loading...</span>
    </div>
  );
}

// Card Loader Component
export function CardLoader({ count = 3 }) {
  return (
    <div className="space-y-6">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="card p-6 relative overflow-hidden"
          style={{ animationDelay: `${index * 150}ms` }}
        >
          {/* Animated background gradient */}
          <div className="absolute inset-0 bg-gradient-to-r from-red-50/30 via-white to-red-50/30 animate-pulse"></div>

          <div className="relative flex items-start space-x-4">
            {/* Icon skeleton with distinctive shimmer */}
            <div className="relative w-12 h-12 bg-gradient-to-br from-red-100 via-gray-100 to-red-100 rounded-xl overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-red-200/40 to-transparent animate-shimmer"></div>
              {/* Mini spinner inside icon */}
              <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-4 h-4 border-2 border-red-300/50 border-t-red-500 rounded-full animate-spin"></div>
            </div>

            {/* Content skeleton with enhanced styling */}
            <div className="flex-1 space-y-3">
              <div className="relative h-4 bg-gradient-to-r from-red-100 via-gray-100 to-red-100 rounded overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-red-200/40 to-transparent animate-shimmer"></div>
              </div>
              <div className="relative h-3 bg-gradient-to-r from-red-100 via-gray-100 to-red-100 rounded w-1/2 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-red-200/40 to-transparent animate-shimmer"></div>
              </div>
              <div className="relative h-3 bg-gradient-to-r from-red-100 via-gray-100 to-red-100 rounded w-2/3 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-red-200/40 to-transparent animate-shimmer"></div>
              </div>
            </div>

            {/* Button skeleton with distinctive styling */}
            <div className="relative w-20 h-8 bg-gradient-to-r from-red-100 via-gray-100 to-red-100 rounded-lg overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-red-200/40 to-transparent animate-shimmer"></div>
            </div>
          </div>

          {/* Floating dots animation */}
          <div
            className="absolute top-4 right-4 w-2 h-2 bg-red-300/60 rounded-full animate-bounce"
            style={{ animationDelay: `${index * 200}ms` }}
          ></div>
          <div
            className="absolute bottom-4 left-4 w-1.5 h-1.5 bg-red-400/50 rounded-full animate-bounce"
            style={{ animationDelay: `${index * 300}ms` }}
          ></div>
        </div>
      ))}
    </div>
  );
}

export default LazyLoader;
