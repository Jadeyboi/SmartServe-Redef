"""
Verify staff restaurant assignments
"""
import sys
sys.path.insert(0, '.')

from app.firebase import get_db

def verify_assignments():
    db = get_db()
    roles = ["chefs", "managers", "staffs", "cashiers", "waiters"]
    
    print("=" * 60)
    print("Staff Restaurant Assignment Verification")
    print("=" * 60)
    
    staff_by_restaurant = {}
    staff_without_restaurant = 0
    
    for role in roles:
        snapshot = db.child("users").child(role).get()
        role_data = snapshot.val() if hasattr(snapshot, "val") else snapshot
        
        if not role_data or not isinstance(role_data, dict):
            continue
        
        for uid, staff in role_data.items():
            if not isinstance(staff, dict):
                continue
            
            restaurant_id = staff.get("restaurantID") or staff.get("RestaurantID")
            name = f"{staff.get('firstname', '')} {staff.get('lastname', '')}".strip() or staff.get('email', 'Unknown')
            
            if restaurant_id:
                if restaurant_id not in staff_by_restaurant:
                    staff_by_restaurant[restaurant_id] = []
                staff_by_restaurant[restaurant_id].append({
                    'name': name,
                    'role': role,
                    'email': staff.get('email', 'N/A')
                })
            else:
                staff_without_restaurant += 1
    
    print(f"\nTotal restaurants with staff: {len(staff_by_restaurant)}")
    print(f"Staff without restaurant: {staff_without_restaurant}")
    
    for restaurant_id, staff_list in staff_by_restaurant.items():
        print(f"\nRestaurant ID: {restaurant_id}")
        print(f"Staff count: {len(staff_list)}")
        print("Staff members:")
        for staff in staff_list[:5]:  # Show first 5
            print(f"  - {staff['name']} ({staff['role']})")
        if len(staff_list) > 5:
            print(f"  ... and {len(staff_list) - 5} more")

if __name__ == "__main__":
    verify_assignments()
