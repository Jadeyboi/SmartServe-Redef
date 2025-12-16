"""
Test the mark-read endpoint directly
"""
import requests

restaurant_id = "7ce2cee1-b8e4-4259-8c71-f81a62f7a10e"
message_id = "aa3af68f-002b-47d4-9deb-412148e50586"  # One of the unread messages

url = f"http://localhost:5050/messages/mark-read/{restaurant_id}/{message_id}"

print(f"Calling: {url}")
response = requests.put(url)

print(f"Status: {response.status_code}")
print(f"Response: {response.json()}")
