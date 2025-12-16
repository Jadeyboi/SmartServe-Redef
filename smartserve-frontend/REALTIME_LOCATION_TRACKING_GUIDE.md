# Real-Time Customer Location Tracking Guide

## Overview
This guide will help you implement real-time location tracking where:
- Mobile app tracks customer location
- Web dashboard shows customer location on a map
- Updates in real-time using Firebase

---

## Step 1: Get Google Maps API Key

### 1.1 Go to Google Cloud Console
**URL:** https://console.cloud.google.com/

### 1.2 Create a New Project (or select existing)
1. Click on the project dropdown at the top
2. Click "New Project"
3. Name it: "SmartServe Location Tracking"
4. Click "Create"

### 1.3 Enable Required APIs
**URL:** https://console.cloud.google.com/apis/library

Enable these APIs:
1. **Maps JavaScript API** - For web dashboard map
   - Search for "Maps JavaScript API"
   - Click "Enable"

2. **Geolocation API** - For getting location coordinates
   - Search for "Geolocation API"
   - Click "Enable"

3. **Maps SDK for Android** - For mobile app (if using Android)
   - Search for "Maps SDK for Android"
   - Click "Enable"

### 1.4 Create API Key
**URL:** https://console.cloud.google.com/apis/credentials

1. Click "Create Credentials" → "API Key"
2. Copy the API key (looks like: `AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX`)
3. Click "Restrict Key" (recommended for security)

### 1.5 Restrict API Key (Optional but Recommended)
1. **Application restrictions:**
   - For web: Choose "HTTP referrers" and add your domain
   - For mobile: Choose "Android apps" and add your package name

2. **API restrictions:**
   - Select "Restrict key"
   - Check: Maps JavaScript API, Geolocation API, Maps SDK for Android

3. Click "Save"

---

## Step 2: Configure Mobile App (React Native)

### 2.1 Install Required Packages
```bash
cd smartserve-mobile
npx expo install expo-location
```

### 2.2 Add Google Maps API Key to Config
Create/update `smartserve-mobile/config.js`:

```javascript
export const API_BASE_URL = "http://10.0.2.2:5050";
export const PAYMONGO_PUBLIC_KEY = "pk_test_your_key_here";

// Google Maps API Key
export const GOOGLE_MAPS_API_KEY = "AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX";
```

### 2.3 Request Location Permissions
Add to `app.json`:

```json
{
  "expo": {
    "plugins": [
      [
        "expo-location",
        {
          "locationAlwaysAndWhenInUsePermission": "Allow SmartServe to use your location to show your position to the restaurant."
        }
      ]
    ]
  }
}
```

### 2.4 Create Location Tracking Service
Create `smartserve-mobile/services/LocationService.js`:

```javascript
import * as Location from 'expo-location';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL } from '../config';

class LocationService {
  constructor() {
    this.watchId = null;
    this.isTracking = false;
  }

  async requestPermissions() {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      throw new Error('Location permission denied');
    }
    return true;
  }

  async startTracking(reservationId) {
    try {
      await this.requestPermissions();
      
      this.isTracking = true;
      
      // Watch position changes
      this.watchId = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          timeInterval: 5000, // Update every 5 seconds
          distanceInterval: 10, // Or when moved 10 meters
        },
        async (location) => {
          await this.sendLocationUpdate(reservationId, location);
        }
      );

      console.log('✅ Location tracking started');
    } catch (error) {
      console.error('❌ Error starting location tracking:', error);
      throw error;
    }
  }

  async sendLocationUpdate(reservationId, location) {
    try {
      const token = await AsyncStorage.getItem('access_token');
      const user = JSON.parse(await AsyncStorage.getItem('user'));

      const response = await fetch(`${API_BASE_URL}/location/update`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          userId: user.id,
          reservationId: reservationId,
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
          accuracy: location.coords.accuracy,
          timestamp: location.timestamp,
        })
      });

      if (response.ok) {
        console.log('📍 Location updated');
      }
    } catch (error) {
      console.error('❌ Error sending location:', error);
    }
  }

  stopTracking() {
    if (this.watchId) {
      this.watchId.remove();
      this.watchId = null;
    }
    this.isTracking = false;
    console.log('🛑 Location tracking stopped');
  }
}

export default new LocationService();
```

### 2.5 Add Tracking Toggle to Reservation Page
Update `smartserve-mobile/app/ReservationPage.jsx`:

