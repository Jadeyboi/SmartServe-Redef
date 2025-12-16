/**
 * AdminMap Component
 * Real-time customer location tracking with React Leaflet + Socket.IO
 * Shows live markers for all tracked customers with smooth animations
 */
import React, { useEffect, useState, useRef } from 'react';
import io from 'socket.io-client';
import { MapContainer, TileLayer, Marker, Popup, Polyline, Circle } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const SERVER = 'http://127.0.0.1:5050'; // Socket.IO server

// Fix Leaflet default marker icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom marker icons
const customerIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const restaurantIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

/**
 * AdminMap Component
 * @param {object} restaurantLocation - { lat, lon } of restaurant
 * @param {string} reservationId - Optional: filter to specific reservation
 * @param {object} customerLocation - Optional: direct customer location { latitude, longitude }
 * @param {string} customerId - Optional: customer ID for the marker
 */
function AdminMap({ restaurantLocation, reservationId, customerLocation, customerId }) {
  const [locations, setLocations] = useState({}); // { userId: { lat, lon, timestamp, history: [] } }
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState(null);
  const socketRef = useRef(null);

  // Default center (Manila, Philippines)
  const defaultCenter = [14.5995, 120.9842];
  const mapCenter = restaurantLocation 
    ? [restaurantLocation.lat, restaurantLocation.lon]
    : defaultCenter;

  useEffect(() => {
    connectSocket();

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, [reservationId]);

  const connectSocket = async () => {
    try {
      // Get auth token
      const token = localStorage.getItem('access_token') || 
                    localStorage.getItem('staffIdToken') || 
                    localStorage.getItem('idToken');

      if (!token) {
        setError('No authentication token found');
        return;
      }

      // Connect to Socket.IO server
      socketRef.current = io(SERVER, {
        transports: ['websocket', 'polling'],
        reconnection: true,
        reconnectionDelay: 1000,
        reconnectionAttempts: 5,
      });

      socketRef.current.on('connect', () => {
        console.log('✅ Admin socket connected:', socketRef.current.id);
        setConnected(true);
        setError(null);

        // Get user ID from localStorage
        const currentStaff = JSON.parse(localStorage.getItem('currentStaff') || '{}');
        const userId = currentStaff.id || currentStaff.staffID || 'admin';

        // Authenticate as admin/staff
        socketRef.current.emit('authenticate', {
          token,
          userId,
          role: 'staff', // or 'admin'
        });
      });

      socketRef.current.on('auth:success', () => {
        console.log('✅ Admin authenticated');

        // Join tracking room if specific reservation
        if (reservationId) {
          socketRef.current.emit('tracking:join', {
            reservationId,
            role: 'staff',
          });
        }
      });

      socketRef.current.on('auth:error', (err) => {
        console.error('❌ Authentication failed:', err);
        setError('Authentication failed');
      });

      // Listen for location updates
      socketRef.current.on('location:update', (payload) => {
        console.log('📍 Location update received:', payload);
        
        setLocations((prev) => {
          const existing = prev[payload.userId] || { history: [] };
          
          // Add to history (keep last 50 points for path)
          const newHistory = [
            ...existing.history,
            { lat: payload.lat, lon: payload.lon, timestamp: payload.timestamp }
          ].slice(-50);

          return {
            ...prev,
            [payload.userId]: {
              lat: payload.lat,
              lon: payload.lon,
              accuracy: payload.accuracy,
              timestamp: payload.timestamp,
              history: newHistory,
            },
          };
        });
      });

      socketRef.current.on('connect_error', (err) => {
        console.error('❌ Connection error:', err);
        setError('Connection failed');
        setConnected(false);
      });

      socketRef.current.on('disconnect', () => {
        console.log('🔌 Admin socket disconnected');
        setConnected(false);
      });

    } catch (err) {
      console.error('Error connecting socket:', err);
      setError(err.message);
    }
  };

  // Calculate distance between two points (Haversine formula)
  const calculateDistance = (lat1, lon1, lat2, lon2) => {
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

  const formatDistance = (meters) => {
    if (meters < 1000) {
      return `${Math.round(meters)}m`;
    }
    return `${(meters / 1000).toFixed(1)}km`;
  };

  // Render customer markers
  const customerMarkers = Object.keys(locations).map((userId) => {
    const loc = locations[userId];
    const position = [loc.lat, loc.lon];

    // Calculate distance to restaurant if available
    let distance = null;
    if (restaurantLocation) {
      distance = calculateDistance(
        loc.lat,
        loc.lon,
        restaurantLocation.lat,
        restaurantLocation.lon
      );
    }

    return (
      <React.Fragment key={userId}>
        {/* Customer marker */}
        <Marker position={position} icon={customerIcon}>
          <Popup>
            <div style={{ minWidth: '200px' }}>
              <h3 style={{ margin: '0 0 10px 0', color: '#2196F3' }}>
                👤 Customer {userId.slice(0, 8)}
              </h3>
              <p style={{ margin: '5px 0', fontSize: '13px' }}>
                <strong>Location:</strong><br />
                {loc.lat.toFixed(6)}, {loc.lon.toFixed(6)}
              </p>
              <p style={{ margin: '5px 0', fontSize: '13px' }}>
                <strong>Accuracy:</strong> ±{Math.round(loc.accuracy)}m
              </p>
              <p style={{ margin: '5px 0', fontSize: '13px' }}>
                <strong>Last Update:</strong><br />
                {new Date(loc.timestamp).toLocaleTimeString()}
              </p>
              {distance && (
                <p style={{ 
                  margin: '10px 0 0 0', 
                  padding: '8px', 
                  background: distance < 500 ? '#d4edda' : '#fff3cd',
                  borderRadius: '4px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  color: distance < 500 ? '#155724' : '#856404'
                }}>
                  📍 {formatDistance(distance)} away
                  {distance < 500 && ' - NEARBY!'}
                </p>
              )}
            </div>
          </Popup>
        </Marker>

        {/* Accuracy circle */}
        <Circle
          center={position}
          radius={loc.accuracy}
          pathOptions={{
            color: '#2196F3',
            fillColor: '#2196F3',
            fillOpacity: 0.1,
            weight: 1,
          }}
        />
      </React.Fragment>
    );
  });

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      {/* Connection status */}
      <div style={{
        position: 'absolute',
        top: '10px',
        right: '10px',
        zIndex: 1000,
        background: 'white',
        padding: '10px 15px',
        borderRadius: '8px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
      }}>
        <div style={{
          width: '10px',
          height: '10px',
          borderRadius: '50%',
          background: connected ? '#28a745' : '#dc3545',
          animation: connected ? 'pulse 2s infinite' : 'none',
        }} />
        <span style={{ fontSize: '14px', fontWeight: '500' }}>
          {connected ? 'Connected' : error || 'Disconnected'}
        </span>
      </div>

      {/* Active trackers count */}
      <div style={{
        position: 'absolute',
        top: '60px',
        right: '10px',
        zIndex: 1000,
        background: 'white',
        padding: '10px 15px',
        borderRadius: '8px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
        fontSize: '14px',
        fontWeight: '500',
      }}>
        📍 {Object.keys(locations).length} active tracker{Object.keys(locations).length !== 1 ? 's' : ''}
      </div>

      {/* Map */}
      <MapContainer
        center={mapCenter}
        zoom={13}
        style={{ height: '100%', width: '100%', borderRadius: '12px' }}
        scrollWheelZoom={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* Restaurant marker */}
        {restaurantLocation && (
          <>
            <Marker 
              position={[restaurantLocation.lat, restaurantLocation.lon]} 
              icon={restaurantIcon}
            >
              <Popup>
                <div style={{ minWidth: '150px' }}>
                  <h3 style={{ margin: '0 0 10px 0', color: '#dc3545' }}>
                    🏪 Restaurant
                  </h3>
                  <p style={{ margin: '5px 0', fontSize: '13px' }}>
                    {restaurantLocation.lat.toFixed(6)}, {restaurantLocation.lon.toFixed(6)}
                  </p>
                </div>
              </Popup>
            </Marker>

            {/* Alert zone circle (500m) */}
            <Circle
              center={[restaurantLocation.lat, restaurantLocation.lon]}
              radius={500}
              pathOptions={{
                color: '#ffc107',
                fillColor: '#ffc107',
                fillOpacity: 0.1,
                weight: 2,
                dashArray: '10, 10',
              }}
            />
          </>
        )}

        {/* Customer markers */}
        {customerMarkers}
      </MapContainer>

      {/* CSS for pulse animation */}
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `}</style>
    </div>
  );
}

export default AdminMap;
