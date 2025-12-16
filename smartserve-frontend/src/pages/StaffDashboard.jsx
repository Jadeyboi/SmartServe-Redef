import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Header } from "../components";
import api from "../utils/api";

function StaffDashboard() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [pending, setPending] = useState([]);
  const [confirmed, setConfirmed] = useState([]);
  const [rejected, setRejected] = useState([]);
  const [activeTab, setActiveTab] = useState("pending");

  const restaurantId = useMemo(() => {
    const stored = localStorage.getItem("restaurantID");
    if (stored) return stored;
    try {
      const staff = JSON.parse(localStorage.getItem("currentStaff") || "null");
      return staff?.restaurantID || staff?.RestaurantID || "";
    } catch {
      return "";
    }
  }, []);

  const loadReservations = async () => {
    if (!restaurantId) {
      setError("No restaurant selected");
      setLoading(false);
      return;
    }
    setLoading(true);
    setError("");
    try {
      const [p, c, r] = await Promise.all([
        api.reservations.getPendingByRestaurant(restaurantId),
        api.reservations.getConfirmedByRestaurant(restaurantId),
        api.reservations.getRejectedByRestaurant(restaurantId),
      ]);
      setPending(p.pending_reservations || []);
      setConfirmed(c.confirmed_reservations || []);
      setRejected(r.rejected_reservations || []);
    } catch (e) {
      setError(e.message || "Failed to load reservations");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReservations();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [restaurantId]);

  const onAccept = async (id) => {
    try {
      await api.reservations.accept(id);
      await loadReservations();
    } catch (e) {
      setError(e.message || "Failed to accept reservation");
    }
  };

  const onReject = async (id) => {
    try {
      await api.reservations.reject(id);
      await loadReservations();
    } catch (e) {
      setError(e.message || "Failed to reject reservation");
    }
  };

  const Section = ({ title, items, actionButtons }) => (
    <div className="card p-8 mb-8 animate-slide-up">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
          {title}
        </h2>
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-gradient-to-r from-red-500 to-red-600 rounded-full flex items-center justify-center">
            <span className="text-white text-sm font-bold">{items.length}</span>
          </div>
          <span className="text-sm text-gray-500">reservations</span>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg
              className="w-8 h-8 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
              />
            </svg>
          </div>
          <p className="text-gray-500 text-lg">No reservations found</p>
          <p className="text-gray-400 text-sm">All caught up for now!</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {items.map((r, index) => (
            <div
              key={r.id || r.reservationID}
              className="bg-white/50 border border-gray-200/60 rounded-2xl p-6 hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-3">
                    <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                      <span className="text-white text-sm font-bold">
                        {(r.customerName || r.customer || "Guest")
                          .charAt(0)
                          .toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <div className="font-semibold text-gray-900 text-lg">
                        {r.customerName || r.customer || "Guest"}
                      </div>
                      <div className="flex items-center space-x-4 text-sm text-gray-600">
                        <span className="flex items-center space-x-1">
                          <svg
                            className="w-4 h-4"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                            />
                          </svg>
                          <span>{r.reservationDate}</span>
                        </span>
                        <span className="flex items-center space-x-1">
                          <svg
                            className="w-4 h-4"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                            />
                          </svg>
                          <span>{r.reservationTime}</span>
                        </span>
                        <span className="flex items-center space-x-1">
                          <svg
                            className="w-4 h-4"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                            />
                          </svg>
                          <span>Party of {r.capacity}</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  {Array.isArray(r.orders) && r.orders.length > 0 && (
                    <div className="mt-3 p-3 bg-gray-50/80 rounded-xl">
                      <div className="text-sm font-medium text-gray-700 mb-1">
                        Pre-orders:
                      </div>
                      <div className="text-sm text-gray-600">
                        {r.orders
                          .map((o) => o.name || o.item || "Item")
                          .join(", ")}
                      </div>
                    </div>
                  )}
                </div>

                {actionButtons && (
                  <div className="flex flex-col gap-2 ml-4">
                    <button
                      onClick={() => onAccept(r.id)}
                      className="px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-700 text-white text-sm font-medium shadow-lg hover:from-emerald-700 hover:to-emerald-800 focus:outline-none focus:ring-2 focus:ring-emerald-300 transition-all duration-200 transform hover:scale-105"
                    >
                      ✓ Accept
                    </button>
                    <button
                      onClick={() => onReject(r.id)}
                      className="px-6 py-3 rounded-xl bg-gradient-to-r from-red-600 to-red-700 text-white text-sm font-medium shadow-lg hover:from-red-700 hover:to-red-800 focus:outline-none focus:ring-2 focus:ring-red-300 transition-all duration-200 transform hover:scale-105"
                    >
                      ✕ Reject
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen restaurant-bg">
      <Header />

      {/* Enhanced Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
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
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-6 py-10">
        {/* Enhanced Header Section */}
        <div className="text-center mb-12 animate-fade-in">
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
                d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"
              />
            </svg>
          </div>
          <h1 className="text-5xl font-bold bg-gradient-to-r from-red-600 via-red-700 to-red-800 bg-clip-text text-transparent mb-4">
            Staff Dashboard
          </h1>
          <p className="text-gray-600 text-lg max-w-2xl mx-auto">
            Manage reservations, track orders, and provide exceptional service
            to your guests.
          </p>
          <div className="flex gap-4 mt-6 justify-center">
            <button
              onClick={() => navigate('/staff/messages')}
              className="px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium transition-colors inline-flex items-center space-x-2 shadow-lg"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
              </svg>
              <span>Customer Messages</span>
            </button>
            
            <button
              onClick={() => navigate('/staff/tracking')}
              className="px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors inline-flex items-center space-x-2 shadow-lg"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <span>Track Customers</span>
            </button>
          </div>
        </div>

        {/* Enhanced Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8 animate-slide-up">
          <div className="card p-6 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
            <div className="flex items-center space-x-3 mb-3">
              <div className="w-12 h-12 bg-gradient-to-br from-yellow-500 to-orange-600 rounded-xl flex items-center justify-center">
                <svg
                  className="w-6 h-6 text-white"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <div>
                <div className="text-sm font-medium text-gray-500">Pending</div>
                <div className="text-2xl font-bold text-gray-900">
                  {pending.length}
                </div>
              </div>
            </div>
            <div className="text-xs text-gray-500">Awaiting action</div>
          </div>

          <div className="card p-6 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
            <div className="flex items-center space-x-3 mb-3">
              <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center">
                <svg
                  className="w-6 h-6 text-white"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>
              <div>
                <div className="text-sm font-medium text-gray-500">
                  Confirmed
                </div>
                <div className="text-2xl font-bold text-gray-900">
                  {confirmed.length}
                </div>
              </div>
            </div>
            <div className="text-xs text-gray-500">Ready to serve</div>
          </div>

          <div className="card p-6 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
            <div className="flex items-center space-x-3 mb-3">
              <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-pink-600 rounded-xl flex items-center justify-center">
                <svg
                  className="w-6 h-6 text-white"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </div>
              <div>
                <div className="text-sm font-medium text-gray-500">
                  Rejected
                </div>
                <div className="text-2xl font-bold text-gray-900">
                  {rejected.length}
                </div>
              </div>
            </div>
            <div className="text-xs text-gray-500">Declined requests</div>
          </div>
        </div>

        {/* Enhanced Tab Navigation */}
        <div className="flex gap-3 mb-6 p-2 bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-white/20">
          {[
            { key: "pending", label: "Pending", icon: "⏳" },
            { key: "confirmed", label: "Confirmed", icon: "✅" },
            { key: "rejected", label: "Rejected", icon: "❌" },
          ].map((t) => (
            <button
              key={t.key}
              onClick={() => setActiveTab(t.key)}
              className={`${
                activeTab === t.key
                  ? "bg-gradient-to-r from-red-600 to-red-700 text-white shadow-lg transform scale-105"
                  : "bg-white/60 text-gray-700 hover:bg-white/80 hover:shadow-md"
              } flex items-center space-x-2 px-6 py-3 rounded-xl text-sm font-medium transition-all duration-200 hover:transform hover:scale-105 border border-gray-200/50`}
            >
              <span className="text-base">{t.icon}</span>
              <span>{t.label}</span>
            </button>
          ))}
        </div>
        {error && (
          <div className="mb-6 p-4 bg-red-50/90 backdrop-blur-sm border border-red-200 rounded-2xl shadow-lg">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center">
                <svg
                  className="w-4 h-4 text-red-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <div className="text-red-800 font-medium">{error}</div>
            </div>
          </div>
        )}

        {loading ? (
          <div className="grid gap-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="card p-8 animate-pulse">
                <div className="flex items-center justify-between mb-6">
                  <div className="h-6 bg-gray-200 rounded w-32"></div>
                  <div className="h-6 bg-gray-200 rounded w-16"></div>
                </div>
                <div className="space-y-4">
                  {[...Array(2)].map((_, j) => (
                    <div key={j} className="bg-gray-50 p-4 rounded-xl">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-gray-200 rounded-full"></div>
                        <div className="flex-1">
                          <div className="h-4 bg-gray-200 rounded w-32 mb-2"></div>
                          <div className="h-3 bg-gray-200 rounded w-48"></div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : activeTab === "pending" ? (
          <Section title="Pending Reservations" items={pending} actionButtons />
        ) : activeTab === "confirmed" ? (
          <Section title="Confirmed" items={confirmed} />
        ) : (
          <Section title="Rejected" items={rejected} />
        )}
      </div>
    </div>
  );
}

export default StaffDashboard;
