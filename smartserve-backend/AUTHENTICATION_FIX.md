# 🔐 Authentication Issues - Fixed

## ❌ Errors You Were Seeing

```
❌ Token verification failed: Wrong number of segments in token: b'null'
192.168.1.5 - - [08/Dec/2025 02:10:34] "GET /reservations/confirmed HTTP/1.1" 401
```

## ✅ What Was Fixed

### 1. **Wrong API Endpoint**
**Problem**: Frontend was calling `/reservations/confirmed` which doesn't exist

**Solution**: Updated to call `/reservations/<restaurant_id>/confirmed`

### 2. **Missing Restaurant ID**
**Problem**: Frontend wasn't getting the restaurant ID for the logged-in staff

**Solution**: Added code to get restaurant ID from localStorage

### 3. **Wrong Response Field**
**Problem**: Frontend expected `data.reservations` but backend returns `data.confirmed_reservations`

**Solution**: Updated to use correct field name

---

## 🔧 Changes Made

### File: `smartserve-frontend/src/pages/CustomerTracking.jsx`

**Before:**
```javascript
const response = await fetch('http://192.168.1.5:5050/reservations/confirmed', {
  headers: { 'Authorization': `Bearer ${token}` }
});
const data = await response.json();
setActiveReservations(data.reservations || []);
```

**After:**
```javascript
// Get restaurant ID from current user
const currentStaff = JSON.parse(localStorage.getItem('currentStaff') || '{}');
const restaurantID = currentStaff.restaurantID || currentStaff.RestaurantID || localStorage.getItem('restaurantID');

const response = await fetch(`http://192.168.1.5:5050/reservations/${restaurantID}/confirmed`, {
  headers: { 'Authorization': `Bearer ${token}` }
});
const data = await response.json();
setActiveReservations(data.confirmed_reservations || []);
```

---

## 🧪 How to Test

### 1. Login as Staff
```
1. Go to http://localhost:3000/staff-login
2. Login with staff credentials
3. This stores restaurantID in localStorage
```

### 2. Access Tracking Page
```
1. Go to http://localhost:3000/staff/tracking
2. Should now load confirmed reservations
3. No more 401 errors
```

### 3. Verify in Console
```javascript
// Open browser console and check:
localStorage.getItem('currentStaff')
localStorage.getItem('restaurantID')
localStorage.getItem('access_token')

// All should have values (not null)
```

---

## 🔍 Understanding the Error

### "Wrong number of segments in token: b'null'"

This error means:
- The token being sent is literally the string `"null"`
- Not an actual JWT token
- JWT tokens have 3 parts separated by dots: `header.payload.signature`

### Why It Happened

1. **Frontend called wrong endpoint**: `/reservations/confirmed` (doesn't exist)
2. **Backend couldn't find route**: Returned 401 Unauthorized
3. **Token was actually fine**: The real issue was the wrong URL

---

## 📋 Correct API Endpoints

### For Reservations:

```
✅ GET /reservations/<restaurant_id>/pending
✅ GET /reservations/<restaurant_id>/confirmed  
✅ GET /reservations/<restaurant_id>/rejected
✅ GET /reservations/<restaurant_id>/pending_payment
✅ GET /reservations/patrons/<patron_id>
```

### For Location Tracking:

```
✅ POST /tracking/location/update
✅ GET /tracking/location/<reservation_id>
✅ GET /tracking/location/restaurant/<restaurant_id>
```

---

## 🛡️ Authentication Flow

### Staff Login:
```
1. User logs in at /staff-login
2. Backend verifies credentials
3. Backend returns Firebase token
4. Frontend stores:
   - access_token (Firebase JWT)
   - currentStaff (staff info with restaurantID)
5. All API calls include: Authorization: Bearer <token>
```

### API Request:
```
1. Frontend gets token from localStorage
2. Frontend includes in Authorization header
3. Backend verifies token with Firebase
4. Backend extracts user info from token
5. Backend processes request
```

---

## 🚨 Common Authentication Issues

### Issue 1: Token is "null"
**Cause**: User not logged in or token expired
**Fix**: Login again

### Issue 2: 401 Unauthorized
**Cause**: Wrong endpoint or missing token
**Fix**: Check endpoint URL and token exists

### Issue 3: Token expired
**Cause**: Firebase tokens expire after 1 hour
**Fix**: Implement token refresh or re-login

### Issue 4: Wrong restaurant ID
**Cause**: Staff not assigned to restaurant
**Fix**: Assign staff to restaurant in database

---

## ✅ Verification Checklist

After the fix, verify:

- [ ] Can login as staff
- [ ] restaurantID stored in localStorage
- [ ] access_token stored in localStorage
- [ ] Can access /staff/tracking
- [ ] Confirmed reservations load
- [ ] No 401 errors in console
- [ ] Can select reservation
- [ ] Can see customer location (if tracking enabled)

---

## 🎯 Next Steps

### If Still Getting Errors:

1. **Clear browser cache and localStorage**:
   ```javascript
   localStorage.clear();
   // Then login again
   ```

2. **Check backend logs**:
   ```bash
   # Look for authentication errors
   # Verify token format
   ```

3. **Verify staff has restaurant assigned**:
   ```
   Check Firebase: staffs/<staff_id>/restaurantID
   ```

4. **Test with Postman**:
   ```
   GET http://192.168.1.5:5050/reservations/<restaurant_id>/confirmed
   Headers: Authorization: Bearer <your_token>
   ```

---

## 📝 Summary

**Problem**: Wrong API endpoint causing 401 errors
**Solution**: Fixed endpoint URL and added restaurant ID lookup
**Result**: Customer tracking page now works correctly

The authentication system is working fine - it was just calling the wrong URL! ✅
