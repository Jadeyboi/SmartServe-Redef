# 📍 How to Access Customer Location Tracking

## 🌐 Direct URLs

You can access the customer tracking page directly by navigating to any of these URLs in your browser:

### Main Routes:
1. **`http://localhost:3000/tracking`** - General tracking page
2. **`http://localhost:3000/admin/tracking`** - Admin tracking page  
3. **`http://localhost:3000/staff/tracking`** - Staff tracking page

All three routes show the same tracking interface.

---

## 🖱️ From Staff Dashboard

### Option 1: Use the "Track Customers" Button
1. Login as staff member
2. Go to Staff Dashboard
3. Click the green **"Track Customers"** button at the top
4. You'll be taken to the tracking page

### Option 2: Direct Navigation
1. Login as staff
2. Manually navigate to: `http://localhost:3000/staff/tracking`

---

## 📱 What You'll See

### Tracking Page Features:
- **Left Sidebar**: List of active reservations with location tracking enabled
- **Right Panel**: Google Maps showing customer location in real-time
- **Distance Info**: Real-time distance calculation from restaurant
- **Proximity Alerts**: Visual and sound alerts when customer is nearby (<500m)
- **Status Indicators**: Shows if customer is "Arrived", "Nearby", "Approaching", or "Far"

### Map Elements:
- 🔵 **Blue Marker**: Customer's current location
- 🔴 **Red Marker**: Restaurant location
- 🟠 **Orange Circle**: Alert zone (500m radius)
- 💙 **Blue Circle**: Location accuracy radius

---

## 🔄 How It Updates

### Automatic Updates:
- **Mobile App**: Sends location every 30 seconds
- **Web Dashboard**: Refreshes every 5 seconds
- **Real-time**: See customer approaching in real-time

### Manual Refresh:
- Click the refresh icon in the top right
- Or reload the page

---

## 🧪 Testing the Tracking

### Step-by-Step Test:

1. **Start Backend**:
   ```bash
   cd smartserve-backend
   python main.py
   ```

2. **Start Frontend**:
   ```bash
   cd smartserve-frontend
   npm run dev
   ```

3. **Open Tracking Page**:
   - Navigate to: `http://localhost:3000/tracking`
   - Login if prompted

4. **Enable Tracking on Mobile**:
   - Open mobile app
   - Go to "My Reservations"
   - Find confirmed reservation
   - Tap "Share Location"
   - Start tracking

5. **Watch on Web**:
   - Select the reservation from the list
   - See customer location on map
   - Watch it update every 5 seconds

---

## 🎯 Quick Access Links

### For Development:
```
Frontend Dashboard: http://localhost:3000
Tracking Page:      http://localhost:3000/tracking
Staff Tracking:     http://localhost:3000/staff/tracking
Admin Tracking:     http://localhost:3000/admin/tracking
```

### For Production:
Replace `localhost:3000` with your production domain:
```
https://yourdomain.com/tracking
https://yourdomain.com/staff/tracking
https://yourdomain.com/admin/tracking
```

---

## 🔐 Access Requirements

### Who Can Access:
- ✅ Restaurant Staff
- ✅ Restaurant Managers
- ✅ Restaurant Owners
- ✅ System Admins

### Authentication:
- Must be logged in
- Must have valid authentication token
- Token stored in localStorage

---

## 🎨 Page Layout

```
┌─────────────────────────────────────────────────────────┐
│  📍 Customer Location Tracking                          │
│  Monitor customer locations in real-time                │
├──────────────────┬──────────────────────────────────────┤
│                  │                                      │
│  Active          │         Google Maps                  │
│  Reservations    │                                      │
│                  │    🔴 Restaurant                     │
│  ┌────────────┐  │                                      │
│  │ Customer 1 │  │         🔵 Customer                  │
│  │ 2.5 km     │  │                                      │
│  └────────────┘  │    🟠 Alert Zone (500m)             │
│                  │                                      │
│  ┌────────────┐  │                                      │
│  │ Customer 2 │  │    Distance: 2.5 km                 │
│  │ 5.2 km     │  │    Status: Approaching               │
│  └────────────┘  │    ETA: ~5 minutes                  │
│                  │                                      │
└──────────────────┴──────────────────────────────────────┘
```

---

## 🚨 Troubleshooting

### "No reservations showing"
- Check that reservations are confirmed
- Verify customer has started location sharing
- Check backend is running

### "Map not loading"
- Verify Google Maps API key in `.env`
- Check browser console for errors
- Ensure internet connection

### "Location not updating"
- Check mobile app is sending updates
- Verify backend is receiving data
- Check Firebase connection

### "Permission denied"
- Login with staff/admin account
- Check authentication token is valid
- Clear browser cache and re-login

---

## 💡 Tips

### Best Practices:
1. Keep the tracking page open during service hours
2. Monitor customers 30 minutes before reservation time
3. Prepare when customer is within 2km
4. Start cooking when customer is within 500m

### Performance:
- Page uses minimal resources
- Map updates efficiently
- Works on all modern browsers
- Mobile-responsive design

---

## 📞 Support

If you have issues accessing the tracking page:
1. Check all services are running (backend, frontend)
2. Verify you're logged in as staff/admin
3. Check browser console for errors
4. Review the setup documentation

---

## ✅ Quick Checklist

Before using tracking:
- [ ] Backend running on port 5050
- [ ] Frontend running on port 3000
- [ ] Logged in as staff/admin
- [ ] Google Maps API key configured
- [ ] At least one confirmed reservation exists
- [ ] Customer has enabled location sharing

---

**Ready to track!** Navigate to `http://localhost:3000/tracking` and start monitoring your customers! 🚀
