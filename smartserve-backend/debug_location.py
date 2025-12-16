from app.firebase import get_db
import json
from datetime import datetime

db = get_db()
loc = db.child('customer_locations').child('RES-20251212-0004').get()
data = loc.val() if hasattr(loc, 'val') else loc

if data:
    print(f'Distance value: {data.get("distance")} (type: {type(data.get("distance")).__name__})')
    print(f'Last Updated: {data.get("lastUpdated")}')
    
    # Check age
    last_updated = datetime.fromisoformat(data.get("lastUpdated"))
    now = datetime.now()
    age_minutes = (now - last_updated).total_seconds() / 60
    print(f'Age: {age_minutes:.2f} minutes')
    print(f'Is fresh (< 5 min): {age_minutes < 5}')
    
    print(f'\nFull data:')
    print(json.dumps(data, indent=2))
else:
    print('No data found')
