"""
Test staff login to verify authentication works
"""
import requests

# Test staff login
email = input("Enter staff email: ")
password = input("Enter staff password: ")

url = "http://localhost:5050/users/staffs/login"

response = requests.post(url, json={
    "email": email,
    "password": password
})

print(f"\nStatus: {response.status_code}")
print(f"Response: {response.json()}")

if response.status_code == 200:
    data = response.json()
    print(f"\n✅ Login successful!")
    print(f"Token: {data.get('idToken', 'N/A')[:50]}...")
    print(f"User: {data.get('user', {})}")
else:
    print(f"\n❌ Login failed!")
