import firebase_admin
from firebase_admin import credentials, db

# Initialize Firebase Admin SDK
cred = credentials.Certificate('firebase_credentials.json')

try:
    firebase_admin.get_app()
except ValueError:
    firebase_admin.initialize_app(cred, {
        'databaseURL': 'https://dummy-smartserve-default-rtdb.asia-southeast1.firebasedatabase.app'
    })

def update_restaurant_coords():
    """Update coordinates for all restaurants that need them"""
    
    # Restaurant coordinates (you can add more as needed)
    restaurant_coords = {
        "REST-20251214-0001": {
            "name": "La vie Parsienne",
            "latitude": 10.3157,
            "longitude": 123.8854,
            "note": "371 Gorordo Ave, Cebu City"
        },
        "REST-20251214-0002": {
            "name": "La Vie en the Sky",
            "latitude": 10.3200,  # Example coordinates - adjust as needed
            "longitude": 123.8900,
            "note": "Cebu City (adjust coordinates as needed)"
        }
    }
    
    print("\n" + "="*60)
    print("UPDATING RESTAURANT COORDINATES")
    print("="*60 + "\n")
    
    for rest_id, coords in restaurant_coords.items():
        ref = db.reference(f'restaurants/{rest_id}')
        restaurant = ref.get()
        
        if not restaurant:
            print(f"⚠️  Restaurant {rest_id} not found, skipping...")
            continue
        
        print(f"📍 {coords['name']}")
        print(f"   Location: {coords['note']}")
        print(f"   Coordinates: {coords['latitude']}, {coords['longitude']}")
        
        # Update coordinates
        ref.update({
            'latitude': coords['latitude'],
            'longitude': coords['longitude']
        })
        
        print(f"   ✅ Updated!\n")
    
    print("="*60)
    print("✅ ALL RESTAURANTS UPDATED")
    print("="*60)

if __name__ == "__main__":
    update_restaurant_coords()
