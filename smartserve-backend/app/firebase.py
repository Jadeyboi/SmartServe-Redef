import pyrebase
import os
from dotenv import load_dotenv
from firebase_admin import credentials, initialize_app, db, auth as admin_auth

# Load environment variables
load_dotenv()

# Firebase Admin SDK initialization
credentials_path = os.getenv('FIREBASE_CREDENTIALS_PATH')
if not credentials_path:
    raise ValueError("FIREBASE_CREDENTIALS_PATH environment variable is required")

cred = credentials.Certificate(credentials_path)

firebase_app = initialize_app(cred, {
    'databaseURL': os.getenv('FIREBASE_DATABASE_URL')
})

# Firebase client SDK configuration
firebase_config = {
    "apiKey": os.getenv('FIREBASE_API_KEY'),
    "authDomain": os.getenv('FIREBASE_AUTH_DOMAIN'),
    "databaseURL": os.getenv('FIREBASE_DATABASE_URL'),
    "projectId": os.getenv('FIREBASE_PROJECT_ID'),
    "storageBucket": os.getenv('FIREBASE_STORAGE_BUCKET'),
    "messagingSenderId": os.getenv('FIREBASE_MESSAGING_SENDER_ID'),
    "appId": os.getenv('FIREBASE_APP_ID'),
    "measurementId": os.getenv('FIREBASE_MEASUREMENT_ID')
}

# Validate required configuration
required_config = ['apiKey', 'authDomain', 'databaseURL', 'projectId']
for key in required_config:
    if not firebase_config.get(key):
        raise ValueError(f"Missing required Firebase configuration: {key}")

firebase = pyrebase.initialize_app(firebase_config)
pyre_auth = firebase.auth()
pyre_db = firebase.database()

# Helpers
def get_db():
    return db.reference("/")

def get_auth():
    return pyre_auth

def get_admin_auth():
    return admin_auth

def verify_token(id_token):
    try:
        decoded_token = admin_auth.verify_id_token(id_token, clock_skew_seconds=10)
        print("✅ Decoded token:", decoded_token)
        return decoded_token
    except Exception as e:
        print("❌ Token verification failed:", str(e))
        return None