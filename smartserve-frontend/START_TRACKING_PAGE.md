# 🚀 Start Customer Tracking Page

## ✅ Everything is Ready!

The tracking page is set up and ready to use. Just follow these steps:

---

## Step 1: Install Dependencies

```bash
cd C:\Users\Jade\Desktop\new\frontend\smartserve-frontend
npm install
```

This will install:
- React
- React DOM
- Google Maps API
- Vite (build tool)

---

## Step 2: Create Environment File

Create `.env` file in the frontend root:

```bash
echo VITE_GOOGLE_MAPS_API_KEY=AIzaSyBIuu6g8BuNkS5_XSj3NbVI9hCgnjiKnkw > .env
```

Or manually create `.env` with this content:
```
VITE_GOOGLE_MAPS_API_KEY=AIzaSyBIuu6g8BuNkS5_XSj3NbVI9hCgnjiKnkw
```

---

## Step 3: Start the Frontend

```bash
npm run dev
```

You should see:
```
VITE v5.0.0  ready in 500 ms

➜  Local:   http://localhost:3000/
➜  Network: http://192.168.1.5:3000/
```

---

## Step 4: Open in Browser

**For Admin/Staff/Chef:**

Open your browser and go to:
```
http://localhost:3000
```

Or from another device on the same network:
```
http://192.168.1.5:3000
```

---

## 🎯 What You'll See

1. **Left Sidebar:** List of active reservations with tracking enabled
2. **Right Panel:** Google Maps showing customer location
3. **Distance Info:** Real-time distance calculation
4. **Proximity Alerts:** Visual and sound alerts when customer is nearby

---

## 🧪 Testing the Complete Flow

### On Mobile App:
1. Login as customer
2. Create a reservation
3. Admin accepts it
4. Customer pays
5. Tap "Share Location" button
6. Grant location permissions

### On Web Dashboard (http://localhost:3000):
1. You'll see the reservation in the left sidebar
2. Click on it
3. Customer location appears on the map
4. Map updates every 5 seconds
5. Alert triggers when customer is within 500m

---

## 🔧 Troubleshooting

### "npm: command not found"
Install Node.js from: https://nodejs.org/

### "Cannot find module"
Run: `npm install`

### "Map not loading"
Check `.env` file has the Google Maps API key

### "No reservations showing"
- Check backend is running: `python main.py`
- Check API URL in CustomerTracking.jsx is correct
- Verify customer has enabled location sharing

### Port 3000 already in use
Change port in `vite.config.js`:
```javascript
server: {
  port: 3001, // Change this
  host: true
}
```

---

## 📱 Access from Different Devices

### Same Computer:
```
http://localhost:3000
```

### Other devices on same WiFi:
```
http://192.168.1.5:3000
```

### Mobile device:
```
http://192.168.1.5:3000
```

---

## 🎨 Customization

### Change Alert Distance
Edit `src/pages/CustomerTracking.jsx` line 15:
```javascript
const PROXIMITY_THRESHOLD = 500; // Change to your preferred distance in meters
```

### Change Update Frequency
Edit `src/pages/CustomerTracking.jsx`:
```javascript
// Line 19 - Reservations refresh
setInterval(fetchActiveReservations, 10000); // 10 seconds

// Line 26 - Location updates
setInterval(fetchCustomerLocation, 5000); // 5 seconds
```

### Change Colors/Styling
Edit `src/pages/CustomerTracking.css`

---

## 📊 Features Included

✅ Real-time location tracking
✅ Google Maps integration
✅ Distance calculation
✅ Proximity alerts (visual, sound, browser notification)
✅ Multiple customer tracking
✅ Auto-refresh every 5 seconds
✅ Responsive design
✅ Distance status indicators
✅ Map legend
✅ Accuracy circles
✅ Alert zones

---

## 🔄 Development vs Production

### Development (Current):
```bash
npm run dev
```
- Hot reload enabled
- Debug mode
- Runs on localhost:3000

### Production Build:
```bash
npm run build
npm run preview
```
- Optimized bundle
- Ready for deployment
- Static files in `dist/` folder

---

## 📞 Quick Commands

**Install:**
```bash
npm install
```

**Start:**
```bash
npm run dev
```

**Build:**
```bash
npm run build
```

**Preview Build:**
```bash
npm run preview
```

---

## ✅ Checklist

- [ ] Node.js installed
- [ ] Dependencies installed (`npm install`)
- [ ] `.env` file created with Google Maps API key
- [ ] Backend running (`python main.py`)
- [ ] Frontend started (`npm run dev`)
- [ ] Browser opened to http://localhost:3000
- [ ] Mobile app has location sharing enabled

---

## 🎉 You're Ready!

Once you run `npm run dev`, admin, chef, and staff can access the tracking page at:

**http://localhost:3000**

The page will show all active reservations and allow real-time customer location tracking! 🚀
