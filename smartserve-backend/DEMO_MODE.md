# Demo Mode Configuration

## Overview
The system is configured in **DEMO MODE** to allow reservations even when no physical tables are available. This is useful for demonstrations, testing, and development.

## Changes Made

### Reservation Controller (`app/controllers/ReservationController.py`)

#### 1. Disabled Table Availability Check
```python
# DEMO MODE: Disabled table availability check
# available_tables = RestaurantController.get_available_tables_by_restaurantID(restaurantID)
# if not available_tables:
#     raise ValueError("The restaurant has no vacant tables right now. Please try again later.")

# For demo: Always assume tables are available
available_tables = [{"aiID": "demo-ai", "tableID": "demo-table-1"}]
```

**Effect**: Reservations can be created even when no AI-detected tables are vacant.

#### 2. Fallback Table Assignment
```python
# If no real tables, use demo assignment
if not assigned:
    assigned = {"aiID": "demo-ai", "tableID": f"Table-{reservationID[:8]}"}
```

**Effect**: If real table assignment fails, a demo table is automatically assigned.

## Behavior

### With Demo Mode (Current)
✅ Reservations always succeed  
✅ Demo tables assigned if no real tables available  
✅ System generates unique table IDs per reservation  
✅ Perfect for demonstrations and testing  

### Without Demo Mode (Production)
❌ Reservations fail if no vacant tables  
✅ Only real AI-detected tables used  
✅ Prevents overbooking  
✅ Accurate table management  

## How It Works

1. **Customer creates reservation**
   - System checks for duplicate reservations (still active)
   - Skips table availability check (demo mode)

2. **Table Assignment**
   - First tries to assign a real vacant table
   - If no real tables available → assigns demo table
   - Demo table ID format: `Table-{first-8-chars-of-reservation-id}`

3. **Reservation Created**
   - Status: `pending`
   - Assigned table: Real or demo
   - Customer can proceed with approval/payment flow

## Switching Between Modes

### Enable Demo Mode (Current State)
```python
# Line 53-58 in ReservationController.py
# DEMO MODE: Disabled table availability check
available_tables = [{"aiID": "demo-ai", "tableID": "demo-table-1"}]
```

### Disable Demo Mode (Production)
```python
# Line 53-58 in ReservationController.py
# ✅ 2. Get available tables for this restaurant
available_tables = RestaurantController.get_available_tables_by_restaurantID(restaurantID)
if not available_tables:
    raise ValueError("The restaurant has no vacant tables right now. Please try again later.")
```

## Demo Table Identification

Demo tables can be identified by:
- `aiID`: `"demo-ai"`
- `tableID`: Starts with `"Table-"` or `"demo-table-"`

## Use Cases

### ✅ Good for Demo Mode
- Product demonstrations
- Testing reservation flow
- Development without AI cameras
- User acceptance testing
- Training sessions

### ❌ Not for Demo Mode
- Production environment
- Real restaurant operations
- Accurate capacity management
- Table occupancy tracking

## Re-enabling Production Mode

To switch back to production mode:

1. Open `smartserve-backend/app/controllers/ReservationController.py`
2. Find lines 53-58
3. Uncomment the original code:
   ```python
   available_tables = RestaurantController.get_available_tables_by_restaurantID(restaurantID)
   if not available_tables:
       raise ValueError("The restaurant has no vacant tables right now. Please try again later.")
   ```
4. Remove the demo line:
   ```python
   # Delete this line:
   available_tables = [{"aiID": "demo-ai", "tableID": "demo-table-1"}]
   ```
5. Restart the backend server

## Notes

- Demo mode does NOT affect other system features
- Payment processing still works normally
- Location tracking still works normally
- All other validations remain active
- Only table availability check is bypassed

## Warning

⚠️ **Do not use demo mode in production!**

Demo mode bypasses critical table management logic and can lead to:
- Overbooking
- Inaccurate capacity tracking
- Customer service issues
- Restaurant operational problems

Always disable demo mode before deploying to production.
