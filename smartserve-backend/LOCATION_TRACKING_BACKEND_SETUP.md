# Backend Location Tracking Setup

## Overview
This guide will help you set up the backend location tracking endpoints for the SmartServe customer tracking system.

---

## Step 1: Verify Firebase Setup

Make sure you have `firebase_credentials.json` in your backend root directory:

```
smartserve-backend/
├── firebase_credentials.json  ← This file
├── app/
│   ├── routes/
│   │   └── Location.py
│   ├── controllers/
│   │   └── LocationController.py
│   ├── utils/
│   │   └── firebase_required.py
│   └── firebase.py
└── main.py
```

---

## Step 2: Install Required Dependencies

```bash
cd smartserve-backend
pip install firebase-admin flask flask-cors
```

Or add to `requirements.txt`:

```txt
firebase-admin==6.2.0
flask==2.3.0
flask-cors==4.0.0
```

Then install:

```bash
pip install -r requirements.txt
```

---

## Step 3: Register Location Routes

Update your `main.py` or `app/__init__.py`:

```python
from flask import Flask
from flask_cors import CORS
from app.routes.Location import location_bp
from app.firebase import initialize_firebase

app = Flask(__name__)
CORS(app)

# Initialize Firebase
initialize_firebase()

# Register blueprints
app.register_blueprint(location_bp, url_prefix='/location')

# ... other routes ...

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5050, debug=True)
```

---

## Step 4: Create Required Directories

Make sure these directories exist:

```bash
mkdir -p app/routes
mkdir -p app/controllers
mkdir -p app/utils
```

---

## Step 5: Test the Endpoints

### 5.1 Start the Backend

```bash
python main.py
```

You should see:
```
✅ Firebase initialized successfully
 * Running on http://0.0.0.0:5050
```

### 5.2 Test Update Location Endpoint

```bash
curl -X POST http://localhost:5050/location/update \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "userId": "user123",
    "reservationId": "res456",
    "latitude": 14.5995,
    "longitude": 120.9842,
    "accuracy": 10,
    "timestamp": 1234567890
  }'
```

Expected response:
```json
{
  "success": true,
  "message": "Location updated successfully"
}
```

### 5.3 Test Get Location Endpoint

```bash
curl http://localhost:5050/location/reservation/res456 \
  -H "Authorization: Bearer YOUR_TOKEN"
```

Expected response:
```json
{
  "success": true,
  "location": {
    "userId": "user123",
    "reservationId": "res456",
    "latitude": 14.5995,
    "longitude": 120.9842,
    "accuracy": 10,
    "timestamp": 1234567890,
    "updatedAt": "2025-12-08T...",
    "isActive": true
  }
}
```

### 5.4 Test Get Active Tracking

```bash
curl http://localhost:5050/location/active \
  -H "Authorization: Bearer YOUR_TOKEN"
```

Expected response:
```json
{
  "success": true,
  "sessions": [
    {
      "reservationId": "res456",
      "userId": "user123",
      "location": { ... },
      "lastUpdate": "2025-12-08T..."
    }
  ],
  "count": 1
}
```

---

## API Endpoints Reference

### 1. Update Location
**POST** `/location/update`

Updates customer location in real-time.

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Body:**
```json
{
  "userId": "string",
  "reservationId": "string",
  "latitude": number,
  "longitude": number,
  "accuracy": number,
  "timestamp": number
}
```

**Response:**
```json
{
  "success": true,
  "message": "Location updated successfully"
}
```

---

### 2. Get Customer Location
**GET** `/location/customer/<user_id>`

Get location by customer user ID.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "location": {
    "userId": "string",
    "reservationId": "string",
    "latitude": number,
    "longitude": number,
    "accuracy": number,
    "timestamp": number,
    "updatedAt": "ISO date string",
    "isActive": boolean,
    "isStale": boolean (if older than 5 minutes)
  }
}
```

---

### 3. Get Reservation Location
**GET** `/location/reservation/<reservation_id>`

Get location by reservation ID.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "location": {
    "userId": "string",
    "reservationId": "string",
    "latitude": number,
    "longitude": number,
    "accuracy": number,
    "timestamp": number,
    "updatedAt": "ISO date string",
    "isActive": boolean
  }
}
```

---

### 4. Get Active Tracking Sessions
**GET** `/location/active`

Get all currently active tracking sessions.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "sessions": [
    {
      "reservationId": "string",
      "userId": "string",
      "location": { ... },
      "lastUpdate": "ISO date string"
    }
  ],
  "count": number
}
```

---

### 5. Stop Tracking
**POST** `/location/stop/<reservation_id>`

Stop tracking for a specific reservation.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "message": "Tracking stopped successfully"
}
```

---

## Firebase Database Structure

```
locations/
├── users/
│   └── {userId}/
│       ├── userId: "user123"
│       ├── reservationId: "res456"
│       ├── latitude: 14.5995
│       ├── longitude: 120.9842
│       ├── accuracy: 10
│       ├── timestamp: 1234567890
│       ├── updatedAt: "2025-12-08T..."
│       ├── isActive: true
│       └── stoppedAt: "2025-12-08T..." (when stopped)
│
├── reservations/
│   └── {reservationId}/
│       ├── userId: "user123"
│       ├── reservationId: "res456"
│       ├── latitude: 14.5995
│       ├── longitude: 120.9842
│       ├── accuracy: 10
│       ├── timestamp: 1234567890
│       ├── updatedAt: "2025-12-08T..."
│       ├── isActive: true
│       └── stoppedAt: "2025-12-08T..." (when stopped)
│
└── active/
    └── {reservationId}/
        ├── userId: "user123"
        ├── reservationId: "res456"
        └── lastUpdate: "2025-12-08T..."
```

