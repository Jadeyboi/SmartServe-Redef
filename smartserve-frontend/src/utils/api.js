const API_BASE_URL = "http://127.0.0.1:5050";

// Helper function to get full image URL
export const getImageUrl = (imagePath) => {
  console.log("[DEBUG] getImageUrl called with:", imagePath);
  if (!imagePath) {
    console.log("[DEBUG] No image path provided");
    return null;
  }
  if (imagePath.startsWith("http")) {
    console.log("[DEBUG] Full URL already:", imagePath);
    return imagePath;
  }
  // imagePath should be like "/uploads/restaurants/filename.jpg"
  // Server serves all uploads at /uploads/<path:filename>
  const fullUrl = `${API_BASE_URL}${imagePath}`;
  console.log("[DEBUG] Constructed URL:", fullUrl);
  return fullUrl;
};

// Helper functions to manage auth
const getToken = () => {
  // Check for owner token, staff token, or chef token
  const ownerToken = localStorage.getItem("idToken");
  const staffToken = localStorage.getItem("staffIdToken");
  const chefToken = localStorage.getItem("chefIdToken");
  return ownerToken || staffToken || chefToken || null;
};

// Helper function to get auth headers
const getAuthHeaders = () => {
  const token = getToken();
  console.log(
    "Retrieved token from localStorage:",
    token ? `${token.substring(0, 20)}...` : "No token found"
  );

  if (!token) {
    return {
      "Content-Type": "application/json",
    };
  }

  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
};

// Generic API call function
const apiCall = async (endpoint, options = {}) => {
  try {
    const headers = getAuthHeaders();
    console.log(`Making API call to: ${API_BASE_URL}${endpoint}`);
    console.log("Headers:", headers);

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      headers,
      ...options,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error(
        `API call failed with status ${response.status}:`,
        errorData
      );

      if (response.status === 401) {
        console.warn("Received 401 (unauthorized)");
        // Only clear auth on definite token expiry keywords
        const messageText = `${errorData.message || errorData.error || ""}`;
        const lower = messageText.toLowerCase();
        const isExpired =
          /token\s*expired|id\s*token.*expired|expired\s*token/.test(lower);
        if (isExpired) {
          try {
            clearAuth();
          } catch {}
        }
      }

      throw new Error(
        errorData.message ||
          errorData.error ||
          `HTTP error! status: ${response.status}`
      );
    }

    return await response.json();
  } catch (error) {
    console.error(`API call to ${endpoint} failed:`, error);
    throw error;
  }
};

// Authentication API calls
export const authAPI = {
  login: async (email, password) => {
    return apiCall("/users/owners/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
  },

  staffLogin: async (email, password) => {
    return apiCall("/users/staffs/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
      headers: { "Content-Type": "application/json" },
    });
  },

  chefLogin: async (email, password) => {
    return apiCall("/users/chefs/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
      headers: { "Content-Type": "application/json" },
    });
  },

  register: async (userData) => {
    return apiCall("/users/owners/signup", {
      method: "POST",
      body: JSON.stringify(userData),
    });
  },

  logout: async () => {
    localStorage.removeItem("idToken");
    localStorage.removeItem("user");
    return { message: "Logged out successfully" };
  },

  refreshToken: async () => {
    throw new Error("Token refresh not implemented");
  },
};

