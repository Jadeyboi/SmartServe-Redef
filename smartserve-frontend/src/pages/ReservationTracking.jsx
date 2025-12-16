import { useState, useEffect, useCallback } from 'react';
import { 
  MapPin, Clock, Users, Navigation, Phone, Mail, Calendar, 
  ArrowLeft, Star, Heart, Share2, Camera, Utensils, 
  CreditCard, CheckCircle, XCircle
} from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { restaurantAPI } from '../utils/api';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix Leaflet default marker icon issue
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom restaurant icon
const restaurantIcon = new L.DivIcon({
  className: 'custom-restaurant-marker',
  html: `<div style="background: #dc2626; width: 40px; height: 40px; border-radius: 50%; display: flex; align-items: center; justify-content: center; border: 4px solid white; box-shadow: 0 4px 6px rgba(0,0,0,0.3);">
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/></svg>
  </div>`,
  iconSize: [40, 40],
  iconAnchor: [20, 40],
});

// Custom customer icon generator
const createCustomerIcon = (initials) => {
  return new L.DivIcon({
    className: 'custom-customer-marker',
    html: `<div style="background: linear-gradient(135deg, #3b82f6 0%, #6366f1 100%); width: 36px; height: 36px; border-radius: 50%; display: flex; align-items: center; justify-content: center; border: 3px solid white; box-shadow: 0 4px 6px rgba(0,0,0,0.3); color: white; font-weight: bold; font-size: 14px;">
      ${initials}
    </div>`,
    iconSize: [36, 36],
    iconAnchor: [18, 36],
  });
};

// Component to auto-fit map bounds
function MapBounds({ restaurantPos, customerPositions }) {
  const map = useMap();
  
  useEffect(() => {
    if (restaurantPos && customerPositions.length > 0) {
      const bounds = L.latLngBounds([restaurantPos, ...customerPositions]);
      map.fitBounds(bounds, { padding: [50, 50] });
    } else if (restaurantPos) {
      map.setView(restaurantPos, 13);
    }
  }, [map, restaurantPos, customerPositions]);
  
  return null;
}

