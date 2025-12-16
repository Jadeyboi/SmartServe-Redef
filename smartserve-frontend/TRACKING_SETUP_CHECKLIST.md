# 📋 Customer Location Tracking - Setup Checklist

Use this checklist to quickly set up the customer location tracking system.

---

## ✅ Prerequisites

- [ ] Google Maps API Key obtained: `AIzaSyBIuu6g8BuNkS5_XSj3NbVI9hCgnjiKnkw`
- [ ] Firebase project set up
- [ ] Firebase credentials file exists
- [ ] Mobile app has location permissions configured
- [ ] Backend server is running
- [ ] Frontend development server is running

---

## 📱 Mobile App Setup (Already Done ✅)

- [x] Location service created (`services/LocationService.js`)
- [x] Config updated with Google Maps API key
- [x] Location toggle button added to ReservationPage
- [x] Permissions configured in app.json
- [x] Location updates working

**Status: Complete** ✅

---

## 🖥️ Backend Setup

### 1. Install Dependencies
```bash
cd smartserve-backend
pip install firebase-admin flask flask-cors
```

- [ ] Dependencies installed

### 2. Create Required Files
- [ ] `app/routes/Location.py` created
- [ ] `app/controllers/LocationController.py` created
- [ ] `app/utils/firebase_required.py` created
- [ ] `app/firebase.py` created

**All files are already created!** ✅

### 3. Register Routes
Update `main.py`:

```python
from app.routes.Location import location_bp
from app.firebase import initialize_firebase

# Initialize Firebase
initialize_firebase()

# Register blueprint
app.register_blueprint(location_bp, url_prefix='/location')
```

- [ ] Routes registered in main.py
- [ ] Firebase initialized

### 4. Test Backend
```bash
python main.py
```

Check for:
- [ ] "✅ Firebase initialized successfully"
- [ ] Server running on port 5050
- [ ] No errors in console

### 5. Test Endpoints
```bash
# Test with curl or Postman
curl http://localhost:5050/location/active \
  -H "Authorization: Bearer YOUR_TOKEN"
```

- [ ] Endpoints responding
- [ ] Authentication working

---

## 🌐 Frontend Setup

### 1. Install Dependencies
```bash
cd smartserve-frontend
npm install @react-google-maps/api
```

- [ ] Dependencies installed

### 2. Configure Environment
Create `.env.local`:

```env
VITE_GOOGLE_MAPS_API_KEY=AIzaSyBIuu6g8BuNkS5_XSj3NbVI9hCgnjiKnkw
```

- [ ] Environment file created
- [ ] API key added

### 3. Copy Component Files
Files already created:
- [x] `src/pages/CustomerTracking.jsx`
- [x] `src/pages/CustomerTracking.css`

- [ ] Files exist in correct location

### 4. Add Routes
Update your routing file (e.g., `App.jsx`):

```javascript
import CustomerTracking from './pages/CustomerTracking';

// Add routes
<Route path="/admin/tracking" element={<CustomerTracking />} />
<Route path="/staff/tracking" element={<CustomerTracking />} />
<Route path="/chef/tracking" element={<CustomerTracking />} />
```

- [ ] Routes added to App.jsx
- [ ] Import statement added

### 5. Add Navigation Links
Update navigation menus:

```javascript
<Link to="/admin/tracking">📍 Track Customers</Link>
<Link to="/staff/tracking">📍 Track Customers</Link>
<Link to="/chef/tracking">📍 Track Customers</Link>
```

- [ ] Admin navigation updated
- [ ] Staff navigation updated
- [ ] Chef navigation updated

### 6. Update API URLs (if needed)
If not using localhost, update in `CustomerTracking.jsx`:

Line 28:
```javascript
const response = await fetch('http://YOUR_IP:5050/reservations/confirmed', {
```

Line 51:
```javascript
const response = await fetch(`http://YOUR_IP:5050/location/reservation/${...}`, {
```

- [ ] API URLs updated (if needed)

---

## 🧪 Testing

### Test 1: Mobile Location Sharing
1. [ ] Open mobile app
2. [ ] Create a reservation
3. [ ] Admin accepts reservation
4. [ ] Customer pays
5. [ ] Tap "Share Location" button
6. [ ] Grant location permissions
7. [ ] See "Stop Sharing Location" button
8. [ ] Check console for location updates

### Test 2: Web Dashboard Tracking
1. [ ] Open web dashboard
2. [ ] Login as admin/staff/chef
3. [ ] Navigate to tracking page
4. [ ] See list of active reservations
5. [ ] Click on a reservation
6. [ ] See customer location on map
7. [ ] Verify map updates every 5 seconds

### Test 3: Proximity Alerts
1. [ ] Have customer move closer to restaurant
2. [ ] When within 500m, verify:
   - [ ] Red alert banner appears
   - [ ] Sound notification plays
   - [ ] Browser notification shows
   - [ ] Distance indicator turns red

### Test 4: Distance Calculation
1. [ ] Check distance display
2. [ ] Verify distance updates as customer moves
3. [ ] Check status indicators:
   - [ ] 🚨 Arriving Now (0-100m)
   - [ ] ⚠️ Very Close (100-500m)
   - [ ] 📍 Nearby (500-1000m)
   - [ ] 🚗 On the way (1-3km)
   - [ ] 🗺️ Far away (3km+)

### Test 5: Multiple Customers
1. [ ] Create multiple reservations
2. [ ] Enable tracking on multiple devices
3. [ ] Switch between reservations in dashboard
4. [ ] Verify each shows correct location

---

## 🔧 Configuration

### Customize Alert Distance
In `CustomerTracking.jsx`, line 15:

```javascript
const PROXIMITY_THRESHOLD = 500; // Change this value
```

- [ ] Alert distance configured

### Customize Update Frequency
In `CustomerTracking.jsx`:

```javascript
// Line 19 - Reservations refresh
setInterval(fetchActiveReservations, 10000); // 10 seconds

