import React from "react";
import { Link } from "react-router-dom";
import BG1 from "../components/BG1.jpg";

export default function StaffHome() {
  return (
    <div
      className="min-h-screen flex items-center justify-center bg-cover bg-center bg-no-repeat relative"
      style={{ backgroundImage: `url('/BG1.jpg')` }}
    >
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm"></div>
      <div className="relative z-10 max-w-lg w-full mx-auto p-8 bg-white/10 backdrop-blur-md rounded-2xl shadow-2xl border border-white/20">
        <h1 className="text-4xl font-bold text-white mb-4 drop-shadow-lg text-center">
          Welcome, Staff!
        </h1>
        <p className="text-white/80 text-center mb-8">
          Access your dashboard, manage reservations, and view your schedule.
          This page is for staff only and is not connected to the admin system.
        </p>
        <div className="flex flex-col space-y-4">
          <Link
            to="/staff/dashboard"
            className="w-full bg-green-600/90 hover:bg-green-700 text-white font-semibold py-3 rounded-lg text-center transition-colors duration-200 shadow-md"
          >
            Go to Staff Dashboard
          </Link>
          <Link
            to="/staff/reservations"
            className="w-full bg-blue-600/90 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg text-center transition-colors duration-200 shadow-md"
          >
            View Reservations
          </Link>
          <Link
            to="/staff/messages"
            className="w-full bg-purple-600/90 hover:bg-purple-700 text-white font-semibold py-3 rounded-lg text-center transition-colors duration-200 shadow-md"
          >
            Customer Messages
          </Link>
          <Link
            to="/staff/schedule"
            className="w-full bg-yellow-500/90 hover:bg-yellow-600 text-white font-semibold py-3 rounded-lg text-center transition-colors duration-200 shadow-md"
          >
            My Schedule
          </Link>
        </div>
      </div>
    </div>
  );
}
