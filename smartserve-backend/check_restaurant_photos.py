"""
Check which restaurants have photos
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

# Get all restaurants
restaurants_ref = db.reference('restaurants')
restaurants = restaurants_ref.get()

if restaurants:
    print("\n=== Restaurant Photos ===\n")
    for restaurant_id, restaurant_data in restaurants.items():
        print(f"Restaurant: {restaurant_data.get('restaurantName')}")
        print(f"  ID: {restaurant_id}")
        print(f"  Photo URL: {restaurant_data.get('photoURL', 'NO PHOTO')}")
        print()
else:
    print("No restaurants found")
