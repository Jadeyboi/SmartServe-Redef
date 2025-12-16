"""
Test the chef orders API directly
"""
import sys
sys.path.insert(0, '.')

from app.controllers.ChefController import ChefController

def test_chef_api():
    print("=" * 60)
    print("Testing Chef Orders API")
    print("=" * 60)
    
    try:
        # Call the get_orders method
        orders = ChefController.get_orders()
        
        print(f"\n✓ API returned {len(orders)} orders\n")
        
        if orders:
            for idx, order in enumerate(orders, 1):
                print(f"Order {idx}:")
                print(f"  ID: {order.get('id')}")
                print(f"  Dish: {order.get('dishName')}")
                print(f"  Quantity: {order.get('quantity')}")
                print(f"  Customer: {order.get('customerName')}")
                print(f"  Table: {order.get('tableNumber')}")
                print(f"  Status: {order.get('status')}")
                print(f"  Reservation Date: {order.get('reservationDate')}")
                print(f"  Reservation Time: {order.get('reservationTime')}")
                if order.get('specialInstructions'):
                    print(f"  Special Instructions: {order.get('specialInstructions')}")
                print()
        else:
            print("❌ No orders returned")
            print("\nPossible reasons:")
            print("  1. No confirmed reservations exist")
            print("  2. Confirmed reservations don't have 'orders' array")
            print("  3. Orders array is empty")
    
    except Exception as e:
        print(f"\n❌ Error: {str(e)}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    test_chef_api()
