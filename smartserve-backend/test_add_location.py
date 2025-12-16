"""
Test script to manually add customer location data
"""
import sys
sys.path.append('.')

from app.firebase import get_db
from datetime import datetime

def add_test_location():
    db = get_db()
    
    # Use one of your existing reservation IDs
    reservation_id = "6c244f78-bbed-4926-9864-e2bb59ee52e2"  # From the error logs
    
    # Test location data (somewhere in Manila)
    location_data = {
        'latitude': 14.5995,
        'longitude': 120.9842,
        'distance': 2.5,
        'proximityStatus': 'approaching',
        'estimatedArrivalMinutes': 5,
        'lastUpdated': datetime.now().isoformat(),
        'customerID': 'test-customer',
        'reservationID': reservation_id,
        'restaurantID': '3b22e837-89d6-46e8-b77f-ba3a6ea87efd'
    }
    
    # Store in customer_locations node
    db.child("customer_locations").child(reservation_id).set(location_data)
    
    print(f"✅ Test location added for reservation: {reservation_id}")
    print(f"📍 Location: {location_data['latitude']}, {location_data['longitude']}")
    print(f"📏 Distance: {location_data['distance']} km")
    print(f"🚗 Status: {location_data['proximityStatus']}")

if __name__ == '__main__':
    add_test_location()