---

## Security Features

### 1. Authentication
All endpoints require Firebase authentication token:

```python
@location_bp.route('/update', methods=['POST'])
@firebase_required  # ← This decorator validates the token
def update_location():
    # ...
```

### 2. Coordinate Validation
Validates latitude and longitude ranges:

```python
if not (-90 <= latitude <= 90) or not (-180 <= longitude <= 180):
    return jsonify({'error': 'Invalid coordinates'}), 400
```

### 3. Stale Data Detection
Marks location data as stale if older than 5 minutes:

```python
if datetime.utcnow() - updated_at > timedelta(minutes=5):
    location['isStale'] = True
```

### 4. Auto Cleanup
Automatically removes tracking sessions older than 10 minutes from active list.

---

## Maintenance Tasks

### Cleanup Old Locations

Add a scheduled task to clean up old location data:

```python
from app.controllers.LocationController import LocationController

# Run daily
def cleanup_task():
    result = LocationController.cleanup_old_locations()
    print(f"Cleaned up {result.get('deleted', 0)} old locations")
```

Using APScheduler:

```python
from apscheduler.schedulers.background import BackgroundScheduler

scheduler = BackgroundScheduler()
scheduler.add_job(cleanup_task, 'interval', hours=24)
scheduler.start()
```

---

## Error Handling

All endpoints return consistent error responses:

```json
{
  "error": "Error message here"
}
```

Common error codes:
- `400` - Bad request (missing fields, invalid data)
- `401` - Unauthorized (invalid or missing token)
- `404` - Not found (no location data)
- `500` - Server error

---

## Performance Optimization

### 1. Database Indexing
Firebase automatically indexes by key, so lookups by `userId` and `reservationId` are fast.

### 2. Caching
Consider caching frequently accessed locations:

```python
from functools import lru_cache
from datetime import datetime, timedelta

@lru_cache(maxsize=100)
def get_cached_location(reservation_id, minute):
    # Cache for 1 minute
    return LocationController.get_reservation_location(reservation_id)

# Use in route:
minute = datetime.utcnow().minute
return get_cached_location(reservation_id, minute)
```

### 3. Rate Limiting
Limit location updates to prevent abuse:

```python
from flask_limiter import Limiter

limiter = Limiter(app, key_func=lambda: request.user_id)

@location_bp.route('/update', methods=['POST'])
@limiter.limit("60 per minute")  # Max 60 updates per minute
@firebase_required
def update_location():
    # ...
```

---

## Monitoring

### Log Location Updates

```python
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# In update_location:
logger.info(f"Location updated: user={user_id}, reservation={reservation_id}, "
           f"lat={latitude}, lng={longitude}, accuracy={accuracy}m")
```

### Track Metrics

```python
# Count active sessions
active_count = len(db.child('locations').child('active').get() or {})
logger.info(f"Active tracking sessions: {active_count}")

# Track update frequency
logger.info(f"Location updates per minute: {updates_per_minute}")
```

---

## Troubleshooting

### Firebase Connection Issues

```python
# Test Firebase connection
try:
    db = get_db()
    test_data = db.child('test').get()
    print("✅ Firebase connected")
except Exception as e:
    print(f"❌ Firebase error: {e}")
```

### Authentication Issues

```python
# Test token verification
from firebase_admin import auth

try:
    decoded = auth.verify_id_token(token)
    print(f"✅ Token valid for user: {decoded['uid']}")
except Exception as e:
    print(f"❌ Token error: {e}")
```

### Location Not Updating

1. Check Firebase rules allow writes
2. Verify token is valid
3. Check coordinates are valid
4. Look at server logs for errors

---

## Testing with Postman

### 1. Set Environment Variables
```
base_url: http://localhost:5050
token: your_firebase_token_here
```

### 2. Create Collection
- Update Location
- Get Customer Location
- Get Reservation Location
- Get Active Sessions
- Stop Tracking

### 3. Add Pre-request Script
```javascript
pm.environment.set("timestamp", Date.now());
```

---

## Production Deployment

### 1. Environment Variables

```bash
export FIREBASE_DATABASE_URL="https://your-project.firebaseio.com"
export FLASK_ENV="production"
export FLASK_DEBUG="0"
```

### 2. Use Production Firebase Credentials

Replace `firebase_credentials.json` with production credentials.

### 3. Enable HTTPS

```python
if __name__ == '__main__':
    app.run(
        host='0.0.0.0',
        port=5050,
        ssl_context=('cert.pem', 'key.pem')  # SSL certificates
    )
```

### 4. Set Up Reverse Proxy (Nginx)

```nginx
location /location {
    proxy_pass http://localhost:5050;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
}
```

---

## Next Steps

1. ✅ Install dependencies
2. ✅ Set up Firebase
3. ✅ Register routes
4. ✅ Test endpoints
5. 🔄 Add rate limiting
6. 🔄 Set up monitoring
7. 🔄 Add cleanup task
8. 🔄 Deploy to production

---

Your backend location tracking system is ready! 🎉

The API endpoints are now available for the mobile app and web dashboard to use.
