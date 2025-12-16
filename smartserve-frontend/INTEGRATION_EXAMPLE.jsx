// Example: How to integrate CustomerTracking into your existing dashboards

// ============================================
// OPTION 1: Add as a separate route
// ============================================

// In your App.jsx or routes file:
import CustomerTracking from './pages/CustomerTracking';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Admin Routes */}
        <Route path="/admin" element={<AdminLayout />}>
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="reservations" element={<AdminReservations />} />
          <Route path="tracking" element={<CustomerTracking />} /> {/* ← Add this */}
          <Route path="messages" element={<AdminMessages />} />
        </Route>

        {/* Staff Routes */}
        <Route path="/staff" element={<StaffLayout />}>
          <Route path="dashboard" element={<StaffDashboard />} />
          <Route path="reservations" element={<StaffReservations />} />
          <Route path="tracking" element={<CustomerTracking />} /> {/* ← Add this */}
          <Route path="messages" element={<StaffMessages />} />
        </Route>

        {/* Chef Routes */}
        <Route path="/chef" element={<ChefLayout />}>
          <Route path="dashboard" element={<ChefDashboard />} />
          <Route path="orders" element={<ChefOrders />} />
          <Route path="tracking" element={<CustomerTracking />} /> {/* ← Add this */}
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

// ============================================
// OPTION 2: Add to navigation menu
// ============================================

// In your AdminLayout.jsx, StaffLayout.jsx, or ChefLayout.jsx:
import { Link } from 'react-router-dom';

function AdminLayout() {
  return (
    <div className="admin-layout">
      <nav className="sidebar">
        <Link to="/admin/dashboard">
          <span>🏠</span> Dashboard
        </Link>
        <Link to="/admin/reservations">
          <span>📅</span> Reservations
        </Link>
        <Link to="/admin/tracking">
          <span>📍</span> Track Customers {/* ← Add this */}
        </Link>
        <Link to="/admin/messages">
          <span>💬</span> Messages
        </Link>
        <Link to="/admin/settings">
          <span>⚙️</span> Settings
        </Link>
      </nav>
      
      <main className="content">
        <Outlet />
      </main>
    </div>
  );
}

// ============================================
// OPTION 3: Embed in existing dashboard
// ============================================

// In your AdminDashboard.jsx:
import CustomerTracking from './CustomerTracking';

function AdminDashboard() {
  const [showTracking, setShowTracking] = useState(false);

  return (
    <div className="dashboard">
      <h1>Admin Dashboard</h1>
      
      {/* Dashboard Stats */}
      <div className="stats-grid">
        <StatCard title="Today's Reservations" value={12} />
        <StatCard title="Active Tracking" value={3} />
        <StatCard title="Pending Orders" value={5} />
      </div>

      {/* Quick Actions */}
      <div className="quick-actions">
        <button onClick={() => setShowTracking(!showTracking)}>
          📍 {showTracking ? 'Hide' : 'Show'} Customer Tracking
        </button>
      </div>

      {/* Embedded Tracking */}
      {showTracking && (
        <div className="embedded-tracking">
          <CustomerTracking />
        </div>
      )}

      {/* Other dashboard content */}
      <RecentReservations />
      <RecentMessages />
    </div>
  );
}

// ============================================
// OPTION 4: Add as a modal/popup
// ============================================

// In your AdminDashboard.jsx:
import { useState } from 'react';
import CustomerTracking from './CustomerTracking';
import Modal from './components/Modal';

function AdminDashboard() {
  const [trackingModalOpen, setTrackingModalOpen] = useState(false);

  return (
    <div className="dashboard">
      <h1>Admin Dashboard</h1>
      
      {/* Floating Action Button */}
      <button 
        className="fab-button"
        onClick={() => setTrackingModalOpen(true)}
        title="Track Customers"
      >
        📍
      </button>

      {/* Tracking Modal */}
      <Modal 
        isOpen={trackingModalOpen}
        onClose={() => setTrackingModalOpen(false)}
        title="Customer Location Tracking"
        fullscreen
      >
        <CustomerTracking />
      </Modal>

      {/* Dashboard content */}
      <DashboardContent />
    </div>
  );
}

// ============================================
// OPTION 5: Add to reservation details
// ============================================

// In your ReservationDetails.jsx:
import { useState, useEffect } from 'react';
import { GoogleMap, LoadScript, Marker } from '@react-google-maps/api';

