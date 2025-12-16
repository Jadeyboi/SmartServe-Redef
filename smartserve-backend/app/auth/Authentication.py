import jwt
import datetime
import os
from flask import request, jsonify
from functools import wraps
from dotenv import load_dotenv

load_dotenv()

SECRET_KEY = os.getenv("SECRET_KEY")

# Expiration times
ACCESS_TOKEN_EXPIRE_MINUTES = 15   # default = 15 min
REFRESH_TOKEN_EXPIRE_DAYS = 7      # default = 7 days


def create_access_token(user_id: str, email: str, role: str):
    """Generate an access token"""
    payload = {
        "sub": user_id,  # subject = user ID
        "email": email,
        "role": role.lower(),
        "exp": datetime.datetime.utcnow() + datetime.timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES),
        "iat": datetime.datetime.utcnow()
    }
    return jwt.encode(payload, SECRET_KEY, algorithm="HS256")


def create_refresh_token(user_id: str, email: str, role: str):
    """Generate a refresh token"""
    payload = {
        "sub": user_id,
        "email": email,
        "role": role.lower(),
        "exp": datetime.datetime.utcnow() + datetime.timedelta(days=REFRESH_TOKEN_EXPIRE_DAYS),
        "iat": datetime.datetime.utcnow()
    }
    return jwt.encode(payload, SECRET_KEY, algorithm="HS256")


# ------------------ VERIFY TOKEN ------------------

def decode_token(token: str):
    """Decode and verify a JWT token"""
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=["HS256"])
        return payload
    except jwt.ExpiredSignatureError:
        return None
    except jwt.InvalidTokenError:
        return None


# ------------------ PROTECTED ROUTES ------------------

def jwt_required(f):
    """Decorator to protect routes that need authentication"""
    @wraps(f)
    def decorated(*args, **kwargs):
        auth_header = request.headers.get("Authorization")
        if not auth_header or not auth_header.startswith("Bearer "):
            return jsonify({"error": "Authorization header missing"}), 401

        token = auth_header.split(" ")[1]
        decoded = decode_token(token)

        if not decoded:
            return jsonify({"error": "Invalid or expired token"}), 401

        request.user = decoded  # store payload (sub, email, role, etc.)
        return f(*args, **kwargs)

    return decorated


def get_token_from_header():
    """Helper to extract Bearer token from Authorization header"""
    auth_header = request.headers.get("Authorization")
    if not auth_header:
        return None
    parts = auth_header.split()
    if len(parts) == 2 and parts[0].lower() == "bearer":
        return parts[1]
    return None


def roles_required(*allowed_roles):
    """Decorator to restrict routes to specific roles"""
    def decorator(f):
        @wraps(f)
        def wrapper(*args, **kwargs):
            token = get_token_from_header()
            if not token:
                return jsonify({"error": "Token missing"}), 401
            try:
                decoded = jwt.decode(token, SECRET_KEY, algorithms=["HS256"])
            except jwt.ExpiredSignatureError:
                return jsonify({"error": "Token expired"}), 401
            except jwt.InvalidTokenError:
                return jsonify({"error": "Invalid token"}), 401

            if decoded.get("role") not in [r.lower() for r in allowed_roles]:
                return jsonify({"error": "Forbidden: You don't have access"}), 403

            request.user = decoded
            return f(*args, **kwargs)
        return wrapper
    return decorator