// Restaurant API calls
export const restaurantAPI = {
  getAll: async () => {
    return apiCall("/restaurants/owned");
  },

  getById: async (id) => {
    const token = localStorage.getItem("idToken");
    const options = token
      ? { headers: { Authorization: `Bearer ${token}` } }
      : {};

    const response = await apiCall(`/restaurants/${id}`, options);

    try {
      localStorage.setItem("restaurantID", id);
    } catch {}

    return response.restaurant || response;
  },

  create: async (restaurantData) => {
    return apiCall("/restaurants/add", {
      method: "POST",
      body: JSON.stringify(restaurantData),
    });
  },

  createWithPhoto: async (formData) => {
    // For multipart form data, we need to use fetch directly
    // and not set Content-Type header (browser will set it with boundary)
    const token = getToken();

    console.log("Creating restaurant with photo, token available:", !!token);

    const headers = {};
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}/restaurants/add`, {
      method: "POST",
      headers,
      body: formData, // FormData object
    });

    console.log("Response status:", response.status);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error(
        `API call failed with status ${response.status}:`,
        errorData
      );

      if (response.status === 401) {
        throw new Error("Authentication failed. Please login again.");
      }

      throw new Error(errorData.error || `HTTP ${response.status}`);
    }

    return await response.json();
  },

  update: async (id, restaurantData) => {
    throw new Error("Restaurant update not implemented");
  },

  updatePhoto: async (restaurantId, photoFile) => {
    // Create FormData for photo upload
    const formData = new FormData();
    formData.append("photo", photoFile);

    const token = getToken();
    console.log("[updatePhoto] Restaurant ID:", restaurantId);
    console.log("[updatePhoto] Photo file:", photoFile);
    console.log("[updatePhoto] Token available:", !!token);
    console.log(
      "[updatePhoto] URL:",
      `${API_BASE_URL}/restaurants/${restaurantId}/photo`
    );

    const headers = {};
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(
      `${API_BASE_URL}/restaurants/${restaurantId}/photo`,
      {
        method: "PUT",
        headers,
        body: formData,
      }
    );

    console.log("[updatePhoto] Response status:", response.status);
    console.log("[updatePhoto] Response headers:", response.headers);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error(
        `Photo update failed with status ${response.status}:`,
        errorData
      );

      if (response.status === 401) {
        throw new Error("Authentication failed. Please login again.");
      }

      throw new Error(errorData.error || `HTTP ${response.status}`);
    }

    return await response.json();
  },

  delete: async (id) => {
    throw new Error("Restaurant delete not implemented");
  },

  debug: async () => {
    return apiCall("/restaurants/debug");
  },
};

// Menu API calls
export const menuAPI = {
  getAll: async () => {
    throw new Error("Get all menus not implemented");
  },

  getByRestaurant: async (restaurantId) => {
    // If there is no auth token, skip protected endpoints gracefully
    const tokenCheck = getToken();
    if (!tokenCheck) {
      console.warn("No auth token present; skipping staff fetch");
      return [];
    }
    const response = await apiCall(`/menus/${restaurantId}/menu`);
    if (response.success) {
      return response.menus;
    }
    throw new Error(response.error || "Failed to fetch menu");
  },

  create: async (menuData) => {
    return apiCall("/menus/add/menu", {
      method: "POST",
      body: JSON.stringify(menuData),
    });
  },

  update: async (id, menuData) => {
    throw new Error("Menu update not implemented");
  },

  delete: async (id) => {
    throw new Error("Menu delete not implemented");
  },

  getWithDishes: async (menuId) => {
    return apiCall(`/menus/dishes/${menuId}`);
  },
};

// AI Management API calls
export const aiAPI = {
  getStatus: async () => {
    return {
      cameraStatus: "Online",
      lastUpdate: "5 seconds ago",
      aiConfidence: 96.2,
    };
  },

  listAIs: async (restaurantId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/ai/list/${restaurantId}`, {
        headers: { "Content-Type": "application/json" },
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch AIs: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error("Error fetching AIs:", error);
      return { ais: [] };
    }
  },

  getTableStatus: async (restaurantId) => {
    return {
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
    };
  },

  updateTableStatus: async (restaurantId, tableData) => {
    throw new Error("Table status update not implemented");
  },

  // Backend AI endpoints
  startDetection: async () => {
    return apiCall("/ai/start", { method: "POST" });
  },

  stopDetection: async () => {
    return apiCall("/ai/stop", { method: "POST" });
  },

  getLatestDetection: async () => {
    return apiCall("/ai/latest");
  },

  updateDetection: async (data) => {
    return apiCall("/ai/update", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  // ✅ New AI creation endpoint
  createAI: async (data) => {
    return apiCall("/ai/add/ai", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },
};

// Reservations API calls
export const reservationsAPI = {
  getPendingByRestaurant: async (restaurantId) => {
    return apiCall(`/reservations/${restaurantId}/pending`);
  },
  getPendingPaymentByRestaurant: async (restaurantId) => {
    return apiCall(`/reservations/${restaurantId}/pending_payment`);
  },
  getConfirmedByRestaurant: async (restaurantId) => {
    return apiCall(`/reservations/${restaurantId}/confirmed`);
  },
  getRejectedByRestaurant: async (restaurantId) => {
    return apiCall(`/reservations/${restaurantId}/rejected`);
  },
  getAllByRestaurant: async (restaurantId) => {
    // Convenience: fetch pending, pending_payment, confirmed, rejected in parallel
    const [pending, pendingPayment, confirmed, rejected] = await Promise.all([
      apiCall(`/reservations/${restaurantId}/pending`).catch(() => ({
        pending_reservations: [],
      })),
      apiCall(`/reservations/${restaurantId}/pending_payment`).catch(() => ({
        pending_payment_reservations: [],
      })),
      apiCall(`/reservations/${restaurantId}/confirmed`).catch(() => ({
        confirmed_reservations: [],
      })),
      apiCall(`/reservations/${restaurantId}/rejected`).catch(() => ({
        rejected_reservations: [],
      })),
    ]);
    return {
      pending: pending.pending_reservations || [],
      pending_payment:
        pendingPayment.pending_payment_reservations ||
        pending.pending_payment_reservations ||
        [],
      confirmed: confirmed.confirmed_reservations || [],
      rejected: rejected.rejected_reservations || [],
    };
  },
  accept: async (reservationId) => {
    return apiCall(`/reservations/${reservationId}/accept`, { method: "PUT" });
  },
  reject: async (reservationId) => {
    return apiCall(`/reservations/${reservationId}/reject`, { method: "PUT" });
  },
  pay: async (reservationId) => {
    return apiCall(`/reservations/${reservationId}/pay`, { method: "PUT" });
  },
  cancel: async (reservationId) => {
    return apiCall(`/reservations/${reservationId}/cancel`, { method: "PUT" });
  },
  delete: async (reservationId) => {
    return apiCall(`/reservations/${reservationId}/delete`, { method: "DELETE" });
  },
  create: async (reservationData) => {
    return apiCall(`/reservations/create/reservation`, {
      method: "POST",
      body: JSON.stringify(reservationData),
    });
  },
  getByPatron: async (patronId) => {
    return apiCall(`/reservations/patrons/${patronId}`);
  },
};

// Staff Management API calls
export const staffAPI = {
  getAll: async () => {
    try {
      const response = await apiCall("/users/staffs/debug/all");
      let staffArray = [];
      if (Array.isArray(response)) {
        staffArray = response;
      } else if (Array.isArray(response.users)) {
        staffArray = response.users;
      } else if (response && typeof response.users === "object") {
        const src = response.users;
        const cats = [
          "admins",
          "chefs",
          "cashiers",
          "waiters",
          "servers",
          "managers",
          "staffs",
          "kitchen",
          "kitchenStaff",
          "kitchen_staff",
        ];
        cats.forEach((cat) => {
          const group = src[cat];
          if (!group) return;
          if (Array.isArray(group)) {
            group.forEach((u) =>
              staffArray.push({ ...u, position: u.position || u.role || cat })
            );
          } else if (group && typeof group === "object") {
            Object.entries(group).forEach(([idKey, u]) => {
              staffArray.push({
                ...u,
                id: u?.id || idKey,
                position: u?.position || u?.role || cat,
              });
            });
          }
        });
        if (staffArray.length === 0) {
          Object.entries(src).forEach(([idKey, u]) => {
            if (u && typeof u === "object") {
              staffArray.push({ ...u, id: u.id || idKey });
            }
          });
        }
      }

      if (!Array.isArray(staffArray) || staffArray.length === 0) {
        try {
          const snap = await dbGet(dbRef(rtdb, "users"));
          const src = snap.exists() ? snap.val() : {};
          const cats = [
            "admins",
            "chefs",
            "cashiers",
            "waiters",
            "servers",
            "managers",
            "staffs",
            "kitchen",
            "kitchenStaff",
            "kitchen_staff",
          ];
          cats.forEach((cat) => {
            const group = src && src[cat];
            if (!group) return;
            if (Array.isArray(group)) {
              group.forEach((u) =>
                staffArray.push({ ...u, position: u.position || u.role || cat })
              );
            } else if (group && typeof group === "object") {
              Object.entries(group).forEach(([idKey, u]) => {
                staffArray.push({
                  ...u,
                  id: u?.id || idKey,
                  position: u?.position || u?.role || cat,
                });
              });
            }
          });
        } catch {}
      }

      const normalizeRole = (position) => {
        if (!position) return "Staff";
        const p = String(position).toLowerCase();
        if (p === "chef") return "Chef";
        if (p === "cashier") return "Cashier";
        if (p === "waiter" || p === "server" || p === "servers")
          return "Server";
        if (p === "manager" || p === "admin" || p === "admins")
          return "Manager";
        if (p === "kitchen" || p === "kitchenstaff" || p === "kitchen_staff")
          return "Kitchen Staff";
        return p.charAt(0).toUpperCase() + p.slice(1);
      };

      return staffArray.map((u) => ({
        id:
          u.id ||
          u.StaffID ||
          u.staffID ||
          u.chefID ||
          u.managerID ||
          u.uid ||
          Date.now(),
        name:
          u.name ||
          u.Name ||
          `${u.firstname ?? ""} ${u.lastname ?? ""}`.trim() ||
          "Unknown",
        role: normalizeRole(u.position || u.Position || u.role),
        email: u.email || u.Email || "",
        status: u.status || "active",
        lastLogin: u.lastLogin || "Never",
        restaurantID: u.restaurantID || u.RestaurantID,
        phone: u.phone || "",
        joinDate: u.joinDate || new Date().toISOString(),
        permissions: u.permissions || [],
      }));
    } catch (error) {
      return [];
    }
  },

  getByRestaurant: async (restaurantId) => {
    const normalizeRole = (position) => {
      if (!position) return "Staff";
      const p = String(position).toLowerCase();
      if (p === "chef") return "Chef";
      if (p === "cashier") return "Cashier";
      if (p === "waiter" || p === "server") return "Waiter";
      if (p === "servers") return "Server";
      if (p === "manager" || p === "admin" || p === "admins") return "Manager";
      if (p === "kitchen" || p === "kitchenstaff" || p === "kitchen_staff")
        return "Kitchen Staff";
      return p.charAt(0).toUpperCase() + p.slice(1);
    };

    const mapUser = (u) => ({
      id:
        u.id ||
        u.StaffID ||
        u.staffID ||
        u.chefID ||
        u.managerID ||
        u.uid ||
        Date.now(),
      name:
        u.name ||
        u.Name ||
        `${u.firstname ?? ""} ${u.lastname ?? ""}`.trim() ||
        "Unknown",
      role: normalizeRole(u.position || u.Position || u.role),
      email: u.email || u.Email || "",
      status: u.status || "active",
      lastLogin: u.lastLogin || "Never",
      restaurantID: u.restaurantID || u.RestaurantID,
      phone: u.phone || "",
      joinDate: u.joinDate || new Date().toISOString(),
      permissions: u.permissions || [],
    });

    try {
      console.log(`[API] Fetching staff for restaurant: ${restaurantId}`);
      const staffEndpoint = `/users/staffs/${restaurantId}`;
      const response = await apiCall(staffEndpoint);

      console.log("[API] Staff response:", response);

      let staffArray = [];
      if (Array.isArray(response.staffs)) {
        staffArray = response.staffs;
      } else if (Array.isArray(response.users)) {
        staffArray = response.users;
      } else {
        const src =
          response && typeof response.users === "object"
            ? response.users
            : response;
        const cats = [
          "admins",
          "chefs",
          "cashiers",
          "waiters",
          "servers",
          "managers",
          "staffs",
          "kitchen",
          "kitchenStaff",
          "kitchen_staff",
        ];
        cats.forEach((cat) => {
          const group = src && src[cat];
          if (!group) return;
          if (Array.isArray(group)) {
            group.forEach((u) =>
              staffArray.push({ ...u, position: u.position || u.role || cat })
            );
          } else if (group && typeof group === "object") {
            Object.entries(group).forEach(([idKey, u]) => {
              staffArray.push({
                ...u,
                id: u?.id || idKey,
                position: u?.position || u?.role || cat,
              });
            });
          }
        });
        if (staffArray.length === 0 && src && typeof src === "object") {
          Object.entries(src).forEach(([idKey, u]) => {
            if (u && typeof u === "object" && (u.email || u.name)) {
              staffArray.push({ ...u, id: u.id || idKey });
            }
          });
        }
      }

      if (!Array.isArray(staffArray) || staffArray.length === 0) {
        try {
          const snap = await dbGet(dbRef(rtdb, "users"));
          const src = snap.exists() ? snap.val() : {};
          const cats = [
            "admins",
            "chefs",
            "cashiers",
            "waiters",
            "servers",
            "managers",
            "staffs",
            "kitchen",
            "kitchenStaff",
            "kitchen_staff",
          ];
          let fbArray = [];
          cats.forEach((cat) => {
            const group = src && src[cat];
            if (!group) return;
            if (Array.isArray(group)) {
              group.forEach((u) =>
                fbArray.push({ ...u, position: u.position || u.role || cat })
              );
            } else if (group && typeof group === "object") {
              Object.entries(group).forEach(([idKey, u]) => {
                fbArray.push({
                  ...u,
                  id: u?.id || idKey,
                  position: u?.position || u?.role || cat,
                });
              });
            }
          });
          if (restaurantId) {
            fbArray = fbArray.filter(
              (u) =>
                String(u.restaurantID || u.RestaurantID || "") ===
                String(restaurantId)
            );
          }
          staffArray = fbArray;
        } catch {}
      }

      const mapped = staffArray.map(mapUser);
      return mapped;
    } catch (error) {
      try {
        const snap = await dbGet(dbRef(rtdb, "users"));
        const src = snap.exists() ? snap.val() : {};
        const cats = [
          "admins",
          "chefs",
          "cashiers",
          "waiters",
          "servers",
          "managers",
          "staffs",
          "kitchen",
          "kitchenStaff",
          "kitchen_staff",
        ];
        let fbArray = [];
        cats.forEach((cat) => {
          const group = src && src[cat];
          if (!group) return;
          if (Array.isArray(group)) {
            group.forEach((u) =>
              fbArray.push({ ...u, position: u.position || u.role || cat })
            );
          } else if (group && typeof group === "object") {
            Object.entries(group).forEach(([idKey, u]) => {
              fbArray.push({
                ...u,
                id: u?.id || idKey,
                position: u?.position || u?.role || cat,
              });
            });
          }
        });
        if (restaurantId) {
          fbArray = fbArray.filter(
            (u) =>
              String(u.restaurantID || u.RestaurantID || "") ===
              String(restaurantId)
          );
        }
        return fbArray.map(mapUser);
      } catch {
        return [];
      }
    }
  },

  create: async (staffData) => {
    try {
      console.log("[API] Creating staff with data:", staffData);
      const response = await apiCall("/users/staffs/signup", {
        method: "POST",
        body: JSON.stringify(staffData),
      });
      console.log("[API] Staff creation response:", response);
      return response;
    } catch (error) {
      console.error("[API] Failed to create staff member:", error);
      throw error;
    }
  },

  update: async (id, staffData) => {
    throw new Error("Staff update not implemented");
  },

  delete: async (id) => {
    throw new Error("Staff delete not implemented");
  },

  changePassword: async (id, passwordData) => {
    throw new Error("Password change not implemented");
  },
};

// Utility functions
export const isAuthenticated = () => {
  const token = getToken();
  if (!token) return false;

  try {
    const payload = JSON.parse(atob(token.split(".")[1]));
    const now = Math.floor(Date.now() / 1000);
    if (payload.exp && payload.exp < now) {
      console.warn("Token is expired, clearing auth data");
      clearAuth();
      return false;
    }
    return true;
  } catch (error) {
    console.error("Error checking token expiration:", error);
    clearAuth();
    return false;
  }
};

export const getCurrentUser = () => {
  const user = localStorage.getItem("user");
  return user ? JSON.parse(user) : null;
};

export const clearAuth = () => {
  localStorage.removeItem("idToken");
  localStorage.removeItem("staffIdToken");
  localStorage.removeItem("user");
};

// Chef API endpoints
const chefAPI = {
  // Get all orders for chef
  getOrders: async (restaurantId = null, status = null) => {
    let endpoint = "/users/chefs/orders";
    const params = new URLSearchParams();

    if (restaurantId) params.append("restaurant_id", restaurantId);
    if (status) params.append("status", status);

    if (params.toString()) {
      endpoint += `?${params.toString()}`;
    }

    return await apiCall(endpoint);
  },

  // Update order status
  updateOrderStatus: async (orderId, status) => {
    return await apiCall(`/users/chefs/orders/${orderId}/status`, {
      method: "PUT",
      body: JSON.stringify({ status }),
    });
  },

  // Get order by ID
  getOrderById: async (orderId) => {
    return await apiCall(`/users/chefs/orders/${orderId}`);
  },
};

// Messages API calls
const messagesAPI = {
  // Get all messages for a restaurant
  getAll: async (restaurantId) => {
    return await apiCall(`/messages/${restaurantId}`);
  },

  // Get unread count
  getUnreadCount: async (restaurantId) => {
    return await apiCall(`/messages/${restaurantId}/unread-count`);
  },

  // Mark message as read
  markAsRead: async (messageId) => {
    return await apiCall(`/messages/${messageId}/read`, {
      method: "PUT",
    });
  },

  // Send reply to message
  reply: async (messageId, data) => {
    return await apiCall(`/messages/${messageId}/reply`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  // Delete message
  delete: async (messageId) => {
    return await apiCall(`/messages/${messageId}`, {
      method: "DELETE",
    });
  },

  // Send message from customer
  send: async (data) => {
    return await apiCall(`/messages/send`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  },
};

// Location Tracking API
const locationAPI = {
  // Update customer location
  updateLocation: async (reservationID, customerID, latitude, longitude) => {
    return await apiCall("/tracking/location/update", {
      method: "POST",
      body: JSON.stringify({
        reservationID,
        customerID,
        latitude,
        longitude,
      }),
    });
  },

  // Get customer location for a reservation
  getLocation: async (reservationID) => {
    return await apiCall(`/tracking/location/${reservationID}`);
  },

  // Get all tracked customers for a restaurant
  getTrackedCustomers: async (restaurantID) => {
    return await apiCall(`/tracking/location/restaurant/${restaurantID}`);
  },
};

export default {
  auth: authAPI,
  restaurants: restaurantAPI,
  menus: menuAPI,
  ai: aiAPI,
  reservations: reservationsAPI,
  staff: staffAPI,
  chef: chefAPI,
  messages: messagesAPI,
  location: locationAPI,
  utils: {
    isAuthenticated,
    getCurrentUser,
    clearAuth,
    getImageUrl,
  },
};
