"""
Migration Script: Convert UUIDs to Human-Readable IDs
This will create a mapping of old UUIDs to new readable IDs
"""
import sys
sys.path.append('.')

from app.firebase import get_db
from app.utils.id_generator import IDGenerator
from datetime import datetime

def migrate_ids():
    db = get_db()
    
    print("=" * 70)
    print("ID MIGRATION: UUID → Human-Readable IDs")
    print("=" * 70)
    print("\nThis will create a mapping of old IDs to new IDs.")
    print("Old IDs will still work, but new operations will use readable IDs.\n")
    
    # Create ID mapping node
    mapping = {}
    
    # 1. Migrate Restaurants
    print("\n[1/8] Migrating Restaurants...")
    restaurants_ref = db.child("restaurants")
    restaurants = restaurants_ref.get()
    restaurants_data = restaurants.val() if hasattr(restaurants, 'val') else restaurants
    
    if restaurants_data:
        for old_id, rest_data in restaurants_data.items():
            if isinstance(rest_data, dict):
                new_id = IDGenerator.generate('restaurant')
                mapping[old_id] = new_id
                print(f"  {old_id[:20]}... → {new_id}")
    
    # 2. Migrate Reservations (Confirmed)
    print("\n[2/8] Migrating Confirmed Reservations...")
    confirmed_ref = db.child("reservations").child("confirmed")
    confirmed = confirmed_ref.get()
    confirmed_data = confirmed.val() if hasattr(confirmed, 'val') else confirmed
    
    if confirmed_data:
        for old_id, res_data in confirmed_data.items():
            if isinstance(res_data, dict):
                new_id = IDGenerator.generate('reservation')
                mapping[old_id] = new_id
                print(f"  {old_id[:20]}... → {new_id}")
    
    # 3. Migrate Reservations (Pending)
    print("\n[3/8] Migrating Pending Reservations...")
    pending_ref = db.child("reservations").child("pending")
    pending = pending_ref.get()
    pending_data = pending.val() if hasattr(pending, 'val') else pending
    
    if pending_data:
        for old_id, res_data in pending_data.items():
            if isinstance(res_data, dict):
                new_id = IDGenerator.generate('reservation')
                mapping[old_id] = new_id
                print(f"  {old_id[:20]}... → {new_id}")
    
    # 4. Migrate Dishes
    print("\n[4/8] Migrating Dishes...")
    dishes_ref = db.child("dishes")
    dishes = dishes_ref.get()
    dishes_data = dishes.val() if hasattr(dishes, 'val') else dishes
    
    if dishes_data:
        for old_id, dish_data in dishes_data.items():
            if isinstance(dish_data, dict):
                new_id = IDGenerator.generate('dish')
                mapping[old_id] = new_id
                print(f"  {old_id[:20]}... → {new_id}")
    
    # 5. Migrate Menus
    print("\n[5/8] Migrating Menus...")
    menus_ref = db.child("menus")
    menus = menus_ref.get()
    menus_data = menus.val() if hasattr(menus, 'val') else menus
    
    if menus_data:
        for old_id, menu_data in menus_data.items():
            if isinstance(menu_data, dict):
                new_id = IDGenerator.generate('menu')
                mapping[old_id] = new_id
                print(f"  {old_id[:20]}... → {new_id}")
    
    # 6. Migrate Tables
    print("\n[6/8] Migrating Tables...")
    tables_ref = db.child("tables")
    tables = tables_ref.get()
    tables_data = tables.val() if hasattr(tables, 'val') else tables
    
    if tables_data:
        for old_id, table_data in tables_data.items():
            if isinstance(table_data, dict):
                new_id = IDGenerator.generate('table')
                mapping[old_id] = new_id
                print(f"  {old_id[:20]}... → {new_id}")
    
    # 7. Migrate Messages
    print("\n[7/8] Migrating Messages...")
    messages_ref = db.child("messages")
    messages = messages_ref.get()
    messages_data = messages.val() if hasattr(messages, 'val') else messages
    
    if messages_data:
        for old_id, msg_data in messages_data.items():
            if isinstance(msg_data, dict):
                new_id = IDGenerator.generate('message')
                mapping[old_id] = new_id
                print(f"  {old_id[:20]}... → {new_id}")
    
    # 8. Migrate Orders
    print("\n[8/8] Migrating Orders...")
    orders_ref = db.child("orders")
    orders = orders_ref.get()
    orders_data = orders.val() if hasattr(orders, 'val') else orders
    
    if orders_data:
        for old_id, order_data in orders_data.items():
            if isinstance(order_data, dict):
                new_id = IDGenerator.generate('order')
                mapping[old_id] = new_id
                print(f"  {old_id[:20]}... → {new_id}")
    
    # Save mapping to Firebase
    print("\n" + "=" * 70)
    print(f"Saving ID mapping ({len(mapping)} entries)...")
    db.child("id_mapping").set(mapping)
    
    print("\n✅ Migration complete!")
    print(f"   Total IDs migrated: {len(mapping)}")
    print("\nThe mapping has been saved to Firebase at 'id_mapping' node.")
    print("Old IDs will continue to work through the mapping.")
    print("\n" + "=" * 70)

if __name__ == '__main__':
    response = input("\n⚠️  This will create new IDs for all entities. Continue? (yes/no): ")
    if response.lower() == 'yes':
        migrate_ids()
    else:
        print("Migration cancelled.")
