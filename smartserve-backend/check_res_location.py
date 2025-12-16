from app.firebase import get_db

db = get_db()
reservation_id = 'RES-20251212-0004'

print(f"Checking location for {reservation_id}...\n")

# Check all possible Firebase paths
paths_to_check = [
    'customer_locations',  # Correct path from LocationController
    'customerLocations',
    'tracking/locations',
    'locations',
    'reservationLocations'
]

found = False
for path in paths_to_check:
    try:
        if '/' in path:
            parts = path.split('/')
            ref = db.child(parts[0]).child(parts[1])
        else:
            ref = db.child(path)
        
        data = ref.get()
        data_val = data.val() if hasattr(data, 'val') else data
        
        if data_val and isinstance(data_val, dict):
            if reservation_id in data_val:
                print(f"✅ Found in '{path}':")
                loc = data_val[reservation_id]
                print(f"   Latitude: {loc.get('latitude')}")
                print(f"   Longitude: {loc.get('longitude')}")
                print(f"   Distance: {loc.get('distance')} meters")
                print(f"   Status: {loc.get('proximityStatus')}")
                print(f"   Last Updated: {loc.get('lastUpdated')}")
                print(f"   Restaurant ID: {loc.get('restaurantID')}")
                found = True
                break
    except Exception as e:
        continue

if not found:
    print(f"❌ Location not found in any path")
    print("\nChecking reservation details...")
    
    # Check if reservation exists
    statuses = ['pending', 'pending_payment', 'confirmed', 'rejected']
    for status in statuses:
        try:
            res_ref = db.child('reservations').child(status).get()
            res_data = res_ref.val() if hasattr(res_ref, 'val') else res_ref
            
            if res_data and isinstance(res_data, dict):
                for key, val in res_data.items():
                    if val.get('reservationID') == reservation_id:
                        print(f"\n✅ Reservation found in '{status}':")
                        print(f"   Customer: {val.get('customerName')}")
                        print(f"   Customer ID: {val.get('customerID')}")
                        print(f"   Restaurant ID: {val.get('restaurantID')}")
                        print(f"   Date: {val.get('reservationDate')}")
                        print(f"   Time: {val.get('reservationTime')}")
                        break
        except Exception as e:
            continue

# Get restaurant location
print("\n" + "="*50)
print("Restaurant Location:")
rest = db.child('restaurants').child('29479bd7-6630-41d9-a1da-3f9933c85d70').get()
rest_data = rest.val() if hasattr(rest, 'val') else rest
print(f"   Name: {rest_data.get('restaurantName')}")
print(f"   Address: {rest_data.get('address')}")
print(f"   Latitude: {rest_data.get('latitude')}")
print(f"   Longitude: {rest_data.get('longitude')}")
