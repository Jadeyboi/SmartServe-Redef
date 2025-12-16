"""
Script to assign restaurant IDs to existing staff members
"""
import sys
sys.path.insert(0, '.')

from app.firebase import get_db

def list_restaurants():
    """List all available restaurants"""
    db = get_db()
    restaurants_ref = db.child("restaurants")
    restaurants = restaurants_ref.get()
    
    restaurants_dict = restaurants.val() if hasattr(restaurants, 'val') else restaurants
    
    if not restaurants_dict:
        print("No restaurants found in database")
        return []
    
    restaurant_list = []
    for rest_id, rest_data in restaurants_dict.items():
        if isinstance(rest_data, dict):
            restaurant_list.append({
                'id': rest_id,
                'name': rest_data.get('name', 'Unknown'),
                'address': rest_data.get('address', 'N/A')
            })
    
    return restaurant_list

def assign_restaurant_to_all_staff(restaurant_id):
    """Assign a restaurant ID to all staff members that don't have one"""
    db = get_db()
    roles = ["chefs", "managers", "staffs", "cashiers", "waiters"]
    
    updated_count = 0
    
    for role in roles:
        snapshot = db.child("users").child(role).get()
        role_data = snapshot.val() if hasattr(snapshot, "val") else snapshot
        
        if not role_data or not isinstance(role_data, dict):
            continue
        
        for uid, staff in role_data.items():
            if not isinstance(staff, dict):
                continue
            
            current_restaurant_id = staff.get("restaurantID") or staff.get("RestaurantID") or staff.get("restaurant_id")
            
            if not current_restaurant_id:
                # Update the staff member with restaurant ID
                db.child("users").child(role).child(uid).update({
                    'restaurantID': restaurant_id,
                    'RestaurantID': restaurant_id
                })
                
                name = f"{staff.get('firstname', '')} {staff.get('lastname', '')}".strip() or staff.get('email', 'Unknown')
                print(f"   ✓ Assigned restaurant to: {name} ({role})")
                updated_count += 1
    
    return updated_count

def main():
    print("=" * 60)
    print("Assign Restaurant to Staff Members")
    print("=" * 60)
    
    # List available restaurants
    print("\nAvailable Restaurants:")
    print("-" * 60)
    restaurants = list_restaurants()
    
    if not restaurants:
        print("No restaurants found. Please create a restaurant first.")
        return
    
    for idx, restaurant in enumerate(restaurants, 1):
        print(f"{idx}. {restaurant['name']}")
        print(f"   ID: {restaurant['id']}")
        print(f"   Address: {restaurant['address']}\n")
    
    # Use the first restaurant by default
    if restaurants:
        restaurant_id = restaurants[0]['id']
        restaurant_name = restaurants[0]['name']
        
        print(f"\nAssigning all staff without restaurant to: {restaurant_name}")
        print(f"Restaurant ID: {restaurant_id}")
        print("-" * 60)
        
        updated_count = assign_restaurant_to_all_staff(restaurant_id)
        
        print(f"\n✓ Successfully assigned restaurant to {updated_count} staff members!")
        print("\nNow staff should appear in the Staff Management page.")

if __name__ == "__main__":
    main()
