import React, { useState, useEffect } from 'react';
import AdminMap from '../components/AdminMap';
import './CustomerTracking.css';

// Updated: Removed test mode, using real data only
const CustomerTracking = () => {
  const [activeReservations, setActiveReservations] = useState([]);
  const [selectedReservation, setSelectedReservation] = useState(null);
  const [customerLocation, setCustomerLocation] = useState(null);
  const [restaurantLocation, setRestaurantLocation] = useState(null);
  const [distance, setDistance] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showAlert, setShowAlert] = useState(false);
  const [simulateMovement, setSimulateMovement] = useState(false);
  const [proximityStatus, setProximityStatus] = useState('far');
  const [authError, setAuthError] = useState(false);

  const PROXIMITY_THRESHOLD = 500; // 500 meters = customer is near
  
  // Get proximity status and color based on distance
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

  useEffect(() => {
    fetchActiveReservations();
    const interval = setInterval(fetchActiveReservations, 10000); // Refresh every 10 seconds
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (selectedReservation) {
      // Automatically set restaurant location from reservation data
      const fetchRestaurantLocation = async () => {
        try {
          const token = localStorage.getItem('access_token') || 
                        localStorage.getItem('staffIdToken') || 
                        localStorage.getItem('idToken');
          
          const restaurantID = selectedReservation.restaurantID;
          if (!restaurantID) return;
          
          const response = await fetch(`http://127.0.0.1:5050/restaurants/${restaurantID}`, {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          
          if (response.ok) {
            const data = await response.json();
            // API returns { restaurant: { latitude, longitude } }
            const restaurant = data.restaurant || data;
            if (restaurant.latitude && restaurant.longitude) {
              setRestaurantLocation({
                latitude: restaurant.latitude,
                longitude: restaurant.longitude
              });
            } else {
              console.warn('Restaurant location not available in database');
            }
          }
        } catch (error) {
          console.error('Error fetching restaurant location:', error);
          // Fallback to default Manila coordinates
          setRestaurantLocation({
            latitude: 14.5995,
            longitude: 120.9842
          });
        }
      };
      
      fetchRestaurantLocation();
      fetchCustomerLocation();
      const interval = setInterval(fetchCustomerLocation, 5000); // Update every 5 seconds
      return () => clearInterval(interval);
    }
  }, [selectedReservation]);

  useEffect(() => {
    if (customerLocation && restaurantLocation) {
      const dist = calculateDistance(
        customerLocation.latitude,
        customerLocation.longitude,
        restaurantLocation.latitude,
        restaurantLocation.longitude
      );
      setDistance(dist);
      
      // Update proximity status
      const info = getProximityInfo(dist);
      setProximityStatus(info.status);

      // Show alert if customer is within threshold
      if (dist <= PROXIMITY_THRESHOLD && !showAlert) {
        setShowAlert(true);
        playAlertSound();
        showNotification('Customer Nearby!', `Customer is ${Math.round(dist)}m away`);
      } else if (dist > PROXIMITY_THRESHOLD) {
        setShowAlert(false);
      }
    }
  }, [customerLocation, restaurantLocation]);
  
  // Simulate customer movement toward restaurant
  useEffect(() => {
    if (!simulateMovement || !customerLocation || !restaurantLocation) return;
    
    const interval = setInterval(() => {
      setCustomerLocation(prev => {
        if (!prev) return prev;
        
        // Calculate direction toward restaurant
        const latDiff = restaurantLocation.latitude - prev.latitude;
        const lonDiff = restaurantLocation.longitude - prev.longitude;
        
        // Move ~100 meters closer each update (adjust step size)
        const step = 0.0009; // approximately 100 meters
        
        // Calculate distance to restaurant
        const dist = calculateDistance(
          prev.latitude,
          prev.longitude,
          restaurantLocation.latitude,
          restaurantLocation.longitude
        );
        
        // Stop if very close (within 50 meters)
        if (dist < 50) {
          setSimulateMovement(false);
          return prev;
        }
        
        return {
          ...prev,
          latitude: prev.latitude + (latDiff * step),
          longitude: prev.longitude + (lonDiff * step),
          updatedAt: new Date().toISOString()
        };
      });
    }, 2000); // Update every 2 seconds
    
    return () => clearInterval(interval);
  }, [simulateMovement, customerLocation, restaurantLocation]);

  const fetchActiveReservations = async () => {
    try {
      // Try multiple token storage keys (different login types use different keys)
      const token = localStorage.getItem('access_token') || 
                    localStorage.getItem('staffIdToken') || 
                    localStorage.getItem('idToken');
      
      if (!token || token === 'null' || token === 'undefined') {
        console.error('No valid authentication token found. Please login.');
        alert('Please login to view customer tracking');
        setLoading(false);
        return;
      }
      
      // Get restaurant ID from current user (staff/admin)
      const currentStaff = JSON.parse(localStorage.getItem('currentStaff') || '{}');
      const restaurantID = currentStaff.restaurantID || currentStaff.RestaurantID || localStorage.getItem('restaurantID');
      
      if (!restaurantID) {
        console.error('No restaurant ID found. Please ensure you are logged in as staff.');
        alert('Restaurant ID not found. Please login as staff.');
        setLoading(false);
        return;
      }

      console.log('Fetching reservations for restaurant:', restaurantID);
      console.log('Using token:', token.substring(0, 20) + '...');

      const response = await fetch(`http://127.0.0.1:5050/reservations/${restaurantID}/confirmed`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        const reservations = data.confirmed_reservations || [];
        console.log('Fetched reservations:', reservations.length);
        console.log('First reservation data:', reservations[0]); // Debug: see actual data structure
        setActiveReservations(reservations);
      } else {
        const errorText = await response.text();
        console.error('Failed to fetch reservations:', response.status, response.statusText);
        console.error('Error response:', errorText);
        
        if (response.status === 401) {
          const errorData = JSON.parse(errorText);
          setAuthError(true);
          
          // Clear invalid tokens
          localStorage.removeItem('access_token');
          localStorage.removeItem('staffIdToken');
          localStorage.removeItem('idToken');
          
          console.error('Authentication error:', errorData.error);
        }
      }
    } catch (error) {
      console.error('Error fetching reservations:', error);
      alert('Failed to fetch reservations. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  const fetchCustomerLocation = async () => {
    if (!selectedReservation) return;

    try {
      const token = localStorage.getItem('access_token') || 
                    localStorage.getItem('staffIdToken') || 
                    localStorage.getItem('idToken');
      const response = await fetch(
        `http://127.0.0.1:5050/tracking/location/${selectedReservation.reservationID}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );

      if (response.ok) {
        const data = await response.json();
        if (data.success && data.data) {
          setCustomerLocation(data.data);
          
          // Set restaurant location (you should get this from your restaurant data)
          if (!restaurantLocation && selectedReservation.restaurant) {
            setRestaurantLocation({
              latitude: selectedReservation.restaurant.latitude || 14.5995,
              longitude: selectedReservation.restaurant.longitude || 120.9842
            });
          }
        } else {
          // No location data yet - customer hasn't shared location
          setCustomerLocation(null);
        }
      } else if (response.status === 404) {
        // Expected: Customer hasn't shared location yet
        setCustomerLocation(null);
      } else {
        console.error('Error fetching location:', response.status);
      }
    } catch (error) {
      // Only log unexpected errors
      if (error.message !== 'Failed to fetch') {
        console.error('Error fetching customer location:', error);
      }
    }
  };

  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    // Haversine formula
    const R = 6371e3; // Earth's radius in meters
    const φ1 = lat1 * Math.PI / 180;
    const φ2 = lat2 * Math.PI / 180;
    const Δφ = (lat2 - lat1) * Math.PI / 180;
    const Δλ = (lon2 - lon1) * Math.PI / 180;

    const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c; // Distance in meters
  };

  const playAlertSound = () => {
    // Create a simple beep sound
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.frequency.value = 800;
    oscillator.type = 'sine';

    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.5);
  };

  const showNotification = (title, body) => {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(title, { body, icon: '/logo.png' });
    } else if ('Notification' in window && Notification.permission !== 'denied') {
      Notification.requestPermission().then(permission => {
        if (permission === 'granted') {
          new Notification(title, { body, icon: '/logo.png' });
        }
      });
    }
  };

  const formatDistance = (meters) => {
    if (meters < 1000) {
      return `${Math.round(meters)}m`;
    }
    return `${(meters / 1000).toFixed(1)}km`;
  };

  const getDistanceStatus = () => {
    if (!distance) return { text: 'Unknown', color: '#999', icon: '❓' };
    return getProximityInfo(distance);
  };

  const mapContainerStyle = {
    width: '100%',
    height: '500px',
    borderRadius: '12px'
  };

  const mapCenter = customerLocation ? {
    lat: customerLocation.latitude,
    lng: customerLocation.longitude
  } : { lat: 14.5995, lng: 120.9842 };

  if (loading) {
    return (
      <div className="tracking-container">
        <div className="loading">Loading reservations...</div>
      </div>
    );
  }

  // Debug: Check authentication status
  const checkAuth = () => {
    const token = localStorage.getItem('access_token') || 
                  localStorage.getItem('staffIdToken') || 
                  localStorage.getItem('idToken');
    const currentStaff = JSON.parse(localStorage.getItem('currentStaff') || '{}');
    const restaurantID = currentStaff.restaurantID || currentStaff.RestaurantID || localStorage.getItem('restaurantID');
    
    console.log('=== Authentication Debug ===');
    console.log('Token exists:', !!token);
    console.log('Token preview:', token ? token.substring(0, 30) + '...' : 'none');
    console.log('Restaurant ID:', restaurantID);
    console.log('Current Staff:', currentStaff);
    console.log('========================');
    
    alert(`Auth Status:\nToken: ${token ? 'Found' : 'Missing'}\nRestaurant ID: ${restaurantID || 'Missing'}`);
  };

  // Show auth error screen if token is invalid
  if (authError) {
    return (
      <div className="tracking-container">
        <div style={{
          padding: '40px',
          textAlign: 'center',
          maxWidth: '600px',
          margin: '100px auto',
          background: '#fff',
          borderRadius: '12px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
        }}>
          <div style={{ fontSize: '64px', marginBottom: '20px' }}>🔒</div>
          <h2 style={{ color: '#dc3545', marginBottom: '15px' }}>Session Expired</h2>
          <p style={{ color: '#6c757d', marginBottom: '25px', lineHeight: '1.6' }}>
            Your authentication token has expired or is invalid.
            <br />
            Please login again to access customer tracking.
          </p>
          <button
            onClick={() => window.location.href = '/login'}
            style={{
              padding: '12px 30px',
              background: '#D63743',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontSize: '16px',
              fontWeight: '600',
              cursor: 'pointer',
              boxShadow: '0 2px 8px rgba(214, 55, 67, 0.3)'
            }}
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="tracking-container">
      <div className="tracking-header">
        <h1>📍 Customer Location Tracking</h1>
        <p>Monitor customer locations in real-time</p>
        <button 
          onClick={checkAuth}
          style={{
            position: 'absolute',
            top: '10px',
            right: '10px',
            padding: '8px 16px',
            background: '#6c757d',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            fontSize: '12px'
          }}
        >
          🔍 Debug Auth
        </button>
      </div>

      <div className="tracking-content">
        {/* Reservations List */}
        <div className="reservations-sidebar">
          <h2>Active Reservations</h2>
          {activeReservations.length === 0 ? (
            <div className="no-reservations">
              <p>No active reservations with tracking</p>
            </div>
          ) : (
            <div className="reservations-list">
              {activeReservations.map((reservation) => (
                <div
                  key={reservation.reservationID}
                  className={`reservation-card ${selectedReservation?.reservationID === reservation.reservationID ? 'selected' : ''}`}
                  onClick={() => setSelectedReservation(reservation)}
                >
                  <div className="reservation-info">
                    <h3>{reservation.customerName || 'Guest'}</h3>
                    <p className="reservation-time">
                      {new Date(reservation.reservationDate).toLocaleDateString()} at {reservation.reservationTime}
                    </p>
                    <p className="reservation-guests">
                      👥 {reservation.capacity || reservation.numberOfGuests || 1} guests
                    </p>
                  </div>
                  <div className="tracking-indicator">
                    <span className="tracking-dot"></span>
                    Tracking
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Map and Details */}
        <div className="map-section">
          {selectedReservation ? (
            <>
              {/* Alert Banner */}
              {showAlert && (
                <div className="alert-banner">
                  <span className="alert-icon">🚨</span>
                  <div className="alert-content">
                    <h3>Customer is Nearby!</h3>
                    <p>Prepare for arrival - {formatDistance(distance)} away</p>
                  </div>
                </div>
              )}

              {/* Distance Info with Color Coding */}
              {customerLocation && restaurantLocation && (
                <div className="distance-info" style={{ marginBottom: '20px' }}>
                  <div 
                    className="distance-card" 
                    style={{ 
                      backgroundColor: getDistanceStatus().bgColor,
                      borderLeft: `4px solid ${getDistanceStatus().color}`,
                      transition: 'all 0.3s ease'
                    }}
                  >
                    <span className="distance-icon" style={{ fontSize: '2.5rem' }}>
                      {getDistanceStatus().icon}
                    </span>
                    <div className="distance-details">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <h3 style={{ margin: 0 }}>
                          {distance !== null ? formatDistance(distance) : 'Calculating...'}
                        </h3>
                        {distance !== null && (
                          <span 
                            style={{ 
                              backgroundColor: getDistanceStatus().color,
                              color: 'white',
                              padding: '4px 12px',
                              borderRadius: '12px',
                              fontSize: '0.75rem',
                              fontWeight: 'bold'
                            }}
                          >
                            {getDistanceStatus().badge}
                          </span>
                        )}
                      </div>
                      <p style={{ 
                        color: distance !== null ? getDistanceStatus().color : '#666', 
                        fontWeight: '600', 
                        margin: '5px 0 0 0' 
                      }}>
                        {distance !== null ? getDistanceStatus().text : 'Calculating distance...'}
                      </p>
                    </div>
                  </div>
                  {customerLocation && (
                    <div className="location-meta">
                      <p>Last updated: {new Date(customerLocation.updatedAt).toLocaleTimeString()}</p>
                      <p>Accuracy: ±{Math.round(customerLocation.accuracy)}m</p>
                    </div>
                  )}
                  
                  {/* Simulate Movement Button */}
                  <button
                    onClick={() => setSimulateMovement(!simulateMovement)}
                    style={{
                      marginTop: '10px',
                      padding: '10px 20px',
                      backgroundColor: simulateMovement ? '#dc3545' : '#007bff',
                      color: 'white',
                      border: 'none',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      fontWeight: '600',
                      fontSize: '14px',
                      transition: 'all 0.2s ease',
                      boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                    }}
                    onMouseOver={(e) => e.target.style.transform = 'translateY(-2px)'}
                    onMouseOut={(e) => e.target.style.transform = 'translateY(0)'}
                  >
                    {simulateMovement ? '⏸️ Stop Movement' : '▶️ Simulate Movement'}
                  </button>
                </div>
              )}

              {/* Map with Real-time Socket.IO Updates */}
              <div className="map-container" style={{ height: '500px', borderRadius: '12px', overflow: 'hidden', border: '2px solid #e0e0e0' }}>
                <AdminMap
                  restaurantLocation={restaurantLocation ? {
                    lat: restaurantLocation.latitude,
                    lon: restaurantLocation.longitude
                  } : null}
                  reservationId={selectedReservation.reservationID}
                />
              </div>

              {/* Legend */}
              <div className="map-legend">
                <h4>Map Legend</h4>
                <div className="legend-items">
                  <div className="legend-item">
                    <span className="legend-marker blue"></span>
                    <span>Customer Location</span>
                  </div>
                  <div className="legend-item">
                    <span className="legend-marker red"></span>
                    <span>Restaurant Location</span>
                  </div>
                  <div className="legend-item">
                    <span className="legend-circle orange"></span>
                    <span>Alert Zone (500m)</span>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="no-selection">
              <h2>👈 Select a reservation to track</h2>
              <p>Choose a reservation from the list to see customer location</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CustomerTracking;
