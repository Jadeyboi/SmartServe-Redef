# ✅ API URLs Updated

**Date:** December 8, 2025  
**Network IP:** 192.168.1.5:5050

---

## 📱 Mobile App - UPDATED ✅

**File:** `smartserve-mobile/config.js`

**Changed from:**
```javascript
export const API_BASE_URL = "http://10.0.2.2:5050";
```

**Changed to:**
```javascript
export const API_BASE_URL = "http://192.168.1.5:5050";
```

**Status:** ✅ Updated for physical device testing

---

## 🌐 Frontend - UPDATED ✅

**File:** `smartserve-frontend/src/pages/CustomerTracking.jsx`

### Line 28 - Fetch Active Reservations
**Changed from:**
```javascript
const response = await fetch('http://localhost:5050/reservations/confirmed', {
```

**Changed to:**
```javascript
const response = await fetch('http://192.168.1.5:5050/reservations/confirmed', {
```

### Line 51 - Fetch Customer Location
**Changed from:**
```javascript
const response = await fetch(
  `http://localhost:5050/location/reservation/${selectedReservation.reservationID}`,
```

**Changed to:**
```javascript
const response = await fetch(
  `http://192.168.1.5:5050/location/reservation/${selectedReservation.reservationID}`,
```

**Status:** ✅ Both API calls updated

---

## 🎯 Location Tracking Endpoints

Your location tracking API is now accessible at:

### Mobile App Endpoints
- `POST http://192.168.1.5:5050/location/update`
- `GET http://192.168.1.5:5050/location/reservation/<id>`
- `GET http://192.168.1.5:5050/location/customer/<id>`
- `GET http://192.168.1.5:5050/location/active`
- `POST http://192.168.1.5:5050/location/stop/<id>`

### Frontend Endpoints
- `GET http://192.168.1.5:5050/reservations/confirmed`
- `GET http://192.168.1.5:5050/location/reservation/<id>`

---

## 🧪 Testing

### Test Backend Connection

**From your computer:**
```bash
curl http://192.168.1.5:5050/health
```

**From mobile device browser:**
```
http://192.168.1.5:5050/health
```

Both should return:
```json
{
  "ai_status": "AI Controller: OK",
  "message": "SmartServe API is running!",
  "status": "running"
}
```

### Test Location Endpoints

**Check active tracking:**
```bash
curl http://192.168.1.5:5050/location/active
```

---

## 📋 Next Steps

### 1. Restart Mobile App
```bash
cd smartserve-mobile
npx expo start
```

Scan QR code with your physical device.

### 2. Start Frontend
```bash
cd smartserve-frontend
npm run dev
```

Open in browser: `http://localhost:3000` (or your frontend port)

### 3. Test Location Tracking Flow

**Mobile App:**
1. Login as customer
2. Create a reservation
3. Admin accepts it
4. Customer pays
5. Tap "Share Location" button
6. Grant location permissions

**Web Dashboard:**
1. Login as admin/staff/chef
2. Navigate to tracking page
3. Select the reservation
4. See customer location on map
5. Watch it update in real-time

---

## 🔧 Troubleshooting

### Mobile App Can't Connect
- ✅ Check both devices are on same WiFi network
- ✅ Check firewall allows port 5050
- ✅ Verify backend is running: `python main.py`
- ✅ Test from mobile browser: `http://192.168.1.5:5050/health`

### Frontend Can't Connect
- ✅ Check backend is running
- ✅ Check CORS is enabled (it is)
- ✅ Check browser console for errors
- ✅ Verify API URL is correct

### Location Not Updating
- ✅ Customer must enable location sharing
- ✅ Check GPS permissions granted
- ✅ Verify backend location routes are registered
- ✅ Check Firebase connection

---

## 🌐 Network Information

**Your Computer IP:** 192.168.1.5  
**Backend Port:** 5050  
**Full Backend URL:** http://192.168.1.5:5050

**To find your IP again:**
```bash
ipconfig
```
Look for "IPv4 Address" under your active network adapter.

---

## 📱 Device Compatibility

### Mobile App
- ✅ Physical Android device
- ✅ Physical iOS device
- ❌ Android emulator (use 10.0.2.2 instead)
- ❌ iOS simulator (use localhost instead)

### Frontend
- ✅ Any browser on same network
- ✅ Desktop/laptop
- ✅ Tablet
- ✅ Mobile browser

---

## 🔒 Security Notes

**Development Mode:**
- Backend running on all interfaces (0.0.0.0)
- CORS enabled for all origins
- Debug mode enabled

**For Production:**
- Use HTTPS
- Restrict CORS to specific domains
- Disable debug mode
- Use environment variables for sensitive data

---

## ✅ Summary

**Mobile App:** ✅ Updated to use 192.168.1.5:5050  
**Frontend:** ✅ Updated to use 192.168.1.5:5050  
**Backend:** ✅ Running on 192.168.1.5:5050  
**Location Tracking:** ✅ Ready to test

**You're all set!** Start testing the location tracking feature! 🎉

---

## 📞 Quick Reference

**Backend Status:**
```bash
curl http://192.168.1.5:5050/health
```

**Active Tracking:**
```bash
curl http://192.168.1.5:5050/location/active
```

**Start Mobile App:**
```bash
cd smartserve-mobile
npx expo start
```

**Start Frontend:**
```bash
cd smartserve-frontend
npm run dev
```

**Start Backend:**
```bash
cd smartserve-backend
python main.py
```

---

**Everything is configured and ready to go!** 🚀
