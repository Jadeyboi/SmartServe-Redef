# Authentication Troubleshooting Guide

## 401 UNAUTHORIZED Error

### Common Causes

1. **No Token in localStorage**
   - User not logged in
   - Token was cleared
   - Wrong storage key

2. **Invalid Token**
   - Token expired
   - Token format incorrect
   - Token from different environment

3. **Backend Not Accepting Token**
   - Backend expects different format
   - Backend JWT secret mismatch
   - CORS issues

## Quick Fixes

### 1. Check Token in Browser Console

```javascript
// Open browser console (F12) and run:
console.log('access_token:', localStorage.getItem('access_token'));
console.log('staffIdToken:', localStorage.getItem('staffIdToken'));
console.log('idToken:', localStorage.getItem('idToken'));
console.log('currentStaff:', localStorage.getItem('currentStaff'));
console.log('restaurantID:', localStorage.getItem('restaurantID'));
```

### 2. Check Token Format

Valid JWT token should look like:
```
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiIxMjMiLCJyb2xlIjoic3RhZmYifQ.signature
```

Three parts separated by dots (`.`)

### 3. Verify Backend is Running

```bash
# Check if backend is running
curl http://127.0.0.1:5050/health

# Test authentication endpoint
curl -H "Authorization: Bearer YOUR_TOKEN" \
     http://127.0.0.1:5050/reservations/RESTAURANT_ID/confirmed
```

### 4. Login Again

If token is missing or invalid:
1. Logout completely
2. Clear browser cache/localStorage
3. Login again
4. Check if token is saved

```javascript
// Clear all auth data
localStorage.clear();
// Then login again
```

## Debug Steps

### Step 1: Click "Debug Auth" Button

The CustomerTracking page now has a "Debug Auth" button in the top-right corner.

Click it to see:
- Token status (Found/Missing)
- Restaurant ID status
- Current staff info

### Step 2: Check Console Logs

Open browser console (F12) and look for:
```
=== Authentication Debug ===
Token exists: true/false
Token preview: eyJhbGci...
Restaurant ID: xxx-xxx-xxx
Current Staff: { ... }
========================
```

### Step 3: Check Network Tab

1. Open browser DevTools (F12)
2. Go to Network tab
3. Refresh page
4. Look for the failed request
5. Click on it
6. Check:
   - Request Headers (Authorization header present?)
   - Response (what error message?)

### Step 4: Verify Token with Backend

```bash
# Decode JWT token (without verification)
# Go to https://jwt.io and paste your token

# Or use command line:
echo "YOUR_TOKEN" | cut -d'.' -f2 | base64 -d | jq
```

Check:
- `exp` (expiration) - is it in the past?
- `userId` - does it match your user?
- `role` - is it 'staff' or 'admin'?

## Solutions

### Solution 1: Token Expired

**Symptom:** Token exists but 401 error

**Fix:**
```javascript
// Logout and login again
localStorage.clear();
// Navigate to login page
window.location.href = '/login';
```

### Solution 2: Wrong Token Key

**Symptom:** Token saved under different key

**Fix:** Update CustomerTracking.jsx to check your specific key:
```javascript
const token = localStorage.getItem('YOUR_TOKEN_KEY');
```

### Solution 3: Backend JWT Secret Mismatch

**Symptom:** Token valid but backend rejects it

**Fix:** Ensure backend and frontend use same JWT secret

**Backend (Python/Flask):**
```python
# Check JWT_SECRET in .env or config
JWT_SECRET = os.getenv('JWT_SECRET', 'your-secret-key')
```

**Frontend:** Token should be generated with same secret

### Solution 4: CORS Issues

**Symptom:** Request blocked by CORS

**Fix:** Update backend CORS settings:
```python
# In Flask
from flask_cors import CORS
CORS(app, origins=['http://localhost:5173'], supports_credentials=True)
```

### Solution 5: Missing Restaurant ID

**Symptom:** Token valid but no restaurant ID

**Fix:** Ensure staff user has restaurant assigned:
```javascript
// Check currentStaff object
const currentStaff = JSON.parse(localStorage.getItem('currentStaff'));
console.log('Restaurant ID:', currentStaff.restaurantID);

// If missing, update after login:
localStorage.setItem('currentStaff', JSON.stringify({
  ...staffData,
  restaurantID: 'your-restaurant-id'
}));
```

## Testing Authentication

### Test 1: Manual Token Test

```javascript
// In browser console
const token = localStorage.getItem('access_token');
const restaurantID = 'YOUR_RESTAURANT_ID';

fetch(`http://127.0.0.1:5050/reservations/${restaurantID}/confirmed`, {
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  }
})
.then(res => res.json())
.then(data => console.log('Success:', data))
.catch(err => console.error('Error:', err));
```

### Test 2: Check Token Expiration

```javascript
// Decode token payload
function decodeToken(token) {
  const payload = token.split('.')[1];
  const decoded = JSON.parse(atob(payload));
  console.log('Token payload:', decoded);
  console.log('Expires:', new Date(decoded.exp * 1000));
  console.log('Is expired:', decoded.exp * 1000 < Date.now());
  return decoded;
}

const token = localStorage.getItem('access_token');
if (token) decodeToken(token);
```

### Test 3: Verify Backend Endpoint

```bash
# Test with curl
curl -v \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  http://127.0.0.1:5050/reservations/RESTAURANT_ID/confirmed
```

## Common Error Messages

### "No valid authentication token found"
- **Cause:** Token missing from localStorage
- **Fix:** Login again

### "Restaurant ID not found"
- **Cause:** currentStaff object missing restaurantID
- **Fix:** Ensure staff user has restaurant assigned

### "Authentication failed. Your session may have expired"
- **Cause:** Token expired or invalid
- **Fix:** Login again

### "Failed to fetch reservations"
- **Cause:** Network error or backend down
- **Fix:** Check backend is running

## Prevention

### 1. Token Refresh

Implement token refresh before expiration:
```javascript
// Check token expiration
function isTokenExpired(token) {
  const payload = JSON.parse(atob(token.split('.')[1]));
  return payload.exp * 1000 < Date.now();
}

// Refresh if needed
if (isTokenExpired(token)) {
  await refreshToken();
}
```

### 2. Automatic Logout

Logout when token expires:
```javascript
setInterval(() => {
  const token = localStorage.getItem('access_token');
  if (token && isTokenExpired(token)) {
    alert('Session expired. Please login again.');
    localStorage.clear();
    window.location.href = '/login';
  }
}, 60000); // Check every minute
```

### 3. Better Error Handling

```javascript
async function fetchWithAuth(url) {
  const token = localStorage.getItem('access_token');
  
  if (!token) {
    throw new Error('Not authenticated');
  }
  
  const response = await fetch(url, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  
  if (response.status === 401) {
    localStorage.clear();
    window.location.href = '/login';
    throw new Error('Session expired');
  }
  
  return response;
}
```

## Still Having Issues?

1. Check backend logs for detailed error
2. Verify database has correct user/staff data
3. Test with Postman/curl to isolate frontend issues
4. Check browser console for JavaScript errors
5. Try different browser (clear cache)
6. Check if backend authentication middleware is working

## Contact Support

If none of these solutions work:
1. Export browser console logs
2. Export network tab (HAR file)
3. Note exact error message
4. Contact: support@yourdomain.com