```javascript
import LocationService from '../services/LocationService';

// Add state
const [isTracking, setIsTracking] = useState(false);

// Add toggle function
const toggleTracking = async (reservation) => {
  try {
    if (isTracking) {
      LocationService.stopTracking();
      setIsTracking(false);
      Alert.alert('Tracking Stopped', 'Location sharing has been disabled');
    } else {
      await LocationService.startTracking(reservation.reservationID);
      setIsTracking(true);
      Alert.alert('Tracking Started', 'Restaurant can now see your location');
    }
  } catch (error) {
    Alert.alert('Error', error.message);
  }
};

// Add button in confirmed reservations
{r.reservationStatus === "confirmed" && (
  <TouchableOpacity
    style={[styles.trackButton, isTracking && styles.trackButtonActive]}
    onPress={() => toggleTracking(r)}
  >
    <Ionicons 
      name={isTracking ? "location" : "location-outline"} 
      size={18} 
      color="#FFF" 
    />
    <Text style={styles.trackButtonText}>
      {isTracking ? 'Stop Sharing Location' : 'Share Location'}
    </Text>
  </TouchableOpacity>
)}
```

---

## Step 3: Configure Backend (Python/Flask)

### 3.1 Create Location Routes
Create/update `smartserve-backend/app/routes/Location.py`:

```python
from flask import Blueprint, request, jsonify
from app.controllers.LocationController import LocationController
from app.utils.firebase_required import firebase_required

location_bp = Blueprint('location', __name__)

@location_bp.route('/update', methods=['POST'])
@firebase_required
def update_location():
    """Customer updates their location"""
    data = request.get_json()
    return LocationController.update_location(data)

@location_bp.route('/customer/<user_id>', methods=['GET'])
@firebase_required
def get_customer_location(user_id):
    """Restaurant gets customer location"""
    return LocationController.get_customer_location(user_id)

@location_bp.route('/reservation/<reservation_id>', methods=['GET'])
@firebase_required
def get_reservation_location(reservation_id):
    """Get location by reservation ID"""
    return LocationController.get_reservation_location(reservation_id)
```

### 3.2 Create Location Controller
Create `smartserve-backend/app/controllers/LocationController.py`:

```python
from flask import jsonify
from app.firebase import get_db
from datetime import datetime

class LocationController:
    @staticmethod
    def update_location(data):
        try:
            db = get_db()
            
            user_id = data.get('userId')
            reservation_id = data.get('reservationId')
            latitude = data.get('latitude')
            longitude = data.get('longitude')
            accuracy = data.get('accuracy')
            timestamp = data.get('timestamp')
            
            if not all([user_id, reservation_id, latitude, longitude]):
                return jsonify({'error': 'Missing required fields'}), 400
            
            # Store location in Firebase
            location_data = {
                'userId': user_id,
                'reservationId': reservation_id,
                'latitude': latitude,
                'longitude': longitude,
                'accuracy': accuracy,
                'timestamp': timestamp,
                'updatedAt': datetime.utcnow().isoformat()
            }
            
            # Store under both user ID and reservation ID for easy lookup
            db.child('locations').child('users').child(user_id).set(location_data)
            db.child('locations').child('reservations').child(reservation_id).set(location_data)
            
            return jsonify({
                'success': True,
                'message': 'Location updated'
            }), 200
            
        except Exception as e:
            print(f"Error updating location: {str(e)}")
            return jsonify({'error': str(e)}), 500
    
    @staticmethod
    def get_customer_location(user_id):
        try:
            db = get_db()
            location = db.child('locations').child('users').child(user_id).get()
            
            if location:
                return jsonify({
                    'success': True,
                    'location': location
                }), 200
            else:
                return jsonify({
                    'success': False,
                    'message': 'No location data found'
                }), 404
                
        except Exception as e:
            return jsonify({'error': str(e)}), 500
    
    @staticmethod
    def get_reservation_location(reservation_id):
        try:
            db = get_db()
            location = db.child('locations').child('reservations').child(reservation_id).get()
            
            if location:
                return jsonify({
                    'success': True,
                    'location': location
                }), 200
            else:
                return jsonify({
                    'success': False,
                    'message': 'No location data found'
                }), 404
                
        except Exception as e:
            return jsonify({'error': str(e)}), 500
```

### 3.3 Register Routes in main.py
Update `smartserve-backend/main.py`:

```python
from app.routes.Location import location_bp

# Register blueprint
app.register_blueprint(location_bp, url_prefix='/location')
```

---

## Step 4: Configure Web Dashboard (React)

### 4.1 Install Google Maps React
```bash
cd smartserve-frontend
npm install @react-google-maps/api
```

### 4.2 Add API Key to Environment
Create `.env.local`:

```env
VITE_GOOGLE_MAPS_API_KEY=AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX
```

### 4.3 Create Customer Tracking Component
Create `smartserve-frontend/src/components/CustomerLocationMap.jsx`:

