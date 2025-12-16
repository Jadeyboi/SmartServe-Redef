# 📍 How to Add Customer Tracking Page to Your Dashboard

## 🎯 Quick Answer

The tracking page is ready at:
```
smartserve-frontend/src/pages/CustomerTracking.jsx
smartserve-frontend/src/pages/CustomerTracking.css
```

You need to **copy these files** to your actual admin/staff/chef dashboard project and add them to your routing.

---

## 📁 Step 1: Copy the Files

Copy these two files to your dashboard project:

**From:**
```
smartserve-frontend/src/pages/CustomerTracking.jsx
smartserve-frontend/src/pages/CustomerTracking.css
```

**To your dashboard project:**
```
your-dashboard-project/src/pages/CustomerTracking.jsx
your-dashboard-project/src/pages/CustomerTracking.css
```

---

## 🔧 Step 2: Add to Your Routes

Find your routing file (usually `App.jsx`, `routes.jsx`, or similar) and add:

### For React Router v6:

```javascript
import CustomerTracking from './pages/CustomerTracking';

// Add these routes
<Route path="/admin/tracking" element={<CustomerTracking />} />
<Route path="/staff/tracking" element={<CustomerTracking />} />
<Route path="/chef/tracking" element={<CustomerTracking />} />
```

### Full Example:

```javascript
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import CustomerTracking from './pages/CustomerTracking';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Admin Routes */}
        <Route path="/admin">
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="tracking" element={<CustomerTracking />} /> {/* ← Add this */}
          <Route path="reservations" element={<AdminReservations />} />
        </Route>

        {/* Staff Routes */}
        <Route path="/staff">
          <Route path="dashboard" element={<StaffDashboard />} />
          <Route path="tracking" element={<CustomerTracking />} /> {/* ← Add this */}
          <Route path="reservations" element={<StaffReservations />} />
        </Route>

        {/* Chef Routes */}
        <Route path="/chef">
          <Route path="dashboard" element={<ChefDashboard />} />
          <Route path="tracking" element={<CustomerTracking />} /> {/* ← Add this */}
          <Route path="orders" element={<ChefOrders />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
```

---

## 🧭 Step 3: Add Navigation Link

Find your navigation/sidebar component and add a link:

### For Admin Navigation:

```javascript
<Link to="/admin/tracking">
  <span>📍</span> Track Customers
</Link>
```

### For Staff Navigation:

```javascript
<Link to="/staff/tracking">
  <span>📍</span> Track Customers
</Link>
```

### For Chef Navigation:

```javascript
<Link to="/chef/tracking">
  <span>📍</span> Track Customers
</Link>
```

### Full Navigation Example:

```javascript
function AdminSidebar() {
  return (
    <nav className="sidebar">
      <Link to="/admin/dashboard">
        <span>🏠</span> Dashboard
      </Link>
      <Link to="/admin/reservations">
        <span>📅</span> Reservations
      </Link>
      <Link to="/admin/tracking">
        <span>📍</span> Track Customers {/* ← Add this */}
      </Link>
      <Link to="/admin/messages">
        <span>💬</span> Messages
      </Link>
    </nav>
  );
}
```

---

## 📦 Step 4: Install Dependencies

Make sure you have Google Maps installed in your dashboard project:

```bash
npm install @react-google-maps/api
```

---

## 🔑 Step 5: Add Environment Variable

Create or update `.env` or `.env.local` in your dashboard project:

```env
VITE_GOOGLE_MAPS_API_KEY=AIzaSyBIuu6g8BuNkS5_XSj3NbVI9hCgnjiKnkw
```

Or if using Create React App:

```env
REACT_APP_GOOGLE_MAPS_API_KEY=AIzaSyBIuu6g8BuNkS5_XSj3NbVI9hCgnjiKnkw
```

---

## 🧪 Step 6: Test It

1. **Start your dashboard:**
   ```bash
   npm run dev
   # or
   npm start
   ```

2. **Navigate to tracking page:**
   - Admin: `http://localhost:3000/admin/tracking`
   - Staff: `http://localhost:3000/staff/tracking`
   - Chef: `http://localhost:3000/chef/tracking`

3. **You should see:**
   - List of active reservations on the left
   - Map area on the right
   - "Select a reservation to track" message

---

## 🎨 Styling (Optional)

The CSS file is already included. If you need to customize:

1. Open `CustomerTracking.css`
2. Modify colors, sizes, or layout
3. Match your dashboard's design system

---

## 🔍 Where is Your Dashboard?

If you're not sure where your admin/staff/chef dashboard is, look for:

### Common locations:
- `smartserve-admin/` folder
- `smartserve-web/` folder
- `smartserve-dashboard/` folder
- Inside `smartserve-frontend/` (different from where I created files)
- Separate repository

### How to find it:
1. Look for files with names like:
   - `AdminDashboard.jsx`
   - `StaffDashboard.jsx`
   - `ChefDashboard.jsx`
   - `App.jsx` with routing

2. Check your project structure:
   ```bash
   dir /s /b *.jsx | findstr /i "admin staff chef dashboard"
   ```

3. Look for `package.json` with React dependencies

---

## 🚀 Quick Integration Options

### Option 1: Standalone Page (Recommended)
Add as a separate route (shown above)

### Option 2: Embedded in Dashboard
```javascript
import CustomerTracking from './pages/CustomerTracking';

function AdminDashboard() {
  return (
    <div>
      <h1>Admin Dashboard</h1>
      <div className="tracking-section">
        <CustomerTracking />
      </div>
    </div>
  );
}
```

### Option 3: Modal/Popup
```javascript
import { useState } from 'react';
import CustomerTracking from './pages/CustomerTracking';

function AdminDashboard() {
  const [showTracking, setShowTracking] = useState(false);

  return (
    <div>
      <button onClick={() => setShowTracking(true)}>
        📍 Track Customers
      </button>

      {showTracking && (
        <div className="modal">
          <CustomerTracking />
          <button onClick={() => setShowTracking(false)}>Close</button>
        </div>
      )}
    </div>
  );
}
```

---

## 📞 Need Help?

### Can't find your dashboard?
Tell me where your admin/staff/chef pages are located, and I'll help integrate it.

### Getting errors?
Check:
1. ✅ Files copied to correct location
2. ✅ Import path is correct
3. ✅ Google Maps dependency installed
4. ✅ Environment variable set
5. ✅ Backend is running

### Still stuck?
Share:
1. Your project structure
2. Where your admin/staff/chef pages are
3. Any error messages

---

## ✅ Summary

**Files to copy:**
- `CustomerTracking.jsx`
- `CustomerTracking.css`

**What to add:**
1. Route: `<Route path="/admin/tracking" element={<CustomerTracking />} />`
2. Navigation: `<Link to="/admin/tracking">📍 Track Customers</Link>`
3. Dependency: `npm install @react-google-maps/api`
4. Environment: `VITE_GOOGLE_MAPS_API_KEY=...`

**Access at:**
- `http://localhost:3000/admin/tracking`
- `http://localhost:3000/staff/tracking`
- `http://localhost:3000/chef/tracking`

---

**The tracking page is ready to use!** Just copy the files and add the routes to your dashboard. 🎉
