# Web Admin Real-Time Tracking Guide

## Overview
Real-time customer location tracking for restaurant staff using React Leaflet + Socket.IO.

## Components Created

### 1. AdminMap Component
**File:** `src/components/AdminMap.jsx`

A reusable map component that shows live customer locations with:
- ✅ Real-time Socket.IO updates
- ✅ Animated markers for customers
- ✅ Restaurant location marker
- ✅ Customer path history (breadcrumbs)
- ✅ Accuracy circles
- ✅ Alert zone (500m radius)
- ✅ Distance calculations
- ✅ Connection status indicator
- ✅ Active tracker count

**Props:**
```javascript
<AdminMap
  restaurantLocation={{ lat: 14.5995, lon: 120.9842 }}
  reservationId="optional-reservation-id" // null = show all
/>
```

### 2. LiveTracking Page
**File:** `src/pages/LiveTracking.jsx`

Full-page view showing all active customer locations:
- Dashboard with statistics
- Full-screen map
- Legend
- Auto-refresh every 30 seconds

### 3. Updated CustomerTracking Page
**File:** `src/pages/CustomerTracking.jsx`

Integrated AdminMap into existing customer tracking page for single-reservation view.

## Features

### Real-Time Updates
- Socket.IO connection to server (port 3001)
- Automatic reconnection on disconnect
- Live marker updates without page refresh
- Smooth position transitions

### Visual Elements

#### Markers
- **Blue Marker**: Customer location
- **Red Marker**: Restaurant location
- **Blue Circle**: GPS accuracy radius
- **Dashed Blue Line**: Customer path history
- **Yellow Dashed Circle**: 500m alert zone

#### Popups
Customer popup shows:
- Customer ID
- Coordinates
- Accuracy
- Last update time
- Distance to restaurant
- "NEARBY!" alert if < 500m

### Path History (Breadcrumbs)
- Stores last 50 location points per customer
- Renders as dashed polyline
- Shows customer's journey
- Useful for debugging GPS issues

### Distance Calculation
Uses Haversine formula for accurate distance:
```javascript
calculateDistance(lat1, lon1, lat2, lon2)
// Returns distance in meters
```

### Connection Status
Real-time indicator showing:
- 🟢 Connected (green, pulsing)
- 🔴 Disconnected (red)
- Error messages

## Installation

Dependencies already installed:
```json
{
  "leaflet": "^1.9.4",
  "react-leaflet": "^4.2.1",
  "socket.io-client": "^4.8.1"
}
```

No additional installation needed!

## Usage

### Option 1: Single Reservation Tracking
Use the existing CustomerTracking page:
```
Navigate to: /customer-tracking
Select a reservation from the list
Map shows that customer's location in real-time
```

### Option 2: Multi-Customer Tracking
Use the new LiveTracking page:

1. **Add route** to your router:
```javascript
// In your router configuration
import LiveTracking from './pages/LiveTracking';

<Route path="/live-tracking" element={<LiveTracking />} />
```

2. **Add navigation link**:
```javascript
<Link to="/live-tracking">Live Tracking</Link>
```

3. **Access page**:
```
Navigate to: /live-tracking
See all active customers on one map
```

### Option 3: Embed in Dashboard
Use AdminMap component anywhere:
```javascript
import AdminMap from '../components/AdminMap';

function Dashboard() {
  return (
    <div style={{ height: '400px' }}>
      <AdminMap
        restaurantLocation={{ lat: 14.5995, lon: 120.9842 }}
        reservationId={null}
      />
    </div>
  );
}
```

## How It Works

### 1. Connection Flow
```
1. Component mounts
2. Get auth token from localStorage
3. Connect to Socket.IO server (port 3001)
4. Emit 'authenticate' with token
5. Receive 'auth:success'
6. Join tracking room (if specific reservation)
7. Listen for 'location:update' events
```

