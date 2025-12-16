"""
Test fetching a specific user
"""
import sys
sys.path.insert(0, '.')

from app.firebase import get_db
from app.controllers.StaffController import StaffController

def test_specific_user():
    print("=" * 60)
    print("Testing Specific User: Marjorie")
    print("=" * 60)
    
    db = get_db()
    user_id = "38e3e743-28dd-4b75-ad13-f0e50e8d5e53"
    restaurant_id = "3b22e837-89d6-46e8-b77f-ba3a6ea87efd"
    
    # Check if user exists in staffs collection
    print("\n1. Checking user in database...")
    user_ref = db.child("users").child("staffs").child(user_id)
    user_data = user_ref.get()
    user_val = user_data.val() if hasattr(user_data, 'val') else user_data
    
    if user_val:
        print("   ✓ User found in database")
        print(f"   Email: {user_val.get('email')}")
        print(f"   Name: {user_val.get('firstname')} {user_val.get('lastname')}")
        print(f"   Position: {user_val.get('position')}")
        print(f"   RestaurantID (capital): {user_val.get('RestaurantID')}")
        print(f"   restaurantID (lowercase): {user_val.get('restaurantID')}")
        print(f"   restaurant_id (underscore): {user_val.get('restaurant_id')}")
    else:
        print("   ❌ User not found in database")
        return
    
    # Test if the controller fetches this user
    print(f"\n2. Testing controller fetch for restaurant: {restaurant_id}")
    print("-" * 60)
    
    # Get all staff for this restaurant
    all_staff_ref = db.child("users").child("staffs")
    all_staff = all_staff_ref.get()
    all_staff_val = all_staff.val() if hasattr(all_staff, 'val') else all_staff
    
    if all_staff_val and isinstance(all_staff_val, dict):
        print(f"   Total staff in 'staffs' collection: {len(all_staff_val)}")
        
        matching_staff = []
        for uid, staff in all_staff_val.items():
            if isinstance(staff, dict):
                staff_rest_id = staff.get('restaurantID') or staff.get('RestaurantID') or staff.get('restaurant_id')
                if staff_rest_id == restaurant_id:
                    matching_staff.append({
                        'uid': uid,
                        'email': staff.get('email'),
                        'name': f"{staff.get('firstname', '')} {staff.get('lastname', '')}".strip()
                    })
        
        print(f"   Staff matching restaurant {restaurant_id}: {len(matching_staff)}")
        
        # Check if our specific user is in the matching list
        user_found = False
        for staff in matching_staff:
            if staff['uid'] == user_id:
                user_found = True
                print(f"\n   ✓ Marjorie IS in the matching list!")
                print(f"     UID: {staff['uid']}")
                print(f"     Email: {staff['email']}")
                print(f"     Name: {staff['name']}")
                break
        
        if not user_found:
            print(f"\n   ❌ Marjorie is NOT in the matching list")
            print(f"   This means the restaurantID comparison failed")
    
    # Test the actual API endpoint
    print(f"\n3. Testing API endpoint response...")
    print("-" * 60)
    
    try:
        # We need to test this differently since it returns Flask response
        # Let's manually call the logic
        from app.controllers.StaffController import StaffController
        
        # This will fail outside Flask context, but we can see the data before jsonify
        roles = ["chefs", "managers", "staffs", "cashiers", "waiters"]
        clean_staffs = []
        
        for role in roles:
            snapshot = db.child("users").child(role).get()
            role_data = snapshot.val() if hasattr(snapshot, "val") else snapshot
            
            if not role_data or not isinstance(role_data, dict):
                continue
            
            for uid, staff in role_data.items():
                if not isinstance(staff, dict):
                    continue
                    
                staff_restaurant_id = staff.get("restaurantID") or staff.get("RestaurantID") or staff.get("restaurant_id")
                
                if staff and staff_restaurant_id and str(staff_restaurant_id) == str(restaurant_id):
                    full_name = f"{staff.get('firstname', '')} {staff.get('middlename', '')} {staff.get('lastname', '')}".strip()
                    
                    if uid == user_id:
                        print(f"   ✓ Found Marjorie in API logic!")
                        print(f"     Role collection: {role}")
                        print(f"     Full name: {full_name}")
                    
                    clean_staffs.append({
                        "id": uid,
                        "name": full_name,
                        "email": staff.get("email"),
                        "role": role
                    })
        
        print(f"\n   Total staff that would be returned: {len(clean_staffs)}")
        
        # Check if Marjorie is in the list
        marjorie_in_list = any(s['id'] == user_id for s in clean_staffs)
        if marjorie_in_list:
            print(f"   ✓ Marjorie WILL be returned by the API")
        else:
            print(f"   ❌ Marjorie will NOT be returned by the API")
            
    except Exception as e:
        print(f"   Error: {str(e)}")

if __name__ == "__main__":
    test_specific_user()
