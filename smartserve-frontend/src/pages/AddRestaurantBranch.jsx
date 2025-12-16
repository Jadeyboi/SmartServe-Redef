import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  MapPin,
  Phone,
  Building,
  Camera,
  Upload,
  X,
  Map,
} from "lucide-react";
import { ButtonLoader } from "../components";
import api from "../utils/api";

function AddRestaurantBranch() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    restaurantName: "",
    address: "",
    contactNumber: "",
    latitude: null,
    longitude: null,
  });
  const [photo, setPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [isPageLoading, setIsPageLoading] = useState(true);
  const [useManualCoordinates, setUseManualCoordinates] = useState(false);

  // Helper function to navigate to correct dashboard based on user role
  const navigateToDashboard = () => {
    const isAdmin = localStorage.getItem("idToken");
    const isStaff = localStorage.getItem("staffIdToken");
    
    if (isAdmin) {
      navigate("/dashboard");
    } else if (isStaff) {
      navigate("/staff/dashboard");
    } else {
      navigate("/dashboard"); // Default to admin dashboard
    }
  };

  // Check authentication on component mount
  useEffect(() => {
    const token =
      localStorage.getItem("idToken") ||
      localStorage.getItem("staffIdToken") ||
      localStorage.getItem("chefIdToken");
    const user = localStorage.getItem("currentUser");

    console.log(
      "Auth debug - Token:",
      token ? `${token.substring(0, 20)}...` : "No token"
    );
    console.log("Auth debug - User:", user ? JSON.parse(user) : "No user");

    if (!token) {
      setError(
        "You need to be logged in to add a restaurant. Please login first."
      );
    }
  }, []);

  // Simulate page loading
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsPageLoading(false);
    }, 1500); // 1.5 second loading time

    return () => clearTimeout(timer);
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleCoordinateChange = (e) => {
    const { name, value } = e.target;
    const numValue = value === '' ? null : parseFloat(value);
    setFormData((prev) => ({
      ...prev,
      [name]: numValue,
    }));
  };

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      setLoading(true);
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setFormData((prev) => ({
            ...prev,
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          }));
          setLoading(false);
        },
        (error) => {
          setError("Unable to get your location. Please enter coordinates manually.");
          setLoading(false);
        }
      );
    } else {
      setError("Geolocation is not supported by your browser.");
    }
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith("image/")) {
        setError("Please select a valid image file");
        return;
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        setError("Image file size must be less than 5MB");
        return;
      }

      setPhoto(file);

      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result);
      };
      reader.readAsDataURL(file);
      setError(""); // Clear any previous errors
    }
  };

  const removePhoto = () => {
    setPhoto(null);
    setPhotoPreview(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      console.log("Submitting restaurant data:", formData);

      // Create FormData for multipart/form-data upload
      const submitData = new FormData();
      submitData.append("restaurantName", formData.restaurantName);
      submitData.append("address", formData.address);
      submitData.append("contactNumber", formData.contactNumber);
      
      if (formData.latitude && formData.longitude) {
        submitData.append("latitude", formData.latitude);
        submitData.append("longitude", formData.longitude);
      }

      if (photo) {
        submitData.append("photo", photo);
      }

      const response = await api.restaurants.createWithPhoto(submitData);

      console.log("Backend response:", response);

      if (response.message) {
        // Successfully added restaurant
        console.log("Restaurant added successfully, navigating to dashboard");
        navigateToDashboard();
      }
    } catch (err) {
      console.error("Error adding restaurant:", err);

      if (
        err.message?.includes("401") ||
        err.message?.includes("Unauthorized")
      ) {
        setError("Authentication failed. Please login again.");
        // Clear auth data and redirect to login
        api.utils.clearAuth();
        navigate("/login");
      } else {
        setError(err.message || "Failed to add restaurant branch");
      }
    } finally {
      setLoading(false);
    }
  };

  // Show page loader while loading
  if (isPageLoading) {
    return (
      <div className="min-h-screen restaurant-bg flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading Add Branch Form...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen restaurant-bg relative">
      {/* Subtle Background Elements */}
      <div className="absolute top-32 left-32 w-72 h-72 bg-red-200/6 rounded-full blur-3xl animate-pulse" />
      <div
        className="absolute bottom-32 right-32 w-64 h-64 bg-red-300/4 rounded-full blur-3xl animate-pulse"
        style={{ animationDelay: "1.5s" }}
      />
      <div
        className="absolute top-1/3 left-1/4 w-56 h-56 bg-red-400/3 rounded-full blur-2xl animate-pulse"
        style={{ animationDelay: "0.7s" }}
      />

      {/* Header */}
      <div className="glass-effect shadow-lg border-b border-white/20">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center space-x-4">
            <button
              onClick={navigateToDashboard}
              className="p-3 hover:bg-white/50 rounded-xl transition-all duration-200 group"
            >
              <ArrowLeft className="w-6 h-6 text-gray-600 group-hover:text-red-600 transition-colors duration-200" />
            </button>
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-red-600 via-red-700 to-red-800 bg-clip-text text-transparent">
                Add New Branch
              </h1>
              <p className="text-gray-600 text-lg">
                Create a new restaurant location
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-3xl mx-auto px-6 py-12">
        <div className="card p-10 animate-fade-in">
          <div className="text-center mb-8">
            <div className="w-20 h-20 bg-gradient-to-br from-red-600 to-red-700 rounded-3xl flex items-center justify-center mx-auto mb-4 shadow-2xl">
              <Building className="w-10 h-10 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Restaurant Information
            </h2>
            <p className="text-gray-600">
              Fill in the details to create your new restaurant branch
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Restaurant Name */}
            <div className="space-y-3">
              <label
                htmlFor="restaurantName"
                className="block text-sm font-semibold text-gray-700"
              >
                <Building className="w-5 h-5 inline mr-2" />
                Restaurant Name
              </label>
              <input
                type="text"
                id="restaurantName"
                name="restaurantName"
                value={formData.restaurantName}
                onChange={handleInputChange}
                required
                className="input-field"
                placeholder="Enter restaurant name"
              />
            </div>

            {/* Address */}
            <div className="space-y-3">
              <label
                htmlFor="address"
                className="block text-sm font-semibold text-gray-700"
              >
                <MapPin className="w-5 h-5 inline mr-2" />
                Restaurant Address
              </label>
              <input
                type="text"
                id="address"
                name="address"
                value={formData.address}
                onChange={handleInputChange}
                required
                className="input-field"
                placeholder="Enter complete restaurant address"
              />
            </div>

            {/* Location Coordinates */}
            <div className="space-y-3">
              <label className="block text-sm font-semibold text-gray-700">
                <Map className="w-5 h-5 inline mr-2" />
                Restaurant Location (Optional)
              </label>
              
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                <p className="text-sm text-blue-800 mb-3">
                  📍 You can add location coordinates in three ways:
                </p>
                <ul className="text-xs text-blue-700 space-y-1 ml-4 list-disc">
                  <li>Use your current location</li>
                  <li>Enter coordinates manually (find them on Google Maps)</li>
                  <li>View location on OpenStreetMap after entering coordinates</li>
                </ul>
              </div>

              <div className="flex gap-3 mb-4">
                <button
                  type="button"
                  onClick={getCurrentLocation}
                  className="btn-secondary flex-1 py-3"
                  disabled={loading}
                >
                  <MapPin className="w-4 h-4 inline mr-2" />
                  Use Current Location
                </button>
                <button
                  type="button"
                  onClick={() => setUseManualCoordinates(!useManualCoordinates)}
                  className="btn-secondary flex-1 py-3"
                >
                  {useManualCoordinates ? 'Hide' : 'Enter'} Coordinates
                </button>
              </div>

              {useManualCoordinates && (
                <div className="grid grid-cols-2 gap-4 animate-slide-up">
                  <div>
                    <label htmlFor="latitude" className="block text-sm font-medium text-gray-700 mb-2">
                      Latitude
                    </label>
                    <input
                      type="number"
                      id="latitude"
                      name="latitude"
                      value={formData.latitude || ''}
                      onChange={handleCoordinateChange}
                      step="any"
                      className="input-field"
                      placeholder="e.g., 14.5995"
                    />
                  </div>
                  <div>
                    <label htmlFor="longitude" className="block text-sm font-medium text-gray-700 mb-2">
                      Longitude
                    </label>
                    <input
                      type="number"
                      id="longitude"
                      name="longitude"
                      value={formData.longitude || ''}
                      onChange={handleCoordinateChange}
                      step="any"
                      className="input-field"
                      placeholder="e.g., 120.9842"
                    />
                  </div>
                </div>
              )}

              {formData.latitude && formData.longitude && (
                <div className="mt-4 space-y-3">
                  <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                    <p className="text-sm text-green-800 font-medium">
                      ✓ Location coordinates set!
                    </p>
                    <p className="text-xs text-green-600 mt-1">
                      Coordinates: {formData.latitude.toFixed(6)}, {formData.longitude.toFixed(6)}
                    </p>
                  </div>
                  
                  {/* OpenStreetMap Preview */}
                  <div className="border-2 border-gray-300 rounded-lg overflow-hidden shadow-md">
                    <iframe
                      width="100%"
                      height="300"
                      frameBorder="0"
                      scrolling="no"
                      marginHeight="0"
                      marginWidth="0"
                      src={`https://www.openstreetmap.org/export/embed.html?bbox=${formData.longitude-0.01},${formData.latitude-0.01},${formData.longitude+0.01},${formData.latitude+0.01}&layer=mapnik&marker=${formData.latitude},${formData.longitude}`}
                      style={{ border: 0 }}
                    />
                  </div>
                  <a
                    href={`https://www.openstreetmap.org/?mlat=${formData.latitude}&mlon=${formData.longitude}#map=15/${formData.latitude}/${formData.longitude}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-blue-600 hover:text-blue-800 underline block text-center"
                  >
                    View larger map on OpenStreetMap →
                  </a>
                </div>
              )}
            </div>

            {/* Contact Number */}
            <div className="space-y-3">
              <label
                htmlFor="contactNumber"
                className="block text-sm font-semibold text-gray-700"
              >
                <Phone className="w-5 h-5 inline mr-2" />
                Contact Number
              </label>
              <input
                type="tel"
                id="contactNumber"
                name="contactNumber"
                value={formData.contactNumber}
                onChange={handleInputChange}
                required
                className="input-field"
                placeholder="Enter contact number (e.g., +63 123 456 7890)"
              />
            </div>

            {/* Restaurant Photo */}
            <div className="space-y-3">
              <label className="block text-sm font-semibold text-gray-700">
                <Camera className="w-5 h-5 inline mr-2" />
                Restaurant Photo
              </label>

              {!photoPreview ? (
                <div className="relative">
                  <input
                    type="file"
                    id="photo"
                    accept="image/*"
                    onChange={handlePhotoChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-red-500 transition-colors duration-200 bg-gray-50 hover:bg-gray-100">
                    <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600 font-medium">
                      Click to upload restaurant photo
                    </p>
                    <p className="text-gray-400 text-sm mt-2">
                      JPG, PNG or GIF (max 5MB)
                    </p>
                  </div>
                </div>
              ) : (
                <div className="relative">
                  <img
                    src={photoPreview}
                    alt="Restaurant preview"
                    className="w-full h-64 object-cover rounded-lg shadow-md"
                  />
                  <button
                    type="button"
                    onClick={removePhoto}
                    className="absolute top-2 right-2 p-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors duration-200 shadow-lg"
                  >
                    <X className="w-4 h-4" />
                  </button>
                  <div className="absolute bottom-2 left-2 bg-black/70 text-white px-3 py-1 rounded-lg text-sm">
                    {photo?.name}
                  </div>
                </div>
              )}
            </div>

            {/* Error Message */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-4 animate-slide-up">
                <p className="text-red-600 text-sm font-medium">{error}</p>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex space-x-4 pt-6">
              <button
                type="button"
                onClick={navigateToDashboard}
                className="flex-1 btn-secondary py-4"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 btn-primary py-4 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? <ButtonLoader size="small" /> : "Add Branch"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default AddRestaurantBranch;
