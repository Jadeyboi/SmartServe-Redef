# Mobile App IP Address Update - COMPLETE ✅

## Problem Fixed
Your computer's IP address changed from **192.168.1.7** to **192.168.1.12**, causing "Network request failed" errors on the mobile app.

## Changes Made

### 1. Updated Mobile App Configuration
**File**: `c:\Users\Jade\Desktop\new\smartserve-mobile-v2\config.js`

**Changed**:
```javascript
// OLD
export const API_BASE_URL = "http://192.168.1.7:5050";

// NEW
export const API_BASE_URL = "http://192.168.1.12:5050";
```

## Backend Endpoints Verified ✅

The backend has all necessary location tracking endpoints:

1. **Update Location**: `POST /tracking/location/update`
   - Used by mobile app to send location updates
   - Calculates distance to restaurant
   - Determines proximity status (arrived/nearby/approaching/far)
   - Estimates arrival time

2. **Get Location**: `GET /tracking/location/{reservation_id}`
   - Get customer location for a specific reservation

3. **Get Tracked Customers**: `GET /tracking/location/restaurant/{restaurant_id}`
   - Get all customers being tracked for a restaurant
   - Used by web admin to display on map

## How Location Tracking Works

### Mobile App Flow:
1. Customer confirms reservation
2. Goes to "Share Location" screen
3. Taps "Start Sharing Location"
4. App requests location permissions
5. Gets current location using Expo Location
6. Sends location to backend every 30 seconds via `/tracking/location/update`
7. Backend calculates distance and proximity status
8. Updates Firebase with location data

### Backend Processing:
- Receives location from mobile app
- Verifies reservation is confirmed
- Gets restaurant coordinates
- Calculates distance using Haversine formula
- Determines proximity status:
  - **arrived**: < 500m
  - **nearby**: < 2km
  - **approaching**: < 5km
  - **far**: > 5km
- Estimates arrival time (assumes 30 km/h average speed)
- Stores in Firebase under `customer_locations/{reservationID}`

### Web Admin View:
- Fetches tracked customers from `/tracking/location/restaurant/{restaurant_id}`
- Displays on Leaflet map with markers
- Shows distance, ETA, and proximity status
- Updates in real-time

## Testing Steps

### 1. Restart Mobile App
Since you changed the config file, you need to restart the Expo app:

```bash
# In the mobile app terminal, press 'r' to reload
# Or shake your device and tap "Reload"
```

### 2. Test Login
1. Open the mobile app
2. Try logging in
3. Should now connect successfully to `http://192.168.1.12:5050`

### 3. Test Location Tracking
1. Make sure you have a confirmed reservation
2. Go to the reservation details
3. Tap "Share Location" or navigate to location tracking screen
4. Grant location permissions when prompted
5. Tap "Start Sharing Location"
6. Should see:
   - ✅ "Location sharing started" message
   - Current coordinates displayed
   - "Updates every 30 seconds" note

### 4. Verify on Web Admin
1. Open web admin at `http://localhost:5173`
2. Login as restaurant owner/staff
3. Go to "Customer Tracking" or "Live Tracking" page
4. Should see the customer's location on the map
5. Marker should show:
   - Customer name
   - Distance from restaurant
   - Proximity status
   - Estimated arrival time

## Servers Running

Make sure all servers are running:

1. **Flask API** (port 5050):
   ```bash
   cd c:\Users\Jade\Desktop\new\smartserve-backend
   python main.py
   ```

2. **Socket.IO Server** (port 3001) - Optional for real-time updates:
   ```bash
   cd c:\Users\Jade\Desktop\new\smartserve-backend\socket-server
   node index.js
   ```

3. **Web Frontend** (port 5173):
   ```bash
   cd c:\Users\Jade\Desktop\new\smartserve-frontend
   npm run dev
   ```

4. **Mobile App** (Expo):
   ```bash
   cd c:\Users\Jade\Desktop\new\smartserve-mobile-v2
   npx expo start
   ```

## Troubleshooting

### If mobile app still shows "Network request failed":

1. **Verify IP address**:
   ```bash
   ipconfig
   ```
   Look for "IPv4 Address" under your active network adapter
   Should be `192.168.1.12`

2. **Check firewall**: Make sure Windows Firewall allows connections on port 5050

3. **Restart Expo**: 
   - Stop Expo (Ctrl+C)
   - Clear cache: `npx expo start -c`

4. **Check Flask server**: Should show `Server running on http://0.0.0.0:5050`

### If location tracking doesn't work:

1. **Check permissions**: Make sure location permissions are granted on your phone
2. **Check reservation**: Must be a confirmed reservation
3. **Check restaurant coordinates**: Restaurant must have latitude/longitude set
4. **Check backend logs**: Look for errors in Flask terminal

## Next Steps

Once the mobile app connects successfully:

1. Test the complete flow: login → make reservation → share location
2. Verify location appears on web admin map
3. Test stopping location sharing
4. Test with multiple customers (if possible)

## Files Modified

- `c:\Users\Jade\Desktop\new\smartserve-mobile-v2\config.js` - Updated API_BASE_URL

## Files Verified (No Changes Needed)

- `smartserve-backend/app/routes/Location.py` - Routes are correct
- `smartserve-backend/app/controllers/LocationController.py` - Logic is correct
- `smartserve-backend/main.py` - Blueprint registered with `/tracking` prefix
- `smartserve-mobile-v2\utils\locationTracking.js` - Uses API_BASE_URL from config
- `smartserve-mobile-v2\screens\LocationTrackingScreen.js` - UI is correct

---

**Status**: ✅ READY TO TEST

The mobile app should now connect to your backend successfully!
