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

def add_coordinates(restaurant_id, latitude, longitude):
    """Add GPS coordinates to a restaurant"""
    ref = db.reference(f'restaurants/{restaurant_id}')
    restaurant = ref.get()
    
    if not restaurant:
        print(f"❌ Restaurant {restaurant_id} not found")
        return
    
    print(f"\n{'='*60}")
    print(f"Updating Restaurant: {restaurant.get('restaurantName', 'N/A')}")
    print(f"Address: {restaurant.get('address', 'N/A')}")
    print(f"{'='*60}")
    print(f"Setting coordinates:")
    print(f"  Latitude: {latitude}")
    print(f"  Longitude: {longitude}")
    
    # Update the restaurant with coordinates
    ref.update({
        'latitude': latitude,
        'longitude': longitude
    })
    
    print(f"✅ Coordinates updated successfully!")
    print(f"{'='*60}\n")

if __name__ == "__main__":
    # Coordinates for "371 Gorordo Ave, Cebu City, 6000 Cebu"
    # La Vie Parisienne Cebu - actual location
    restaurant_id = "REST-20251214-0001"
    latitude = 10.3157
    longitude = 123.8854
    
    print("\n🌍 Adding GPS coordinates for La Vie Parisienne...")
    print(f"📍 Location: 371 Gorordo Ave, Cebu City, 6000 Cebu")
    print(f"🗺️  Coordinates: {latitude}, {longitude}")
    
    add_coordinates(restaurant_id, latitude, longitude)
    
    # Verify the update
    ref = db.reference(f'restaurants/{restaurant_id}')
    updated_restaurant = ref.get()
    
    print("\n✅ VERIFICATION:")
    print(f"Restaurant: {updated_restaurant.get('restaurantName')}")
    print(f"Latitude: {updated_restaurant.get('latitude')}")
    print(f"Longitude: {updated_restaurant.get('longitude')}")
    print("\n🎉 The frontend should now show the restaurant location on the map!")
