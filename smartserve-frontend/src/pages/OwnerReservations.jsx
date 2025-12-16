import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { reservationsAPI } from "../utils/api";
import { formatReservationId } from "../utils/format";
import {
  ArrowLeft,
  RefreshCw,
  Calendar,
  Clock,
  Users,
  CheckCircle,
  XCircle,
  Eye,
  CreditCard,
  AlertCircle,
  Trash2,
} from "lucide-react";
import { InlineLoader } from "../components";

export default function OwnerReservations() {
  const navigate = useNavigate();
  const { id: routeRestaurantId } = useParams();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [pending, setPending] = useState([]);
  const [pendingPayment, setPendingPayment] = useState([]);
  const [confirmed, setConfirmed] = useState([]);
  const [rejected, setRejected] = useState([]);

  const restaurantId = useMemo(() => {
    return routeRestaurantId || localStorage.getItem("restaurantID") || "";
  }, [routeRestaurantId]);

  const fetchAll = async () => {
    if (!restaurantId) {
      setError("Missing restaurant ID");
      setLoading(false);
      return;
    }
    setLoading(true);
    setError("");
    try {
      const data = await reservationsAPI.getAllByRestaurant(restaurantId);
      setPending(data.pending);
      setPendingPayment(data.pending_payment || []);
      setConfirmed(data.confirmed);
      setRejected(data.rejected);
    } catch (e) {
      setError(e.message || "Failed to load reservations");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [restaurantId]);

  const handleAccept = async (reservationId) => {
    try {
      await reservationsAPI.accept(reservationId);
      fetchAll();
    } catch (e) {
      setError(e.message || "Failed to accept reservation");
    }
  };

  const handleReject = async (reservationId) => {
    try {
      await reservationsAPI.reject(reservationId);
      fetchAll();
    } catch (e) {
      setError(e.message || "Failed to reject reservation");
    }
  };

  const handleDelete = async (reservationId) => {
    if (!window.confirm("Are you sure you want to delete this reservation? This action cannot be undone.")) {
      return;
    }
    try {
      await reservationsAPI.delete(reservationId);
      fetchAll();
    } catch (e) {
      setError(e.message || "Failed to delete reservation");
    }
  };

  const getSectionIcon = (title) => {
    switch (title) {
      case "Pending":
        return <Clock className="w-5 h-5 text-yellow-600" />;
      case "Awaiting Payment":
        return <CreditCard className="w-5 h-5 text-amber-600" />;
      case "Confirmed":
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case "Rejected":
        return <XCircle className="w-5 h-5 text-red-600" />;
      default:
        return <Calendar className="w-5 h-5 text-gray-600" />;
    }
  };

  const getSectionColor = (title) => {
    switch (title) {
      case "Pending":
        return "border-yellow-200 bg-yellow-50";
      case "Awaiting Payment":
        return "border-amber-200 bg-amber-50";
      case "Confirmed":
        return "border-green-200 bg-green-50";
      case "Rejected":
        return "border-red-200 bg-red-50";
      default:
        return "border-gray-200 bg-gray-50";
    }
  };

  const Section = ({ title, items, actions }) => (
    <div className="mb-8">
      <div className="flex items-center gap-3 mb-4">
        {getSectionIcon(title)}
        <h2 className="text-2xl font-bold text-gray-900">{title}</h2>
        <span className="bg-gray-100 text-gray-800 px-3 py-1 rounded-full text-sm font-medium">
          {items.length}
        </span>
      </div>
      {items.length === 0 ? (
        <div
          className={`${getSectionColor(
            title
          )} border-2 rounded-xl p-8 text-center`}
        >
          <div className="w-16 h-16 mx-auto mb-4 bg-white rounded-full flex items-center justify-center">
            {getSectionIcon(title)}
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            No {title.toLowerCase()}
          </h3>
          <p className="text-gray-600">No reservations in this category yet.</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left px-6 py-4 font-semibold text-gray-900">
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4" />
                      Customer
                    </div>
                  </th>
                  <th className="text-left px-6 py-4 font-semibold text-gray-900">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      Date
                    </div>
                  </th>
                  <th className="text-left px-6 py-4 font-semibold text-gray-900">
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4" />
                      Time
                    </div>
                  </th>
                  <th className="text-left px-6 py-4 font-semibold text-gray-900">
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4" />
                      Guests
                    </div>
                  </th>
                  <th className="text-center px-6 py-4 font-semibold text-gray-900">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {items.map((r, index) => (
                  <tr
                    key={r.id}
                    className="hover:bg-gray-50 transition-colors duration-200"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold">
                          {(r.customerName ||
                            r.customerID ||
                            "?")[0].toUpperCase()}
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900">
                            {r.customerName || "Anonymous"}
                          </p>
                          <p className="text-sm text-gray-500">
                            {formatReservationId(r.id || r.reservationID)}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                          <Calendar className="w-4 h-4 text-blue-600" />
                        </div>
                        <span className="font-medium text-gray-900">
                          {r.reservationDate}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                          <Clock className="w-4 h-4 text-green-600" />
                        </div>
                        <span className="font-medium text-gray-900">
                          {r.reservationTime}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                          <Users className="w-4 h-4 text-purple-600" />
                        </div>
                        <span className="font-semibold text-gray-900">
                          {r.capacity} guests
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-2">
                        {actions(r)}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-white/70 via-white/60 to-red-50/70">
      <div className="max-w-7xl mx-auto px-6 py-8">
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
                  Reservation Management
                </h1>
                <p className="text-gray-600">
                  Manage and track all restaurant reservations
                </p>
              </div>
            </div>
            <button
              onClick={fetchAll}
              disabled={loading}
              className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 disabled:opacity-50 text-white rounded-xl font-semibold transition-all duration-200 shadow-lg hover:shadow-xl"
            >
              <RefreshCw
                className={`w-5 h-5 ${loading ? "animate-spin" : ""}`}
              />
              Refresh
            </button>
          </div>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-lg border border-yellow-200 p-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-yellow-100 rounded-xl flex items-center justify-center">
                <Clock className="w-6 h-6 text-yellow-600" />
              </div>
              <div>
                <p className="text-sm text-yellow-600 font-medium">Pending</p>
                <p className="text-2xl font-bold text-yellow-900">
                  {pending.length}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-lg border border-amber-200 p-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center">
                <CreditCard className="w-6 h-6 text-amber-600" />
              </div>
              <div>
                <p className="text-sm text-amber-600 font-medium">
                  Awaiting Payment
                </p>
                <p className="text-2xl font-bold text-amber-900">
                  {pendingPayment.length}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-lg border border-green-200 p-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-green-600 font-medium">Confirmed</p>
                <p className="text-2xl font-bold text-green-900">
                  {confirmed.length}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-lg border border-red-200 p-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
                <XCircle className="w-6 h-6 text-red-600" />
              </div>
              <div>
                <p className="text-sm text-red-600 font-medium">Rejected</p>
                <p className="text-2xl font-bold text-red-900">
                  {rejected.length}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="mb-8 p-6 bg-red-50 border border-red-200 rounded-xl flex items-center gap-3">
            <AlertCircle className="w-6 h-6 text-red-600 flex-shrink-0" />
            <div>
              <h3 className="font-semibold text-red-900 mb-1">Error</h3>
              <p className="text-red-700">{error}</p>
            </div>
          </div>
        )}

        {/* Loading State */}
        {loading ? (
          <InlineLoader
            message="Loading reservations..."
            variant="primary"
            size="lg"
          />
        ) : (
          <div className="space-y-8">
            <Section
              title="Pending"
              items={pending}
              actions={(r) => (
                <>
                  <button
                    onClick={() => handleAccept(r.reservationID || r.id)}
                    className="flex items-center gap-1 px-3 py-2 text-xs font-medium rounded-lg bg-green-100 text-green-800 hover:bg-green-200 transition-colors duration-200"
                  >
                    <CheckCircle className="w-3 h-3" />
                    Accept
                  </button>
                  <button
                    onClick={() => handleReject(r.reservationID || r.id)}
                    className="flex items-center gap-1 px-3 py-2 text-xs font-medium rounded-lg bg-red-100 text-red-800 hover:bg-red-200 transition-colors duration-200"
                  >
                    <XCircle className="w-3 h-3" />
                    Reject
                  </button>
                  <button
                    onClick={() => handleDelete(r.reservationID || r.id)}
                    className="flex items-center gap-1 px-3 py-2 text-xs font-medium rounded-lg bg-gray-100 text-gray-800 hover:bg-gray-200 transition-colors duration-200"
                  >
                    <Trash2 className="w-3 h-3" />
                    Delete
                  </button>
                </>
              )}
            />
            <Section
              title="Awaiting Payment"
              items={pendingPayment}
              actions={(r) => (
                <>
                  <button
                    onClick={() => navigate(`/reservations/${r.reservationID || r.id}/details`)}
                    className="flex items-center gap-1 px-3 py-2 text-xs font-medium rounded-lg bg-blue-100 text-blue-800 hover:bg-blue-200 transition-colors duration-200"
                  >
                    <Eye className="w-3 h-3" />
                    View
                  </button>
                  <button
                    onClick={() => handleReject(r.reservationID || r.id)}
                    className="flex items-center gap-1 px-3 py-2 text-xs font-medium rounded-lg bg-red-100 text-red-800 hover:bg-red-200 transition-colors duration-200"
                  >
                    <XCircle className="w-3 h-3" />
                    Cancel
                  </button>
                  <button
                    onClick={() => handleDelete(r.reservationID || r.id)}
                    className="flex items-center gap-1 px-3 py-2 text-xs font-medium rounded-lg bg-gray-100 text-gray-800 hover:bg-gray-200 transition-colors duration-200"
                  >
                    <Trash2 className="w-3 h-3" />
                    Delete
                  </button>
                </>
              )}
            />
            <Section
              title="Confirmed"
              items={confirmed}
              actions={(r) => (
                <>
                  <button
                    onClick={() => navigate(`/reservations/${r.reservationID || r.id}/details`)}
                    className="flex items-center gap-1 px-3 py-2 text-xs font-medium rounded-lg bg-blue-100 text-blue-800 hover:bg-blue-200 transition-colors duration-200"
                  >
                    <Eye className="w-3 h-3" />
                    View
                  </button>
                  <button
                    onClick={() => handleDelete(r.reservationID || r.id)}
                    className="flex items-center gap-1 px-3 py-2 text-xs font-medium rounded-lg bg-gray-100 text-gray-800 hover:bg-gray-200 transition-colors duration-200"
                  >
                    <Trash2 className="w-3 h-3" />
                    Delete
                  </button>
                </>
              )}
            />
            <Section
              title="Rejected"
              items={rejected}
              actions={(r) => (
                <>
                  <button
                    onClick={() => navigate(`/reservations/${r.reservationID || r.id}/details`)}
                    className="flex items-center gap-1 px-3 py-2 text-xs font-medium rounded-lg bg-blue-100 text-blue-800 hover:bg-blue-200 transition-colors duration-200"
                  >
                    <Eye className="w-3 h-3" />
                    View
                  </button>
                  <button
                    onClick={() => handleDelete(r.reservationID || r.id)}
                    className="flex items-center gap-1 px-3 py-2 text-xs font-medium rounded-lg bg-gray-100 text-gray-800 hover:bg-gray-200 transition-colors duration-200"
                  >
                    <Trash2 className="w-3 h-3" />
                    Delete
                  </button>
                </>
              )}
            />
          </div>
        )}
      </div>
    </div>
  );
}