// Line 26 - Location updates
setInterval(fetchCustomerLocation, 5000); // 5 seconds
```

- [ ] Update frequency configured

### Enable Browser Notifications
1. [ ] Visit tracking page
2. [ ] Allow notifications when prompted
3. [ ] Test notification appears

---

## 🔒 Security

### Backend Security
- [ ] Firebase authentication enabled
- [ ] Token validation working
- [ ] Coordinate validation in place
- [ ] Rate limiting configured (optional)

### Frontend Security
- [ ] User role verification
- [ ] Authentication token required
- [ ] HTTPS enabled (production)

### Privacy
- [ ] Customer can stop tracking anytime
- [ ] Location data auto-deleted after 24 hours
- [ ] Only active reservations tracked
- [ ] No historical location stored

---

## 📊 Monitoring

### Check Firebase Database
1. [ ] Open Firebase Console
2. [ ] Navigate to Realtime Database
3. [ ] Check `locations/` node exists
4. [ ] Verify location data structure:
   ```
   locations/
   ├── users/
   ├── reservations/
   └── active/
   ```

### Check Backend Logs
- [ ] Location updates logged
- [ ] No errors in console
- [ ] Firebase connection successful

### Check Frontend Console
- [ ] No JavaScript errors
- [ ] API calls successful
- [ ] Map loading correctly
- [ ] Location updates visible

---

## 🚀 Deployment

### Backend Deployment
- [ ] Environment variables set
- [ ] Production Firebase credentials
- [ ] HTTPS enabled
- [ ] CORS configured
- [ ] Server running on production

### Frontend Deployment
- [ ] Environment variables set
- [ ] Production API URLs
- [ ] Build successful
- [ ] Deployed to hosting
- [ ] HTTPS enabled

---

## 📚 Documentation

### Files to Review
- [ ] `LOCATION_TRACKING_COMPLETE_GUIDE.md` - Complete overview
- [ ] `smartserve-frontend/CUSTOMER_TRACKING_SETUP.md` - Frontend setup
- [ ] `smartserve-backend/LOCATION_TRACKING_BACKEND_SETUP.md` - Backend setup
- [ ] `smartserve-frontend/REALTIME_LOCATION_TRACKING_GUIDE.md` - Original guide
- [ ] `smartserve-frontend/INTEGRATION_EXAMPLE.jsx` - Integration examples

---

## ✨ Final Checks

### Functionality
- [ ] Customer can enable/disable tracking
- [ ] Location updates in real-time
- [ ] Map displays correctly
- [ ] Distance calculation accurate
- [ ] Alerts trigger at correct distance
- [ ] Multiple customers can be tracked
- [ ] Works on mobile and desktop

### Performance
- [ ] Map loads quickly
- [ ] Updates don't lag
- [ ] No memory leaks
- [ ] Battery usage acceptable
- [ ] Network usage reasonable

### User Experience
- [ ] UI is intuitive
- [ ] Alerts are noticeable but not annoying
- [ ] Map is easy to read
- [ ] Distance indicators clear
- [ ] Navigation is smooth

---

## 🎉 Launch Checklist

- [ ] All tests passing
- [ ] Documentation complete
- [ ] Team trained on features
- [ ] Privacy policy updated
- [ ] Terms of service updated
- [ ] Customer notification added
- [ ] Staff instructions provided
- [ ] Backup plan in place

---

## 📞 Support

### If Something Doesn't Work

1. **Check the guides:**
   - Complete guide: `LOCATION_TRACKING_COMPLETE_GUIDE.md`
   - Frontend: `CUSTOMER_TRACKING_SETUP.md`
   - Backend: `LOCATION_TRACKING_BACKEND_SETUP.md`

2. **Check browser console:**
   - Look for JavaScript errors
   - Check network tab for failed requests
   - Verify API responses

3. **Check backend logs:**
   - Look for Python errors
   - Verify Firebase connection
   - Check authentication

4. **Common issues:**
   - Map not loading → Check API key
   - Location not updating → Check permissions
   - Alerts not working → Allow notifications
   - Distance wrong → Verify coordinates

---

## 🎯 Success Criteria

You're done when:

✅ Customer can share location from mobile app
✅ Staff can see customer location on web dashboard
✅ Map updates in real-time
✅ Proximity alerts work correctly
✅ Distance calculation is accurate
✅ System is secure and private
✅ Performance is acceptable
✅ Documentation is complete

---

**Congratulations! Your customer location tracking system is ready!** 🎉

Admin, Chef, and Staff can now monitor customer locations and receive alerts when customers are nearby.
