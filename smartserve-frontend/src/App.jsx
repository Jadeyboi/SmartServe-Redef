import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import {
  Home,
  Login,
  Dashboard,
  RestaurantBranchPage,
  AddRestaurantBranch,
  AIManagement,
  StaffLogin,
  StaffDashboard,
  OwnerReservations,
  PatronReservations,
  StaffHome,
  ChefDashboard,
  ChefLogin,
  Messages,
  MobileTracking,
  CustomerTracking,
} from "./pages";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/branch/:id" element={<RestaurantBranchPage />} />
        <Route path="/add-branch" element={<AddRestaurantBranch />} />
        <Route path="/ai-management/:id" element={<AIManagement />} />
        <Route path="/messages" element={<Messages />} />
        <Route path="/reservations/owner/:id" element={<OwnerReservations />} />
        <Route path="/reservations/me" element={<PatronReservations />} />
        <Route path="/staff-login" element={<StaffLogin />} />
        {/* Chef-specific routes */}
        <Route path="/chef-login" element={<ChefLogin />} />
        <Route path="/chef-dashboard" element={<ChefDashboard />} />
        {/* Mobile tracking route */}
        <Route path="/track" element={<MobileTracking />} />
        {/* Customer location tracking */}
        <Route path="/tracking" element={<CustomerTracking />} />
        <Route path="/admin/tracking" element={<CustomerTracking />} />
        <Route path="/staff/tracking" element={<CustomerTracking />} />
        {/* Staff-specific routes */}
        <Route path="/staff/home" element={<StaffHome />} />
        <Route path="/staff/dashboard" element={<StaffDashboard />} />
        <Route path="/staff/reservations" element={<PatronReservations />} />
        <Route path="/staff/messages" element={<Messages />} />
        <Route
          path="/staff/schedule"
          element={
            <div className="text-white text-center py-20 text-2xl">
              Staff Schedule Page (Coming Soon)
            </div>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
