/**
 * Live Tracking Page
 * Shows all active customer locations in real-time on a single map
 * Uses Socket.IO for real-time updates
 */
import React, { useState, useEffect } from 'react';
import AdminMap from '../components/AdminMap';
import io from 'socket.io-client';

const SERVER = 'http://127.0.0.1:3001';

const LiveTracking = () => {
  const [restaurantLocation, setRestaurantLocation] = useState(null);
  const [activeReservations, setActiveReservations] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    nearby: 0,
    approaching: 0,
    far: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRestaurantInfo();
    fetchActiveReservations();
    
    const interval = setInterval(fetchActiveReservations, 30000); // Refresh every 30s
    return () => clearInterval(interval);
  }, []);

  const fetchRestaurantInfo = async () => {
    try {
      const token = localStorage.getItem('access_token') || 
                    localStorage.getItem('staffIdToken') || 
                    localStorage.getItem('idToken');
      
      const currentStaff = JSON.parse(localStorage.getItem('currentStaff') || '{}');
      const restaurantID = currentStaff.restaurantID || currentStaff.RestaurantID;
      
      if (!restaurantID) return;
      
      const response = await fetch(`http://127.0.0.1:5050/restaurants/${restaurantID}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (response.ok) {
        const data = await response.json();
        if (data.latitude && data.longitude) {
          setRestaurantLocation({
            lat: data.latitude,
            lon: data.longitude,
            name: data.name,
          });
        }
      }
    } catch (error) {
      console.error('Error fetching restaurant info:', error);
    }
  };

  const fetchActiveReservations = async () => {
    try {
      const token = localStorage.getItem('access_token') || 
                    localStorage.getItem('staffIdToken') || 
                    localStorage.getItem('idToken');
      
      const currentStaff = JSON.parse(localStorage.getItem('currentStaff') || '{}');
      const restaurantID = currentStaff.restaurantID || currentStaff.RestaurantID;
      
      if (!restaurantID) {
        setLoading(false);
        return;
      }

      const response = await fetch(
        `http://127.0.0.1:5050/reservations/${restaurantID}/confirmed`,
        {
          headers: { 'Authorization': `Bearer ${token}` }
        }
      );

      if (response.ok) {
        const data = await response.json();
        setActiveReservations(data.confirmed_reservations || []);
        
        // Update stats (would need location data to calculate properly)
        setStats({
          total: data.confirmed_reservations?.length || 0,
          nearby: 0,
          approaching: 0,
          far: 0,
        });
      }
    } catch (error) {
      console.error('Error fetching reservations:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ 
      height: '100vh', 
      display: 'flex', 
      flexDirection: 'column',
      background: '#f8f9fa'
    }}>
      {/* Header */}
      <div style={{
        background: 'white',
        padding: '20px 30px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        zIndex: 10,
      }}>
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          maxWidth: '1400px',
          margin: '0 auto',
        }}>
          <div>
            <h1 style={{ margin: '0 0 5px 0', fontSize: '28px', color: '#1f2937' }}>
              🗺️ Live Customer Tracking
            </h1>
            <p style={{ margin: 0, color: '#6b7280', fontSize: '14px' }}>
              Real-time location monitoring for all active reservations
            </p>
          </div>

          {/* Stats */}
          <div style={{ display: 'flex', gap: '20px' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#2196F3' }}>
                {stats.total}
              </div>
              <div style={{ fontSize: '12px', color: '#6b7280' }}>Total</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#28a745' }}>
                {stats.nearby}
              </div>
              <div style={{ fontSize: '12px', color: '#6b7280' }}>Nearby</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#ffc107' }}>
                {stats.approaching}
              </div>
              <div style={{ fontSize: '12px', color: '#6b7280' }}>Approaching</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#6c757d' }}>
                {stats.far}
              </div>
              <div style={{ fontSize: '12px', color: '#6b7280' }}>Far</div>
            </div>
          </div>
        </div>
      </div>

      {/* Map Container */}
      <div style={{ 
        flex: 1, 
        padding: '20px',
        maxWidth: '1400px',
        width: '100%',
        margin: '0 auto',
      }}>
        {loading ? (
          <div style={{
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'white',
            borderRadius: '12px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
          }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '48px', marginBottom: '20px' }}>🗺️</div>
              <div style={{ fontSize: '18px', color: '#6b7280' }}>Loading map...</div>
            </div>
          </div>
        ) : (
          <div style={{ 
            height: '100%', 
            background: 'white',
            borderRadius: '12px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
            overflow: 'hidden',
          }}>
            <AdminMap
              restaurantLocation={restaurantLocation}
              reservationId={null} // Show all reservations
            />
          </div>
        )}
      </div>

      {/* Legend */}
      <div style={{
        background: 'white',
        padding: '15px 30px',
        boxShadow: '0 -2px 8px rgba(0,0,0,0.1)',
      }}>
        <div style={{
          maxWidth: '1400px',
          margin: '0 auto',
          display: 'flex',
          gap: '30px',
          alignItems: 'center',
          fontSize: '14px',
        }}>
          <div style={{ fontWeight: '600', color: '#1f2937' }}>Legend:</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ 
              width: '12px', 
              height: '12px', 
              borderRadius: '50%', 
              background: '#2196F3' 
            }} />
            <span>Customer Location</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ 
              width: '12px', 
              height: '12px', 
              borderRadius: '50%', 
              background: '#dc3545' 
            }} />
            <span>Restaurant</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ 
              width: '20px', 
              height: '2px', 
              background: '#2196F3',
              borderTop: '2px dashed #2196F3'
            }} />
            <span>Customer Path</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ 
              width: '12px', 
              height: '12px', 
              borderRadius: '50%', 
              border: '2px dashed #ffc107',
              background: 'transparent'
            }} />
            <span>Alert Zone (500m)</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LiveTracking;
