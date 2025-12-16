# Restaurant Branch Page - Component Architecture Update

## Overview
Transformed the RestaurantBranchPage from a single-purpose tracking page into a comprehensive restaurant management dashboard with 4 main sections.

## New Architecture

### 1. **Sidebar Navigation**
- Clean, modern sidebar with 4 navigation items
- Sticky positioning for easy access
- Quick info card showing phone and email
- Active state highlighting

### 2. **Component Structure**

#### Created 3 New Components:

**`MenuManagement.jsx`**
- Create/delete menus
- Add/delete dishes to menus
- Display dishes in grid layout with images
- Price management
- Category tagging
- Uses `menuAPI` from utils/api.js

**`TableDetection.jsx`**
- Real-time AI detection stats (tables/chairs, vacant/occupied)
- Firebase integration for live updates
- AI instance management (start/stop/delete)
- System status monitoring
- Uses `aiAPI` and Firebase Realtime Database

**`StaffManagement.jsx`**
- Create staff accounts (Chef, Waiter, Cashier, Manager)
- Role-based filtering
- Search functionality
- Staff statistics by role
- Delete staff members
- Status toggle (active/inactive)
- Uses `staffAPI` from utils/api.js

#### Existing: Customer Tracking (in main page)
- Real Leaflet map with actual coordinates
- Customer location tracking
- Distance and ETA calculation
- Reservation management (Accept/Reject/Delete)
- Filter by status (pending, confirmed, etc.)

## API Integration

### APIs Used:
```javascript
import { restaurantAPI, menuAPI, staffAPI } from '../utils/api';
```

### Menu API Calls:
- `menuAPI.getByRestaurant(restaurantId)` - Get all menus
- `menuAPI.getWithDishes(menuId)` - Get menu with dishes
- `menuAPI.create({ restaurantID, menuName })` - Create menu
- `menuAPI.addDish(menuId, dishData)` - Add dish to menu
- `menuAPI.delete(menuId)` - Delete menu
- `menuAPI.deleteDish(menuId, dishId)` - Delete dish

### Staff API Calls:
- `staffAPI.getByRestaurant(restaurantId)` - Get all staff
- `staffAPI.signup({ fullName, email, role, password, restaurantID })` - Create staff
- `staffAPI.delete(staffId)` - Delete staff

### AI API Calls:
- `aiAPI.listAIs(restaurantId)` - Get AI instances
- `aiAPI.startAI(aiId)` - Start AI instance
- `aiAPI.stopAI(aiId)` - Stop AI instance
- `aiAPI.deleteAI(aiId)` - Delete AI instance

### Firebase Integration:
- Real-time detection data from `detection/latest/{aiID}`
- Filters stale data (> 30 seconds old)
- Aggregates stats from multiple AI instances

## State Management

### Main Page States:
```javascript
const [activeTab, setActiveTab] = useState('tracking');
const [menuData, setMenuData] = useState([]);
const [staffData, setStaffData] = useState([]);
```

### Refresh Functions:
```javascript
const refreshMenuData = async () => { /* ... */ };
const refreshStaffData = async () => { /* ... */ };
```

## UI/UX Features

### Design Highlights:
- **Sidebar Navigation**: Clean, icon-based navigation
- **Color-coded Stats**: Different colors for each metric
- **Real-time Updates**: Firebase integration for live data
- **Responsive Grid Layouts**: Adapts to screen size
- **Modal Forms**: Inline forms for creating items
- **Search & Filter**: Easy data discovery
- **Status Badges**: Visual status indicators
- **Hover Effects**: Interactive feedback
- **Loading States**: Skeleton loaders and spinners

### Color Scheme:
- Blue: Primary actions, tracking
- Red: Chefs, delete actions
- Green: Success, vacant, active
- Purple: Managers
- Orange: Occupied, warnings
- Gray: Neutral, inactive

## File Structure
```
smartserve-frontend/
├── src/
│   ├── components/
│   │   ├── MenuManagement.jsx       (NEW)
│   │   ├── TableDetection.jsx       (NEW)
│   │   └── StaffManagement.jsx      (NEW)
│   ├── pages/
│   │   └── RestaurantBranchPage.jsx (UPDATED)
│   └── utils/
│       └── api.js                   (EXISTING)
```

## Next Steps

### To Complete:
1. **Fix closing tags** in RestaurantBranchPage.jsx (syntax error on line 943-945)
2. **Test all components** after build succeeds
3. **Verify API endpoints** are working correctly
4. **Add error handling** for failed API calls
5. **Add loading states** during data fetching

### Future Enhancements:
- Image upload for dishes (currently URL only)
- Bulk staff operations
- Export menu as PDF
- AI camera live feed view
- Staff permissions management
- Menu item availability toggle
- Dish popularity analytics

## Testing Checklist

- [ ] Menu Management
  - [ ] Create menu
  - [ ] Add dish to menu
  - [ ] Delete dish
  - [ ] Delete menu
  - [ ] Image display

- [ ] Table Detection
  - [ ] Stats update in real-time
  - [ ] Start/stop AI instances
  - [ ] Delete AI instance
  - [ ] Stale data filtering

- [ ] Staff Management
  - [ ] Create staff account
  - [ ] Search staff
  - [ ] Filter by role
  - [ ] Delete staff
  - [ ] Toggle status

- [ ] Customer Tracking
  - [ ] Map displays correctly
  - [ ] Customer pins show on map
  - [ ] Distance/ETA calculation
  - [ ] Accept/reject reservations
  - [ ] Filter by status

## Known Issues
- Syntax error in RestaurantBranchPage.jsx (closing tags)
- Need to verify all API endpoints exist in backend
- Firebase configuration may need setup

## Dependencies
- `react-leaflet` - Map component
- `leaflet` - Map library
- `lucide-react` - Icons
- `firebase` - Real-time database
