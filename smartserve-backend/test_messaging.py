"""
Test messaging functionality
"""
import requests
import json

BASE_URL = "http://localhost:5050"

def test_messaging():
    print("\n" + "="*60)
    print("TESTING MESSAGING SYSTEM")
    print("="*60)
    
    # Test data
    restaurant_id = "7ce2cee1-b8e4-4259-8c71-f81a62f7a10e"  # Pizza Palace
    
    print("\n1. Testing Get Restaurant Messages")
    print("-" * 60)
    response = requests.get(f"{BASE_URL}/messages/restaurant/{restaurant_id}")
    print(f"Status: {response.status_code}")
    if response.ok:
        data = response.json()
        print(f"Success: {data.get('success')}")
        print(f"Messages count: {len(data.get('messages', []))}")
        if data.get('messages'):
            print("\nSample message:")
            msg = data['messages'][0]
            print(f"  - From: {msg.get('customerName')}")
            print(f"  - Message: {msg.get('message')}")
            print(f"  - Status: {msg.get('status')}")
            print(f"  - Timestamp: {msg.get('timestamp')}")
    else:
        print(f"Error: {response.text}")
    
    print("\n" + "="*60)
    print("Test completed!")
    print("="*60 + "\n")

if __name__ == "__main__":
    test_messaging()
