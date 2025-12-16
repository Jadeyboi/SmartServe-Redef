"""
Check all reservations in the database
"""
import sys
sys.path.insert(0, '.')

from app.firebase import get_db

def check_all_reservations():
    print("=" * 60)
    print("Checking All Reservations")
    print("=" * 60)
    
    db = get_db()
    
    # Check all reservation statuses
    statuses = ['pending', 'confirmed', 'cancelled', 'completed']
    
    for status in statuses:
        print(f"\n{status.upper()} Reservations:")
        print("-" * 40)
        
        ref = db.child("reservations").child(status)
        reservations = ref.get()
        
        if not reservations:
            print(f"   No {status} reservations found")
            continue
        
        reservations_dict = reservations.val() if hasattr(reservations, 'val') else reservations
        
        if not reservations_dict:
            print(f"   No {status} reservations found")
            continue
        
        print(f"   Found {len(reservations_dict)} {status} reservations:")
        
        for res_id, res_data in reservations_dict.items():
            print(f"\n   ID: {res_id}")
            print(f"   Customer: {res_data.get('customerName', 'N/A')}")
            print(f"   Restaurant: {res_data.get('restaurantName', 'N/A')}")
            print(f"   Date: {res_data.get('reservationDate', 'N/A')}")
            print(f"   Time: {res_data.get('reservationTime', 'N/A')}")
            print(f"   Table: {res_data.get('assignedTable', 'N/A')}")
            
            orders = res_data.get('orders', [])
            if orders:
                print(f"   Pre-orders: {len(orders)} items")
                for idx, order in enumerate(orders):
                    dish_name = order.get('dishName', order.get('name', 'Unknown'))
                    qty = order.get('quantity', 1)
                    print(f"      - {dish_name} x{qty}")
            else:
                print(f"   Pre-orders: None")

if __name__ == "__main__":
    check_all_reservations()