### 2. Location Update Flow
```
Mobile App → Socket.IO Server → Web Admin

1. Mobile sends: location:update
2. Server broadcasts to room
3. Web receives update
4. Updates state
5. Marker moves on map
6. History updated
7. Distance recalculated
```

### 3. State Management
```javascript
locations = {
  'user123': {
    lat: 14.5995,
    lon: 120.9842,
    accuracy: 10,
    timestamp: 1702123456789,
    history: [
      { lat: 14.5990, lon: 120.9840, timestamp: ... },
      { lat: 14.5992, lon: 120.9841, timestamp: ... },
      // ... last 50 points
    ]
  },
  'user456': { ... }
}
```

## Customization

### Change Map Style
Edit TileLayer URL in AdminMap.jsx:
```javascript
// OpenStreetMap (default)
url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"

// Dark mode
url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"

// Satellite
url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
```

### Change Marker Icons
```javascript
// Use custom images
const customerIcon = new L.Icon({
  iconUrl: '/path/to/your/icon.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

// Or use emoji/text markers
const customerIcon = L.divIcon({
  html: '📍',
  className: 'custom-marker',
  iconSize: [30, 30],
});
```

### Change Alert Zone Radius
```javascript
<Circle
  center={[restaurantLocation.lat, restaurantLocation.lon]}
  radius={1000} // Change from 500m to 1000m
  pathOptions={{ color: '#ffc107' }}
/>
```

### Change History Length
```javascript
// Keep last 100 points instead of 50
const newHistory = [
  ...existing.history,
  { lat: payload.lat, lon: payload.lon, timestamp: payload.timestamp }
].slice(-100); // Change from -50 to -100
```

## UX Enhancements

### 1. Smooth Marker Animation
Current: Instant position update
Enhanced: Animate marker movement

```javascript
// Install react-leaflet-drift-marker
npm install react-leaflet-drift-marker

// Use DriftMarker instead of Marker
import { DriftMarker } from 'react-leaflet-drift-marker';

<DriftMarker
  position={position}
  duration={1000} // 1 second animation
  icon={customerIcon}
>
  <Popup>...</Popup>
</DriftMarker>
```

### 2. Auto-Center on Updates
```javascript
import { useMap } from 'react-leaflet';

function MapController({ locations }) {
  const map = useMap();
  
  useEffect(() => {
    if (Object.keys(locations).length > 0) {
      // Get all positions
      const positions = Object.values(locations).map(loc => [loc.lat, loc.lon]);
      
      // Fit bounds to show all markers
      const bounds = L.latLngBounds(positions);
      map.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [locations, map]);
  
  return null;
}

// Add to MapContainer
<MapContainer>
  <MapController locations={locations} />
  {/* ... other components */}
</MapContainer>
```

### 3. Clustering for Many Markers
```javascript
// Install marker cluster
npm install react-leaflet-cluster

import MarkerClusterGroup from 'react-leaflet-cluster';

<MarkerClusterGroup>
  {customerMarkers}
</MarkerClusterGroup>
```

### 4. ETA Calculation
```javascript
// Calculate estimated time of arrival
function calculateETA(distance, averageSpeed = 5) {
  // distance in meters, speed in m/s (5 m/s ≈ 18 km/h walking)
  const timeInSeconds = distance / averageSpeed;
  const minutes = Math.round(timeInSeconds / 60);
  
  if (minutes < 1) return 'Arriving now';
  if (minutes === 1) return '1 minute';
  return `${minutes} minutes`;
}

// Show in popup
<p>ETA: {calculateETA(distance)}</p>
```

### 5. Notifications
```javascript
// Show browser notification when customer nearby
useEffect(() => {
  Object.values(locations).forEach(loc => {
    if (restaurantLocation) {
      const distance = calculateDistance(
        loc.lat, loc.lon,
        restaurantLocation.lat, restaurantLocation.lon
      );
      
      if (distance < 500) {
        if (Notification.permission === 'granted') {
          new Notification('Customer Nearby!', {
            body: `Customer is ${Math.round(distance)}m away`,
            icon: '/logo.png',
          });
        }
      }
    }
  });
}, [locations, restaurantLocation]);
```

