import React from "react";
import AdminMap from "../components/AdminMap";
import {
  DashboardHeader,
  AddAICard,
  AIInstanceCard,
  LazyBranchLoader,
  InlineLoaders,
} from "../components";
import ReservationTracking from './ReservationTracking';
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  Star,
  Users,
  ArrowLeft,
  Edit,
  BarChart3,
  Settings,
  Calendar,
  TrendingUp,
  Plus,
  ChefHat,
  CreditCard,
  UserPlus,
  Utensils,
  Eye,
  Camera,
  Activity,
  Grid,
  UserCheck,
  UserX,
  Trash2,
  Search,
} from "lucide-react";
import { useParams, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import {
  restaurantAPI,
  menuAPI,
  aiAPI,
  staffAPI,
  reservationsAPI,
} from "../utils/api";
import axios from "axios";
import { formatId } from "../utils/format";
import { toast } from "sonner";
import { getDatabase, ref, onValue, off } from "firebase/database";

function RestaurantBranchPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("tracking");
  const [branchData, setBranchData] = useState(null);
  const [menuData, setMenuData] = useState({});
  const [aiData, setAiData] = useState({});
  const [staffData, setStaffData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reservationCounts, setReservationCounts] = useState({
    pending: 0,
    pendingPayment: 0,
    confirmed: 0,
    rejected: 0,
  });

  // Staff signup form state
  const [showSignupForm, setShowSignupForm] = useState(false);
  const [signupForm, setSignupForm] = useState({
    fullName: "",
    email: "",
    role: "Chef",
    password: "",
  });

  // Menu management state
  const [showMenuForm, setShowMenuForm] = useState(false);
  const [showDishForm, setShowDishForm] = useState(null);
  const [menuForm, setMenuForm] = useState({
    menuName: "",
  });
  const [dishForm, setDishForm] = useState({
    dishName: "",
    dishDescription: "",
    price: "",
    category: "",
    imageURL: "",
  });
  const [dishImageFile, setDishImageFile] = useState(null);
  const [dishImagePreview, setDishImagePreview] = useState(null);
  const [menuFormLoading, setMenuFormLoading] = useState(false);
  const [dishFormLoading, setDishFormLoading] = useState(false);
  const [staffFormLoading, setStaffFormLoading] = useState(false);
  const [staffSearchTerm, setStaffSearchTerm] = useState("");
  const [staffFilterRole, setStaffFilterRole] = useState("");
  const [showBulkActions, setShowBulkActions] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState([]);
  const [detectionStats, setDetectionStats] = useState({
    totalTables: 0,
    totalChairs: 0,
    vacantTables: 0,
    vacantChairs: 0,
    occupiedTables: 0,
    occupiedChairs: 0,
  });

  // Customer tracking state
  const [activeReservations, setActiveReservations] = useState([]);
  const [selectedReservation, setSelectedReservation] = useState(null);
  const [customerLocation, setCustomerLocation] = useState(null);
  const [restaurantLocation, setRestaurantLocation] = useState(null);
  const [trackingDistance, setTrackingDistance] = useState(null);

  // Edit restaurant state
  const [showEditModal, setShowEditModal] = useState(false);
  const [editForm, setEditForm] = useState({
    restaurantName: "",
    address: "",
    contactNumber: "",
  });
  const [editFormLoading, setEditFormLoading] = useState(false);

  // Settings modal state
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [settingsTab, setSettingsTab] = useState("general"); // general, notifications, danger
  const [settingsForm, setSettingsForm] = useState({
    status: "active",
    operatingHours: "",
    cuisine: "",
    features: [],
  });
  const [isSavingSettings, setIsSavingSettings] = useState(false);

  // AI Management state
  const [aiInstances, setAiInstances] = useState([
    {
      id: 1,
      name: "YOLO Table Detection",
      url: "https://api.smartserve.com/yolo/table-detection",
      status: "running",
      isRunning: true,
      lastActive: "2 seconds ago",
    },
    {
      id: 2,
      name: "Customer Count AI",
      url: "https://api.smartserve.com/ai/customer-count",
      status: "stopped",
      isRunning: false,
      lastActive: "5 minutes ago",
    },
  ]);

  const fetchAIs = async () => {
    try {
      const response = await aiAPI.listAIs(id);
      if (response && Array.isArray(response.ais)) {
        setAiInstances(response.ais);
      } else {
        setAiInstances([]);
      }
    } catch (err) {
      setAiInstances([]);
    }
  };

  useEffect(() => {
    if (activeTab === "ai") {
      fetchAIs();
    }
  }, [activeTab, id]);

  // Listen to detection data from Firebase for real-time stats
  useEffect(() => {
    if (aiInstances.length === 0) {
      console.log("[Detection] No AI instances, skipping Firebase listener");
      return;
    }

    console.log("[Detection] Setting up Firebase listeners for AIs:", aiInstances);
    const db = getDatabase();
    const listeners = [];
    const detectionData = {}; // Store detection data for each AI

    aiInstances.forEach((ai) => {
      const aiID = ai.aiID || ai.id;
      const detectionPath = `detection/latest/${aiID}`;
      console.log(`[Detection] Listening to Firebase path: ${detectionPath}`);
      const detectionRef = ref(db, detectionPath);

      const unsubscribe = onValue(
        detectionRef,
        (snapshot) => {
          const data = snapshot.val();
          console.log(`[Detection] Data received for AI ${aiID}:`, data);
        
          // Check if data is stale (older than 30 seconds)
          let isStale = false;
          if (data && data.timestamp) {
            const dataTime = new Date(data.timestamp);
            const now = new Date();
            const ageInSeconds = (now - dataTime) / 1000;
            isStale = ageInSeconds > 30;
            if (isStale) {
              console.log(`[Detection] Ignoring stale data for AI ${aiID} (${ageInSeconds.toFixed(0)}s old)`);
            }
          }
        
          // Store this AI's detection data (only if not stale)
          detectionData[aiID] = (data && !isStale) ? data : null;

          // Recalculate total stats from all AIs
          let stats = {
            totalTables: 0,
            totalChairs: 0,
            vacantTables: 0,
            vacantChairs: 0,
            occupiedTables: 0,
            occupiedChairs: 0,
          };

          Object.values(detectionData).forEach((aiData) => {
            if (aiData && aiData.objects) {
              Object.values(aiData.objects).forEach((obj) => {
                if (obj.label === "table") {
                  stats.totalTables++;
                  if (obj.status === "vacant") stats.vacantTables++;
                  if (obj.status === "occupied") stats.occupiedTables++;
                } else if (obj.label === "chair") {
                  stats.totalChairs++;
                  if (obj.status === "vacant") stats.vacantChairs++;
                  if (obj.status === "occupied") stats.occupiedChairs++;
                }
              });
            }
          });

        console.log("[Detection] Updated stats:", stats);
        setDetectionStats(stats);
      },
        (error) => {
          console.error(`[Detection] Firebase error for AI ${aiID}:`, error);
        }
      );

      listeners.push({ ref: detectionRef, unsubscribe });
    });

    return () => {
      listeners.forEach(({ ref: detectionRef }) => {
        off(detectionRef);
      });
    };
  }, [aiInstances]);

  // Fetch branch data from backend API
  useEffect(() => {
    const fetchBranchData = async () => {
      try {
        setLoading(true);
        console.log("Fetching data for restaurant ID:", id);

        // Fetch branch details
        try {
          const branch = await restaurantAPI.getById(id);
          console.log("Received branch data:", branch);

          // Transform backend data to match component expectations
          const transformedBranch = {
            id: branch.restaurantID || branch.id || id,
            name: branch.restaurantName || "Unknown Restaurant",
            location: branch.address || "Address not specified",
            latitude: branch.latitude || null,
            longitude: branch.longitude || null,
            status: "active", // Default status since backend doesn't have this
            totalTables: 0, // Default values since backend doesn't have these
            totalChairs: 0,
            occupancyRate: 0,
            rating: 0,
            phone: branch.contactNumber || "Phone not specified",
            email: "email@restaurant.com", // Default since backend doesn't have this
            operatingHours: "10:00 AM - 10:00 PM", // Default
            manager: "Manager not assigned", // Default
            staffCount: 0, // Default
            lastUpdated: "Just now", // Default
            address: {
              street: branch.address || "Address not specified",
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
          };

          setBranchData(transformedBranch);
        } catch (apiError) {
          console.error("API call failed, using mock data:", apiError);
          // Use mock data if API fails
          setBranchData({
            id: parseInt(id),
            name: "Pizza Napoleon - SM City Cebu",
            location:
              "SM City Cebu, North Reclamation Area, Cebu City, Philippines",
            status: "active",
            totalTables: 25,
            totalChairs: 120,
            occupancyRate: 72,
            rating: 4.8,
            phone: "+63 32 123 4567",
            email: "smcity@pizzanapoleon.com",
            operatingHours: "10:00 AM - 10:00 PM",
            manager: "Maria Santos",
            staffCount: 15,
            lastUpdated: "2 minutes ago",
            address: {
              street: "SM City Cebu",
              area: "North Reclamation Area",
              city: "Cebu City",
              province: "Cebu",
              zipCode: "6000",
              country: "Philippines",
            },
            cuisine: "Italian, Pizza, Mediterranean",
            features: [
              "Dine-in",
              "Delivery",
              "Takeout",
              "Catering",
              "Private Events",
            ],
            paymentMethods: [
              "Cash",
              "Credit Card",
              "Debit Card",
              "Digital Wallets",
              "Online Payment",
            ],
            averageOrderValue: "₱450",
            dailyCustomers: "150-200",
            monthlyRevenue: "₱2.5M",
          });
        }

        // Fetch menu data
        try {
          const menu = await menuAPI.getByRestaurant(id);
          console.log("Raw menu data:", menu);

          // Fetch dishes for each menu
          const menuWithDishes = {};
          if (Array.isArray(menu)) {
            for (const menuItem of menu) {
              try {
                const dishes = await menuAPI.getWithDishes(
                  menuItem.menuID || menuItem.id
                );
                menuWithDishes[menuItem.menuID || menuItem.id] = {
                  ...menuItem,
                  dishes: dishes.dishes || [],
                };
              } catch (err) {
                console.warn(
                  `Failed to fetch dishes for menu ${menuItem.menuID}:`,
                  err
                );
                menuWithDishes[menuItem.menuID || menuItem.id] = {
                  ...menuItem,
                  dishes: [],
                };
              }
            }
          }

          console.log("Menu data with dishes:", menuWithDishes);
          setMenuData(menuWithDishes);
        } catch (err) {
          console.warn("Menu data not available:", err);
          setMenuData({});
        }

        // Fetch AI status
        try {
          const ai = await aiAPI.getTableStatus(id);
          setAiData(ai);
        } catch (err) {
          console.warn("AI data not available:", err);
          setAiData({
            cameraStatus: "Online",
            lastUpdate: "5 seconds ago",
            aiConfidence: 96.2,
            tableStatus: [
              {
                id: 1,
                status: "occupied",
                seats: 4,
                occupiedSeats: 4,
                timeOccupied: "45 min",
              },
              {
                id: 2,
                status: "vacant",
                seats: 6,
                occupiedSeats: 0,
                timeOccupied: "0 min",
              },
            ],
          });
        }

        // Fetch staff data only if auth token is present
        try {
          const hasToken =
            !!localStorage.getItem("idToken") ||
            !!localStorage.getItem("staffIdToken");
          console.log("[RestaurantBranchPage] Has auth token:", hasToken);
          if (hasToken) {
            console.log(
              "[RestaurantBranchPage] Fetching staff for restaurant:",
              id
            );
            const staff = await staffAPI.getByRestaurant(id);
            console.log(
              "[RestaurantBranchPage] Initial staff fetch result:",
              staff
            );
            setStaffData(staff);
          } else {
            console.warn(
              "[RestaurantBranchPage] Skipping staff fetch: No auth token present"
            );
            setStaffData([]);
          }
        } catch (err) {
          console.warn("[RestaurantBranchPage] Staff data not available:", err);
          setStaffData([]);
        }
      } catch (err) {
        console.error("Error fetching data:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchBranchData();
    // Fetch reservation counts in parallel
    (async () => {
      try {
        const res = await reservationsAPI.getAllByRestaurant(id);
        setReservationCounts({
          pending: Array.isArray(res.pending) ? res.pending.length : 0,
          pendingPayment: Array.isArray(res.pending_payment)
            ? res.pending_payment.length
            : 0,
          confirmed: Array.isArray(res.confirmed) ? res.confirmed.length : 0,
          rejected: Array.isArray(res.rejected) ? res.rejected.length : 0,
        });
      } catch (e) {
        setReservationCounts({
          pending: 0,
          pendingPayment: 0,
          confirmed: 0,
          rejected: 0,
        });
      }
    })();
  }, [id]);

  // Fetch active reservations for tracking when tracking tab is active
  // useEffect(() => {
  //   if (activeTab === "tracking") {
  //     fetchActiveReservationsForTracking();
  //     const interval = setInterval(fetchActiveReservationsForTracking, 10000);
  //     return () => clearInterval(interval);
  //   }
  // }, [activeTab, id]);

  // Fetch customer location when a reservation is selected
  useEffect(() => {
    if (selectedReservation && activeTab === "tracking") {
      fetchCustomerLocationForTracking();
      const interval = setInterval(fetchCustomerLocationForTracking, 5000);
      return () => clearInterval(interval);
    }
  }, [selectedReservation, activeTab]);

  // Calculate distance when locations are available
  useEffect(() => {
    if (customerLocation && restaurantLocation) {
      const dist = calculateDistance(
        customerLocation.latitude,
        customerLocation.longitude,
        restaurantLocation.latitude,
        restaurantLocation.longitude
      );
      setTrackingDistance(dist);
    }
  }, [customerLocation, restaurantLocation]);

  const fetchActiveReservationsForTracking = async () => {
    try {
      const token = localStorage.getItem("idToken");
      if (!token) return;

      const response = await fetch(`http://127.0.0.1:5050/reservations/${id}/confirmed`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        const reservations = data.confirmed_reservations || [];
        console.log('[Tracking] Fetched reservations:', reservations.length);
        setActiveReservations(reservations);
        
        // Auto-select first reservation if none selected
        if (reservations.length > 0 && !selectedReservation) {
          console.log('[Tracking] Auto-selecting first reservation:', reservations[0].reservationID);
          setSelectedReservation(reservations[0]);
        }
      }
    } catch (error) {
      console.error('Error fetching reservations for tracking:', error);
    }
  };

  const fetchCustomerLocationForTracking = async () => {
    if (!selectedReservation) {
      console.log('[Tracking] No reservation selected, skipping location fetch');
      return;
    }

    try {
      const token = localStorage.getItem("idToken");
      console.log('[Tracking] Fetching location for reservation:', selectedReservation.reservationID);
      const response = await fetch(
        `http://127.0.0.1:5050/tracking/location/${selectedReservation.reservationID}`,
        {
          headers: { 'Authorization': `Bearer ${token}` }
        }
      );

      if (response.ok) {
        const data = await response.json();
        console.log('[Tracking] Location response:', data);
        if (data.success && data.data) {
          console.log('[Tracking] Setting customer location:', data.data.latitude, data.data.longitude);
          
          // Set customer location with proper field names
          setCustomerLocation({
            latitude: data.data.latitude,
            longitude: data.data.longitude,
            distance: data.data.distance,
            proximityStatus: data.data.proximityStatus,
            updatedAt: data.data.lastUpdated || new Date().toISOString()
          });
          
          // Set restaurant location from the location data (it includes restaurantID)
          if (!restaurantLocation && data.data.restaurantID) {
            // Try to get coordinates from restaurant data
            const restResponse = await fetch(`http://127.0.0.1:5050/restaurants/${data.data.restaurantID}`, {
              headers: { 'Authorization': `Bearer ${token}` }
            });
            
            if (restResponse.ok) {
              const restData = await restResponse.json();
              console.log('[Tracking] Restaurant data:', restData);
              if (restData.latitude && restData.longitude) {
                console.log('[Tracking] Setting restaurant location:', restData.latitude, restData.longitude);
                setRestaurantLocation({
                  latitude: restData.latitude,
                  longitude: restData.longitude
                });
              } else {
                console.warn('[Tracking] Restaurant has no coordinates in database');
              }
            }
          }
        } else {
          console.log('[Tracking] No location data in response');
          setCustomerLocation(null);
        }
      } else if (response.status === 404) {
        console.log('[Tracking] Location not found (404)');
        setCustomerLocation(null);
      } else {
        console.warn('[Tracking] Unexpected response status:', response.status);
      }
    } catch (error) {
      if (error.message !== 'Failed to fetch') {
        console.error('Error fetching customer location:', error);
      }
    }
  };

  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371e3;
    const φ1 = lat1 * Math.PI / 180;
    const φ2 = lat2 * Math.PI / 180;
    const Δφ = (lat2 - lat1) * Math.PI / 180;
    const Δλ = (lon2 - lon1) * Math.PI / 180;

    const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c;
  };

  const formatDistance = (meters) => {
    if (meters < 1000) {
      return `${Math.round(meters)}m`;
    }
    return `${(meters / 1000).toFixed(1)}km`;
  };

  const getProximityInfo = (distanceInMeters) => {
    if (distanceInMeters < 500) {
      return {
        status: 'arrived',
        color: '#28a745',
        bgColor: '#d4edda',
        icon: '🎯',
        text: 'Customer has arrived!',
        badge: 'ARRIVED'
      };
    } else if (distanceInMeters < 2000) {
      return {
        status: 'nearby',
        color: '#ffc107',
        bgColor: '#fff3cd',
        icon: '🚶',
        text: 'Customer is nearby',
        badge: 'NEARBY'
      };
    } else if (distanceInMeters < 5000) {
      return {
        status: 'approaching',
        color: '#17a2b8',
        bgColor: '#d1ecf1',
        icon: '🚗',
        text: 'Customer is approaching',
        badge: 'APPROACHING'
      };
    } else {
      return {
        status: 'far',
        color: '#6c757d',
        bgColor: '#e2e3e5',
        icon: '📍',
        text: 'Customer is far away',
        badge: 'FAR'
      };
    }
  };

  const handleBackClick = () => {
    // Check if admin or staff
    const isAdmin = Boolean(localStorage.getItem("idToken"));
    if (isAdmin) {
      navigate("/dashboard");
    } else {
      navigate("/staff/dashboard");
    }
  };

  const handleEditClick = () => {
    // Populate form with current data
    setEditForm({
      restaurantName: branchData.name,
      address: branchData.location,
      contactNumber: branchData.phone,
    });
    setShowEditModal(true);
  };

  const handleEditInputChange = (e) => {
    const { name, value } = e.target;
    setEditForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setEditFormLoading(true);

    try {
      const token = localStorage.getItem("idToken");
      if (!token) {
        toast.error("Your session expired. Please sign in again.");
        setEditFormLoading(false);
        navigate("/login");
        return;
      }

      const response = await axios.put(
        `http://127.0.0.1:5050/restaurants/${id}`,
        {
          restaurantName: editForm.restaurantName,
          address: editForm.address,
          contactNumber: editForm.contactNumber,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (response.status === 200) {
        toast.success("Restaurant updated successfully!");
        
        // Update local state
        setBranchData((prev) => ({
          ...prev,
          name: editForm.restaurantName,
          location: editForm.address,
          phone: editForm.contactNumber,
        }));

        setShowEditModal(false);
      }
    } catch (err) {
      console.error("Error updating restaurant:", err);
      toast.error("Failed to update restaurant. Please try again.");
    } finally {
      setEditFormLoading(false);
    }
  };

  const handleSettingsClick = () => {
    // Populate settings form with current data
    setSettingsForm({
      status: branchData.status || "active",
      operatingHours: branchData.operatingHours || "",
      cuisine: branchData.cuisine || "",
      features: branchData.features || [],
    });
    setShowSettingsModal(true);
  };

  const handleSettingsInputChange = (e) => {
    const { name, value } = e.target;
    setSettingsForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleFeatureToggle = (feature) => {
    setSettingsForm((prev) => ({
      ...prev,
      features: prev.features.includes(feature)
        ? prev.features.filter((f) => f !== feature)
        : [...prev.features, feature],
    }));
  };

  const handleSaveSettings = async () => {
    setIsSavingSettings(true);

    try {
      const token = localStorage.getItem("idToken");
      if (!token) {
        toast.error("Your session expired. Please sign in again.");
        setIsSavingSettings(false);
        navigate("/login");
        return;
      }

      const response = await axios.put(
        `http://127.0.0.1:5050/restaurants/${id}`,
        {
          status: settingsForm.status,
          operatingHours: settingsForm.operatingHours,
          cuisine: settingsForm.cuisine,
          features: settingsForm.features,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (response.status === 200) {
        toast.success("Settings updated successfully!");

        // Update local state
        setBranchData((prev) => ({
          ...prev,
          status: settingsForm.status,
          operatingHours: settingsForm.operatingHours,
          cuisine: settingsForm.cuisine,
          features: settingsForm.features,
        }));
      }
    } catch (err) {
      console.error("Error updating settings:", err);
      toast.error("Failed to update settings. Please try again.");
    } finally {
      setIsSavingSettings(false);
    }
  };

  const handleDeleteRestaurant = async () => {
    if (deleteConfirmText !== branchData.name) {
      toast.error("Restaurant name doesn't match. Please type the exact name.");
      return;
    }

    setIsDeleting(true);

    try {
      const token = localStorage.getItem("idToken");
      if (!token) {
        toast.error("Your session expired. Please sign in again.");
        setIsDeleting(false);
        navigate("/login");
        return;
      }

      const response = await axios.delete(
        `http://127.0.0.1:5050/restaurants/delete/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.status === 200) {
        toast.success("Restaurant deleted successfully!");
        // Redirect to dashboard after a short delay
        setTimeout(() => {
          navigate("/dashboard");
        }, 1500);
      }
    } catch (err) {
      console.error("Error deleting restaurant:", err);
      toast.error("Failed to delete restaurant. Please try again.");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleSignupSubmit = async (e) => {
    e.preventDefault();
    setStaffFormLoading(true);

    try {
      const token = localStorage.getItem("idToken");

      // Split full name into first, middle, and last names
      const nameParts = signupForm.fullName.trim().split(" ");
      const firstname = nameParts[0] || "";
      const lastname = nameParts[nameParts.length - 1] || "";
      const middlename = nameParts.slice(1, -1).join(" ") || "";

      const response = await staffAPI.create({
        firstname,
        middlename,
        lastname,
        email: signupForm.email,
        password: signupForm.password,
        position: signupForm.role.toLowerCase(),
        restaurantID: id,
      });

      // The API utility returns the response data directly
      console.log("[RestaurantBranchPage] Staff creation response:", response);

      // Reset form and hide it
      setSignupForm({
        fullName: "",
        email: "",
        role: "Chef",
        password: "",
      });
      setShowSignupForm(false);

      // Show success message
      toast.success("Staff member added successfully!");

      // Refresh staff data from server to get the complete list
      // Use a small delay to ensure database write completes
      await new Promise((resolve) => setTimeout(resolve, 500));
      await refreshStaffData();
    } catch (err) {
      console.error("Error creating staff member:", err);
      const errorMessage = err.message || err.response?.data?.error || "";

      if (
        errorMessage.includes("EMAIL_EXISTS") ||
        errorMessage.includes("email already exists")
      ) {
        toast.error(
          "This email is already registered. The staff member may already exist in the system."
        );
      } else if (err.response?.data?.error) {
        toast.error(
          `Failed to create staff member: ${err.response.data.error}`
        );
      } else if (err.code === "ERR_NETWORK") {
        toast.error(
          "Network error: Please check if the backend server is running and CORS is properly configured."
        );
      } else {
        toast.error("Failed to create staff member. Please try again.");
      }
    } finally {
      setStaffFormLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setSignupForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Menu management functions
  const handleMenuInputChange = (e) => {
    const { name, value } = e.target;
    setMenuForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleDishInputChange = (e) => {
    const { name, value } = e.target;
    setDishForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleDishImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith("image/")) {
        toast.error("Please select an image file");
        return;
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast.error("Image size must be less than 5MB");
        return;
      }

      setDishImageFile(file);

      // Create preview URL
      const reader = new FileReader();
      reader.onloadend = () => {
        setDishImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveDishImage = () => {
    setDishImageFile(null);
    setDishImagePreview(null);
    setDishForm((prev) => ({ ...prev, imageURL: "" }));
  };

  const handleMenuSubmit = async (e) => {
    e.preventDefault();
    setMenuFormLoading(true);

    try {
      const token =
        localStorage.getItem("idToken") || localStorage.getItem("staffIdToken");
      if (!token) {
        toast.error("Your session expired. Please sign in again.");
        setMenuFormLoading(false);
        navigate("/login");
        return;
      }
      const response = await axios.post(
        "http://127.0.0.1:5050/menus/add/menu",
        {
          menuName: menuForm.menuName,
          restaurantID: id,
        },
        {
          headers: {
            Authorization: token ? `Bearer ${token}` : undefined,
            "Content-Type": "application/json",
          },
        }
      );

      if (response.status === 201) {
        // Reset form and refresh menu data
        setMenuForm({ menuName: "" });
        setShowMenuForm(false);

        // Refresh menu data
        await refreshMenuData();
      }
    } catch (err) {
      console.error("Error creating menu:", err);
      toast.error("Failed to create menu. Please try again.");
    } finally {
      setMenuFormLoading(false);
    }
  };

  const handleDishSubmit = async (e, menuId) => {
    e.preventDefault();
    setDishFormLoading(true);

    try {
      const token =
        localStorage.getItem("idToken") || localStorage.getItem("staffIdToken");
      if (!token) {
        toast.error("Your session expired. Please sign in again.");
        setDishFormLoading(false);
        navigate("/login");
        return;
      }

      let imageUrl = dishForm.imageURL;

      // If an image file was selected, upload it first
      if (dishImageFile) {
        const formData = new FormData();
        formData.append("image", dishImageFile);

        try {
          const uploadResponse = await axios.post(
            "http://127.0.0.1:5050/dishes/upload/image",
            formData,
            {
              headers: {
                Authorization: token ? `Bearer ${token}` : undefined,
                "Content-Type": "multipart/form-data",
              },
            }
          );

          if (uploadResponse.data && uploadResponse.data.imageURL) {
            imageUrl = uploadResponse.data.imageURL;
          }
        } catch (uploadErr) {
          console.error("Error uploading image:", uploadErr);
          toast.error("Failed to upload image. Continuing without image...");
        }
      }

      const response = await axios.post(
        "http://127.0.0.1:5050/dishes/add/dish",
        {
          ...dishForm,
          imageURL: imageUrl,
          menuID: menuId,
          status: "available",
        },
        {
          headers: {
            Authorization: token ? `Bearer ${token}` : undefined,
            "Content-Type": "application/json",
          },
        }
      );

      if (response.status === 201) {
        // Reset form and hide dish form
        setDishForm({
          dishName: "",
          dishDescription: "",
          price: "",
          category: "",
          imageURL: "",
        });
        setDishImageFile(null);
        setDishImagePreview(null);
        setShowDishForm(null);

        // Refresh menu data to show new dish
        await refreshMenuData();
        toast.success("Dish added successfully!");
      }
    } catch (err) {
      console.error("Error adding dish:", err);
      toast.error("Failed to add dish. Please try again.");
    } finally {
      setDishFormLoading(false);
    }
  };

  const handleDeleteMenu = async (menuId) => {
    if (
      !confirm(
        "Are you sure you want to delete this menu? This will also delete all dishes in the menu."
      )
    ) {
      return;
    }

    try {
      const token =
        localStorage.getItem("idToken") || localStorage.getItem("staffIdToken");
      if (!token) {
        toast.error("Your session expired. Please sign in again.");
        navigate("/login");
        return;
      }

      // Call the backend API to delete the menu
      const response = await axios.delete(
        `http://127.0.0.1:5050/menus/delete/${menuId}`,
        {
          headers: {
            Authorization: token ? `Bearer ${token}` : undefined,
          },
        }
      );

      if (response.status === 200) {
        toast.success("Menu deleted successfully");
        // Refresh menu data to show updated list
        await refreshMenuData();
      }
    } catch (err) {
      console.error("Error deleting menu:", err);
      toast.error("Failed to delete menu. Please try again.");
    }
  };

  const handleDeleteDish = async (dishId) => {
    if (!confirm("Are you sure you want to delete this dish?")) {
      return;
    }

    try {
      const token =
        localStorage.getItem("idToken") || localStorage.getItem("staffIdToken");
      if (!token) {
        toast.error("Your session expired. Please sign in again.");
        navigate("/login");
        return;
      }

      // Call the backend API to delete the dish
      const response = await axios.delete(
        `http://127.0.0.1:5050/dishes/delete/${dishId}`,
        {
          headers: {
            Authorization: token ? `Bearer ${token}` : undefined,
          },
        }
      );

      if (response.status === 200) {
        toast.success("Dish deleted successfully");
        // Refresh menu data to show updated list
        await refreshMenuData();
      }
    } catch (err) {
      console.error("Error deleting dish:", err);
      toast.error("Failed to delete dish. Please try again.");
    }
  };

  // Function to refresh menu data
  const refreshMenuData = async () => {
    try {
      const menu = await menuAPI.getByRestaurant(id);
      console.log("Refreshing menu data:", menu);

      // Fetch dishes for each menu
      const menuWithDishes = {};
      if (Array.isArray(menu)) {
        for (const menuItem of menu) {
          try {
            const dishes = await menuAPI.getWithDishes(
              menuItem.menuID || menuItem.id
            );
            menuWithDishes[menuItem.menuID || menuItem.id] = {
              ...menuItem,
              dishes: dishes.dishes || [],
            };
          } catch (err) {
            console.warn(
              `Failed to fetch dishes for menu ${menuItem.menuID}:`,
              err
            );
            menuWithDishes[menuItem.menuID || menuItem.id] = {
              ...menuItem,
              dishes: [],
            };
          }
        }
      }

      setMenuData(menuWithDishes);
    } catch (err) {
      console.error("Failed to refresh menu data:", err);
    }
  };

  // Function to refresh staff data
  const refreshStaffData = async () => {
    try {
      console.log(
        "[RestaurantBranchPage] Refreshing staff data for restaurant:",
        id
      );
      const staff = await staffAPI.getByRestaurant(id);
      console.log("[RestaurantBranchPage] Fetched staff:", staff);
      setStaffData(staff);
      console.log(
        "[RestaurantBranchPage] Staff data updated, count:",
        staff?.length || 0
      );
    } catch (err) {
      console.error(
        "[RestaurantBranchPage] Failed to refresh staff data:",
        err
      );
    }
  };

  // Staff management functions
  const handleEditStaff = (staff) => {
    // For now, just show an alert. In a real app, you'd open an edit form
    alert(`Edit functionality for ${staff.name} would be implemented here.`);
  };

  const handleDeleteStaff = async (staffId) => {
    if (
      !confirm(
        "Are you sure you want to delete this staff member? This action cannot be undone."
      )
    ) {
      return;
    }

    try {
      // For now, just remove from local state
      // In a real app, you'd call a delete API endpoint
      const updatedStaffData = staffData.filter(
        (staff) => staff.id !== staffId
      );
      setStaffData(updatedStaffData);
      alert("Staff member deleted successfully");
    } catch (err) {
      console.error("Error deleting staff member:", err);
      alert("Failed to delete staff member. Please try again.");
    }
  };

  const handleToggleStaffStatus = (staffId) => {
    const updatedStaffData = staffData.map((staff) =>
      staff.id === staffId
        ? {
            ...staff,
            status: staff.status === "active" ? "inactive" : "active",
          }
        : staff
    );
    setStaffData(updatedStaffData);
  };

  // Filter and search staff data
  const filteredStaffData = staffData.filter((staff) => {
    const matchesSearch =
      staff.name.toLowerCase().includes(staffSearchTerm.toLowerCase()) ||
      staff.email.toLowerCase().includes(staffSearchTerm.toLowerCase()) ||
      staff.role.toLowerCase().includes(staffSearchTerm.toLowerCase());

    const matchesRole =
      !staffFilterRole ||
      staff.role.toLowerCase() === staffFilterRole.toLowerCase();

    return matchesSearch && matchesRole;
  });

  // Bulk actions functions
  const handleSelectAllStaff = () => {
    if (selectedStaff.length === filteredStaffData.length) {
      setSelectedStaff([]);
    } else {
      setSelectedStaff(filteredStaffData.map((staff) => staff.id));
    }
  };

  const handleSelectStaff = (staffId) => {
    if (selectedStaff.includes(staffId)) {
      setSelectedStaff(selectedStaff.filter((id) => id !== staffId));
    } else {
      setSelectedStaff([...selectedStaff, staffId]);
    }
  };

  const handleBulkStatusChange = (newStatus) => {
    const updatedStaffData = staffData.map((staff) =>
      selectedStaff.includes(staff.id) ? { ...staff, status: newStatus } : staff
    );
    setStaffData(updatedStaffData);
    setSelectedStaff([]);
    setShowBulkActions(false);
    toast.success(
      `Updated ${selectedStaff.length} staff members to ${newStatus} status`
    );
  };

  const handleBulkDelete = () => {
    if (
      !confirm(
        `Are you sure you want to delete ${selectedStaff.length} staff members? This action cannot be undone.`
      )
    ) {
      return;
    }

    const updatedStaffData = staffData.filter(
      (staff) => !selectedStaff.includes(staff.id)
    );
    setStaffData(updatedStaffData);
    setSelectedStaff([]);
    setShowBulkActions(false);
    toast.success(`Deleted ${selectedStaff.length} staff members successfully`);
  };

  // AI Management handlers
  const handleStartAI = async (aiId) => {
    try {
      // Find the AI instance to get the restaurantID if needed
      const ai = aiInstances.find((a) => a.id === aiId || a.aiID === aiId);
      const aiID = ai.aiID || ai.id;
      const restaurantID = ai.restaurantID || id;

      // Call backend to start detection
      await axios.post(`http://127.0.0.1:5050/ai/start/${aiID}`, {
        restaurantID,
        aiID,
      });

      // Optionally update UI state
      setAiInstances((prev) =>
        prev.map((ai) =>
          ai.id === aiId || ai.aiID === aiId
            ? { ...ai, isRunning: true, status: "running" }
            : ai
        )
      );
    } catch (err) {
      toast.error(
        "Failed to start AI: " + (err.response?.data?.error || err.message)
      );
    }
  };

  const handleStopAI = async (aiId) => {
    try {
      const ai = aiInstances.find((a) => a.id === aiId || a.aiID === aiId);
      const aiID = ai.aiID || ai.id;

      await axios.post(`http://127.0.0.1:5050/ai/stop/${aiID}`);

      setAiInstances((prev) =>
        prev.map((ai) =>
          ai.id === aiId || ai.aiID === aiId
            ? { ...ai, isRunning: false, status: "stopped" }
            : ai
        )
      );
    } catch (err) {
      toast.error(
        "Failed to stop AI: " + (err.response?.data?.error || err.message)
      );
    }
  };

  const handleDeleteAI = (aiId) => {
    setAiInstances((prev) => prev.filter((ai) => ai.id !== aiId));
    // TODO: Implement actual delete logic
    console.log("Deleting AI:", aiId);
  };

  const handleAddAI = async (newAI) => {
    try {
      // Adjust field names to match your backend's expectations
      const payload = {
        aiName: newAI.name,
        restaurantID: id,
        urlStream: newAI.url,
      };
      const response = await axios.post(
        "http://127.0.0.1:5050/ai/add/ai",
        payload
      );
      if (response.data && response.data.ai) {
        // Optionally, fetch the updated list from backend
        await fetchAIs();
      }
    } catch (err) {
      toast.error(
        "Failed to add AI: " + (err.response?.data?.error || err.message)
      );
    }
  };

  const getStatusColor = (status) => {
    return status === "occupied" ? "text-red-600" : "text-green-600";
  };

  const getStatusBgColor = (status) => {
    return status === "occupied" ? "bg-red-100" : "bg-green-100";
  };

  const getStatusIcon = (status) => {
    return status === "occupied" ? (
      <UserCheck className="w-4 h-4" />
    ) : (
      <UserX className="w-4 h-4" />
    );
  };

  const getRoleIcon = (role) => {
    switch (role) {
      case "Chef":
        return <ChefHat className="w-4 h-4" />;
      case "Cashier":
        return <CreditCard className="w-4 h-4" />;
      case "Waiter":
        return <Users className="w-4 h-4" />;
      default:
        return <Users className="w-4 h-4" />;
    }
  };

  const getRoleColor = (role) => {
    switch (role) {
      case "Chef":
        return "bg-orange-100 text-orange-700";
      case "Cashier":
        return "bg-green-100 text-green-700";
      case "Waiter":
        return "bg-blue-100 text-blue-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const tabs = [
    { id: "tracking", label: "Customer Tracking", icon: "📍" },
    { id: "menu", label: "Menu Management", icon: "🍽️" },
    { id: "ai", label: "Table Detection Management", icon: "📷" },
    { id: "staff", label: "Staff Management", icon: "👥" },
  ];

  if (loading) {
    return (
      <div>
        <DashboardHeader />
        <LazyBranchLoader
          message="Loading branch details..."
          restaurantId={id}
        />
      </div>
    );
  }

  if (error || !branchData) {
    return (
      <div className="min-h-screen bg-gray-50">
        <DashboardHeader />
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6">
            <p className="text-red-800">
              Error: {error || "Failed to load branch data"}
            </p>
            <p className="text-red-600 text-sm mt-2">Please try again later.</p>
            <p className="text-red-600 text-sm mt-2">Restaurant ID: {id}</p>
            <p className="text-red-600 text-sm mt-2">
              Branch Data: {JSON.stringify(branchData)}
            </p>
            <button
              onClick={handleBackClick}
              className="mt-4 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen bg-gray-50 relative bg-cover bg-center bg-no-repeat"
      style={{ backgroundImage: "url(/BG.jpg)" }}
    >
      {/* Background overlay for better readability */}
      <div className="absolute inset-0 bg-black/20 backdrop-blur-sm"></div>
      <div className="relative z-10">
        <DashboardHeader />

        {/* Main Content */}
        <div className="max-w-7xl mx-auto px-6 py-8">
          {/* Back Button and Header */}
          <div className="mb-8">
            <button
              onClick={handleBackClick}
              className="flex items-center space-x-2 text-white hover:text-gray-200 mb-4 transition-colors duration-200 bg-white/10 backdrop-blur-md px-4 py-2 rounded-lg border border-white/20"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Back to Dashboard</span>
            </button>

            <div className="flex items-start justify-between">
              <div>
                <h1 className="text-4xl font-bold text-white mb-4 drop-shadow-lg">
                  {branchData.name}
                </h1>
                <div className="flex items-center space-x-4 mb-4">
                  <div className="flex items-center space-x-2">
                    <MapPin className="w-5 h-5 text-red-400" />
                    <span className="text-white/90">{branchData.location}</span>
                  </div>
                  <span className="inline-block px-3 py-1 bg-green-500/80 backdrop-blur-sm text-white rounded-full text-sm font-medium">
                    {branchData.status.charAt(0).toUpperCase() +
                      branchData.status.slice(1)}
                  </span>
                </div>
              </div>

              <div className="flex space-x-3">
                <button
                  onClick={() => navigate(`/reservations/owner/${id}`)}
                  className="flex items-center space-x-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition-colors duration-200"
                >
                  <Calendar className="w-4 h-4" />
                  <span>
                    Reservations
                    {reservationCounts.pending +
                      reservationCounts.pendingPayment +
                      reservationCounts.confirmed +
                      reservationCounts.rejected >
                      0 && (
                      <span className="ml-2 inline-block px-2 py-0.5 rounded-full bg-white/20 text-white text-xs">
                        {reservationCounts.pending +
                          reservationCounts.pendingPayment +
                          reservationCounts.confirmed +
                          reservationCounts.rejected}
                      </span>
                    )}
                  </span>
                </button>
                <button
                  onClick={() => navigate(`/messages?restaurantId=${id}`)}
                  className="flex items-center space-x-2 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg transition-colors duration-200"
                >
                  <Mail className="w-4 h-4" />
                  <span>Messages</span>
                </button>
                <button
                  onClick={handleEditClick}
                  className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors duration-200"
                >
                  <Edit className="w-4 h-4" />
                  <span>Edit</span>
                </button>
                <button
                  onClick={handleSettingsClick}
                  className="flex items-center space-x-2 bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg transition-colors duration-200"
                >
                  <Settings className="w-4 h-4" />
                  <span>Settings</span>
                </button>
              </div>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="mb-8">
            <div className="flex space-x-1 bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-1">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-2 px-6 py-3 rounded-lg font-medium transition-all duration-200 ${
                    activeTab === tab.id
                      ? "bg-red-600/90 backdrop-blur-sm text-white shadow-md"
                      : "text-white/80 hover:text-white hover:bg-white/10"
                  }`}
                >
                  <span>{tab.icon}</span>
                  <span>{tab.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Tab Content */}
          {activeTab === "tracking" && (
            <div className="space-y-12">
              <ReservationTracking />
            </div>
          )}

          {activeTab === "menu" && (
            <div className="space-y-8">
              {/* Menu Management Header */}
              <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-8">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-2xl font-bold text-white drop-shadow-lg">
                      Menu Management
                    </h2>
                    <p className="text-white/90 mt-2">
                      Create and manage menus for {branchData.name}
                    </p>
                  </div>
                  <button
                    onClick={() => setShowMenuForm(!showMenuForm)}
                    className="flex items-center space-x-2 bg-red-600/90 hover:bg-red-700 backdrop-blur-sm text-white px-4 py-2 rounded-lg transition-colors duration-200"
                  >
                    <Plus className="w-4 h-4" />
                    <span>{showMenuForm ? "Cancel" : "Create Menu"}</span>
                  </button>
                </div>

                {/* Create New Menu Form */}
                {showMenuForm && (
                  <form
                    onSubmit={handleMenuSubmit}
                    className="bg-white/10 backdrop-blur-md border border-white/20 rounded-lg p-6"
                  >
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-white mb-2">
                          Menu Name
                        </label>
                        <input
                          type="text"
                          name="menuName"
                          value={menuForm.menuName}
                          onChange={handleMenuInputChange}
                          className="w-full px-3 py-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent text-white placeholder-white/60"
                          placeholder="e.g., Breakfast Menu, Lunch Menu"
                          required
                        />
                      </div>
                      <div className="flex items-end">
                        <button
                          type="submit"
                          disabled={menuFormLoading}
                          className="w-full bg-green-600/90 hover:bg-green-700 disabled:bg-green-400 backdrop-blur-sm text-white px-4 py-2 rounded-lg font-medium transition-colors duration-200"
                        >
                          {menuFormLoading ? "Creating..." : "Create Menu"}
                        </button>
                      </div>
                    </div>
                  </form>
                )}
              </div>

              {/* Existing Menus */}
              {Object.keys(menuData).length > 0 ? (
                Object.entries(menuData).map(([menuId, menu]) => (
                  <div
                    key={menuId}
                    className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-8"
                  >
                    <div className="flex items-center justify-between mb-6">
                      <div>
                        <h3 className="text-xl font-bold text-white drop-shadow-lg">
                          {menu.menuName || "Unnamed Menu"}
                        </h3>
                        <p className="text-white/70 text-sm">
                          Menu ID: {formatId(menu.menuID || menuId)}
                        </p>
                      </div>
                      <div className="flex space-x-2">
                        <button
                          onClick={() => setShowDishForm(menuId)}
                          className="flex items-center space-x-2 bg-blue-600/90 hover:bg-blue-700 backdrop-blur-sm text-white px-3 py-2 rounded-lg text-sm transition-colors duration-200"
                        >
                          <Plus className="w-4 h-4" />
                          <span>Add Dish</span>
                        </button>
                        <button
                          onClick={() => handleDeleteMenu(menuId)}
                          className="flex items-center space-x-2 bg-red-600/90 hover:bg-red-700 backdrop-blur-sm text-white px-3 py-2 rounded-lg text-sm transition-colors duration-200"
                        >
                          <Trash2 className="w-4 h-4" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>

                    {/* Add Dish Form */}
                    {showDishForm === menuId && (
                      <form
                        onSubmit={(e) => handleDishSubmit(e, menuId)}
                        className="bg-white/10 backdrop-blur-md border border-white/20 rounded-lg p-6 mb-6"
                      >
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-white mb-2">
                              Dish Name
                            </label>
                            <input
                              type="text"
                              name="dishName"
                              value={dishForm.dishName}
                              onChange={handleDishInputChange}
                              className="w-full px-3 py-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent text-white placeholder-white/60"
                              placeholder="e.g., Margherita Pizza"
                              required
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-white mb-2">
                              Category
                            </label>
                            <select
                              name="category"
                              value={dishForm.category}
                              onChange={handleDishInputChange}
                              className="w-full px-3 py-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent text-white"
                              required
                            >
                              <option value="" className="bg-gray-800">
                                Select Category
                              </option>
                              <option value="appetizer" className="bg-gray-800">
                                Appetizer
                              </option>
                              <option value="main" className="bg-gray-800">
                                Main Course
                              </option>
                              <option value="dessert" className="bg-gray-800">
                                Dessert
                              </option>
                              <option value="beverage" className="bg-gray-800">
                                Beverage
                              </option>
                              <option value="side" className="bg-gray-800">
                                Side Dish
                              </option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-white mb-2">
                              Price (₱)
                            </label>
                            <input
                              type="number"
                              name="price"
                              value={dishForm.price}
                              onChange={handleDishInputChange}
                              className="w-full px-3 py-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent text-white placeholder-white/60"
                              placeholder="0.00"
                              step="0.01"
                              min="0"
                              required
                            />
                          </div>
                          <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-white mb-2">
                              Description
                            </label>
                            <textarea
                              name="dishDescription"
                              value={dishForm.dishDescription}
                              onChange={handleDishInputChange}
                              rows="3"
                              className="w-full px-3 py-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent text-white placeholder-white/60"
                              placeholder="Describe the dish..."
                              required
                            />
                          </div>
                          <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-white mb-2">
                              Dish Image
                            </label>
                            <div className="space-y-3">
                              {dishImagePreview ? (
                                <div className="relative">
                                  <img
                                    src={dishImagePreview}
                                    alt="Dish preview"
                                    className="w-full h-48 object-cover rounded-lg border-2 border-white/20"
                                  />
                                  <button
                                    type="button"
                                    onClick={handleRemoveDishImage}
                                    className="absolute top-2 right-2 bg-red-500 hover:bg-red-600 text-white rounded-full p-2 shadow-lg transition-colors duration-200"
                                  >
                                    <svg
                                      xmlns="http://www.w3.org/2000/svg"
                                      className="h-5 w-5"
                                      viewBox="0 0 20 20"
                                      fill="currentColor"
                                    >
                                      <path
                                        fillRule="evenodd"
                                        d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                                        clipRule="evenodd"
                                      />
                                    </svg>
                                  </button>
                                </div>
                              ) : (
                                <label className="flex flex-col items-center justify-center w-full h-48 border-2 border-white/20 border-dashed rounded-lg cursor-pointer bg-white/5 hover:bg-white/10 transition-colors duration-200">
                                  <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                    <svg
                                      className="w-10 h-10 mb-3 text-white/60"
                                      fill="none"
                                      stroke="currentColor"
                                      viewBox="0 0 24 24"
                                    >
                                      <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="2"
                                        d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                                      />
                                    </svg>
                                    <p className="mb-2 text-sm text-white/80">
                                      <span className="font-semibold">
                                        Click to upload
                                      </span>{" "}
                                      or drag and drop
                                    </p>
                                    <p className="text-xs text-white/60">
                                      PNG, JPG, GIF up to 5MB
                                    </p>
                                  </div>
                                  <input
                                    type="file"
                                    accept="image/*"
                                    onChange={handleDishImageChange}
                                    className="hidden"
                                  />
                                </label>
                              )}
                              <input
                                type="url"
                                name="imageURL"
                                value={dishForm.imageURL}
                                onChange={handleDishInputChange}
                                className="w-full px-3 py-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent text-white placeholder-white/60 text-sm"
                                placeholder="Or paste image URL: https://example.com/image.jpg"
                              />
                            </div>
                          </div>
                          <div className="md:col-span-3">
                            <button
                              type="submit"
                              disabled={dishFormLoading}
                              className="w-full bg-green-600/90 hover:bg-green-700 disabled:bg-green-400 backdrop-blur-sm text-white px-4 py-2 rounded-lg font-medium transition-colors duration-200"
                            >
                              {dishFormLoading ? "Adding..." : "Add Dish"}
                            </button>
                          </div>
                        </div>
                      </form>
                    )}

                    {/* Dishes List */}
                    <div className="space-y-4">
                      <h4 className="text-lg font-semibold text-gray-900">
                        Dishes
                      </h4>
                      {menu.dishes && menu.dishes.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          {menu.dishes.map((dish, index) => (
                            <div
                              key={dish.id || index}
                              className="bg-gray-50 rounded-lg overflow-hidden"
                            >
                              {dish.imageURL && (
                                <div className="w-full h-40 bg-gray-200">
                                  <img
                                    src={
                                      dish.imageURL.startsWith("/uploads")
                                        ? `http://127.0.0.1:5050${dish.imageURL}`
                                        : dish.imageURL
                                    }
                                    alt={dish.dishName}
                                    className="w-full h-full object-cover"
                                    onError={(e) => {
                                      e.target.style.display = "none";
                                    }}
                                  />
                                </div>
                              )}
                              <div className="p-4">
                                <div className="flex items-start justify-between mb-2">
                                  <div className="flex-1">
                                    <h5 className="font-medium text-gray-900">
                                      {dish.dishName}
                                    </h5>
                                    <p className="text-sm text-gray-600">
                                      {dish.dishDescription}
                                    </p>
                                    <p className="text-lg font-bold text-red-600 mt-2">
                                      ₱{dish.price}
                                    </p>
                                    <span className="inline-block px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full mt-2">
                                      {dish.category}
                                    </span>
                                  </div>
                                  <button
                                    onClick={() =>
                                      handleDeleteDish(dish.id || dish.dishID)
                                    }
                                    className="text-red-500 hover:text-red-700 ml-2"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-gray-500 text-center py-8">
                          No dishes added yet. Click "Add Dish" to get started.
                        </p>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div className="bg-white rounded-2xl shadow-lg p-8 text-center">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Utensils className="w-8 h-8 text-gray-400" />
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    No Menus Created
                  </h3>
                  <p className="text-gray-600 mb-4">
                    Start by creating your first menu to organize your
                    restaurant's dishes.
                  </p>
                  <button
                    onClick={() => setShowMenuForm(true)}
                    className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-lg font-medium transition-colors duration-200"
                  >
                    Create Your First Menu
                  </button>
                </div>
              )}
            </div>
          )}

          {activeTab === "ai" && (
            <div className="space-y-8">
              {/* Detection Statistics Dashboard */}
              <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
                <div className="bg-blue-500/20 backdrop-blur-md border border-blue-400/30 rounded-xl p-4">
                  <div className="text-sm text-blue-200 mb-1">Total Tables</div>
                  <div className="text-3xl font-bold text-blue-100">
                    {detectionStats.totalTables}
                  </div>
                </div>
                <div className="bg-green-500/20 backdrop-blur-md border border-green-400/30 rounded-xl p-4">
                  <div className="text-sm text-green-200 mb-1">Vacant Tables</div>
                  <div className="text-3xl font-bold text-green-100">
                    {detectionStats.vacantTables}
                  </div>
                </div>
                <div className="bg-red-500/20 backdrop-blur-md border border-red-400/30 rounded-xl p-4">
                  <div className="text-sm text-red-200 mb-1">Occupied Tables</div>
                  <div className="text-3xl font-bold text-red-100">
                    {detectionStats.occupiedTables}
                  </div>
                </div>
                <div className="bg-purple-500/20 backdrop-blur-md border border-purple-400/30 rounded-xl p-4">
                  <div className="text-sm text-purple-200 mb-1">Total Chairs</div>
                  <div className="text-3xl font-bold text-purple-100">
                    {detectionStats.totalChairs}
                  </div>
                </div>
                <div className="bg-teal-500/20 backdrop-blur-md border border-teal-400/30 rounded-xl p-4">
                  <div className="text-sm text-teal-200 mb-1">Vacant Chairs</div>
                  <div className="text-3xl font-bold text-teal-100">
                    {detectionStats.vacantChairs}
                  </div>
                </div>
                <div className="bg-orange-500/20 backdrop-blur-md border border-orange-400/30 rounded-xl p-4">
                  <div className="text-sm text-orange-200 mb-1">Occupied Chairs</div>
                  <div className="text-3xl font-bold text-orange-100">
                    {detectionStats.occupiedChairs}
                  </div>
                </div>
              </div>

              {/* Camera Management */}
              <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-8">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-3xl font-bold text-white drop-shadow-lg">
                    Camera Management
                  </h2>
                  <div className="flex items-center space-x-2">
                    <span className="text-blue-300 font-semibold">
                      Manage Table Detection Cameras
                    </span>
                  </div>
                </div>

                <div className="mb-6">
                  <AddAICard onAddAI={handleAddAI} />
                </div>

                {aiInstances.length > 0 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {aiInstances.map((ai) => (
                      <AIInstanceCard
                        key={ai.id}
                        ai={ai}
                        onStart={handleStartAI}
                        onStop={handleStopAI}
                        onDelete={handleDeleteAI}
                      />
                    ))}
                  </div>
                )}
              </div>

              {/* AI System Status */}
              <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-8">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-3xl font-bold text-white drop-shadow-lg">
                    System Status
                  </h2>
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                    <span className="text-green-300 font-semibold">
                      AI System Active
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <div className="bg-blue-500/20 backdrop-blur-sm rounded-xl p-6 border border-blue-400/20">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-blue-600/80 backdrop-blur-sm rounded-lg flex items-center justify-center">
                        <span className="text-white text-lg">📷</span>
                      </div>
                      <div>
                        <p className="text-sm text-blue-300 font-medium">
                          Camera Status
                        </p>
                        <p className="text-2xl font-bold text-blue-100">
                          Online
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-green-500/20 backdrop-blur-sm rounded-xl p-6 border border-green-400/20">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-green-600/80 backdrop-blur-sm rounded-lg flex items-center justify-center">
                        <span className="text-white text-lg">⚡</span>
                      </div>
                      <div>
                        <p className="text-sm text-green-600 font-medium">
                          AI Confidence
                        </p>
                        <p className="text-2xl font-bold text-green-900">
                          94.5%
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-purple-50 rounded-xl p-6">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-purple-600 rounded-lg flex items-center justify-center">
                        <span className="text-white text-lg">🕒</span>
                      </div>
                      <div>
                        <p className="text-sm text-purple-600 font-medium">
                          Last Update
                        </p>
                        <p className="text-2xl font-bold text-purple-900">
                          2 seconds ago
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-orange-50 rounded-xl p-6">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-orange-600 rounded-lg flex items-center justify-center">
                        <span className="text-white text-lg">📊</span>
                      </div>
                      <div>
                        <p className="text-sm text-orange-600 font-medium">
                          Data Quality
                        </p>
                        <p className="text-2xl font-bold text-orange-900">
                          Excellent
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "staff" && (
            <div className="space-y-8">
              {/* Add New Staff */}
              <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-8">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-white drop-shadow-lg">
                    Add New Staff Account
                  </h2>
                  <button
                    onClick={() => setShowSignupForm(!showSignupForm)}
                    className="flex items-center space-x-2 bg-red-600/90 hover:bg-red-700 backdrop-blur-sm text-white px-4 py-2 rounded-lg transition-colors duration-200"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>{showSignupForm ? "Cancel" : "Add Staff"}</span>
                  </button>
                </div>

                {showSignupForm && (
                  <form
                    onSubmit={handleSignupSubmit}
                    className="grid grid-cols-1 md:grid-cols-2 gap-6"
                  >
                    <div>
                      <label className="block text-sm font-medium text-white mb-2">
                        Full Name
                      </label>
                      <input
                        type="text"
                        name="fullName"
                        value={signupForm.fullName}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent text-white placeholder-white/60"
                        placeholder="Enter full name"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-white mb-2">
                        Email
                      </label>
                      <input
                        type="email"
                        name="email"
                        value={signupForm.email}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent text-white placeholder-white/60"
                        placeholder="Enter email address"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-white mb-2">
                        Role
                      </label>
                      <select
                        name="role"
                        value={signupForm.role}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                      >
                        <option value="Chef">Chef</option>
                        <option value="Cashier">Cashier</option>
                        <option value="Waiter">Waiter</option>
                        <option value="Manager">Manager</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Password
                      </label>
                      <input
                        type="password"
                        name="password"
                        value={signupForm.password}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                        placeholder="Enter password"
                        required
                      />
                    </div>
                    <div className="md:col-span-2">
                      <button
                        type="submit"
                        disabled={staffFormLoading}
                        className="w-full bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white px-6 py-3 rounded-lg font-medium transition-colors duration-200"
                      >
                        {staffFormLoading
                          ? "Creating..."
                          : "Create Staff Account"}
                      </button>
                    </div>
                  </form>
                )}
              </div>

              {/* Staff Statistics */}
              <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Staff Overview
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-red-600">
                      {
                        staffData.filter((s) => s.role.toLowerCase() === "chef")
                          .length
                      }
                    </div>
                    <div className="text-sm text-gray-600">Chefs</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">
                      {
                        staffData.filter(
                          (s) => s.role.toLowerCase() === "cashier"
                        ).length
                      }
                    </div>
                    <div className="text-sm text-gray-600">Cashiers</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">
                      {
                        staffData.filter(
                          (s) => s.role.toLowerCase() === "waiter"
                        ).length
                      }
                    </div>
                    <div className="text-sm text-gray-600">Waiters</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-purple-600">
                      {
                        staffData.filter(
                          (s) => s.role.toLowerCase() === "manager"
                        ).length
                      }
                    </div>
                    <div className="text-sm text-gray-600">Managers</div>
                  </div>
                </div>
              </div>

              {/* Staff List */}
              <div className="bg-white rounded-2xl shadow-lg p-8">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">
                    Current Staff
                  </h2>
                  <div className="flex items-center space-x-4">
                    <div className="relative">
                      <input
                        type="text"
                        placeholder="Search staff..."
                        className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                        onChange={(e) => setStaffSearchTerm(e.target.value)}
                      />
                      <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    </div>
                    <select
                      value={staffFilterRole}
                      onChange={(e) => setStaffFilterRole(e.target.value)}
                      className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                    >
                      <option value="">All Roles</option>
                      <option value="chef">Chef</option>
                      <option value="cashier">Cashier</option>
                      <option value="waiter">Waiter</option>
                      <option value="manager">Manager</option>
                    </select>
                    {filteredStaffData.length > 0 && (
                      <button
                        onClick={() => setShowBulkActions(!showBulkActions)}
                        className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors duration-200"
                      >
                        Bulk Actions
                      </button>
                    )}
                  </div>

                  {/* Bulk Actions */}
                  {showBulkActions && (
                    <div className="bg-gray-50 rounded-lg p-4 mt-4">
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center space-x-4">
                          <label className="flex items-center space-x-2">
                            <input
                              type="checkbox"
                              checked={
                                selectedStaff.length ===
                                filteredStaffData.length
                              }
                              onChange={handleSelectAllStaff}
                              className="rounded border-gray-300 text-red-600 focus:ring-red-500"
                            />
                            <span className="text-sm font-medium text-gray-700">
                              Select All ({filteredStaffData.length})
                            </span>
                          </label>
                          <span className="text-sm text-gray-600">
                            {selectedStaff.length} staff members selected
                          </span>
                        </div>
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleBulkStatusChange("active")}
                            disabled={selectedStaff.length === 0}
                            className="px-3 py-1 bg-green-600 hover:bg-green-700 disabled:bg-green-300 text-white text-sm rounded transition-colors duration-200"
                          >
                            Activate
                          </button>
                          <button
                            onClick={() => handleBulkStatusChange("inactive")}
                            disabled={selectedStaff.length === 0}
                            className="px-3 py-1 bg-yellow-600 hover:bg-yellow-700 disabled:bg-yellow-300 text-white text-sm rounded transition-colors duration-200"
                          >
                            Deactivate
                          </button>
                          <button
                            onClick={handleBulkDelete}
                            disabled={selectedStaff.length === 0}
                            className="px-3 py-1 bg-red-600 hover:bg-red-700 disabled:bg-red-300 text-white text-sm rounded transition-colors duration-200"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
                <div className="space-y-4">
                  {filteredStaffData.length > 0 ? (
                    filteredStaffData.map((staff) => (
                      <div
                        key={staff.id}
                        className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
                      >
                        <div className="flex items-center space-x-4">
                          <input
                            type="checkbox"
                            checked={selectedStaff.includes(staff.id)}
                            onChange={() => handleSelectStaff(staff.id)}
                            className="rounded border-gray-300 text-red-600 focus:ring-red-500"
                          />
                          <div
                            className={`p-2 rounded-full ${getRoleColor(
                              staff.role
                            )}`}
                          >
                            {getRoleIcon(staff.role)}
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">
                              {staff.name}
                            </p>
                            <p className="text-sm text-gray-600">
                              {staff.email}
                            </p>
                            <p className="text-xs text-gray-500">
                              Last login: {staff.lastLogin || "Never"}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => handleToggleStaffStatus(staff.id)}
                            className={`px-3 py-1 rounded-full text-xs font-medium transition-colors duration-200 ${
                              staff.status === "active"
                                ? "bg-green-100 text-green-800 hover:bg-green-200"
                                : "bg-red-100 text-red-800 hover:bg-red-200"
                            }`}
                          >
                            {staff.status}
                          </button>
                          <button
                            onClick={() => handleEditStaff(staff)}
                            className="text-gray-400 hover:text-blue-600 transition-colors duration-200"
                            title="Edit Staff Member"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteStaff(staff.id)}
                            className="text-gray-400 hover:text-red-600 transition-colors duration-200"
                            title="Delete Staff Member"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8">
                      {staffData.length > 0 ? (
                        <p className="text-gray-500">
                          No staff members match your search criteria
                        </p>
                      ) : (
                        <p className="text-gray-500">No staff members found</p>
                      )}
                      {staffData.length > 0 && (
                        <p className="text-sm text-gray-400 mt-2">
                          Showing {filteredStaffData.length} of{" "}
                          {staffData.length} staff members
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Settings Modal */}
        {showSettingsModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 animate-fade-in">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">
                  Restaurant Settings
                </h2>
                <button
                  onClick={() => {
                    setShowSettingsModal(false);
                    setDeleteConfirmText("");
                    setSettingsTab("general");
                  }}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <svg
                    className="w-6 h-6 text-gray-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>

              {/* Tabs */}
              <div className="flex space-x-2 mb-6 border-b">
                <button
                  onClick={() => setSettingsTab("general")}
                  className={`px-4 py-2 font-medium transition-colors ${
                    settingsTab === "general"
                      ? "text-blue-600 border-b-2 border-blue-600"
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                >
                  General
                </button>
                <button
                  onClick={() => setSettingsTab("info")}
                  className={`px-4 py-2 font-medium transition-colors ${
                    settingsTab === "info"
                      ? "text-blue-600 border-b-2 border-blue-600"
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                >
                  Information
                </button>
                <button
                  onClick={() => setSettingsTab("danger")}
                  className={`px-4 py-2 font-medium transition-colors ${
                    settingsTab === "danger"
                      ? "text-red-600 border-b-2 border-red-600"
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                >
                  Danger Zone
                </button>
              </div>

              {/* General Tab */}
              {settingsTab === "general" && (
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Restaurant Status
                    </label>
                    <select
                      name="status"
                      value={settingsForm.status}
                      onChange={handleSettingsInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="active">Active</option>
                      <option value="maintenance">Maintenance</option>
                      <option value="closed">Temporarily Closed</option>
                    </select>
                    <p className="text-xs text-gray-500 mt-1">
                      Set to "Maintenance" to prevent new reservations
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Operating Hours
                    </label>
                    <input
                      type="text"
                      name="operatingHours"
                      value={settingsForm.operatingHours}
                      onChange={handleSettingsInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="e.g., 9:00 AM - 10:00 PM"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Cuisine Type
                    </label>
                    <input
                      type="text"
                      name="cuisine"
                      value={settingsForm.cuisine}
                      onChange={handleSettingsInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="e.g., Italian, Asian Fusion, Filipino"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Features & Services
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      {[
                        "Dine-in",
                        "Takeout",
                        "Delivery",
                        "Catering",
                        "WiFi",
                        "Parking",
                        "Outdoor Seating",
                        "Private Events",
                      ].map((feature) => (
                        <label
                          key={feature}
                          className="flex items-center space-x-2 cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={settingsForm.features.includes(feature)}
                            onChange={() => handleFeatureToggle(feature)}
                            className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                          />
                          <span className="text-sm text-gray-700">{feature}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="flex space-x-3 pt-4">
                    <button
                      onClick={handleSaveSettings}
                      disabled={isSavingSettings}
                      className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      {isSavingSettings ? "Saving..." : "Save Changes"}
                    </button>
                    <button
                      onClick={() => {
                        setShowSettingsModal(false);
                        setSettingsTab("general");
                      }}
                      className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              {/* Information Tab */}
              {settingsTab === "info" && (
                <div className="space-y-4">
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h3 className="font-semibold text-gray-900 mb-3">
                      Restaurant Details
                    </h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Name:</span>
                        <span className="font-medium">{branchData.name}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">ID:</span>
                        <span className="font-mono text-xs">{id}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Status:</span>
                        <span className="capitalize font-medium">
                          {branchData.status}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Address:</span>
                        <span className="text-right max-w-xs">
                          {branchData.location}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Contact:</span>
                        <span>{branchData.phone}</span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-blue-50 rounded-lg p-4">
                    <h3 className="font-semibold text-blue-900 mb-2">
                      Quick Stats
                    </h3>
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <p className="text-blue-600">Staff Members</p>
                        <p className="text-2xl font-bold text-blue-900">
                          {staffData.length}
                        </p>
                      </div>
                      <div>
                        <p className="text-blue-600">AI Cameras</p>
                        <p className="text-2xl font-bold text-blue-900">
                          {aiInstances.length}
                        </p>
                      </div>
                      <div>
                        <p className="text-blue-600">Menus</p>
                        <p className="text-2xl font-bold text-blue-900">
                          {Object.keys(menuData).length}
                        </p>
                      </div>
                      <div>
                        <p className="text-blue-600">Reservations</p>
                        <p className="text-2xl font-bold text-blue-900">
                          {reservationCounts.pending +
                            reservationCounts.pendingPayment +
                            reservationCounts.confirmed}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Danger Zone Tab */}
              {settingsTab === "danger" && (
                <div className="space-y-6">
                  <div className="border-2 border-red-200 rounded-lg p-4 bg-red-50">
                  <h3 className="text-lg font-semibold text-red-900 mb-2 flex items-center">
                    <svg
                      className="w-5 h-5 mr-2"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                      />
                    </svg>
                    Danger Zone
                  </h3>
                  <p className="text-sm text-red-700 mb-4">
                    Deleting this restaurant will permanently remove all associated
                    data including menus, dishes, staff, and AI instances. This
                    action cannot be undone.
                  </p>

                  <div className="mb-4">
                    <label className="block text-sm font-medium text-red-900 mb-2">
                      Type "{branchData.name}" to confirm deletion:
                    </label>
                    <input
                      type="text"
                      value={deleteConfirmText}
                      onChange={(e) => setDeleteConfirmText(e.target.value)}
                      className="w-full px-3 py-2 border-2 border-red-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                      placeholder="Enter restaurant name"
                    />
                  </div>

                  <button
                    onClick={handleDeleteRestaurant}
                    disabled={
                      isDeleting || deleteConfirmText !== branchData.name
                    }
                    className="w-full px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-semibold"
                  >
                      {isDeleting ? "Deleting..." : "Delete Restaurant"}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Edit Restaurant Modal */}
      {showEditModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 animate-fade-in">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">
                Edit Restaurant
              </h2>
              <button
                onClick={() => setShowEditModal(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <svg
                  className="w-6 h-6 text-gray-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Restaurant Name
                </label>
                <input
                  type="text"
                  name="restaurantName"
                  value={editForm.restaurantName}
                  onChange={handleEditInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter restaurant name"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Address
                </label>
                <textarea
                  name="address"
                  value={editForm.address}
                  onChange={handleEditInputChange}
                  rows="3"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter address"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Contact Number
                </label>
                <input
                  type="tel"
                  name="contactNumber"
                  value={editForm.contactNumber}
                  onChange={handleEditInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter contact number"
                  required
                />
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={editFormLoading}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {editFormLoading ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      </div>
    </div>
  );
}

export default RestaurantBranchPage;
