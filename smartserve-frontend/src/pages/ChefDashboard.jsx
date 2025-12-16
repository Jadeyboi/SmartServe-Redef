import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  RefreshCw,
  Clock,
  CheckCircle,
  XCircle,
  AlertTriangle,
  ChefHat,
  Flame,
  LogOut,
} from "lucide-react";
import api from "../utils/api";

// Order Card Component
const OrderCard = ({ order, statusConfig, StatusIcon, handleStatusUpdate }) => (
  <div
    className={`relative bg-gray-800 rounded-xl shadow-2xl border-4 ${
      order.status === 'pending' ? 'border-yellow-500' :
      order.status === 'preparing' ? 'border-blue-500' :
      order.status === 'completed' ? 'border-green-500' :
      order.status === 'outoforder' ? 'border-gray-500' :
      'border-red-500'
    } p-5 hover:scale-105 transition-transform duration-200`}
  >
    {/* Status Badge - Top Right */}
    <div className={`absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-bold ${
      order.status === 'pending' ? 'bg-yellow-500 text-black' :
      order.status === 'preparing' ? 'bg-blue-500 text-white' :
      order.status === 'completed' ? 'bg-green-500 text-white' :
      order.status === 'outoforder' ? 'bg-gray-500 text-white' :
      'bg-red-500 text-white'
    }`}>
      <StatusIcon className="w-3 h-3 inline mr-1" />
      {statusConfig.label.toUpperCase()}
    </div>

    {/* Dish Name - Large and Bold */}
    <h3 className="text-2xl font-black text-white mb-3 pr-24 leading-tight">
      {order.dishName}
    </h3>

    {/* Quantity Badge - Large */}
    <div className="bg-orange-600 text-white rounded-lg px-4 py-2 mb-4 inline-block">
      <span className="text-3xl font-black">{order.quantity}x</span>
    </div>

    {/* Order Details - Large Text */}
    <div className="space-y-2 mb-4">
      <div className="flex items-center gap-2">
        <span className="text-gray-400 text-sm font-semibold">TABLE:</span>
        <span className="text-white text-xl font-bold">{order.tableNumber}</span>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-gray-400 text-sm font-semibold">CUSTOMER:</span>
        <span className="text-white text-lg font-semibold">{order.customerName}</span>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-gray-400 text-sm font-semibold">TIME:</span>
        <span className="text-white text-sm font-medium">{order.reservationTime}</span>
      </div>
    </div>

    {/* Special Instructions */}
    {order.specialInstructions && (
      <div className="bg-yellow-900/50 border-2 border-yellow-500 rounded-lg p-3 mb-4">
        <p className="text-yellow-400 text-xs font-bold mb-1">⚠️ SPECIAL:</p>
        <p className="text-white text-sm font-semibold">{order.specialInstructions}</p>
      </div>
    )}

    {/* Action Buttons - Large and Touch-Friendly */}
    <div className="space-y-2">
      {order.status === "pending" && (
        <>
          <button
            onClick={() => handleStatusUpdate(order.id, "preparing")}
            className="w-full flex items-center justify-center gap-2 px-4 py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold text-lg transition-all"
          >
            <Flame className="w-5 h-5" />
            START
          </button>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => handleStatusUpdate(order.id, "rejected")}
              className="flex items-center justify-center gap-1 px-3 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-bold text-sm transition-all"
            >
              <XCircle className="w-4 h-4" />
              REJECT
            </button>
            <button
              onClick={() => handleStatusUpdate(order.id, "outoforder")}
              className="flex items-center justify-center gap-1 px-3 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg font-bold text-sm transition-all"
            >
              <AlertTriangle className="w-4 h-4" />
              OUT
            </button>
          </div>
        </>
      )}
      {order.status === "preparing" && (
        <button
          onClick={() => handleStatusUpdate(order.id, "completed")}
          className="w-full flex items-center justify-center gap-2 px-4 py-4 bg-green-600 hover:bg-green-700 text-white rounded-lg font-bold text-lg transition-all"
        >
          <CheckCircle className="w-5 h-5" />
          COMPLETE
        </button>
      )}
      {(order.status === "completed" || order.status === "rejected" || order.status === "outoforder") && (
        <div className="text-center py-3 text-gray-400 text-sm font-semibold">
          Order {order.status === "outoforder" ? "OUT OF STOCK" : order.status.toUpperCase()}
        </div>
      )}
    </div>
  </div>
);

