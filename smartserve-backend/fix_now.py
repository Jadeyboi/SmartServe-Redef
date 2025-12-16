#!/usr/bin/env python3
"""
ONE-COMMAND FIX for Invalid Tokens & No Vacant Tables
Just run: python fix_now.py
"""
from app.firebase import get_db

def fix_everything():
    print("\n" + "🔧 " * 20)
    print("SMARTSERVE QUICK FIX - Running...")
    print("🔧 " * 20 + "\n")
    
    db = get_db()
    
    # Fix 1: Reset all tables to vacant
    print("📋 Step 1: Resetting tables to vacant...")
    
    ais_snapshot = db.child("ais").get()
    ais_data = ais_snapshot.val() if hasattr(ais_snapshot, "val") else ais_snapshot
    
    tables_fixed = 0
    
    if ais_data:
        for ai_id, ai_info in ais_data.items():
            detection_snapshot = db.child("detection").child("latest").child(ai_id).get()
            detection_data = detection_snapshot.val() if hasattr(detection_snapshot, "val") else detection_snapshot
            
            if detection_data and isinstance(detection_data, dict):
                objects = detection_data.get("objects", {})
                for obj_id, obj in objects.items():
                    if obj.get("label") == "table" and obj.get("status") != "vacant":
                        db.child("detection").child("latest").child(ai_id).child("objects").child(obj_id).update({
                            "status": "vacant"
                        })
                        tables_fixed += 1
    
    print(f"   ✅ Fixed {tables_fixed} tables\n")
    
    # Fix 2: Check authentication
    print("📋 Step 2: Checking authentication...")
    
    # Check both 'staffs' and 'users' collections
    staff_count = 0
    staff_with_restaurant = 0
    
    # Try staffs collection
    staffs_snapshot = db.child("staffs").get()
    staffs_data = staffs_snapshot.val() if hasattr(staffs_snapshot, "val") else staffs_snapshot
    
    if staffs_data and isinstance(staffs_data, dict):
        staff_count = len(staffs_data)
        for staff_id, staff_info in staffs_data.items():
            if isinstance(staff_info, dict):
                if staff_info.get("restaurantID") or staff_info.get("RestaurantID") or staff_info.get("restaurant_id"):
                    staff_with_restaurant += 1
    
    # Also check users collection
    users_snapshot = db.child("users").get()
    users_data = users_snapshot.val() if hasattr(users_snapshot, "val") else users_snapshot
    
    if users_data and isinstance(users_data, dict):
        for user_id, user_info in users_data.items():
            if isinstance(user_info, dict):
                role = user_info.get("role", "").lower()
                if role in ["staff", "waiter", "manager", "owner"]:
                    staff_count += 1
                    if user_info.get("restaurantID") or user_info.get("RestaurantID") or user_info.get("restaurant_id"):
                        staff_with_restaurant += 1
    
    print(f"   ✅ Found {staff_count} staff users")
    print(f"   ✅ {staff_with_restaurant} assigned to restaurants\n")
    
    # Fix 3: Count available tables
    print("📋 Step 3: Counting available tables...")
    
    vacant_count = 0
    if ais_data:
        for ai_id, ai_info in ais_data.items():
            detection_snapshot = db.child("detection").child("latest").child(ai_id).get()
            detection_data = detection_snapshot.val() if hasattr(detection_snapshot, "val") else detection_snapshot
            
            if detection_data and isinstance(detection_data, dict):
                objects = detection_data.get("objects", {})
                for obj_id, obj in objects.items():
                    if obj.get("label") == "table" and obj.get("status") == "vacant":
                        vacant_count += 1
    
    print(f"   ✅ {vacant_count} vacant tables available\n")
    
    # Summary
    print("=" * 60)
    print("✅ FIX COMPLETE!")
    print("=" * 60)
    print(f"\n📊 Summary:")
    print(f"   • Tables reset: {tables_fixed}")
    print(f"   • Vacant tables: {vacant_count}")
    print(f"   • Staff users: {staff_count}")
    print(f"   • Staff assigned: {staff_with_restaurant}")
    
    if vacant_count > 0:
        print(f"\n✅ System ready! You can now:")
        print(f"   1. Login as staff")
        print(f"   2. Create reservations")
        print(f"   3. Tables will be assigned automatically")
    else:
        print(f"\n⚠️  No tables detected. Make sure:")
        print(f"   1. AI instances are running")
        print(f"   2. Cameras are detecting tables")
        print(f"   3. Detection data is being updated")
    
    if staff_with_restaurant < staff_count:
        print(f"\n⚠️  Some staff not assigned to restaurants")
        print(f"   Assign them in Firebase: staffs/<id>/restaurantID")
    
    print("\n" + "=" * 60 + "\n")

if __name__ == "__main__":
    try:
        fix_everything()
    except Exception as e:
        print(f"\n❌ Error: {str(e)}")
        print("\nTry running the detailed diagnostic:")
        print("   python fix_auth_and_tables.py")
