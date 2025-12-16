"""
Check which tables belong to which restaurant
"""
from app.firebase import get_db

def check_restaurant_tables():
    db = get_db()
    
    print("\n" + "="*60)
    print("RESTAURANT TABLES MAPPING")
    print("="*60)
    
    # Get all restaurants
    restaurants_snapshot = db.child("restaurants").get()
    restaurants_data = restaurants_snapshot.val() if hasattr(restaurants_snapshot, "val") else restaurants_snapshot
    
    if not restaurants_data:
        print("❌ No restaurants found")
        return
    
    # Get all AIs
    ais_snapshot = db.child("ais").get()
    ais_data = ais_snapshot.val() if hasattr(ais_snapshot, "val") else ais_snapshot
    
    if not ais_data:
        print("❌ No AI instances found")
        return
    
    for restaurant_id, restaurant_info in restaurants_data.items():
        restaurant_name = restaurant_info.get("restaurantName", "Unknown")
        print(f"\n🏪 {restaurant_name}")
        print(f"   ID: {restaurant_id}")
        
        # Find AIs for this restaurant
        restaurant_ais = []
        for ai_id, ai_info in ais_data.items():
            if ai_info.get("restaurantID") == restaurant_id:
                restaurant_ais.append((ai_id, ai_info))
        
        if not restaurant_ais:
            print(f"   ⚠️  No AI instances assigned")
            continue
        
        print(f"   ✅ {len(restaurant_ais)} AI instance(s)")
        
        total_vacant = 0
        total_occupied = 0
        total_reserved = 0
        
        for ai_id, ai_info in restaurant_ais:
            print(f"\n   🤖 AI: {ai_info.get('aiName', 'Unknown')} ({ai_id})")
            
            # Get detection data
            detection_snapshot = db.child("detection").child("latest").child(ai_id).get()
            detection_data = detection_snapshot.val() if hasattr(detection_snapshot, "val") else detection_snapshot
            
            if not detection_data or not isinstance(detection_data, dict):
                print(f"      ⚠️  No detection data")
                continue
            
            objects = detection_data.get("objects", {})
            if not objects:
                print(f"      ⚠️  No objects detected")
                continue
            
            vacant = 0
            occupied = 0
            reserved = 0
            
            for obj_id, obj in objects.items():
                if obj.get("label") == "table":
                    status = obj.get("status", "unknown")
                    if status == "vacant":
                        vacant += 1
                    elif status == "occupied":
                        occupied += 1
                    elif status == "reserved":
                        reserved += 1
            
            print(f"      ✅ Vacant: {vacant}")
            print(f"      🔴 Occupied: {occupied}")
            print(f"      🟡 Reserved: {reserved}")
            
            total_vacant += vacant
            total_occupied += occupied
            total_reserved += reserved
        
        print(f"\n   📊 TOTAL for {restaurant_name}:")
        print(f"      ✅ Vacant: {total_vacant}")
        print(f"      🔴 Occupied: {total_occupied}")
        print(f"      🟡 Reserved: {total_reserved}")
    
    print("\n" + "="*60 + "\n")

if __name__ == "__main__":
    check_restaurant_tables()
