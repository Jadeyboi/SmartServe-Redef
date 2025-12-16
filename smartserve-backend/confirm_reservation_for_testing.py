"""
Helper script to confirm a pending reservation for testing chef orders
"""
import sys
sys.path.insert(0, '.')

from app.firebase import get_db

def confirm_reservation(reservation_id):
    """Move a reservation from pending to confirmed"""
    db = get_db()
    
    # Get the pending reservation
    pending_ref = db.child("reservations").child("pending").child(reservation_id)
    reservation = pending_ref.get()
    
    if not reservation:
        print(f"❌ Reservation {reservation_id} not found in pending")
        return False
    
    reservation_data = reservation.val() if hasattr(reservation, 'val') else reservation
    
    if not reservation_data:
        print(f"❌ Reservation data is empty")
        return False
    
    print(f"✓ Found reservation:")
    print(f"  Customer: {reservation_data.get('customerName')}")
    print(f"  Restaurant: {reservation_data.get('restaurantName')}")
    print(f"  Date: {reservation_data.get('reservationDate')}")
    print(f"  Time: {reservation_data.get('reservationTime')}")
    
    orders = reservation_data.get('orders', [])
    if orders:
        print(f"  Pre-orders: {len(orders)} items")
        for order in orders:
            print(f"    - {order.get('dishName', order.get('name'))} x{order.get('quantity', 1)}")
    
    # Update status fields
    reservation_data['status'] = 'confirmed'
    reservation_data['reservationStatus'] = 'confirmed'
    
    # Move to confirmed
    confirmed_ref = db.child("reservations").child("confirmed").child(reservation_id)
    confirmed_ref.set(reservation_data)
    
    # Remove from pending (set to None to delete)
    db.child("reservations").child("pending").child(reservation_id).set({})
    
    print(f"\n✓ Reservation {reservation_id} confirmed successfully!")
    return True

if __name__ == "__main__":
    print("=" * 60)
    print("Confirm Reservation for Testing")
    print("=" * 60)
    
    # Use the first reservation with pre-orders
    reservation_id = "2b04b596-8ff0-4bbf-8639-b286e4321896"
    
    print(f"\nConfirming reservation: {reservation_id}\n")
    confirm_reservation(reservation_id)
    
    print("\n" + "=" * 60)
    print("Now you can test the Chef Dashboard!")
    print("The confirmed reservation's pre-orders should appear.")
    print("=" * 60)
