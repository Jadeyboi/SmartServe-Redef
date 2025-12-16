# 🚀 Backend Quick Start Guide

## Current Status

✅ **Location tracking code:** Complete
❌ **Firebase credentials:** Missing (you need to add this)
✅ **Dependencies list:** Created
✅ **Main application:** Created

---

## 3-Step Setup

### Step 1: Get Firebase Credentials (5 minutes)

1. Go to https://console.firebase.google.com/
2. Select your project
3. Click ⚙️ → Project Settings → Service Accounts
4. Click "Generate New Private Key"
5. Save as `firebase_credentials.json` in this directory

**📖 Detailed instructions:** See `FIREBASE_SETUP_INSTRUCTIONS.md`

### Step 2: Install Dependencies (2 minutes)

```bash
pip install -r requirements.txt
```

### Step 3: Start the Server (1 minute)

```bash
python main.py
```

You should see:
```
✅ Firebase initialized successfully
🚀 Starting SmartServe Backend Server
📍 Location Tracking Service: Active
🌐 Server: http://0.0.0.0:5050
```

---

## Test It Works

Open your browser or use curl:

```bash
curl http://localhost:5050/health
```

Should return:
```json
{
  "status": "ok",
  "message": "Backend is running"
}
```

---

## What's Included

### Files Created:
- ✅ `main.py` - Flask application
- ✅ `requirements.txt` - Dependencies
- ✅ `.gitignore` - Git ignore rules
- ✅ `app/__init__.py` - Package init
- ✅ `app/routes/Location.py` - Location endpoints
- ✅ `app/controllers/LocationController.py` - Business logic
- ✅ `app/utils/firebase_required.py` - Auth decorator
- ✅ `app/firebase.py` - Firebase setup

### API Endpoints:
- `POST /location/update` - Update customer location
- `GET /location/reservation/<id>` - Get location by reservation
- `GET /location/customer/<id>` - Get location by customer
- `GET /location/active` - Get all active tracking
- `POST /location/stop/<id>` - Stop tracking
- `GET /health` - Health check
- `GET /` - API info

---

## Troubleshooting

### "No such file: firebase_credentials.json"
→ You need to download it from Firebase Console (see Step 1)

### "Module not found"
→ Run `pip install -r requirements.txt`

### "Port 5050 already in use"
→ Change port in `main.py` line 62

### "Firebase initialization failed"
→ Check `FIREBASE_SETUP_INSTRUCTIONS.md`

---

## Next Steps

After backend is running:

1. ✅ Test endpoints with curl or Postman
2. ✅ Update mobile app API URLs
3. ✅ Update frontend API URLs
4. ✅ Test end-to-end location tracking

---

## Documentation

- **Setup Guide:** `LOCATION_TRACKING_BACKEND_SETUP.md`
- **Firebase Setup:** `FIREBASE_SETUP_INSTRUCTIONS.md`
- **Status Report:** `BACKEND_STATUS_REPORT.md`
- **API Reference:** See setup guide

---

## Need Help?

Check these files in order:
1. `QUICK_START.md` (this file) - Quick overview
2. `FIREBASE_SETUP_INSTRUCTIONS.md` - Firebase credentials
3. `BACKEND_STATUS_REPORT.md` - What's done/missing
4. `LOCATION_TRACKING_BACKEND_SETUP.md` - Complete guide

---

**You're almost there!** Just need to add `firebase_credentials.json` and you're ready to go! 🎉
