import React, { useEffect, useState, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  MapPin,
  Navigation,
  Clock,
  CheckCircle,
  AlertCircle,
  Power,
  RefreshCw,
  Home,
  Phone,
  Mail,
} from "lucide-react";
import api from "../utils/api";

function MobileTracking() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  
  const [isTracking, setIsTracking] = useState(false);
  const [location, setLocation] = useState(null);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("idle");
  const [reservation, setReservation] = useState(null);
  const [restaurant, setRestaurant] = useState(null);
  
  const watchIdRef = useRef(null);
  const intervalRef = useRef(null);
  
  const reservationID = searchParams.get("reservationID");
  const customerID = searchParams.get("customerID");
  const token = searchParams.get("token");

  // Fetch reservation details
  useEffect(() => {
    if (!reservationID || !customerID || !token) {
      setError("Missing required parameters. Please use the link from your reservation confirmation.");
      return;
    }

    // Store token for API calls
    localStorage.setItem("trackingToken", token);
    
    fetchReservationDetails();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reservationID]);

  const fetchReservationDetails = async () => {
    try {
      // You'll need to create this API endpoint
      const response = await api.reservations.getById(reservationID);
      if (response) {
        setReservation(response);
        // Fetch restaurant details if needed
        if (response.restaurantID) {
          const restaurantData = await api.restaurants.getById(response.restaurantID);
          setRestaurant(restaurantData);
        }
      }
    } catch (e) {
      console.error("Error fetching reservation:", e);
    }
  };

  const startTracking = () => {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your device");
      return;
    }

    setStatus("requesting");
    setError("");

    watchIdRef.current = navigator.geolocation.watchPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        sendLocation(latitude, longitude);
      },
      (err) => {
        setError(`Location error: ${err.message}`);
        setStatus("error");
        setIsTracking(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );

    setIsTracking(true);
    setStatus("tracking");
  };

  const stopTracking = () => {
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setIsTracking(false);
    setStatus("stopped");
  };

  const sendLocation = async (latitude, longitude) => {
    try {
      const response = await api.location.updateLocation(
        reservationID,
        customerID,
        latitude,
        longitude
      );

      if (response.success) {
        setLocation(response.data);
        setError("");
        setStatus("active");
      } else {
        setError(response.error || "Failed to update location");
      }
    } catch (e) {
      console.error("Error sending location:", e);
      setError("Failed to send location. Please check your connection.");
    }
  };

  useEffect(() => {
    return () => {
      stopTracking();
    };
  }, []);

  const getStatusColor = () => {
    if (!location) return "bg-gray-100 text-gray-800";
    switch (location.proximityStatus) {
      case "arrived":
        return "bg-green-100 text-green-800 border-green-300";
      case "nearby":
        return "bg-blue-100 text-blue-800 border-blue-300";
      case "approaching":
        return "bg-yellow-100 text-yellow-800 border-yellow-300";
      default:
        return "bg-gray-100 text-gray-800 border-gray-300";
    }
  };

  const getStatusMessage = () => {
    if (!location) return "Waiting to start tracking...";
    switch (location.proximityStatus) {
      case "arrived":
        return "🎯 You've arrived! Your order is being prepared.";
      case "nearby":
        return "📍 You're nearby! We're starting your order now.";
      case "approaching":
        return "🚗 You're on your way! We'll start cooking soon.";
      default:
        return "🗺️ Location shared. We'll notify the restaurant.";
    }
  };

  const getStatusIcon = () => {
    if (!location) return "📍";
    switch (location.proximityStatus) {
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

  if (!reservationID || !customerID || !token) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-500 to-red-700 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-md w-full">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 text-center mb-4">
            Invalid Link
          </h1>
          <p className="text-gray-600 text-center mb-6">
            This tracking link is invalid or expired. Please use the link from your reservation confirmation email.
          </p>
          <button
            onClick={() => navigate("/")}
            className="w-full bg-gradient-to-r from-red-500 to-red-600 text-white py-3 rounded-xl font-semibold hover:from-red-600 hover:to-red-700 transition-all"
          >
            Go to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-500 via-purple-600 to-indigo-600">
      {/* Header */}
      <div className="bg-white/10 backdrop-blur-md border-b border-white/20">
        <div className="max-w-md mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Navigation className="w-6 h-6 text-white" />
            <h1 className="text-xl font-bold text-white">Location Tracking</h1>
          </div>
          <button
            onClick={() => navigate("/")}
            className="p-2 bg-white/20 rounded-lg hover:bg-white/30 transition-all"
          >
            <Home className="w-5 h-5 text-white" />
          </button>
        </div>
      </div>

      <div className="max-w-md mx-auto p-4 space-y-4">
        {/* Status Card */}
        <div className="bg-white rounded-3xl shadow-2xl p-6">
          <div className="text-center mb-6">
            <div className="text-6xl mb-4">{getStatusIcon()}</div>
            <div
              className={`inline-block px-4 py-2 rounded-full text-sm font-semibold border-2 ${getStatusColor()}`}
            >
              {status === "tracking" ? "Tracking Active" : "Not Tracking"}
            </div>
          </div>

          <div className="bg-gradient-to-r from-purple-50 to-indigo-50 rounded-2xl p-4 mb-6">
            <p className="text-center text-gray-700 font-medium">
              {getStatusMessage()}
            </p>
          </div>

          {/* Location Info */}
          {location && (
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="bg-gray-50 rounded-xl p-4 text-center">
                <MapPin className="w-5 h-5 text-purple-600 mx-auto mb-2" />
                <p className="text-xs text-gray-500 mb-1">Distance</p>
                <p className="text-lg font-bold text-gray-900">
                  {location.distance} km
                </p>
              </div>
              <div className="bg-gray-50 rounded-xl p-4 text-center">
                <Clock className="w-5 h-5 text-purple-600 mx-auto mb-2" />
                <p className="text-xs text-gray-500 mb-1">ETA</p>
                <p className="text-lg font-bold text-gray-900">
                  {location.estimatedArrivalMinutes} min
                </p>
              </div>
            </div>
          )}

          {/* Error Display */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          {/* Control Buttons */}
          <div className="space-y-3">
            {!isTracking ? (
              <button
                onClick={startTracking}
                className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 text-white py-4 rounded-xl font-semibold text-lg shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2"
              >
                <Power className="w-5 h-5" />
                Start Sharing Location
              </button>
            ) : (
              <button
                onClick={stopTracking}
                className="w-full bg-gradient-to-r from-red-500 to-red-600 text-white py-4 rounded-xl font-semibold text-lg shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2"
              >
                <Power className="w-5 h-5" />
                Stop Sharing
              </button>
            )}

            {location && (
              <button
                onClick={() => sendLocation(location.latitude, location.longitude)}
                className="w-full bg-gray-100 text-gray-700 py-3 rounded-xl font-semibold hover:bg-gray-200 transition-all flex items-center justify-center gap-2"
              >
                <RefreshCw className="w-4 h-4" />
                Refresh Location
              </button>
            )}
          </div>
        </div>

        {/* Reservation Details */}
        {reservation && (
          <div className="bg-white rounded-3xl shadow-2xl p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-green-600" />
              Your Reservation
            </h2>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Restaurant</span>
                <span className="font-semibold text-gray-900">
                  {reservation.restaurantName || "Loading..."}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Date</span>
                <span className="font-semibold text-gray-900">
                  {reservation.reservationDate}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Time</span>
                <span className="font-semibold text-gray-900">
                  {reservation.reservationTime}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Table</span>
                <span className="font-semibold text-gray-900">
                  {reservation.assignedTable || "TBA"}
                </span>
              </div>
              {reservation.orders && reservation.orders.length > 0 && (
                <div className="pt-3 border-t border-gray-200">
                  <span className="text-gray-600 block mb-2">Pre-Orders:</span>
                  <div className="space-y-2">
                    {reservation.orders.map((order, idx) => (
                      <div
                        key={idx}
                        className="flex justify-between items-center bg-purple-50 rounded-lg p-2"
                      >
                        <span className="text-sm text-gray-900">
                          {order.dishName || order.name}
                        </span>
                        <span className="text-sm font-semibold text-purple-600">
                          x{order.quantity}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Restaurant Contact */}
        {restaurant && (
          <div className="bg-white rounded-3xl shadow-2xl p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4">
              Restaurant Contact
            </h2>
            <div className="space-y-3">
              {restaurant.phone && (
                <a
                  href={`tel:${restaurant.phone}`}
                  className="flex items-center gap-3 p-3 bg-green-50 rounded-xl hover:bg-green-100 transition-all"
                >
                  <Phone className="w-5 h-5 text-green-600" />
                  <span className="text-gray-900 font-medium">
                    {restaurant.phone}
                  </span>
                </a>
              )}
              {restaurant.email && (
                <a
                  href={`mailto:${restaurant.email}`}
                  className="flex items-center gap-3 p-3 bg-blue-50 rounded-xl hover:bg-blue-100 transition-all"
                >
                  <Mail className="w-5 h-5 text-blue-600" />
                  <span className="text-gray-900 font-medium">
                    {restaurant.email}
                  </span>
                </a>
              )}
            </div>
          </div>
        )}

        {/* Info Box */}
        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/20">
          <p className="text-white text-sm text-center">
            💡 Keep this page open while traveling to the restaurant. Your location will be shared automatically.
          </p>
        </div>

        {/* Last Updated */}
        {location && (
          <div className="text-center">
            <p className="text-white/80 text-xs">
              Last updated: {new Date(location.lastUpdated).toLocaleTimeString()}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default MobileTracking;
