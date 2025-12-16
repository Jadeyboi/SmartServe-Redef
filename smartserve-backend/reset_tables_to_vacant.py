"""
Reset tables to vacant status for testing reservations
"""
from app.firebase import get_db

def reset_tables_to_vacant(restaurant_id=None):
    db = get_db()
    
    print("\n" + "="*60)
    print("RESETTING TABLES TO VACANT")
    print("="*60)
    
    # Get all AIs
    ais_snapshot = db.child("ais").get()
    ais_data = ais_snapshot.val() if hasattr(ais_snapshot, "val") else ais_snapshot
    
    if not ais_data:
        print("❌ No AI instances found")
        return
    
    tables_reset = 0
    
    for ai_id, ai_info in ais_data.items():
        # If restaurant_id specified, only reset tables for that restaurant
        if restaurant_id and ai_info.get("restaurantID") != restaurant_id:
            continue
        
        print(f"\n🤖 AI: {ai_info.get('aiName')} ({ai_id})")
        print(f"   Restaurant ID: {ai_info.get('restaurantID')}")
        
        # Get detection data
        detection_snapshot = db.child("detection").child("latest").child(ai_id).get()
        detection_data = detection_snapshot.val() if hasattr(detection_snapshot, "val") else detection_snapshot
        
        if detection_data and isinstance(detection_data, dict):
            objects = detection_data.get("objects", {})
            if objects:
                for obj_id, obj in objects.items():
                    if obj.get("label") == "table":
                        current_status = obj.get("status", "unknown")
                        if current_status != "vacant":
                            # Reset to vacant
                            db.child("detection").child("latest").child(ai_id).child("objects").child(obj_id).update({
                                "status": "vacant"
                            })
                            print(f"   ✅ Reset table {obj_id}: {current_status} → vacant")
                            tables_reset += 1
                        else:
                            print(f"   ℹ️  Table {obj_id}: already vacant")
    
    print(f"\n{'='*60}")
    print(f"✅ Total tables reset to vacant: {tables_reset}")
    print("="*60 + "\n")

if __name__ == "__main__":
    # Reset tables for Pizza Palace
    restaurant_id = "7ce2cee1-b8e4-4259-8c71-f81a62f7a10e"
    reset_tables_to_vacant(restaurant_id)
    
    # Or reset all tables:
    # reset_tables_to_vacant()
