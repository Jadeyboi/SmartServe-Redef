"""
Check location tracking data in Firebase
"""
from app.firebase import get_db

def check_location_data():
    db = get_db()
    
    print("\n" + "="*60)
    print("CHECKING LOCATION TRACKING DATA")
    print("="*60)
    
    # Check customer_locations node
    print("\n📍 Customer Locations:")
    print("-" * 60)
    
    locations_ref = db.child("customer_locations").get()
    locations_data = locations_ref.val() if hasattr(locations_ref, "val") else locations_ref
    
    if not locations_data:
        print("❌ No location data found in customer_locations node")
    else:
        print(f"✅ Found {len(locations_data)} tracked customers\n")
        for reservation_id, location_data in locations_data.items():
            if isinstance(location_data, dict):
                print(f"Reservation ID: {reservation_id}")
                print(f"  Customer ID: {location_data.get('customerID', 'N/A')}")
                print(f"  Restaurant ID: {location_data.get('restaurantID', 'N/A')}")
                print(f"  Latitude: {location_data.get('latitude', 'N/A')}")
                print(f"  Longitude: {location_data.get('longitude', 'N/A')}")
                print(f"  Distance: {location_data.get('distance', 'N/A')} km")
                print(f"  Status: {location_data.get('proximityStatus', 'N/A')}")
                print(f"  Last Updated: {location_data.get('lastUpdated', 'N/A')}")
                print()
    
    # Check confirmed reservations with location
    print("\n📋 Confirmed Reservations with Location:")
    print("-" * 60)
    
    confirmed_ref = db.child("reservations").child("confirmed").get()
    confirmed_data = confirmed_ref.val() if hasattr(confirmed_ref, "val") else confirmed_ref
    
    if not confirmed_data:
        print("❌ No confirmed reservations found")
    else:
        reservations_with_location = 0
        for res_id, res_data in confirmed_data.items():
            if isinstance(res_data, dict):
                customer_location = res_data.get('customerLocation')
                if customer_location:
                    reservations_with_location += 1
                    print(f"\nReservation ID: {res_id}")
                    print(f"  Customer: {res_data.get('customerName', 'N/A')}")
                    print(f"  Restaurant: {res_data.get('restaurantName', 'N/A')}")
                    print(f"  Table: {res_data.get('assignedTable', 'N/A')}")
                    print(f"  Location Last Updated: {res_data.get('locationLastUpdated', 'N/A')}")
                    if isinstance(customer_location, dict):
                        print(f"  Distance: {customer_location.get('distance', 'N/A')} km")
                        print(f"  Status: {customer_location.get('proximityStatus', 'N/A')}")
        
        if reservations_with_location == 0:
            print("❌ No confirmed reservations have location data")
        else:
            print(f"\n✅ {reservations_with_location} reservations have location data")
    
    # Check specific reservation
    print("\n" + "="*60)
    reservation_id = input("\nEnter reservation ID to check (or press Enter to skip): ").strip()
    
    if reservation_id:
        print(f"\n🔍 Checking reservation: {reservation_id}")
        print("-" * 60)
        
        # Check in customer_locations
        location_ref = db.child("customer_locations").child(reservation_id).get()
        location_data = location_ref.val() if hasattr(location_ref, "val") else location_ref
        
        if location_data:
            print("\n✅ Location data found in customer_locations:")
            for key, value in location_data.items():
                print(f"  {key}: {value}")
        else:
            print("\n❌ No location data in customer_locations")
        
        # Check in confirmed reservations
        res_ref = db.child("reservations").child("confirmed").child(reservation_id).get()
        res_data = res_ref.val() if hasattr(res_ref, "val") else res_ref
        
        if res_data:
            print("\n✅ Reservation found in confirmed:")
            print(f"  Customer: {res_data.get('customerName', 'N/A')}")
            print(f"  Restaurant: {res_data.get('restaurantName', 'N/A')}")
            
            customer_location = res_data.get('customerLocation')
            if customer_location:
                print("\n✅ Has customerLocation field:")
                if isinstance(customer_location, dict):
                    for key, value in customer_location.items():
                        print(f"    {key}: {value}")
            else:
                print("\n❌ No customerLocation field in reservation")
        else:
            print("\n❌ Reservation not found in confirmed")
    
    print("\n" + "="*60 + "\n")

if __name__ == "__main__":
    try:
        check_location_data()
    except KeyboardInterrupt:
        print("\n\n⚠️  Cancelled by user")
    except Exception as e:
        print(f"\n❌ Error: {str(e)}")
        import traceback
        traceback.print_exc()
