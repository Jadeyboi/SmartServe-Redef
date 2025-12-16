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

def update_lavie_sky_coordinates():
    """Update coordinates for La Vie en the Sky"""
    
    restaurant_id = "REST-20251214-0002"
    latitude = 10.3740767711629
    longitude = 123.87085789141231
    
    ref = db.reference(f'restaurants/{restaurant_id}')
    restaurant = ref.get()
    
    if not restaurant:
        print(f"❌ Restaurant {restaurant_id} not found")
        return
    
    print(f"\n{'='*60}")
    print(f"Updating: {restaurant.get('restaurantName', 'N/A')}")
    print(f"{'='*60}")
    print(f"Old Coordinates:")
    print(f"  Latitude: {restaurant.get('latitude', 'NOT SET')}")
    print(f"  Longitude: {restaurant.get('longitude', 'NOT SET')}")
    print(f"\nNew Coordinates:")
    print(f"  Latitude: {latitude}")
    print(f"  Longitude: {longitude}")
    
    # Update the restaurant with correct coordinates
    ref.update({
        'latitude': latitude,
        'longitude': longitude
    })
    
    print(f"\n✅ Coordinates updated successfully!")
    print(f"{'='*60}\n")
    
    # Verify the update
    updated_restaurant = ref.get()
    print("✅ VERIFICATION:")
    print(f"Restaurant: {updated_restaurant.get('restaurantName')}")
    print(f"Latitude: {updated_restaurant.get('latitude')}")
    print(f"Longitude: {updated_restaurant.get('longitude')}")

if __name__ == "__main__":
    update_lavie_sky_coordinates()
