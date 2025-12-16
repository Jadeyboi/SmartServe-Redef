"""
Script to check detection data and available tables for restaurants
"""
from app.firebase import get_db

def check_detection_data():
    db = get_db()
    
    print("\n" + "="*60)
    print("CHECKING DETECTION DATA")
    print("="*60)
    
    # Check restaurants
    print("\n📍 RESTAURANTS:")
    restaurants_snapshot = db.child("restaurants").get()
    restaurants_data = restaurants_snapshot.val() if hasattr(restaurants_snapshot, "val") else restaurants_snapshot
    
    if restaurants_data:
        for rest_id, rest_info in restaurants_data.items():
            print(f"  - {rest_info.get('restaurantName')} (ID: {rest_id})")
    else:
        print("  ⚠️ No restaurants found")
    
    # Check AIs
    print("\n🤖 AI INSTANCES:")
    ais_snapshot = db.child("ais").get()
    ais_data = ais_snapshot.val() if hasattr(ais_snapshot, "val") else ais_snapshot
    
    if ais_data:
        for ai_id, ai_info in ais_data.items():
            rest_id = ai_info.get("restaurantID", "None")
            print(f"  - {ai_info.get('aiName')} (ID: {ai_id})")
            print(f"    Restaurant ID: {rest_id}")
    else:
        print("  ⚠️ No AI instances found")
    
    # Check detection data
    print("\n🔍 DETECTION DATA:")
    detection_snapshot = db.child("detection").child("latest").get()
    detection_data = detection_snapshot.val() if hasattr(detection_snapshot, "val") else detection_snapshot
    
    if detection_data:
        for ai_id, ai_detection in detection_data.items():
            print(f"\n  AI ID: {ai_id}")
            objects = ai_detection.get("objects", {})
            if objects:
                tables = [obj for obj_id, obj in objects.items() if obj.get("label") == "table"]
                vacant_tables = [obj for obj in tables if obj.get("status") == "vacant"]
                print(f"    Total tables: {len(tables)}")
                print(f"    Vacant tables: {len(vacant_tables)}")
                
                for obj_id, obj in objects.items():
                    if obj.get("label") == "table":
                        print(f"      - Table {obj_id}: {obj.get('status', 'unknown')}")
            else:
                print("    ⚠️ No objects detected")
    else:
        print("  ⚠️ No detection data found")
    
    print("\n" + "="*60)

if __name__ == "__main__":
    check_detection_data()
