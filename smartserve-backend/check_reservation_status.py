import firebase_admin
from firebase_admin import credentials, db
import os

# Initialize Firebase
cred_path = os.path.join(os.path.dirname(__file__), 'firebase_credentials.json')
if not firebase_admin._apps:
    cred = credentials.Certificate(cred_path)
    firebase_admin.initialize_app(cred, {
        'databaseURL': 'https://dummy-smartserve-default-rtdb.asia-southeast1.firebasedatabase.app/'
    })

# Get database reference
database = db.reference()

print("\n=== Checking Reservation Statuses ===\n")

# Check all status nodes
statuses = ['pending', 'pending_payment', 'confirmed', 'cancelled', 'rejected']

for status in statuses:
    ref = database.child('reservations').child(status).get()
    if ref:
        count = len(ref) if isinstance(ref, dict) else 0
        print(f"{status.upper()}: {count} reservations")
        if isinstance(ref, dict):
            for res_id, res_data in ref.items():
                print(f"  - {res_id[:8]}... | {res_data.get('restaurantName')} | {res_data.get('customerName')}")
    else:
        print(f"{status.upper()}: 0 reservations")

print("\n" + "="*50 + "\n")