```javascript
import React, { useState, useEffect } from 'react';
import { GoogleMap, LoadScript, Marker } from '@react-google-maps/api';
import api from '../utils/api';

const CustomerLocationMap = ({ reservationId, customerId }) => {
  const [location, setLocation] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLocation();
    
    // Poll for updates every 5 seconds
    const interval = setInterval(fetchLocation, 5000);
    
    return () => clearInterval(interval);
  }, [reservationId]);

  const fetchLocation = async () => {
    try {
      const response = await api.get(`/location/reservation/${reservationId}`);
      if (response.data.success) {
        setLocation(response.data.location);
      }
    } catch (error) {
      console.error('Error fetching location:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div>Loading map...</div>;
  }

  if (!location) {
    return <div>Customer location not available</div>;
  }

  const center = {
    lat: location.latitude,
    lng: location.longitude
  };

  return (
    <LoadScript googleMapsApiKey={import.meta.env.VITE_GOOGLE_MAPS_API_KEY}>
      <GoogleMap
        mapContainerStyle={{ width: '100%', height: '400px' }}
        center={center}
        zoom={15}
      >
        <Marker 
          position={center}
          title="Customer Location"
          icon={{
            url: 'http://maps.google.com/mapfiles/ms/icons/blue-dot.png'
          }}
        />
      </GoogleMap>
      
      <div style={{ marginTop: '10px', fontSize: '12px', color: '#666' }}>
        Last updated: {new Date(location.updatedAt).toLocaleTimeString()}
        <br />
        Accuracy: ±{Math.round(location.accuracy)}m
      </div>
    </LoadScript>
  );
};

export default CustomerLocationMap;
```

### 4.4 Add to Reservations Page
Update `smartserve-frontend/src/pages/OwnerReservations.jsx`:

```javascript
import CustomerLocationMap from '../components/CustomerLocationMap';

// In the reservation details modal/section
{selectedReservation && selectedReservation.status === 'confirmed' && (
  <div className="location-section">
    <h3>Customer Location</h3>
    <CustomerLocationMap 
      reservationId={selectedReservation.id}
      customerId={selectedReservation.customerId}
    />
  </div>
)}
```

---

## Step 5: Testing

### 5.1 Test Mobile App
1. Create a reservation
2. Owner accepts it
3. Customer pays
4. In confirmed reservations, tap "Share Location"
5. Grant location permissions
6. Check console logs for location updates

### 5.2 Test Web Dashboard
1. Login as restaurant owner
2. Go to Confirmed Reservations
3. Click on a reservation with active tracking
4. You should see the customer's location on the map
5. Map updates every 5 seconds

### 5.3 Test Real-Time Updates
1. Move your phone while tracking is active
2. Watch the web dashboard update
3. Check Firebase database for location data

---

## Firebase Database Structure

```
locations/
  ├── users/
  │   └── {userId}/
  │       ├── latitude: 14.5995
  │       ├── longitude: 120.9842
  │       ├── accuracy: 10
  │       ├── timestamp: 1234567890
  │       ├── reservationId: "abc123"
  │       └── updatedAt: "2025-12-07T..."
  │
  └── reservations/
      └── {reservationId}/
          ├── userId: "user123"
          ├── latitude: 14.5995
          ├── longitude: 120.9842
          ├── accuracy: 10
          ├── timestamp: 1234567890
          └── updatedAt: "2025-12-07T..."
```

---

## Security Considerations

### 1. Privacy
- Only track when customer explicitly enables it
- Stop tracking when reservation is completed
- Delete location data after 24 hours

### 2. API Key Security
- Restrict API key to specific domains/apps
- Use environment variables
- Never commit API keys to git

### 3. Backend Validation
- Verify user owns the reservation
- Check reservation is confirmed before allowing tracking
- Rate limit location updates

---

## Troubleshooting

### Location Not Updating
- Check location permissions
- Verify API key is correct
- Check Firebase rules allow writes
- Check network connectivity

### Map Not Loading
- Verify Google Maps API is enabled
- Check API key restrictions
- Check browser console for errors
- Ensure billing is enabled on Google Cloud

### High Battery Usage
- Increase timeInterval (currently 5000ms)
- Reduce accuracy level
- Stop tracking when app is backgrounded

---

## Cost Estimation

### Google Maps API Pricing
- Maps JavaScript API: $7 per 1,000 loads
- Geolocation API: $5 per 1,000 requests
- First $200/month is FREE

### Example Monthly Cost
- 100 reservations/day with tracking
- 30 days = 3,000 reservations
- Average 10 minutes tracking = 120 location updates
- Total: 360,000 API calls
- Cost: ~$0 (within free tier)

---

## Next Steps

1. ✅ Get Google Maps API key
2. ✅ Configure mobile app
3. ✅ Set up backend endpoints
4. ✅ Add map to web dashboard
5. ✅ Test end-to-end
6. 🔄 Add geofencing (notify when customer arrives)
7. 🔄 Add ETA calculation
8. 🔄 Add route display

---

## Support Links

- Google Cloud Console: https://console.cloud.google.com/
- Google Maps Platform: https://developers.google.com/maps
- Expo Location Docs: https://docs.expo.dev/versions/latest/sdk/location/
- React Google Maps: https://react-google-maps-api-docs.netlify.app/

---

Your real-time location tracking system is ready! 🎉
