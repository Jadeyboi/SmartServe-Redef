from app.firebase import get_db
from datetime import datetime

db = get_db()

# Get all customer locations
locs = db.child('customer_locations').get()
locs_data = locs.val() if hasattr(locs, 'val') else locs

if locs_data:
    print(f"Found {len(locs_data)} tracked reservations:\n")
    
    for reservation_id, location_data in locs_data.items():
        print(f"Reservation: {reservation_id}")
        print(f"  Distance: {location_data.get('distance')} km")
        print(f"  Status: {location_data.get('proximityStatus')}")
        print(f"  Last Updated: {location_data.get('lastUpdated')}")
        
        # Check how old the data is
        last_updated = location_data.get('lastUpdated')
        if last_updated:
            try:
                last_update_time = datetime.fromisoformat(last_updated)
                now = datetime.now()
                age_seconds = (now - last_update_time).total_seconds()
                age_minutes = age_seconds / 60
                
                if age_minutes < 1:
                    print(f"  Age: {int(age_seconds)} seconds (ACTIVE)")
                elif age_minutes < 60:
                    print(f"  Age: {int(age_minutes)} minutes")
                else:
                    hours = age_minutes / 60
                    print(f"  Age: {hours:.1f} hours (STALE)")
            except:
                print(f"  Age: Unknown")
        
        print()
else:
    print("No tracked reservations found")
