"""
Fix the reservationStatus field in confirmed reservations
"""
import sys
sys.path.insert(0, '.')

from app.firebase import get_db

def fix_confirmed_reservations():
    """Update reservationStatus field in all confirmed reservations"""
    db = get_db()
    
    print("=" * 60)
    print("Fixing Confirmed Reservations Status")
    print("=" * 60)
    
    # Get all confirmed reservations
    confirmed_ref = db.child("reservations").child("confirmed")
    confirmed_reservations = confirmed_ref.get()
    
    if not confirmed_reservations:
        print("\n❌ No confirmed reservations found")
        return
    
    reservations_dict = confirmed_reservations.val() if hasattr(confirmed_reservations, 'val') else confirmed_reservations
    
    if not reservations_dict:
        print("\n❌ Reservations dict is empty")
        return
    
    print(f"\n✓ Found {len(reservations_dict)} confirmed reservations\n")
    
    for reservation_id, reservation_data in reservations_dict.items():
        print(f"Updating reservation: {reservation_id}")
        print(f"  Customer: {reservation_data.get('customerName')}")
        print(f"  Current status: {reservation_data.get('reservationStatus', 'N/A')}")
        
        # Update the status
        db.child("reservations").child("confirmed").child(reservation_id).update({
            'status': 'confirmed',
            'reservationStatus': 'confirmed'
        })
        
        print(f"  ✓ Updated to: confirmed\n")
    
    print("=" * 60)
    print("All confirmed reservations updated!")
    print("=" * 60)

if __name__ == "__main__":
    fix_confirmed_reservations()