## Troubleshooting

### Map Not Showing
**Issue**: Blank white box instead of map

**Solution**: Import Leaflet CSS
```javascript
import 'leaflet/dist/leaflet.css';
```

### Markers Not Appearing
**Issue**: Broken marker images

**Solution**: Fix Leaflet default icons (already done in AdminMap.jsx)
```javascript
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});
```

### No Location Updates
**Issue**: Map shows but no customer markers

**Checklist**:
- [ ] Socket.IO server running on port 3001
- [ ] Mobile app sending location updates
- [ ] Authentication token valid
- [ ] Check browser console for errors
- [ ] Check Socket.IO server logs

### Connection Failed
**Issue**: "Disconnected" status

**Solutions**:
1. Verify Socket.IO server is running:
   ```bash
   cd smartserve-backend/socket-server
   node index.js
   ```

2. Check server URL in AdminMap.jsx:
   ```javascript
   const SERVER = 'http://127.0.0.1:3001';
   ```

3. Check CORS settings in Socket.IO server

### Markers Jumping Around
**Issue**: Markers teleporting instead of smooth movement

**Solution**: Implement drift marker (see UX Enhancements #1)

## Performance Optimization

### 1. Throttle Updates
```javascript
// Only update if position changed significantly
const hasSignificantChange = (oldPos, newPos) => {
  const distance = calculateDistance(
    oldPos.lat, oldPos.lon,
    newPos.lat, newPos.lon
  );
  return distance > 5; // Only update if moved > 5 meters
};

if (hasSignificantChange(existing, payload)) {
  setLocations(prev => ({ ...prev, [payload.userId]: payload }));
}
```

### 2. Limit History
```javascript
// Keep only last 20 points instead of 50
.slice(-20)
```

### 3. Debounce State Updates
```javascript
import { debounce } from 'lodash';

const updateLocation = debounce((userId, payload) => {
  setLocations(prev => ({ ...prev, [userId]: payload }));
}, 500); // Update max once per 500ms
```

## Production Checklist

- [ ] Change Socket.IO server URL to production
- [ ] Enable HTTPS/WSS for Socket.IO
- [ ] Add error boundaries
- [ ] Add loading states
- [ ] Add retry logic for failed connections
- [ ] Test with multiple concurrent users
- [ ] Test on different screen sizes
- [ ] Test on mobile browsers
- [ ] Add analytics tracking
- [ ] Add performance monitoring

## Next Steps

1. ✅ Test AdminMap component
2. ✅ Add LiveTracking route to router
3. ✅ Test with real mobile location updates
4. ⬜ Add smooth marker animations
5. ⬜ Add ETA calculations
6. ⬜ Add clustering for many markers
7. ⬜ Add auto-center on updates
8. ⬜ Deploy to production

## Resources

- [React Leaflet Docs](https://react-leaflet.js.org/)
- [Leaflet Docs](https://leafletjs.com/)
- [Socket.IO Client Docs](https://socket.io/docs/v4/client-api/)
- [OpenStreetMap Tile Servers](https://wiki.openstreetmap.org/wiki/Tile_servers)

## Example: Complete Integration

```javascript
// App.jsx or Router configuration
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import LiveTracking from './pages/LiveTracking';
import CustomerTracking from './pages/CustomerTracking';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/customer-tracking" element={<CustomerTracking />} />
        <Route path="/live-tracking" element={<LiveTracking />} />
      </Routes>
    </BrowserRouter>
  );
}
```

## Summary

You now have:
- ✅ Real-time map component (AdminMap)
- ✅ Full-page tracking view (LiveTracking)
- ✅ Integrated single-customer view (CustomerTracking)
- ✅ Path history visualization
- ✅ Distance calculations
- ✅ Alert zones
- ✅ Connection status
- ✅ Responsive design

The system is ready to use! Just ensure the Socket.IO server is running and mobile apps are sending location updates.
