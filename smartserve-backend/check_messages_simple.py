"""
Simple script to check all messages in Firebase
"""
import firebase_admin
from firebase_admin import credentials, db

# Initialize Firebase
cred = credentials.Certificate("firebase_credentials.json")
try:
    firebase_admin.get_app()
except ValueError:
    firebase_admin.initialize_app(cred, {
        'databaseURL': 'https://smartserve-3b1c5-default-rtdb.firebaseio.com/'
    })

# Get all messages
messages_ref = db.reference('messages')
all_messages = messages_ref.get()

if all_messages:
    print("\n=== ALL MESSAGES IN FIREBASE ===\n")
    for restaurant_id, messages in all_messages.items():
        print(f"Restaurant ID: {restaurant_id}")
        for msg_id, msg_data in messages.items():
            print(f"  Message ID: {msg_id[:8]}...")
            print(f"    Customer: {msg_data.get('customerName')} (ID: {msg_data.get('customerID')})")
            print(f"    Sender: {msg_data.get('sender')}")
            print(f"    Status: {msg_data.get('status')}")
            print(f"    Message: {msg_data.get('message')[:30]}...")
            print()
else:
    print("No messages found in Firebase")