function ChefDashboard() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all"); // all, pending, preparing, completed, unavailable
  const [restaurantId, setRestaurantId] = useState("");

  // Check authentication on mount
  useEffect(() => {
    const checkAuth = () => {
      const chefToken =
        localStorage.getItem("chefIdToken") ||
        localStorage.getItem("staffIdToken");
      const currentChef = localStorage.getItem("currentChef");

      if (!chefToken || !currentChef) {
        // Not authenticated, redirect to staff login
        navigate("/staff-login");
        return false;
      }

      // Get chef's restaurant ID
      try {
        const chef = JSON.parse(currentChef);
        const restId = chef?.restaurantID || chef?.RestaurantID || "";
        setRestaurantId(restId);
        
        if (!restId) {
          console.warn("[ChefDashboard] Chef has no restaurant ID assigned");
        }
      } catch (e) {
        console.error("[ChefDashboard] Error parsing chef data:", e);
      }

      return true;
    };

    if (checkAuth()) {
      fetchOrders();
    }
  }, [navigate]);

  // Refetch orders when restaurant ID is set
  useEffect(() => {
    if (restaurantId) {
      fetchOrders();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [restaurantId]);

  // Handle logout
  const handleLogout = () => {
    try {
      api.utils.clearAuth();
      localStorage.removeItem("currentChef");
      localStorage.removeItem("isChefAuthenticated");
      localStorage.removeItem("chefIdToken");
      navigate("/chef-login");
    } catch (e) {
      navigate("/chef-login");
    }
  };

  // Fetch orders from API
  const fetchOrders = async () => {
    setLoading(true);
    setError("");
    try {
      // Pass restaurant ID to filter orders for this chef's restaurant only
      const response = await api.chef.getOrders(restaurantId);

      if (response.success && Array.isArray(response.data)) {
        // Transform data to match expected format
        const transformedOrders = response.data.map((order) => ({
          id: order.id || order.orderID,
          reservationID: order.reservationID,
          dishName:
            order.dishName || order.dish_name || order.name || "Unknown Dish",
          quantity: order.quantity || 1,
          price: order.price || 0,
          tableNumber:
            order.tableNumber ||
            order.table_number ||
            order.assignedTable ||
            "N/A",
          customerName: order.customerName || order.customer_name || "Guest",
          status: order.status || "pending",
          orderTime:
            order.orderTime ||
            order.order_time ||
            order.createdAt ||
            new Date().toLocaleTimeString(),
          reservationDate: order.reservationDate || "",
          reservationTime: order.reservationTime || "",
          specialInstructions:
            order.specialInstructions ||
            order.special_instructions ||
            order.notes ||
            "",
          priority: order.priority || "normal",
          restaurantName: order.restaurantName || "",
          createdAt: order.createdAt || order.dateCreated || new Date().toISOString(),
        }));
        
        // Sort orders by creation time - latest first
        const sortedOrders = transformedOrders.sort((a, b) => {
          const dateA = new Date(a.createdAt);
          const dateB = new Date(b.createdAt);
          return dateB - dateA; // Latest first (descending order)
        });
        
        setOrders(sortedOrders);
      } else {
        setOrders([]);
        setError("No confirmed reservations with pre-orders available");
      }
    } catch (e) {
      console.error("Error fetching orders:", e);
      setError("Failed to fetch orders. Please check your connection.");
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (orderId, newStatus) => {
    try {
      const response = await api.chef.updateOrderStatus(orderId, newStatus);

      if (response.success) {
        // Update local state with the updated order
        setOrders(
          orders.map((order) =>
            order.id === orderId ? { ...order, status: newStatus } : order
          )
        );
        setError(""); // Clear any previous errors
      } else {
        setError(response.error || "Failed to update order status");
      }
    } catch (e) {
      console.error("Error updating order:", e);
      setError("Failed to update order status. Please try again.");
    }
  };

  const getStatusConfig = (status) => {
    const configs = {
      pending: {
        color: "bg-yellow-100 text-yellow-800 border-yellow-200",
        icon: Clock,
        label: "Ongoing",
      },
      preparing: {
        color: "bg-blue-100 text-blue-800 border-blue-200",
        icon: Flame,
        label: "Preparing",
      },
      completed: {
        color: "bg-green-100 text-green-800 border-green-200",
        icon: CheckCircle,
        label: "Completed",
      },
      rejected: {
        color: "bg-red-100 text-red-800 border-red-200",
        icon: XCircle,
        label: "Rejected",
      },
      outoforder: {
        color: "bg-gray-100 text-gray-800 border-gray-200",
        icon: AlertTriangle,
        label: "Out of Order",
      },
    };
    return configs[status] || configs.pending;
  };

  const filteredOrders =
    filter === "all"
      ? orders
      : filter === "unavailable"
      ? orders.filter((order) => order.status === "outoforder" || order.status === "rejected")
      : orders.filter((order) => order.status === filter);

  const getOrderStats = () => {
    return {
      pending: orders.filter((o) => o.status === "pending").length,
      preparing: orders.filter((o) => o.status === "preparing").length,
      completed: orders.filter((o) => o.status === "completed").length,
      unavailable: orders.filter((o) => o.status === "outoforder" || o.status === "rejected").length,
    };
  };

  const stats = getOrderStats();

  return (
    <div className="min-h-screen bg-gray-900">
      <div className="w-full px-4 py-4">
        {/* Compact Header */}
        <div className="bg-gray-800 rounded-lg shadow-xl border border-gray-700 p-4 mb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <ChefHat className="w-8 h-8 text-orange-500" />
              <div>
                <h1 className="text-2xl font-bold text-white">Kitchen Display</h1>
                <p className="text-gray-400 text-sm">Live Order Management</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-right mr-4">
                <p className="text-gray-400 text-xs">Last Updated</p>
                <p className="text-white text-sm font-semibold">{new Date().toLocaleTimeString()}</p>
              </div>
              <button
                onClick={fetchOrders}
                disabled={loading}
                className="flex items-center gap-2 px-4 py-2 bg-orange-600 hover:bg-orange-700 disabled:opacity-50 text-white rounded-lg font-semibold transition-all"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
                Refresh
              </button>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold transition-all"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Filter Buttons */}
        <div className="grid grid-cols-5 gap-3 mb-4">
          <button
            onClick={() => setFilter("pending")}
            className={`rounded-lg p-3 transition-all ${
              filter === "pending"
                ? "bg-yellow-900/50 border-2 border-yellow-500"
                : "bg-gray-800 border-2 border-gray-700 hover:border-gray-600"
            }`}
          >
            <div className="flex items-center justify-between">
              <Clock className={`w-6 h-6 ${filter === "pending" ? "text-yellow-400" : "text-gray-400"}`} />
              <div className="text-right">
                <p className={`text-xs font-semibold ${filter === "pending" ? "text-yellow-400" : "text-gray-400"}`}>ONGOING</p>
                <p className={`text-3xl font-bold ${filter === "pending" ? "text-white" : "text-gray-300"}`}>{stats.pending}</p>
              </div>
            </div>
          </button>
          <button
            onClick={() => setFilter("preparing")}
            className={`rounded-lg p-3 transition-all ${
              filter === "preparing"
                ? "bg-blue-900/50 border-2 border-blue-500"
                : "bg-gray-800 border-2 border-gray-700 hover:border-gray-600"
            }`}
          >
            <div className="flex items-center justify-between">
              <Flame className={`w-6 h-6 ${filter === "preparing" ? "text-blue-400" : "text-gray-400"}`} />
              <div className="text-right">
                <p className={`text-xs font-semibold ${filter === "preparing" ? "text-blue-400" : "text-gray-400"}`}>PREPARING</p>
                <p className={`text-3xl font-bold ${filter === "preparing" ? "text-white" : "text-gray-300"}`}>{stats.preparing}</p>
              </div>
            </div>
          </button>
          <button
            onClick={() => setFilter("completed")}
            className={`rounded-lg p-3 transition-all ${
              filter === "completed"
                ? "bg-green-900/50 border-2 border-green-500"
                : "bg-gray-800 border-2 border-gray-700 hover:border-gray-600"
            }`}
          >
            <div className="flex items-center justify-between">
              <CheckCircle className={`w-6 h-6 ${filter === "completed" ? "text-green-400" : "text-gray-400"}`} />
              <div className="text-right">
                <p className={`text-xs font-semibold ${filter === "completed" ? "text-green-400" : "text-gray-400"}`}>COMPLETED</p>
                <p className={`text-3xl font-bold ${filter === "completed" ? "text-white" : "text-gray-300"}`}>{stats.completed}</p>
              </div>
            </div>
          </button>
          <button
            onClick={() => setFilter("unavailable")}
            className={`rounded-lg p-3 transition-all ${
              filter === "unavailable"
                ? "bg-gray-900/50 border-2 border-gray-500"
                : "bg-gray-800 border-2 border-gray-700 hover:border-gray-600"
            }`}
          >
            <div className="flex items-center justify-between">
              <AlertTriangle className={`w-6 h-6 ${filter === "unavailable" ? "text-gray-400" : "text-gray-500"}`} />
              <div className="text-right">
                <p className={`text-xs font-semibold ${filter === "unavailable" ? "text-gray-400" : "text-gray-500"}`}>UNAVAILABLE</p>
                <p className={`text-3xl font-bold ${filter === "unavailable" ? "text-white" : "text-gray-300"}`}>{stats.unavailable}</p>
              </div>
            </div>
          </button>
          <button
            onClick={() => setFilter("all")}
            className={`rounded-lg p-3 transition-all ${
              filter === "all"
                ? "bg-orange-600 border-2 border-orange-400"
                : "bg-gray-800 border-2 border-gray-700 hover:border-gray-600"
            }`}
          >
            <div className="flex items-center justify-between">
              <ChefHat className={`w-6 h-6 ${filter === "all" ? "text-white" : "text-gray-400"}`} />
              <div className="text-right">
                <p className={`text-xs font-semibold ${filter === "all" ? "text-white" : "text-gray-400"}`}>ALL</p>
                <p className={`text-3xl font-bold ${filter === "all" ? "text-white" : "text-gray-300"}`}>{orders.length}</p>
              </div>
            </div>
          </button>
        </div>

        {/* Error Display */}
        {error && (
          <div className="mb-4 p-4 bg-red-900/50 border-2 border-red-500 rounded-lg flex items-center gap-3">
            <AlertTriangle className="w-6 h-6 text-red-400 flex-shrink-0" />
            <div>
              <h3 className="font-bold text-red-400 mb-1">ERROR</h3>
              <p className="text-white">{error}</p>
            </div>
          </div>
        )}

        {/* Loading State */}
        {loading ? (
          <div className="bg-gray-800 rounded-lg p-12 text-center">
            <RefreshCw className="w-16 h-16 text-orange-500 mx-auto mb-4 animate-spin" />
            <p className="text-white text-xl font-semibold">Loading orders...</p>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="bg-gray-800 rounded-lg border-2 border-gray-700 p-12 text-center">
            <ChefHat className="w-20 h-20 text-gray-600 mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-white mb-2">
              No Orders
            </h3>
            <p className="text-gray-400 text-lg">
              {filter === "all"
                ? "Kitchen is clear! Waiting for new orders..."
                : `No ${filter} orders at the moment.`}
            </p>
          </div>
        ) : (
          // Grid view for filtered orders
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredOrders.map((order) => {
              const statusConfig = getStatusConfig(order.status);
              const StatusIcon = statusConfig.icon;
              return (
                <OrderCard key={order.id} order={order} statusConfig={statusConfig} StatusIcon={StatusIcon} handleStatusUpdate={handleStatusUpdate} />
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default ChefDashboard;
