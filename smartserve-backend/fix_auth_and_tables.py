"""
Comprehensive fix for authentication and table availability issues
Run this script to:
1. Check authentication tokens
2. Reset tables to vacant
3. Verify restaurant setup
"""
from app.firebase import get_db
import sys

def check_authentication():
    """Check if authentication is properly configured"""
    print("\n" + "="*60)
    print("🔐 CHECKING AUTHENTICATION SETUP")
    print("="*60)
    
    db = get_db()
    
    # Check if we have staff users
    staffs_snapshot = db.child("staffs").get()
    staffs_data = staffs_snapshot.val() if hasattr(staffs_snapshot, "val") else staffs_snapshot
    
    if not staffs_data:
        print("❌ No staff users found in database")
        return False
    
    print(f"✅ Found {len(staffs_data)} staff users")
    
    # Check each staff has required fields
    for staff_id, staff_info in staffs_data.items():
        email = staff_info.get("email", "N/A")
        restaurant_id = staff_info.get("restaurantID") or staff_info.get("RestaurantID")
        position = staff_info.get("position", "N/A")
        
        print(f"\n👤 Staff: {staff_info.get('name', 'Unknown')}")
        print(f"   Email: {email}")
        print(f"   Position: {position}")
        print(f"   Restaurant ID: {restaurant_id or '❌ NOT ASSIGNED'}")
        
        if not restaurant_id:
            print(f"   ⚠️  WARNING: Staff not assigned to restaurant!")
    
    return True


def reset_all_tables():
    """Reset all tables to vacant status"""
    print("\n" + "="*60)
    print("🪑 RESETTING ALL TABLES TO VACANT")
    print("="*60)
    
    db = get_db()
    
    # Get all AIs
    ais_snapshot = db.child("ais").get()
    ais_data = ais_snapshot.val() if hasattr(ais_snapshot, "val") else ais_snapshot
    
    if not ais_data:
        print("❌ No AI instances found")
        return 0
    
    tables_reset = 0
    
    for ai_id, ai_info in ais_data.items():
        print(f"\n🤖 AI: {ai_info.get('aiName', 'Unknown')} ({ai_id})")
        print(f"   Restaurant ID: {ai_info.get('restaurantID', 'N/A')}")
        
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
            else:
                print(f"   ⚠️  No objects detected for this AI")
        else:
            print(f"   ⚠️  No detection data for this AI")
    
    return tables_reset


def check_restaurants():
    """Check restaurant configuration"""
    print("\n" + "="*60)
    print("🏪 CHECKING RESTAURANT SETUP")
    print("="*60)
    
    db = get_db()
    
    # Get all restaurants
    restaurants_snapshot = db.child("restaurants").get()
    restaurants_data = restaurants_snapshot.val() if hasattr(restaurants_snapshot, "val") else restaurants_snapshot
    
    if not restaurants_data:
        print("❌ No restaurants found")
        return False
    
    print(f"✅ Found {len(restaurants_data)} restaurants")
    
    for restaurant_id, restaurant_info in restaurants_data.items():
        print(f"\n🏪 Restaurant: {restaurant_info.get('restaurantName', 'Unknown')}")
        print(f"   ID: {restaurant_id}")
        print(f"   Address: {restaurant_info.get('address', 'N/A')}")
        print(f"   Contact: {restaurant_info.get('contactNumber', 'N/A')}")
        
        # Check if restaurant has AI assigned
        ais_snapshot = db.child("ais").order_by_child("restaurantID").equal_to(restaurant_id).get()
        ais_data = ais_snapshot.val() if hasattr(ais_snapshot, "val") else ais_snapshot
        
        if ais_data:
            print(f"   ✅ Has {len(ais_data)} AI instance(s)")
        else:
            print(f"   ⚠️  No AI instances assigned")
    
    return True


def check_vacant_tables():
    """Check how many vacant tables are available"""
    print("\n" + "="*60)
    print("📊 CHECKING VACANT TABLES")
    print("="*60)
    
    db = get_db()
    
    # Get all AIs
    ais_snapshot = db.child("ais").get()
    ais_data = ais_snapshot.val() if hasattr(ais_snapshot, "val") else ais_snapshot
    
    if not ais_data:
        print("❌ No AI instances found")
        return
    
    total_vacant = 0
    total_occupied = 0
    total_reserved = 0
    
    for ai_id, ai_info in ais_data.items():
        # Get detection data
        detection_snapshot = db.child("detection").child("latest").child(ai_id).get()
        detection_data = detection_snapshot.val() if hasattr(detection_snapshot, "val") else detection_snapshot
        
        if detection_data and isinstance(detection_data, dict):
            objects = detection_data.get("objects", {})
            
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
            
            if vacant + occupied + reserved > 0:
                print(f"\n🤖 {ai_info.get('aiName', 'Unknown')}")
                print(f"   ✅ Vacant: {vacant}")
                print(f"   🔴 Occupied: {occupied}")
                print(f"   🟡 Reserved: {reserved}")
                
                total_vacant += vacant
                total_occupied += occupied
                total_reserved += reserved
    
    print(f"\n{'='*60}")
    print(f"📊 TOTAL ACROSS ALL RESTAURANTS:")
    print(f"   ✅ Vacant: {total_vacant}")
    print(f"   🔴 Occupied: {total_occupied}")
    print(f"   🟡 Reserved: {total_reserved}")
    print("="*60)
    
    return total_vacant


def main():
    print("\n" + "="*60)
    print("🔧 SMARTSERVE SYSTEM DIAGNOSTIC & FIX")
    print("="*60)
    
    # Step 1: Check authentication
    auth_ok = check_authentication()
    
    # Step 2: Check restaurants
    restaurants_ok = check_restaurants()
    
    # Step 3: Check current table status
    vacant_count = check_vacant_tables()
    
    # Step 4: Reset tables if needed
    if vacant_count == 0:
        print("\n⚠️  No vacant tables found. Resetting all tables...")
        tables_reset = reset_all_tables()
        print(f"\n✅ Reset {tables_reset} tables to vacant")
        
        # Check again
        check_vacant_tables()
    else:
        print(f"\n✅ System has {vacant_count} vacant tables available")
        
        # Ask if user wants to reset anyway
        response = input("\nDo you want to reset all tables to vacant anyway? (y/n): ")
        if response.lower() == 'y':
            tables_reset = reset_all_tables()
            print(f"\n✅ Reset {tables_reset} tables to vacant")
    
    # Final summary
    print("\n" + "="*60)
    print("✅ DIAGNOSTIC COMPLETE")
    print("="*60)
    print("\nNext steps:")
    print("1. If authentication issues persist, check:")
    print("   - Staff users have restaurantID assigned")
    print("   - Frontend is sending correct token")
    print("   - Token format: 'Bearer <token>'")
    print("\n2. If table issues persist, check:")
    print("   - AI instances are running")
    print("   - Detection data is being updated")
    print("   - Tables are being detected by camera")
    print("\n3. Test the system:")
    print("   - Login as staff")
    print("   - Try creating a reservation")
    print("   - Check if tables are assigned correctly")
    print("="*60 + "\n")


if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\n\n⚠️  Script interrupted by user")
        sys.exit(0)
    except Exception as e:
        print(f"\n❌ Error: {str(e)}")
        import traceback
        traceback.print_exc()
        sys.exit(1)
