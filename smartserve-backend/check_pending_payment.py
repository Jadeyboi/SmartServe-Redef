"""
Check pending_payment reservations in Firebase
"""
import sys
sys.path.append('.')

from app.firebase import get_db

def check_pending_payment():
    db = get_db()
    
    print("=" * 60)
    print("CHECKING PENDING_PAYMENT RESERVATIONS")
    print("=" * 60)
    
    # Check pending_payment node
    pending_payment_ref = db.child("reservations").child("pending_payment")
    pending_payment = pending_payment_ref.get()
    pending_payment_data = pending_payment.val() if hasattr(pending_payment, 'val') else pending_payment
    
    if not pending_payment_data:
        print("\n❌ No pending_payment reservations found in Firebase")
        print("\nThis means reservations are NOT being moved to pending_payment status.")
        print("\nChecking other statuses...")
        
        # Check all statuses
        for status in ["pending", "confirmed", "cancelled", "rejected"]:
            status_ref = db.child("reservations").child(status)
            status_data = status_ref.get()
            status_val = status_data.val() if hasattr(status_data, 'val') else status_data
            
            if status_val:
                count = len(status_val)
                print(f"\n✅ {status}: {count} reservation(s)")
                for res_id, res_data in list(status_val.items())[:3]:  # Show first 3
                    if isinstance(res_data, dict):
                        print(f"   - {res_id[:20]}... | {res_data.get('customerName')} | {res_data.get('restaurantName')}")
            else:
                print(f"\n⚠️  {status}: 0 reservations")
    else:
        print(f"\n✅ Found {len(pending_payment_data)} pending_payment reservation(s):\n")
        for res_id, res_data in pending_payment_data.items():
            if isinstance(res_data, dict):
                print(f"Reservation ID: {res_id}")
                print(f"  Customer: {res_data.get('customerName')}")
                print(f"  Restaurant: {res_data.get('restaurantName')}")
                print(f"  Date: {res_data.get('reservationDate')}")
                print(f"  Time: {res_data.get('reservationTime')}")
                print(f"  Total: ₱{res_data.get('orderTotal', 0)}")
                print()

if __name__ == '__main__':
    check_pending_payment()
