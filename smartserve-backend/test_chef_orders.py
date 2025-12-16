"""
Test script to check chef orders functionality
"""
import sys
sys.path.insert(0, '.')

from app.firebase import get_db

def test_chef_orders():
    print("=" * 60)
    print("Testing Chef Orders Functionality")
    print("=" * 60)
    
    db = get_db()
    
    # Check confirmed reservations
    print("\n1. Checking confirmed reservations...")
    confirmed_ref = db.child("reservations").child("confirmed")
    confirmed_reservations = confirmed_ref.get()
    
    print(f"   Raw response: {type(confirmed_reservations)}")
    
    if not confirmed_reservations:
        print("   ❌ No confirmed reservations found")
        return
    
    reservations_dict = confirmed_reservations.val() if hasattr(confirmed_reservations, 'val') else confirmed_reservations
    
    if not reservations_dict:
        print("   ❌ Reservations dict is empty")
        return
    
    print(f"   ✓ Found {len(reservations_dict)} confirmed reservations")
    
    # Check each reservation for orders
    print("\n2. Checking for orders in reservations...")
    total_orders = 0
    
    for reservation_id, reservation_data in reservations_dict.items():
        print(f"\n   Reservation ID: {reservation_id}")
        print(f"   Customer: {reservation_data.get('customerName', 'N/A')}")
        print(f"   Restaurant: {reservation_data.get('restaurantName', 'N/A')}")
        print(f"   Date: {reservation_data.get('reservationDate', 'N/A')}")
        print(f"   Time: {reservation_data.get('reservationTime', 'N/A')}")
        
        # Check for orders
        orders = reservation_data.get('orders', [])
        if orders:
            print(f"   ✓ Has {len(orders)} pre-orders:")
            for idx, order in enumerate(orders):
                print(f"      {idx + 1}. {order.get('dishName', order.get('name', 'Unknown'))} x{order.get('quantity', 1)}")
                total_orders += 1
        else:
            print(f"   ❌ No pre-orders")
    
    print(f"\n3. Summary:")
    print(f"   Total confirmed reservations: {len(reservations_dict)}")
    print(f"   Total pre-orders: {total_orders}")
    
    if total_orders == 0:
        print("\n⚠️  No pre-orders found in any confirmed reservations!")
        print("   To test chef orders, you need to:")
        print("   1. Create a reservation with pre-orders")
        print("   2. Confirm the reservation (move it to 'confirmed' status)")

if __name__ == "__main__":
    test_chef_orders()
