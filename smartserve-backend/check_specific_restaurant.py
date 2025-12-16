"""
Check available tables for a specific restaurant
"""
from app.firebase import get_db
from app.controllers.RestaurantController import RestaurantController

def check_restaurant_tables(restaurant_id):
    db = get_db()
    
    print("\n" + "="*60)
    print(f"CHECKING RESTAURANT: {restaurant_id}")
    print("="*60)
    
    # Get restaurant info
    restaurant_snapshot = db.child("restaurants").child(restaurant_id).get()
    restaurant_data = restaurant_snapshot.val() if hasattr(restaurant_snapshot, "val") else restaurant_snapshot
    
    if restaurant_data:
        print(f"\n📍 Restaurant: {restaurant_data.get('restaurantName')}")
        print(f"   Address: {restaurant_data.get('address')}")
    else:
        print(f"❌ Restaurant {restaurant_id} not found!")
        return
    
    # Get available tables using the controller method
    available_tables = RestaurantController.get_available_tables_by_restaurantID(restaurant_id)
    
    print(f"\n✅ Available Tables: {len(available_tables)}")
    for table in available_tables:
        print(f"   - AI: {table['aiID']}, Table: {table['tableID']}")
    
    if not available_tables:
        print("\n⚠️ NO VACANT TABLES FOUND!")
        print("\nChecking AI instances for this restaurant:")
        
        ais_snapshot = db.child("ais").get()
        ais_data = ais_snapshot.val() if hasattr(ais_snapshot, "val") else ais_snapshot
        
        if ais_data:
            found_ai = False
            for ai_id, ai_info in ais_data.items():
                if ai_info.get("restaurantID") == restaurant_id:
                    found_ai = True
                    print(f"\n  AI: {ai_info.get('aiName')} ({ai_id})")
                    
                    # Check detection data
                    detection_snapshot = db.child("detection").child("latest").child(ai_id).get()
                    detection_data = detection_snapshot.val() if hasattr(detection_snapshot, "val") else detection_snapshot
                    
                    if detection_data and isinstance(detection_data, dict):
                        objects = detection_data.get("objects", {})
                        if objects:
                            for obj_id, obj in objects.items():
                                if obj.get("label") == "table":
                                    print(f"    - Table {obj_id}: {obj.get('status', 'unknown')}")
                        else:
                            print("    ⚠️ No objects in detection data")
                    else:
                        print("    ⚠️ No detection data for this AI")
            
            if not found_ai:
                print("\n  ⚠️ No AI instances linked to this restaurant!")
        else:
            print("\n  ⚠️ No AI instances found in database!")
    
    print("\n" + "="*60)

if __name__ == "__main__":
    # Test with Pizza Palace
    restaurant_id = "7ce2cee1-b8e4-4259-8c71-f81a62f7a10e"
    check_restaurant_tables(restaurant_id)
