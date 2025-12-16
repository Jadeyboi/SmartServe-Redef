"""
Fix all 'replied' status messages to 'read' status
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

# Get all messages
messages_ref = db.reference('messages')
all_messages = messages_ref.get()

if all_messages:
    print("\n=== Fixing 'replied' status to 'read' ===\n")
    total_fixed = 0
    
    for restaurant_id, messages in all_messages.items():
        print(f"Restaurant ID: {restaurant_id}")
        for msg_id, msg_data in messages.items():
            if msg_data.get('status') == 'replied':
                print(f"  Fixing message {msg_id[:8]}... from 'replied' to 'read'")
                db.reference(f'messages/{restaurant_id}/{msg_id}').update({
                    'status': 'read'
                })
                total_fixed += 1
    
    print(f"\n✓ Fixed {total_fixed} messages")
else:
    print("No messages found in Firebase")
