"""
Check current message statuses in Firebase
"""
import firebase_admin
from firebase_admin import credentials, db

# Initialize Firebase
cred = credentials.Certificate("firebase_credentials.json")
try:
    firebase_admin.get_app()
except ValueError:
    firebase_admin.initialize_app(cred, {
        'databaseURL': 'https://dummy-smartserve-default-rtdb.asia-southeast1.firebasedatabase.app'
    })

# Get messages for the restaurant
restaurant_id = "7ce2cee1-b8e4-4259-8c71-f81a62f7a10e"
messages_ref = db.reference(f'messages/{restaurant_id}')
messages = messages_ref.get()

if messages:
    print(f"\n=== Messages for Restaurant {restaurant_id} ===\n")
    unread_ids = []
    for msg_id, msg_data in messages.items():
        print(f"Message ID: {msg_id}")
        print(f"  Customer: {msg_data.get('customerName')} (ID: {msg_data.get('customerID')})")
        print(f"  Sender: {msg_data.get('sender')}")
        print(f"  Status: {msg_data.get('status')}")
        print(f"  Message: {msg_data.get('message')[:40]}...")
        print()
        if msg_data.get('status') == 'unread' and msg_data.get('sender') == 'customer':
            unread_ids.append(msg_id)
    
    if unread_ids:
        print(f"\n=== Unread Message IDs ===")
        for uid in unread_ids:
            print(uid)
else:
    print(f"No messages found for restaurant {restaurant_id}")
