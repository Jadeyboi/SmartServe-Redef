import React, { useEffect, useState } from "react";
import {
  MapPin,
  Navigation,
  Clock,
  User,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import api from "../utils/api";

function CustomerTracker({ restaurantId }) {
  const [trackedCustomers, setTrackedCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchTrackedCustomers = async () => {
    if (!restaurantId) {
      setError("No restaurant ID provided");
      setLoading(false);
      return;
    }

    try {
      const response = await api.location.getTrackedCustomers(restaurantId);
      if (response.success) {
        setTrackedCustomers(response.data || []);
        setError("");
      } else {
        setError(response.error || "Failed to fetch tracked customers");
      }
    } catch (e) {
      console.error("Error fetching tracked customers:", e);
      setError("Failed to fetch customer locations");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrackedCustomers();
    // Refresh every 30 seconds
    const interval = setInterval(fetchTrackedCustomers, 30000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [restaurantId]);

  const getProximityColor = (status) => {
    switch (status) {
      case "arrived":
        return "bg-green-100 text-green-800 border-green-200";
      case "nearby":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "approaching":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const getProximityLabel = (status) => {
    switch (status) {
      case "arrived":
        return "Arrived";
      case "nearby":
        return "Nearby";
      case "approaching":
        return "Approaching";
      default:
        return "Far";
    }
  };

  const getProximityIcon = (status) => {
    switch (status) {
      case "arrived":
        return "🎯";
      case "nearby":
        return "📍";
      case "approaching":
        return "🚗";
      default:
        return "🗺️";
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8">
        <div className="flex items-center justify-center">
          <RefreshCw className="w-6 h-6 text-blue-600 animate-spin" />
          <span className="ml-3 text-gray-600">Loading customer locations...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-2xl shadow-lg border border-red-200 p-8">
        <div className="flex items-center gap-3 text-red-700">
          <AlertCircle className="w-6 h-6" />
          <span>{error}</span>
        </div>
      </div>
    );
  }

  if (trackedCustomers.length === 0) {
    return (
      <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8 text-center">
        <MapPin className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-gray-700 mb-2">
          No Customers Being Tracked
        </h3>
        <p className="text-gray-500">
          Customers with confirmed reservations will appear here when they share their location.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Navigation className="w-6 h-6 text-blue-600" />
          <h2 className="text-2xl font-bold text-gray-900">
            Customer Tracking
          </h2>
          <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
            {trackedCustomers.length} active
          </span>
        </div>
        <button
          onClick={fetchTrackedCustomers}
          className="flex items-center gap-2 px-4 py-2 bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-xl transition-all duration-200 font-medium"
        >
          <RefreshCw className="w-4 h-4" />
          Refresh
        </button>
      </div>

      <div className="grid gap-4">
        {trackedCustomers.map((customer) => (
          <div
            key={customer.reservationID}
            className="border border-gray-200 rounded-xl p-4 hover:shadow-md transition-all duration-200"
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold text-lg">
                  {customer.customerName.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 text-lg">
                    {customer.customerName}
                  </h3>
                  <p className="text-sm text-gray-500">
                    Table {customer.tableNumber} • {customer.reservationTime}
                  </p>
                </div>
              </div>
              <span
                className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium border ${getProximityColor(
                  customer.location.proximityStatus
                )}`}
              >
                <span>{getProximityIcon(customer.location.proximityStatus)}</span>
                {getProximityLabel(customer.location.proximityStatus)}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-4 mb-3">
              <div className="flex items-center gap-2 text-sm">
                <MapPin className="w-4 h-4 text-gray-500" />
                <div>
                  <p className="text-gray-500 text-xs">Distance</p>
                  <p className="font-semibold text-gray-900">
                    {customer.location.distance} km
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Clock className="w-4 h-4 text-gray-500" />
                <div>
                  <p className="text-gray-500 text-xs">ETA</p>
                  <p className="font-semibold text-gray-900">
                    {customer.location.estimatedArrivalMinutes} min
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <User className="w-4 h-4 text-gray-500" />
                <div>
                  <p className="text-gray-500 text-xs">Pre-orders</p>
                  <p className="font-semibold text-gray-900">
                    {customer.orderCount} items
                  </p>
                </div>
              </div>
            </div>

            {customer.hasPreOrders && (
              <div className="mt-3 pt-3 border-t border-gray-100">
                {customer.location.proximityStatus === "arrived" && (
                  <div className="flex items-center gap-2 text-green-700 text-sm font-medium">
                    <AlertCircle className="w-4 h-4" />
                    Customer has arrived! Ready to serve.
                  </div>
                )}
                {customer.location.proximityStatus === "nearby" && (
                  <div className="flex items-center gap-2 text-blue-700 text-sm font-medium">
                    <AlertCircle className="w-4 h-4" />
                    Customer is nearby. Start preparing orders now!
                  </div>
                )}
                {customer.location.proximityStatus === "approaching" && (
                  <div className="flex items-center gap-2 text-yellow-700 text-sm font-medium">
                    <AlertCircle className="w-4 h-4" />
                    Customer is approaching. Get ready to cook.
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default CustomerTracker;
