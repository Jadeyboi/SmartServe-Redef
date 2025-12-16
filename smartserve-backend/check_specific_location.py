from app.firebase import get_db
import math

db = get_db()

# Get location data
all_locs = db.child('customerLocations').get()
locs = all_locs.val() if hasattr(all_locs, 'val') else all_locs

if locs:
    target = locs.get('RES-20251212-0004')
    if target:
        print('Location data found:')
        print(f"  Latitude: {target.get('latitude')}")
        print(f"  Longitude: {target.get('longitude')}")
        print(f"  Distance in DB: {target.get('distance')} meters")
        
        # Get restaurant coords
        rest = db.child('restaurants').child('29479bd7-6630-41d9-a1da-3f9933c85d70').get()
        rest_data = rest.val() if hasattr(rest, 'val') else rest
        
        print(f"\nRestaurant coords: {rest_data.get('latitude')}, {rest_data.get('longitude')}")
        
        # Calculate distance
        R = 6371000  # Earth radius in meters
        lat1 = math.radians(rest_data.get('latitude'))
        lon1 = math.radians(rest_data.get('longitude'))
        lat2 = math.radians(target.get('latitude'))
        lon2 = math.radians(target.get('longitude'))
        
        dlat = lat2 - lat1
        dlon = lon2 - lon1
        
        a = math.sin(dlat/2)**2 + math.cos(lat1) * math.cos(lat2) * math.sin(dlon/2)**2
        c = 2 * math.atan2(math.sqrt(a), math.sqrt(1-a))
        distance = R * c
        
        print(f"\nCalculated distance: {round(distance)} meters = {round(distance/1000, 2)} km")
        print(f"Walking ETA (5 km/h): {round(distance/83.33)} minutes")
        
        # Check if 17m and <1min makes sense
        if distance < 100:
            print("\n✅ Distance is very close (< 100m) - ETA < 1 min is CORRECT")
        elif distance < 1000:
            print(f"\n⚠️ Distance is {round(distance)}m - ETA should be ~{round(distance/83.33)} mins")
        else:
            print(f"\n❌ Distance is {round(distance/1000, 2)}km - ETA should be ~{round(distance/83.33)} mins")
    else:
        print('RES-20251212-0004 not found in customerLocations')
else:
    print('No customerLocations data')
