"""
Add mock tables for restaurants that don't have AI instances
This is a temporary solution for testing
"""
from app.firebase import get_db
import uuid

def add_mock_tables(restaurant_id, restaurant_name, num_tables=5):
    """
    Add mock AI instance and tables for a restaurant
    """
    db = get_db()
    
    print(f"\n{'='*60}")
    print(f"Adding mock tables for: {restaurant_name}")
    print(f"Restaurant ID: {restaurant_id}")
    print(f"{'='*60}\n")
    
    # Create a mock AI instance
    ai_id = str(uuid.uuid4())[:8].upper()
    ai_name = f"{restaurant_name} - Mock AI"
    
    ai_data = {
        "aiID": ai_id,
        "aiName": ai_name,
        "restaurantID": restaurant_id,
        "status": "active",
        "createdAt": "2025-12-08T00:00:00Z"
    }
    
    print(f"📝 Creating AI instance: {ai_name} ({ai_id})")
    db.child("ais").child(ai_id).set(ai_data)
    print(f"   ✅ AI instance created")
    
    # Create mock tables
    print(f"\n📝 Creating {num_tables} mock tables...")
    
    objects = {}
    for i in range(1, num_tables + 1):
        table_id = f"table_{i}"
        objects[table_id] = {
            "label": "table",
            "status": "vacant",
            "confidence": 0.95,
            "bbox": [100 * i, 100, 150, 150],  # Mock bounding box
            "tableNumber": i
        }
        print(f"   ✅ Created {table_id}")
    
    # Save detection data
    detection_data = {
        "timestamp": "2025-12-08T00:00:00Z",
        "objects": objects
    }
    
    db.child("detection").child("latest").child(ai_id).set(detection_data)
    print(f"\n✅ Successfully added {num_tables} tables to {restaurant_name}")
    print(f"{'='*60}\n")

def main():
    db = get_db()
    
    print("\n" + "="*60)
    print("ADDING MOCK TABLES FOR RESTAURANTS WITHOUT AI")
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
    
    # Find restaurants without AI
    restaurants_without_ai = []
    
    for restaurant_id, restaurant_info in restaurants_data.items():
        restaurant_name = restaurant_info.get("restaurantName", "Unknown")
        
        # Check if restaurant has AI
        has_ai = False
        if ais_data:
            for ai_id, ai_info in ais_data.items():
                if ai_info.get("restaurantID") == restaurant_id:
                    has_ai = True
                    break
        
        if not has_ai:
            restaurants_without_ai.append((restaurant_id, restaurant_name))
    
    if not restaurants_without_ai:
        print("\n✅ All restaurants have AI instances!")
        return
    
    print(f"\n📋 Found {len(restaurants_without_ai)} restaurants without AI:\n")
    for i, (rid, rname) in enumerate(restaurants_without_ai, 1):
        print(f"{i}. {rname} ({rid})")
    
    print("\n" + "="*60)
    choice = input("\nAdd mock tables to ALL restaurants? (y/n): ")
    
    if choice.lower() == 'y':
        for restaurant_id, restaurant_name in restaurants_without_ai:
            add_mock_tables(restaurant_id, restaurant_name, num_tables=5)
        
        print("\n" + "="*60)
        print("✅ COMPLETE! All restaurants now have tables")
        print("="*60 + "\n")
    else:
        print("\n❌ Cancelled")

if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\n\n⚠️  Cancelled by user")
    except Exception as e:
        print(f"\n❌ Error: {str(e)}")
        import traceback
        traceback.print_exc()
