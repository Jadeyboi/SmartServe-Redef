"""
Check customer locations in Firebase
"""
import sys
sys.path.append('.')

from app.firebase import get_db

def check_locations():
    db = get_db()
    
    print("=" * 60)
    print("CHECKING CUSTOMER LOCATIONS IN FIREBASE")
    print("=" * 60)
    
    # Check customer_locations node
    locations_ref = db.child("customer_locations")
    locations = locations_ref.get()
    locations_data = locations.val() if hasattr(locations, 'val') else locations
    
    if not locations_data:
        print("\n❌ No customer locations found in Firebase")
        print("\nThis means the mobile app is NOT sending location updates.")
        print("\nPossible reasons:")
        print("1. Mobile app hasn't started location tracking")
        print("2. Location permissions not granted")
        print("3. Network connection issue between mobile and backend")
        print("4. Mobile app API endpoint is wrong")
    else:
        print(f"\n✅ Found {len(locations_data)} location(s) in Firebase:\n")
        for reservation_id, location_data in locations_data.items():
            if isinstance(location_data, dict):
                print(f"Reservation ID: {reservation_id}")
                print(f"  Customer ID: {location_data.get('customerID')}")
                print(f"  Restaurant ID: {location_data.get('restaurantID')}")
                print(f"  Location: {location_data.get('latitude')}, {location_data.get('longitude')}")
                print(f"  Distance: {location_data.get('distance')} km")
                print(f"  Status: {location_data.get('proximityStatus')}")
                print(f"  Last Updated: {location_data.get('lastUpdated')}")
                print()
    
    # Also check confirmed reservations
    print("\n" + "=" * 60)
    print("CHECKING CONFIRMED RESERVATIONS")
    print("=" * 60)
    
    confirmed_ref = db.child("reservations").child("confirmed")
    confirmed = confirmed_ref.get()
    confirmed_data = confirmed.val() if hasattr(confirmed, 'val') else confirmed
    
    if confirmed_data:
        print(f"\n✅ Found {len(confirmed_data)} confirmed reservation(s):\n")
        for res_id, res_data in confirmed_data.items():
            if isinstance(res_data, dict):
                print(f"Reservation ID: {res_id}")
                print(f"  Customer: {res_data.get('customerName', 'N/A')}")
                print(f"  Restaurant ID: {res_data.get('restaurantID')}")
                print(f"  Time: {res_data.get('reservationTime')}")
                print(f"  Has Location Data: {'Yes' if res_data.get('customerLocation') else 'No'}")
                print()
    else:
        print("\n❌ No confirmed reservations found")

if __name__ == '__main__':
    check_locations()
