import React from "react";
import { DashboardHeader, DashboardTabs } from "../components";
import {
  MapPin,
  Phone,
  Users,
  Star,
  Clock,
  Plus,
  ImageIcon,
  Edit3,
  Upload,
  X,
  Save,
  Mail,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import axios from "axios";
import { getImageUrl } from "../utils/api";
import api from "../utils/api";

function Dashboard() {
  const navigate = useNavigate();

  // State for restaurants and error handling
  const [restaurantBranches, setRestaurants] = useState([]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  // State for photo editing
  const [editingPhotoId, setEditingPhotoId] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isUpdating, setIsUpdating] = useState(false);

  // Fetch restaurants from backend
  const fetchRestaurants = () => {
    const token = localStorage.getItem("idToken");

    // Debug: show what user is logged in
    const userData = localStorage.getItem("user");
    console.log("Current user data:", userData);

    if (userData) {
      const user = JSON.parse(userData);
      console.log("User ID (uid):", user.uid);
    }

    console.log(
      "Fetching restaurants with token:",
      token ? `${token.substring(0, 20)}...` : "No token"
    );

    if (!token) {
      setError("No authentication token found. Please login again.");
      setIsLoading(false);
      return;
    }

    console.log("Making API call to fetch restaurants...");
    axios
      .get("http://127.0.0.1:5050/restaurants/owned", {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => {
        console.log("API response received:", res.data);
        if (res.data.success) {
          const data = Array.isArray(res.data.restaurants)
            ? res.data.restaurants
            : [];

          console.log("Raw restaurant data from API:", data);

          // Transform backend data to match frontend expectations
          const transformedData = data.map((restaurant) => ({
            id: restaurant.restaurantID || restaurant.id,
            name: restaurant.restaurantName || "Unknown Restaurant",
            location: restaurant.address || "Address not specified",
            photoURL: restaurant.photoURL || null, // Add photo URL
            status: "active", // Default status since backend doesn't have this
            totalTables: 0, // Default values since backend doesn't have these
            totalChairs: 0,
            occupancyRate: 0,
            rating: 0,
            phone: restaurant.contactNumber || "Phone not specified",
            email: "email@restaurant.com", // Default since backend doesn't have this
            operatingHours: "10:00 AM - 10:00 PM", // Default
            manager: "Manager not assigned", // Default
            staffCount: 0, // Default
            lastUpdated: "Just now", // Default
            address: {
              street: restaurant.address || "Address not specified",
              area: "Area not specified",
              city: "City not specified",
              province: "Province not specified",
              zipCode: "0000",
              country: "Philippines",
            },
            cuisine: "Cuisine not specified", // Default
            features: ["Dine-in"], // Default
            paymentMethods: ["Cash"], // Default
            averageOrderValue: "₱0", // Default
            dailyCustomers: "0", // Default
            monthlyRevenue: "₱0", // Default
          }));

          // If no restaurants found, add a sample restaurant for testing
          // if (transformedData.length === 0) {
          //   console.log("No restaurants found, adding sample data for testing");
          //   transformedData.push({
          //     id: "sample-1",
          //     name: "Sample Restaurant",
          //     location: "123 Sample Street, Sample City",
          //     status: "active",
          //     totalTables: 10,
          //     totalChairs: 40,
          //     occupancyRate: 75,
          //     rating: 4.5,
          //     phone: "+63 123 456 7890",
          //     email: "sample@restaurant.com",
          //     operatingHours: "9:00 AM - 10:00 PM",
          //     manager: "John Doe",
          //     staffCount: 8,
          //     lastUpdated: "2 hours ago",
          //     address: {
          //       street: "123 Sample Street",
          //       area: "Sample Area",
          //       city: "Sample City",
          //       province: "Sample Province",
          //       zipCode: "1234",
          //       country: "Philippines",
          //     },
          //     cuisine: "International",
          //     features: ["Dine-in", "Takeout"],
          //     paymentMethods: ["Cash", "Credit Card"],
          //     averageOrderValue: "₱500",
          //     dailyCustomers: "100-150",
          //     monthlyRevenue: "₱1.5M",
          //   });
          // }

          console.log("Original backend data:", data);
          console.log("Transformed data:", transformedData);

          // Debug photo URLs
          transformedData.forEach((restaurant) => {
            console.log(`Restaurant: ${restaurant.name}`);
            console.log(
              `Original photoURL: ${
                data.find((r) => r.restaurantID === restaurant.id)?.photoURL
              }`
            );
            console.log(`Transformed photoURL: ${restaurant.photoURL}`);
            if (restaurant.photoURL) {
              console.log(
                `Full image URL: ${getImageUrl(restaurant.photoURL)}`
              );
            }
          });

          setRestaurants(transformedData);
          setIsLoading(false);
        } else {
          setError(res.data.message || "Failed to fetch restaurants.");
          setIsLoading(false);
        }
      })
      .catch((err) => {
        if (err.response?.status === 401) {
          setError("Authentication failed. Please login again.");
          // Clear auth data and redirect to home
          localStorage.removeItem("idToken");
          localStorage.removeItem("user");
          navigate("/");
        } else {
          setError(err.response?.data?.error || "Failed to fetch restaurants.");
        }
        setIsLoading(false);
      });
  };

  useEffect(() => {
    fetchRestaurants();
  }, []);

  // Photo editing functions
  const handleEditPhoto = (restaurantId) => {
    setEditingPhotoId(restaurantId);
    setSelectedFile(null);
    setPreviewUrl(null);
  };

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      // Validate file type
      const allowedTypes = [
        "image/png",
        "image/jpg",
        "image/jpeg",
        "image/gif",
      ];
      if (!allowedTypes.includes(file.type)) {
        setError(
          "Invalid file type. Only PNG, JPG, JPEG, and GIF are allowed."
        );
        return;
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        setError("File size too large. Maximum size is 5MB.");
        return;
      }

      setSelectedFile(file);

      // Create preview URL
      const reader = new FileReader();
      reader.onload = (e) => setPreviewUrl(e.target.result);
      reader.readAsDataURL(file);
      setError(""); // Clear any previous errors
    }
  };

  const handleUpdatePhoto = async (restaurantId) => {
    if (!selectedFile) {
      setError("Please select a photo first.");
      return;
    }

    setIsUpdating(true);
    try {
      console.log("Updating photo for restaurant:", restaurantId);
      const result = await api.restaurants.updatePhoto(
        restaurantId,
        selectedFile
      );
      console.log("Photo update result:", result);

      // Update the local state with the new photo URL
      setRestaurants((prevRestaurants) =>
        prevRestaurants.map((restaurant) =>
          restaurant.id === restaurantId
            ? { ...restaurant, photoURL: result.photoURL }
            : restaurant
        )
      );

      // Reset editing state
      setEditingPhotoId(null);
      setSelectedFile(null);
      setPreviewUrl(null);
      setError("");

      console.log("Photo updated successfully!");
    } catch (error) {
      console.error("Error updating photo:", error);
      setError(error.message || "Failed to update photo. Please try again.");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleCancelEdit = () => {
    setEditingPhotoId(null);
    setSelectedFile(null);
    setPreviewUrl(null);
    setError("");
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "active":
        return "text-green-600 bg-green-100";
      case "planning":
        return "text-blue-600 bg-blue-100";
      case "maintenance":
        return "text-yellow-600 bg-yellow-100";
      case "closed":
        return "text-red-600 bg-red-100";
      default:
        return "text-gray-600 bg-gray-100";
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case "active":
        return "Active";
      case "planning":
        return "Planning";
      case "maintenance":
        return "Maintenance";
      case "closed":
        return "Closed";
      default:
        return "Unknown";
    }
  };

  const handleBranchClick = (branchId) => {
    localStorage.setItem("restaurantID", branchId);
    navigate(`/branch/${branchId}`);
  };

  return (
    <div className="min-h-screen restaurant-bg relative">
      {/* Subtle Background Elements */}
      <div className="absolute top-20 right-20 w-64 h-64 bg-red-200/5 rounded-full blur-3xl animate-pulse" />
      <div
        className="absolute bottom-20 left-20 w-80 h-80 bg-red-300/4 rounded-full blur-3xl animate-pulse"
        style={{ animationDelay: "2s" }}
      />
      <div
        className="absolute top-1/2 right-1/4 w-48 h-48 bg-red-400/3 rounded-full blur-2xl animate-pulse"
        style={{ animationDelay: "1s" }}
      />

      <DashboardHeader />

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Page Header */}
        <div className="mb-8 animate-fade-in">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-5xl font-bold bg-gradient-to-r from-red-600 via-red-700 to-red-800 bg-clip-text text-transparent mb-4">
                Restaurant Branches
              </h1>
              <p className="text-gray-600 text-xl">
                Manage and monitor all your restaurant locations
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className="text-2xl font-bold text-gray-900">
                  {restaurantBranches.length}
                </p>
                <p className="text-sm text-gray-500">Total Branches</p>
              </div>
            </div>
          </div>
        </div>

        <DashboardTabs />

        {/* Action Buttons */}
        <div className="mb-8 flex flex-wrap gap-4 animate-slide-up">
          <button
            onClick={() => navigate("/add-branch")}
            className="btn-primary flex items-center space-x-3 text-lg px-8 py-4"
          >
            <Plus className="w-6 h-6" />
            <span>Add New Branch</span>
          </button>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-xl p-4 animate-slide-up">
            <p className="text-red-600 font-medium">{error}</p>
          </div>
        )}

        {/* Restaurant Branches Grid */}
        <div className="mb-6">
          <p className="text-sm text-gray-600 flex items-center space-x-2">
            <span className="w-2 h-2 bg-green-500 rounded-full"></span>
            <span>Found {restaurantBranches.length} restaurant(s)</span>
          </p>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {[1, 2].map((i) => (
              <div key={i} className="card p-8 animate-pulse">
                <div className="h-48 bg-gray-200 rounded-xl mb-6"></div>
                <div className="h-6 bg-gray-200 rounded w-3/4 mb-4"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2 mb-6"></div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="h-20 bg-gray-200 rounded-xl"></div>
                  <div className="h-20 bg-gray-200 rounded-xl"></div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {restaurantBranches.map((branch, index) => (
              <div
                key={branch.id}
                className="card card-hover p-8 cursor-pointer animate-fade-in"
                style={{ animationDelay: `${index * 100}ms` }}
                onClick={() => handleBranchClick(branch.id)}
              >
                {/* Restaurant Photo */}
                <div className="mb-6 rounded-xl overflow-hidden shadow-lg relative">
                  {editingPhotoId === branch.id ? (
                    // Photo editing mode
                    <div
                      className="bg-gray-50 p-6"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="text-center">
                        <h4 className="text-lg font-semibold mb-4">
                          Update Restaurant Photo
                        </h4>

                        {/* Current photo preview or file preview */}
                        <div className="mb-4">
                          {previewUrl ? (
                            <img
                              src={previewUrl}
                              alt="Preview"
                              className="w-full h-48 object-cover rounded-lg"
                            />
                          ) : branch.photoURL ? (
                            <img
                              src={getImageUrl(branch.photoURL)}
                              alt={`${branch.name} current photo`}
                              className="w-full h-48 object-cover rounded-lg opacity-75"
                            />
                          ) : (
                            <div className="w-full h-48 bg-gradient-to-br from-gray-100 to-gray-200 rounded-lg flex items-center justify-center">
                              <ImageIcon className="w-16 h-16 text-gray-400" />
                            </div>
                          )}
                        </div>

                        {/* File input */}
                        <div className="mb-4">
                          <input
                            type="file"
                            accept="image/png,image/jpg,image/jpeg,image/gif"
                            onChange={handleFileSelect}
                            className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-red-50 file:text-red-700 hover:file:bg-red-100"
                          />
                          <p className="text-xs text-gray-500 mt-2">
                            PNG, JPG, JPEG or GIF (max 5MB)
                          </p>
                        </div>

                        {/* Action buttons */}
                        <div className="flex space-x-3 justify-center">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleUpdatePhoto(branch.id);
                            }}
                            disabled={!selectedFile || isUpdating}
                            className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                          >
                            {isUpdating ? (
                              <>
                                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                <span>Updating...</span>
                              </>
                            ) : (
                              <>
                                <Save className="w-4 h-4" />
                                <span>Save Photo</span>
                              </>
                            )}
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleCancelEdit();
                            }}
                            disabled={isUpdating}
                            className="flex items-center space-x-2 px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 disabled:opacity-50 transition-colors"
                          >
                            <X className="w-4 h-4" />
                            <span>Cancel</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    // Normal photo display mode
                    <div className="relative group">
                      {branch.photoURL ? (
                        <img
                          src={getImageUrl(branch.photoURL)}
                          alt={`${branch.name} photo`}
                          className="w-full h-48 object-cover transition-transform duration-300 group-hover:scale-105"
                          onLoad={() =>
                            console.log(
                              `[SUCCESS] Image loaded successfully: ${getImageUrl(
                                branch.photoURL
                              )}`
                            )
                          }
                          onError={(e) => {
                            console.log(
                              `[ERROR] Image failed to load: ${getImageUrl(
                                branch.photoURL
                              )}`
                            );
                            e.target.style.display = "none";
                            e.target.nextElementSibling.style.display = "flex";
                          }}
                        />
                      ) : (
                        <div className="w-full h-48 bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
                          <ImageIcon className="w-16 h-16 text-gray-400" />
                        </div>
                      )}

                      {/* Hidden fallback div */}
                      <div className="w-full h-48 bg-gradient-to-br from-gray-100 to-gray-200 hidden items-center justify-center">
                        <ImageIcon className="w-16 h-16 text-gray-400" />
                      </div>

                      {/* Edit photo button */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleEditPhoto(branch.id);
                        }}
                        className="absolute top-3 right-3 bg-white/90 hover:bg-white text-gray-700 p-2 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-all duration-200 hover:scale-105"
                        title="Edit photo"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>

                {/* Branch Header */}
                <div className="flex items-start justify-between mb-6">
                  <div className="flex-1">
                    <h3 className="text-2xl font-bold text-gray-900 mb-3 group-hover:text-red-600 transition-colors duration-200">
                      {branch.name}
                    </h3>
                    <div className="flex items-center space-x-2 mb-3">
                      <MapPin className="w-5 h-5 text-gray-500" />
                      <span className="text-gray-600">{branch.location}</span>
                    </div>
                    <span
                      className={`badge ${getStatusColor(branch.status)
                        .replace("text-", "badge-")
                        .replace("bg-", "")}`}
                    >
                      {getStatusText(branch.status)}
                    </span>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center space-x-1 mb-2">
                      <Star className="w-5 h-5 text-yellow-500 fill-current" />
                      <span className="font-bold text-gray-900 text-lg">
                        {branch.rating}
                      </span>
                    </div>
                    <span className="text-xs text-gray-500">
                      Last updated: {branch.lastUpdated}
                    </span>
                  </div>
                </div>

                {/* Branch Stats */}
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="text-center p-4 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl">
                    <p className="text-3xl font-bold text-blue-600">
                      {branch.totalTables}
                    </p>
                    <p className="text-sm text-blue-700 font-medium">Tables</p>
                  </div>
                  <div className="text-center p-4 bg-gradient-to-br from-green-50 to-green-100 rounded-xl">
                    <p className="text-3xl font-bold text-green-600">
                      {branch.totalChairs}
                    </p>
                    <p className="text-sm text-green-700 font-medium">Seats</p>
                  </div>
                  <div className="text-center p-4 bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl">
                    <p className="text-3xl font-bold text-purple-600">
                      {branch.occupancyRate}%
                    </p>
                    <p className="text-sm text-purple-700 font-medium">
                      Occupancy
                    </p>
                  </div>
                  <div className="text-center p-4 bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl">
                    <p className="text-3xl font-bold text-orange-600">
                      {branch.staffCount}
                    </p>
                    <p className="text-sm text-orange-700 font-medium">Staff</p>
                  </div>
                </div>

                {/* Branch Details */}
                <div className="space-y-3 mb-6">
                  <div className="flex items-center space-x-3 text-sm">
                    <Phone className="w-4 h-4 text-gray-500" />
                    <span className="text-gray-700">{branch.phone}</span>
                  </div>
                  <div className="flex items-center space-x-3 text-sm">
                    <Clock className="w-4 h-4 text-gray-500" />
                    <span className="text-gray-700">
                      {branch.operatingHours}
                    </span>
                  </div>
                  <div className="flex items-center space-x-3 text-sm">
                    <Users className="w-4 h-4 text-gray-500" />
                    <span className="text-gray-700">
                      Manager: {branch.manager}
                    </span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex space-x-3">
                  <button
                    className="flex-1 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 shadow-lg hover:shadow-xl"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleBranchClick(branch.id);
                    }}
                  >
                    View Details
                  </button>
                  <button
                    className="flex-1 bg-gradient-to-r from-gray-600 to-gray-700 hover:from-gray-700 hover:to-gray-800 text-white px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 shadow-lg hover:shadow-xl"
                    onClick={(e) => e.stopPropagation()}
                  >
                    Manage
                  </button>
                  <button
                    className="bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 shadow-lg hover:shadow-xl"
                    onClick={(e) => e.stopPropagation()}
                  >
                    Reports
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Summary Statistics */}
        <div className="mt-16 card p-8 animate-fade-in">
          <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center">
            Branch Summary
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="text-center p-6 bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl">
              <p className="text-4xl font-bold text-blue-600 mb-2">
                {restaurantBranches.length}
              </p>
              <p className="text-gray-700 font-medium">Total Branches</p>
            </div>
            <div className="text-center p-6 bg-gradient-to-br from-green-50 to-green-100 rounded-2xl">
              <p className="text-4xl font-bold text-green-600 mb-2">
                {restaurantBranches.filter((b) => b.status === "active").length}
              </p>
              <p className="text-gray-700 font-medium">Active Branches</p>
            </div>
            <div className="text-center p-6 bg-gradient-to-br from-purple-50 to-purple-100 rounded-2xl">
              <p className="text-4xl font-bold text-purple-600 mb-2">
                {restaurantBranches.reduce((sum, b) => sum + b.totalTables, 0)}
              </p>
              <p className="text-gray-700 font-medium">Total Tables</p>
            </div>
            <div className="text-center p-6 bg-gradient-to-br from-orange-50 to-orange-100 rounded-2xl">
              <p className="text-4xl font-bold text-orange-600 mb-2">
                {restaurantBranches.reduce((sum, b) => sum + b.totalChairs, 0)}
              </p>
              <p className="text-gray-700 font-medium">Total Seats</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
