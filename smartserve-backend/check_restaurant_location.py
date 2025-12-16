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

def check_restaurant_location(restaurant_id):
    """Check if a restaurant has location coordinates"""
    ref = db.reference(f'restaurants/{restaurant_id}')
    restaurant = ref.get()
    
    if not restaurant:
        print(f"❌ Restaurant {restaurant_id} not found")
        return
    
    print(f"\n{'='*60}")
    print(f"Restaurant: {restaurant.get('restaurantName', 'N/A')}")
    print(f"ID: {restaurant_id}")
    print(f"{'='*60}")
    print(f"Address: {restaurant.get('address', 'N/A')}")
    print(f"Latitude: {restaurant.get('latitude', 'NOT SET')}")
    print(f"Longitude: {restaurant.get('longitude', 'NOT SET')}")
    print(f"{'='*60}\n")
    
    if not restaurant.get('latitude') or not restaurant.get('longitude'):
        print("⚠️  WARNING: Restaurant does not have coordinates set!")
        print("   The frontend will show 'Restaurant location not available'")
        print("\n💡 To fix this, you need to:")
        print("   1. Get the GPS coordinates for the address")
        print("   2. Update the restaurant with latitude and longitude")
        print(f"\n   Example for '{restaurant.get('address', 'N/A')}':")
        print("   - You can use Google Maps to find coordinates")
        print("   - Right-click on the location and select the coordinates")
    else:
        print("✅ Restaurant has valid coordinates!")
        print(f"   📍 Location: {restaurant.get('latitude')}, {restaurant.get('longitude')}")

if __name__ == "__main__":
    # Check the restaurant from your example
    restaurant_id = "REST-20251214-0001"
    check_restaurant_location(restaurant_id)
    
    # List all restaurants
    print("\n" + "="*60)
    print("ALL RESTAURANTS IN DATABASE:")
    print("="*60)
    
    all_restaurants = db.reference('restaurants').get()
    if all_restaurants:
        for rest_id, rest_data in all_restaurants.items():
            has_coords = rest_data.get('latitude') and rest_data.get('longitude')
            status = "✅" if has_coords else "❌"
            print(f"{status} {rest_id}: {rest_data.get('restaurantName', 'N/A')}")
            if has_coords:
                print(f"   📍 {rest_data.get('latitude')}, {rest_data.get('longitude')}")
            else:
                print(f"   ⚠️  No coordinates")
    else:
        print("No restaurants found")
