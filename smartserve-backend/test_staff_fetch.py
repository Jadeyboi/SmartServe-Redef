"""
Test script to check staff data in Firebase
"""
import sys
sys.path.insert(0, '.')

from app.firebase import get_db
from app.controllers.StaffController import StaffController

def test_staff_data():
    print("=" * 60)
    print("Testing Staff Data in Firebase")
    print("=" * 60)
    
    db = get_db()
    roles = ["chefs", "managers", "staffs", "cashiers", "waiters"]
    
    print("\n1. Checking all staff roles in database...")
    print("-" * 60)
    
    total_staff = 0
    staff_by_restaurant = {}
    
    for role in roles:
        print(f"\n   Checking role: {role}")
        
        # Try with 'users' parent first
        snapshot = db.child("users").child(role).get()
        role_data = snapshot.val() if hasattr(snapshot, "val") else snapshot
        
        # If no data found, try direct path
        if not role_data:
            print(f"      No data in users/{role}, trying /{role} directly")
            snapshot = db.child(role).get()
            role_data = snapshot.val() if hasattr(snapshot, "val") else snapshot
        
        if not role_data:
            print(f"      ❌ No data found for {role}")
            continue
        
        if isinstance(role_data, dict):
            count = len(role_data)
            total_staff += count
            print(f"      ✓ Found {count} {role}")
            
            for uid, staff in role_data.items():
                if isinstance(staff, dict):
                    email = staff.get('email', 'N/A')
                    name = f"{staff.get('firstname', '')} {staff.get('lastname', '')}".strip() or 'N/A'
                    restaurant_id = staff.get('restaurantID') or staff.get('RestaurantID') or staff.get('restaurant_id')
                    position = staff.get('position', role)
                    
                    print(f"         - {name} ({email})")
                    print(f"           Position: {position}")
                    print(f"           Restaurant ID: {restaurant_id}")
                    
                    if restaurant_id:
                        if restaurant_id not in staff_by_restaurant:
                            staff_by_restaurant[restaurant_id] = []
                        staff_by_restaurant[restaurant_id].append({
                            'name': name,
                            'email': email,
                            'role': role,
                            'position': position
                        })
        elif isinstance(role_data, list):
            count = len([s for s in role_data if s])
            total_staff += count
            print(f"      ✓ Found {count} {role} (list format)")
    
    print(f"\n2. Summary:")
    print("-" * 60)
    print(f"   Total staff found: {total_staff}")
    print(f"   Restaurants with staff: {len(staff_by_restaurant)}")
    
    if staff_by_restaurant:
        print(f"\n3. Staff by Restaurant:")
        print("-" * 60)
        for restaurant_id, staff_list in staff_by_restaurant.items():
            print(f"\n   Restaurant ID: {restaurant_id}")
            print(f"   Staff count: {len(staff_list)}")
            for staff in staff_list:
                print(f"      - {staff['name']} ({staff['position']})")
    
    # Test the controller method
    print(f"\n4. Testing StaffController.get_staffs_by_restaurant():")
    print("-" * 60)
    
    if staff_by_restaurant:
        test_restaurant_id = list(staff_by_restaurant.keys())[0]
        print(f"\n   Testing with restaurant ID: {test_restaurant_id}")
        
        try:
            result = StaffController.get_staffs_by_restaurant(test_restaurant_id)
            print(f"   Result type: {type(result)}")
            print(f"   Result: {result}")
        except Exception as e:
            print(f"   ❌ Error: {str(e)}")
            import traceback
            traceback.print_exc()
    else:
        print("   ⚠️  No restaurants with staff found to test")

if __name__ == "__main__":
    test_staff_data()
