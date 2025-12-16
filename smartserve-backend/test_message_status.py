"""
Test script to check message status in Firebase
"""
import firebase_admin
from firebase_admin import credentials, db
import json

# Initialize Firebase
cred = credentials.Certificate("firebase_credentials.json")
try:
    firebase_admin.get_app()
except ValueError:
    firebase_admin.initialize_app(cred, {
        'databaseURL': 'https://smartserve-3b1c5-default-rtdb.firebaseio.com/'
    })

# Get all messages for a restaurant
restaurant_id = input("Enter restaurant ID: ")

messages_ref = db.reference(f'messages/{restaurant_id}')
messages = messages_ref.get()

if messages:
    print(f"\n=== Messages for Restaurant {restaurant_id} ===\n")
    for msg_id, msg_data in messages.items():
        print(f"Message ID: {msg_id}")
        print(f"  Customer: {msg_data.get('customerName')} (ID: {msg_data.get('customerID')})")
        print(f"  Sender: {msg_data.get('sender')}")
        print(f"  Status: {msg_data.get('status')}")
        print(f"  Message: {msg_data.get('message')[:50]}...")
        print(f"  Timestamp: {msg_data.get('timestamp')}")
        print()
else:
    print(f"No messages found for restaurant {restaurant_id}")
