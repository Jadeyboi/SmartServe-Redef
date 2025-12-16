import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { reservationsAPI, getCurrentUser } from "../utils/api";
import {
  ArrowLeft,
  RefreshCw,
  Calendar,
  Clock,
  Users,
  CheckCircle,
  XCircle,
  CreditCard,
  AlertTriangle,
  MapPin,
  Phone,
  Mail,
} from "lucide-react";
import { InlineLoader } from "../components";
import { formatId, formatReservationId } from "../utils/format";

export default function PatronReservations() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [list, setList] = useState([]);

  const patronId = useMemo(() => {
    const user = getCurrentUser();
    // Try user.uid, else a stored patron id, else empty
    return user?.uid || localStorage.getItem("patronID") || "";
  }, []);

  const fetchMine = async () => {
    if (!patronId) {
      setError("Missing patron ID");
      setLoading(false);
      return;
    }
    setLoading(true);
    setError("");
    try {
      const resp = await reservationsAPI.getByPatron(patronId);
      const all = [
        ...(resp.pending || []),
        ...(resp.confirmed || []),
        ...(resp.cancelled || []),
        ...(resp.rejected || []),
      ];
      setList(all);
    } catch (e) {
      setError(e.message || "Failed to load reservations");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMine();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [patronId]);

  const handlePay = async (reservationId) => {
    try {
      await reservationsAPI.pay(reservationId);
      fetchMine();
    } catch (e) {
      setError(e.message || "Payment failed");
    }
  };

  const handleCancel = async (reservationId) => {
    try {
      await reservationsAPI.cancel(reservationId);
      fetchMine();
    } catch (e) {
      setError(e.message || "Cancel failed");
    }
  };

  const getStatusConfig = (status) => {
    const configs = {
      pending: {
        color: "bg-yellow-100 text-yellow-800 border-yellow-200",
        icon: Clock,
        label: "Pending Review",
      },
      pending_payment: {
        color: "bg-amber-100 text-amber-800 border-amber-200",
        icon: CreditCard,
        label: "Payment Required",
      },
      confirmed: {
        color: "bg-green-100 text-green-800 border-green-200",
        icon: CheckCircle,
        label: "Confirmed",
      },
      cancelled: {
        color: "bg-gray-100 text-gray-800 border-gray-200",
        icon: XCircle,
        label: "Cancelled",
      },
      rejected: {
        color: "bg-red-100 text-red-800 border-red-200",
        icon: XCircle,
        label: "Rejected",
      },
    };
    return (
      configs[status] || {
        color: "bg-slate-100 text-slate-800 border-slate-200",
        icon: AlertTriangle,
        label: status,
      }
    );
  };

  const StatusBadge = ({ status }) => {
    const config = getStatusConfig(status);
    const Icon = config.icon;
    return (
      <span
        className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium border ${config.color}`}
      >
        <Icon className="w-3 h-3" />
        {config.label}
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-white/70 via-white/60 to-blue-50/70">
      <div className="max-w-6xl mx-auto px-6 py-8">
        {/* Header Section */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8 mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate(-1)}
                className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-xl transition-all duration-200 font-medium text-gray-700"
              >
                <ArrowLeft className="w-4 h-4" />
                Back
              </button>
              <div>
                <h1 className="text-4xl font-bold text-gray-900 mb-2">
                  My Reservations
                </h1>
                <p className="text-gray-600">
                  Track and manage your restaurant reservations
                </p>
              </div>
            </div>
            <button
              onClick={fetchMine}
              disabled={loading}
              className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:opacity-50 text-white rounded-xl font-semibold transition-all duration-200 shadow-lg hover:shadow-xl"
            >
              <RefreshCw
                className={`w-5 h-5 ${loading ? "animate-spin" : ""}`}
              />
              Refresh
            </button>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="mb-8 p-6 bg-red-50 border border-red-200 rounded-xl flex items-center gap-3">
            <AlertTriangle className="w-6 h-6 text-red-600 flex-shrink-0" />
            <div>
              <h3 className="font-semibold text-red-900 mb-1">Error</h3>
              <p className="text-red-700">{error}</p>
            </div>
          </div>
        )}

        {/* Content */}
        {loading ? (
          <InlineLoader
            message="Loading your reservations..."
            variant="primary"
            size="lg"
          />
        ) : list.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-12 text-center">
            <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-700 mb-2">
              No Reservations Yet
            </h3>
            <p className="text-gray-500 mb-6">
              You haven't made any reservations. Start exploring restaurants to
              book your first table!
            </p>
            <button
              onClick={() => navigate("/restaurants")}
              className="px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-colors"
            >
              Browse Restaurants
            </button>
          </div>
        ) : (
          <div className="grid gap-6">
            {list.map((reservation) => (
              <div
                key={reservation.id}
                className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6 hover:shadow-xl transition-all duration-300"
              >
                <div className="flex items-start justify-between mb-6">
                  <div>
                    <div className="flex items-center gap-3 mb-2">
                      <MapPin className="w-5 h-5 text-blue-600" />
                      <h3 className="text-xl font-bold text-gray-900">
                        {reservation.restaurantName || formatId(reservation.restaurantID)}
                      </h3>
                    </div>
                    <p className="text-gray-500 text-sm">{formatReservationId(reservation.id)}</p>
                  </div>
                  <StatusBadge status={reservation.status} />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                  <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-xl">
                    <Calendar className="w-5 h-5 text-blue-600" />
                    <div>
                      <p className="text-xs text-blue-600 font-medium">Date</p>
                      <p className="font-semibold text-blue-900">
                        {reservation.reservationDate}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-3 bg-green-50 rounded-xl">
                    <Clock className="w-5 h-5 text-green-600" />
                    <div>
                      <p className="text-xs text-green-600 font-medium">Time</p>
                      <p className="font-semibold text-green-900">
                        {reservation.reservationTime}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-3 bg-purple-50 rounded-xl">
                    <Users className="w-5 h-5 text-purple-600" />
                    <div>
                      <p className="text-xs text-purple-600 font-medium">
                        Party Size
                      </p>
                      <p className="font-semibold text-purple-900">
                        {reservation.capacity} guests
                      </p>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center gap-3 pt-4 border-t border-gray-100">
                  {reservation.status === "pending_payment" && (
                    <button
                      onClick={() => handlePay(reservation.id)}
                      className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl font-semibold hover:from-blue-700 hover:to-blue-800 transition-all duration-200 shadow-md hover:shadow-lg"
                    >
                      <CreditCard className="w-4 h-4" />
                      Pay Now
                    </button>
                  )}
                  {(reservation.status === "pending" ||
                    reservation.status === "pending_payment" ||
                    reservation.status === "confirmed") && (
                    <button
                      onClick={() => handleCancel(reservation.id)}
                      className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-xl font-semibold hover:bg-gray-200 transition-all duration-200"
                    >
                      <XCircle className="w-4 h-4" />
                      Cancel
                    </button>
                  )}
                  {reservation.status === "confirmed" && (
                    <div className="ml-auto flex items-center gap-2 text-green-700 text-sm">
                      <CheckCircle className="w-4 h-4" />
                      <span className="font-medium">Reservation Confirmed</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