function ReservationDetails({ reservation }) {
  const [customerLocation, setCustomerLocation] = useState(null);

  useEffect(() => {
    if (reservation.status === 'confirmed') {
      fetchCustomerLocation();
      const interval = setInterval(fetchCustomerLocation, 5000);
      return () => clearInterval(interval);
    }
  }, [reservation]);

  const fetchCustomerLocation = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(
        `http://localhost:5050/location/reservation/${reservation.id}`,
        { headers: { 'Authorization': `Bearer ${token}` } }
      );
      
      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setCustomerLocation(data.location);
        }
      }
    } catch (error) {
      console.error('Error fetching location:', error);
    }
  };

  return (
    <div className="reservation-details">
      <h2>Reservation Details</h2>
      
      {/* Basic Info */}
      <div className="info-section">
        <p><strong>Customer:</strong> {reservation.customerName}</p>
        <p><strong>Date:</strong> {reservation.date}</p>
        <p><strong>Time:</strong> {reservation.time}</p>
        <p><strong>Guests:</strong> {reservation.guests}</p>
      </div>

      {/* Location Tracking Section */}
      {reservation.status === 'confirmed' && (
        <div className="location-section">
          <h3>Customer Location</h3>
          {customerLocation ? (
            <>
              <LoadScript googleMapsApiKey="AIzaSyBIuu6g8BuNkS5_XSj3NbVI9hCgnjiKnkw">
                <GoogleMap
                  mapContainerStyle={{ width: '100%', height: '300px' }}
                  center={{
                    lat: customerLocation.latitude,
                    lng: customerLocation.longitude
                  }}
                  zoom={15}
                >
                  <Marker
                    position={{
                      lat: customerLocation.latitude,
                      lng: customerLocation.longitude
                    }}
                  />
                </GoogleMap>
              </LoadScript>
              <p className="location-meta">
                Last updated: {new Date(customerLocation.updatedAt).toLocaleTimeString()}
              </p>
            </>
          ) : (
            <p className="no-location">Customer location not available</p>
          )}
        </div>
      )}
    </div>
  );
}

// ============================================
// OPTION 6: Add notification badge
// ============================================

// In your Navigation.jsx:
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

function Navigation() {
  const [nearbyCustomers, setNearbyCustomers] = useState(0);

  useEffect(() => {
    checkNearbyCustomers();
    const interval = setInterval(checkNearbyCustomers, 10000);
    return () => clearInterval(interval);
  }, []);

  const checkNearbyCustomers = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch('http://localhost:5050/location/active', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (response.ok) {
        const data = await response.json();
        // Count customers within 500m
        const nearby = data.sessions.filter(s => 
          calculateDistance(s.location) <= 500
        ).length;
        setNearbyCustomers(nearby);
      }
    } catch (error) {
      console.error('Error checking nearby customers:', error);
    }
  };

  return (
    <nav>
      <Link to="/admin/tracking">
        📍 Track Customers
        {nearbyCustomers > 0 && (
          <span className="badge badge-alert">{nearbyCustomers}</span>
        )}
      </Link>
    </nav>
  );
}

// ============================================
// STYLING EXAMPLES
// ============================================

// Add to your CSS file:
const styles = `
/* Floating Action Button */
.fab-button {
  position: fixed;
  bottom: 30px;
  right: 30px;
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  font-size: 24px;
  border: none;
  box-shadow: 0 4px 12px rgba(0,0,0,0.3);
  cursor: pointer;
  z-index: 1000;
  transition: transform 0.3s ease;
}

.fab-button:hover {
  transform: scale(1.1);
}

/* Notification Badge */
.badge {
  display: inline-block;
  padding: 2px 6px;
  border-radius: 10px;
  font-size: 11px;
  font-weight: bold;
  margin-left: 8px;
}

.badge-alert {
  background: #ff4444;
  color: white;
  animation: pulse 2s infinite;
}

/* Embedded Tracking */
.embedded-tracking {
  margin: 20px 0;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

/* Location Section in Details */
.location-section {
  margin-top: 20px;
  padding: 20px;
  background: #f8f9fa;
  border-radius: 8px;
}

.location-section h3 {
  margin-bottom: 15px;
  color: #333;
}

.location-meta {
  margin-top: 10px;
  font-size: 12px;
  color: #666;
}

.no-location {
  padding: 20px;
  text-align: center;
  color: #999;
  font-style: italic;
}

/* Sidebar Navigation */
nav a {
  display: flex;
  align-items: center;
  padding: 12px 20px;
  color: #666;
  text-decoration: none;
  transition: all 0.3s ease;
}

nav a:hover {
  background: #f0f0f0;
  color: #333;
}

nav a.active {
  background: #667eea;
  color: white;
}

nav a span {
  margin-right: 10px;
  font-size: 18px;
}
`;

// ============================================
// USAGE TIPS
// ============================================

/*
1. Choose the integration method that fits your app structure:
   - Separate route: Best for dedicated tracking page
   - Navigation menu: Easy access from anywhere
   - Embedded: Show tracking alongside other content
   - Modal: Overlay without leaving current page
   - Reservation details: Context-specific tracking
   - Notification badge: Alert staff of nearby customers

2. Update API endpoints if needed:
   - Replace 'http://localhost:5050' with your actual API URL
   - Use environment variables for production

3. Add authentication checks:
   - Verify user role (admin/staff/chef)
   - Check permissions before showing tracking

4. Customize styling:
   - Match your app's design system
   - Use your existing color scheme
   - Adjust spacing and layout

5. Test thoroughly:
   - Test with real GPS data
   - Check on different screen sizes
   - Verify alerts work correctly
   - Test with multiple simultaneous customers
*/

export default {
  // Export examples for reference
  AdminDashboard,
  StaffLayout,
  ReservationDetails,
  Navigation
};