export default function RestaurantBranchPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [selectedReservation, setSelectedReservation] = useState(null);
  const [filterStatus, setFilterStatus] = useState('all');
  const [loading, setLoading] = useState(true);
  
  // Real data from API
  const [restaurant, setRestaurant] = useState(null);
  const [reservations, setReservations] = useState([]);
  const [restaurantLocation, setRestaurantLocation] = useState(null);

  // Helper functions (wrapped in useCallback to prevent infinite loops)
  const formatDistance = useCallback((meters) => {
    if (!meters) return 'N/A';
    if (meters < 1000) {
      return `${Math.round(meters)}m`;
    }
    return `${(meters / 1000).toFixed(1)} km`;
  }, []);

  const calculateETA = useCallback((meters) => {
    if (!meters) return 'N/A';
    
    // Realistic ETA calculation for Philippine city driving
    // Accounts for traffic, stops, and real-world conditions
    let minutes;
    const km = meters / 1000;
    
    if (meters < 500) {
      // Very close: walking speed + finding parking
      minutes = Math.ceil(meters / 83.33) + 2; // 5 km/h walking + 2 min buffer
    } else if (meters < 2000) {
      // Short drive: slow city speed (25 km/h) + parking
      minutes = Math.ceil((km / 25) * 60) + 3; // 25 km/h + 3 min buffer
    } else if (meters < 5000) {
      // Medium drive: city speed (35 km/h) + parking
      minutes = Math.ceil((km / 35) * 60) + 2; // 35 km/h + 2 min buffer
    } else if (meters < 10000) {
      // Longer drive: city/highway mix (40 km/h)
      minutes = Math.ceil((km / 40) * 60) + 2; // 40 km/h + 2 min buffer
    } else {
      // Long drive: highway speed (50 km/h)
      minutes = Math.ceil((km / 50) * 60) + 3; // 50 km/h + 3 min buffer
    }
    
    if (minutes < 1) return '< 1 min';
    return `${minutes} mins`;
  }, []);

  // Fetch restaurant and reservations data
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem("idToken");
        
        // Fetch restaurant details
        const restaurantData = await restaurantAPI.getById(id);
        setRestaurant({
          name: restaurantData.restaurantName || 'Restaurant',
          rating: 4.8,
          reviews: 234,
          cuisine: restaurantData.cuisine || 'Various cuisines',
          address: restaurantData.address || 'Address not specified',
          phone: restaurantData.contactNumber || 'Phone not specified',
          email: 'contact@restaurant.com',
          description: 'Experience great food in a wonderful atmosphere.',
          photoURL: restaurantData.photoURL ? `http://127.0.0.1:5050${restaurantData.photoURL}` : null,
        });

        // Set restaurant location if available
        if (restaurantData.latitude && restaurantData.longitude) {
          setRestaurantLocation({
            latitude: restaurantData.latitude,
            longitude: restaurantData.longitude
          });
        }

        // Fetch ALL reservations (pending, pending_payment, confirmed, rejected)
        const [pendingRes, pendingPaymentRes, confirmedRes, rejectedRes] = await Promise.all([
          fetch(`http://127.0.0.1:5050/reservations/${id}/pending`, {
            headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
          }),
          fetch(`http://127.0.0.1:5050/reservations/${id}/pending_payment`, {
            headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
          }),
          fetch(`http://127.0.0.1:5050/reservations/${id}/confirmed`, {
            headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
          }),
          fetch(`http://127.0.0.1:5050/reservations/${id}/rejected`, {
            headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
          })
        ]);

        const allReservations = [];
        
        // Collect pending reservations
        if (pendingRes.ok) {
          const data = await pendingRes.json();
          const pending = data.pending_reservations || [];
          allReservations.push(...pending.map(r => ({ ...r, status: 'pending' })));
        }
        
        // Collect pending_payment reservations
        if (pendingPaymentRes.ok) {
          const data = await pendingPaymentRes.json();
          const pendingPayment = data.pending_payment_reservations || [];
          allReservations.push(...pendingPayment.map(r => ({ ...r, status: 'pending_payment' })));
        }
        
        // Collect confirmed reservations
        if (confirmedRes.ok) {
          const data = await confirmedRes.json();
          const confirmed = data.confirmed_reservations || [];
          allReservations.push(...confirmed.map(r => ({ ...r, status: 'confirmed' })));
        }
        
        // Collect rejected reservations
        if (rejectedRes.ok) {
          const data = await rejectedRes.json();
          const rejected = data.rejected_reservations || [];
          allReservations.push(...rejected.map(r => ({ ...r, status: 'rejected' })));
        }

        // Transform all reservations to match UI format
        const transformedReservations = await Promise.all(
          allReservations.map(async (res) => {
              // Use customerName if available, otherwise build from parts
              const fullName = res.customerName || 
                               [res.firstname, res.middlename, res.lastname].filter(Boolean).join(' ') || 
                               'Guest';
              const nameParts = fullName.split(' ').filter(Boolean);
              const initials = nameParts.map(n => n.charAt(0).toUpperCase()).join('') || 'G';
              
              // Try to fetch location data
              let locationData = null;
              try {
                const locationResponse = await fetch(
                  `http://127.0.0.1:5050/tracking/location/${res.reservationID}`,
                  { headers: { 'Authorization': `Bearer ${token}` } }
                );
                
                if (locationResponse.ok) {
                  const locData = await locationResponse.json();
                  if (locData.success && locData.data) {
                    // Check if location data is fresh (less than 5 minutes old)
                    const lastUpdated = new Date(locData.data.lastUpdated);
                    const now = new Date();
                    const ageInMinutes = (now - lastUpdated) / (1000 * 60);
                    
                    // Only use location data if it's less than 5 minutes old
                    if (ageInMinutes < 5) {
                      locationData = locData.data;
                    } else {
                      console.log(`Stale location data for ${res.reservationID}: ${ageInMinutes.toFixed(1)} minutes old`);
                    }
                  }
                }
              } catch (err) {
                console.log(`No location data for reservation ${res.reservationID}`);
              }
              
              return {
                id: res.reservationID,
                customerName: fullName,
                customerAvatar: initials,
                date: res.reservationDate,
                time: res.reservationTime,
                guests: res.numberOfGuests || res.capacity,
                status: res.status,
                tableNumber: res.assignedTable || res.tableNumber || null,
                phone: res.contactNumber || 'N/A',
                email: res.email || 'N/A',
                specialRequests: res.specialRequests || null,
                tracking: !!locationData,
                distance: locationData ? formatDistance(locationData.distance) : null,
                eta: locationData ? calculateETA(locationData.distance) : null,
                locationData: locationData
              };
            })
          );

          setReservations(transformedReservations);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchData();
    }
  }, [id, formatDistance, calculateETA]);

  const handleBackClick = () => {
    const isAdmin = Boolean(localStorage.getItem("idToken"));
    if (isAdmin) {
      navigate("/dashboard");
    } else {
      navigate("/staff/dashboard");
    }
  };

  // Filter reservations based on selected status
  const filteredReservations = filterStatus === 'all' 
    ? reservations 
    : reservations.filter(r => r.status === filterStatus);

  // Show loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading restaurant details...</p>
        </div>
      </div>
    );
  }

  // Show error state
  if (!restaurant) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">Failed to load restaurant data</p>
          <button
            onClick={handleBackClick}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  // Reservation action handlers
  const handleAcceptReservation = async (reservationId) => {
    try {
      const token = localStorage.getItem("idToken");
      const response = await fetch(`http://127.0.0.1:5050/reservations/${reservationId}/accept`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        // Refresh reservations
        window.location.reload();
      } else {
        const data = await response.json();
        alert(`Failed to accept reservation: ${data.error || 'Unknown error'}`);
      }
    } catch (error) {
      console.error('Error accepting reservation:', error);
      alert('Failed to accept reservation');
    }
  };

  const handleRejectReservation = async (reservationId) => {
    if (!confirm('Are you sure you want to reject this reservation?')) {
      return;
    }

    try {
      const token = localStorage.getItem("idToken");
      const response = await fetch(`http://127.0.0.1:5050/reservations/${reservationId}/reject`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        // Refresh reservations
        window.location.reload();
      } else {
        const data = await response.json();
        alert(`Failed to reject reservation: ${data.error || 'Unknown error'}`);
      }
    } catch (error) {
      console.error('Error rejecting reservation:', error);
      alert('Failed to reject reservation');
    }
  };

  const handleDeleteReservation = async (reservationId) => {
    if (!confirm('Are you sure you want to delete this reservation? This action cannot be undone.')) {
      return;
    }

    try {
      const token = localStorage.getItem("idToken");
      const response = await fetch(`http://127.0.0.1:5050/reservations/${reservationId}/delete`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        // Refresh reservations
        window.location.reload();
      } else {
        const data = await response.json();
        alert(`Failed to delete reservation: ${data.error || 'Unknown error'}`);
      }
    } catch (error) {
      console.error('Error deleting reservation:', error);
      alert('Failed to delete reservation');
    }
  };

  const getStatusConfig = (status) => {
    switch (status) {
      case 'confirmed':
        return {
          color: 'bg-green-100 text-green-800 border-green-200',
          icon: <CheckCircle className="w-4 h-4" />,
          label: 'Confirmed'
        };
      case 'pending':
        return {
          color: 'bg-yellow-100 text-yellow-800 border-yellow-200',
          icon: <Clock className="w-4 h-4" />,
          label: 'New Requests'
        };
      case 'pending_payment':
        return {
          color: 'bg-orange-100 text-orange-800 border-orange-200',
          icon: <CreditCard className="w-4 h-4" />,
          label: 'Awaiting Payment'
        };
      case 'rejected':
        return {
          color: 'bg-red-100 text-red-800 border-red-200',
          icon: <XCircle className="w-4 h-4" />,
          label: 'Rejected'
        };
      default:
        return {
          color: 'bg-gray-100 text-gray-800 border-gray-200',
          icon: <Clock className="w-4 h-4" />,
          label: status
        };
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Main Content */}
      <div className="max-w-10xl mx-auto px-12 py-8">
        <div className="space-y-8">
        {/* Map Section - Real Leaflet Map */}
        <div className="pb-8 border-b border-gray-200">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Location & Tracking</h2>
            <div className="relative h-[500px] rounded-2xl overflow-hidden border border-gray-300 shadow-lg">
            {restaurantLocation ? (
                <MapContainer
                center={[restaurantLocation.latitude, restaurantLocation.longitude]}
                zoom={13}
                style={{ height: '100%', width: '100%' }}
                zoomControl={false}
                >
                {/* Satellite Tile Layer */}
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                
                {/* Restaurant Marker */}
                <Marker 
                    position={[restaurantLocation.latitude, restaurantLocation.longitude]}
                    icon={restaurantIcon}
                >
                    <Popup>
                    <div className="text-center">
                        <p className="font-bold text-gray-900">{restaurant.name}</p>
                        <p className="text-xs text-gray-600 mt-1">{restaurant.address}</p>
                        <p className="text-xs text-gray-500 mt-1">
                        📍 {restaurantLocation.latitude.toFixed(6)}, {restaurantLocation.longitude.toFixed(6)}
                        </p>
                    </div>
                    </Popup>
                </Marker>

                {/* Customer Markers with Lines */}
                {reservations.filter(r => r.tracking && r.locationData).map((reservation) => {
                    const customerPos = [
                    reservation.locationData.latitude,
                    reservation.locationData.longitude
                    ];
                    const restaurantPos = [
                    restaurantLocation.latitude,
                    restaurantLocation.longitude
                    ];

                    return (
                    <div key={reservation.id}>
                        {/* Customer Marker */}
                        <Marker
                        position={customerPos}
                        icon={createCustomerIcon(reservation.customerAvatar)}
                        >
                        <Popup>
                            <div className="text-center min-w-[180px]">
                            <p className="font-bold text-gray-900">{reservation.customerName}</p>
                            <p className="text-xs text-gray-600 mt-1">{reservation.id}</p>
                            <div className="mt-2 space-y-1">
                                <p className="text-sm text-gray-700">
                                📏 <span className="font-semibold">{reservation.distance}</span> away
                                </p>
                                <p className="text-sm text-blue-600 font-semibold">
                                ⏱️ ETA: {reservation.eta}
                                </p>
                                <p className="text-xs text-gray-500 mt-2">
                                📍 {customerPos[0].toFixed(6)}, {customerPos[1].toFixed(6)}
                                </p>
                            </div>
                            </div>
                        </Popup>
                        </Marker>
                    </div>
                    );
                })}

                {/* Auto-fit bounds */}
                <MapBounds
                    restaurantPos={[restaurantLocation.latitude, restaurantLocation.longitude]}
                    customerPositions={reservations
                    .filter(r => r.tracking && r.locationData)
                    .map(r => [r.locationData.latitude, r.locationData.longitude])
                    }
                />
                </MapContainer>
            ) : (
                <div className="h-full flex items-center justify-center bg-gray-100">
                <p className="text-gray-500">Restaurant location not available</p>
                </div>
            )}

            {/* Active Trackers Badge */}
            <div className="absolute top-4 left-4 bg-white/95 backdrop-blur-sm rounded-lg shadow-lg px-4 py-2 z-[1000] pointer-events-none">
                <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-sm font-semibold text-gray-700">
                    {reservations.filter(r => r.tracking).length} Customers Tracked
                </span>
                </div>
            </div>

            {/* Map Type Badge */}
            <div className="absolute top-4 right-4 bg-white/95 backdrop-blur-sm rounded-lg shadow-lg px-3 py-1.5 z-[1000] pointer-events-none">
                <span className="text-xs font-semibold text-gray-600">🗺️ Real Map</span>
            </div>
            </div>
        </div>

        {/* Reservations Section */}
        <div>
            <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Today's Reservations</h2>
            <span className="text-sm text-gray-600">{reservations.length} reservations</span>
            </div>

            {/* Filter Tabs */}
            <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
            {['pending', 'confirmed', 'pending_payment', 'all'].map((status) => {
                const count = status === 'all' 
                  ? reservations.length 
                  : reservations.filter(r => r.status === status).length;
                
                return (
                <button
                key={status}
                onClick={() => setFilterStatus(status)}
                className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all flex items-center gap-2 ${
                    filterStatus === status
                    ? 'bg-gray-900 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
                >
                <span>
                  {status === 'all' ? 'All' : 
                   status === 'pending' ? 'New Requests' :
                   status.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
                </span>
                <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                  filterStatus === status
                    ? 'bg-white text-gray-900'
                    : status === 'pending' 
                      ? 'bg-yellow-500 text-white'
                      : status === 'confirmed'
                        ? 'bg-green-500 text-white'
                        : status === 'pending_payment'
                          ? 'bg-orange-500 text-white'
                          : 'bg-gray-300 text-gray-700'
                }`}>
                  {count}
                </span>
                </button>
                );
            })}
            </div>
            {console.log("reservation", reservations)}
            {/* Reservations List */}
            <div className="space-y-4">
            {filteredReservations.length === 0 ? (
                <div className="text-center py-12 bg-gray-50 rounded-2xl">
                <p className="text-gray-500">No reservations found</p>
                </div>
            ) : (
                filteredReservations.map((reservation) => {
                const statusConfig = getStatusConfig(reservation.status);
                return (
                <div
                    key={reservation.id}
                    onClick={() => setSelectedReservation(reservation)}
                    className="bg-white border border-gray-200 rounded-2xl p-6 hover:shadow-lg transition-all duration-300 cursor-pointer hover:border-gray-300"
                >
                    <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-4">
                        <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center text-white font-bold text-lg shadow-lg">
                        {reservation.customerAvatar}
                        </div>
                        <div>
                        <h3 className="font-semibold text-gray-900 text-lg mb-1">
                            {reservation.customerName}
                        </h3>
                        <p className="text-sm text-gray-500">{reservation.id}</p>
                        </div>
                    </div>
                    <span className={`px-3 py-1.5 rounded-full text-xs font-semibold border flex items-center gap-1.5 ${statusConfig.color}`}>
                        {statusConfig.icon}
                        {statusConfig.label}
                    </span>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                    <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-gray-400" />
                        <span className="text-sm text-gray-700">{reservation.date}</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-gray-400" />
                        <span className="text-sm text-gray-700">{reservation.time}</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <Users className="w-4 h-4 text-gray-400" />
                        <span className="text-sm text-gray-700">{reservation.guests} guests</span>
                    </div>
                    {reservation.tableNumber && (
                        <div className="flex items-center gap-2">
                        <Utensils className="w-4 h-4 text-gray-400" />
                        <span className="text-sm text-gray-700">{reservation.tableNumber}</span>
                        </div>
                    )}
                    </div>

                    {reservation.tracking && (
                    <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-3 border border-blue-100">
                        <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <Navigation className="w-4 h-4 text-blue-600" />
                            <span className="text-sm font-medium text-gray-700">Tracking Active</span>
                        </div>
                        <div className="text-right">
                            <p className="text-xs text-gray-600">{reservation.distance} away</p>
                            <p className="text-sm font-bold text-blue-600">ETA: {reservation.eta}</p>
                        </div>
                        </div>
                    </div>
                    )}

                    {reservation.specialRequests && (
                    <div className="mt-3 text-sm text-gray-600 italic">
                        Note: {reservation.specialRequests}
                    </div>
                    )}
                </div>
                );
            })
            )}
            </div>
        </div>
        </div>
      </div>

      {/* Detail Modal */}
      {selectedReservation && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Reservation Details</h2>
                <button
                  onClick={() => setSelectedReservation(null)}
                  className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <span className="text-2xl text-gray-400">×</span>
                </button>
              </div>

              <div className="space-y-6">
                {/* Customer Info */}
                <div className="flex items-center gap-4 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl">
                  <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center text-white font-bold text-2xl shadow-lg">
                    {selectedReservation.customerAvatar}
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">{selectedReservation.customerName}</h3>
                    <p className="text-sm text-gray-600">{selectedReservation.id}</p>
                  </div>
                </div>

                {/* Reservation Details Grid */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-gray-50 rounded-xl">
                    <p className="text-sm text-gray-600 mb-1">Date</p>
                    <p className="text-lg font-semibold text-gray-900">{selectedReservation.date}</p>
                  </div>
                  <div className="p-4 bg-gray-50 rounded-xl">
                    <p className="text-sm text-gray-600 mb-1">Time</p>
                    <p className="text-lg font-semibold text-gray-900">{selectedReservation.time}</p>
                  </div>
                  <div className="p-4 bg-gray-50 rounded-xl">
                    <p className="text-sm text-gray-600 mb-1">Guests</p>
                    <p className="text-lg font-semibold text-gray-900">{selectedReservation.guests}</p>
                  </div>
                  {selectedReservation.tableNumber && (
                    <div className="p-4 bg-gray-50 rounded-xl">
                      <p className="text-sm text-gray-600 mb-1">Table</p>
                      <p className="text-lg font-semibold text-gray-900">{selectedReservation.tableNumber}</p>
                    </div>
                  )}
                </div>

                {/* Contact Info */}
                <div className="space-y-3">
                  <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                    <Phone className="w-5 h-5 text-gray-400" />
                    <span className="text-gray-700">{selectedReservation.phone}</span>
                  </div>
                  <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                    <Mail className="w-5 h-5 text-gray-400" />
                    <span className="text-gray-700">{selectedReservation.email}</span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-3">
                  {selectedReservation.status === 'pending' && (
                    <>
                      <button 
                        onClick={() => handleAcceptReservation(selectedReservation.id)}
                        className="flex-1 px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-semibold"
                      >
                        Accept
                      </button>
                      <button 
                        onClick={() => handleRejectReservation(selectedReservation.id)}
                        className="flex-1 px-4 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-semibold"
                      >
                        Reject
                      </button>
                    </>
                  )}
                  <button 
                    onClick={() => handleDeleteReservation(selectedReservation.id)}
                    className="flex-1 px-4 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors font-semibold"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
