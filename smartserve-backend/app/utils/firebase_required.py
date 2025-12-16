from functools import wraps
from flask import request, jsonify
from app.firebase import verify_token,get_auth
from firebase_admin import auth

def firebase_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        auth_header = request.headers.get("Authorization", None)
        if not auth_header:
            return jsonify({"error": "Authorization header missing"}), 401

        try:
            token = auth_header.split(" ")[1]
        except (IndexError, AttributeError):
            return jsonify({"error": "Invalid authorization header format"}), 401

        try:
            decoded_token = verify_token(token)
            
            # Check if token verification failed
            if decoded_token is None:
                return jsonify({"error": "Invalid or expired token"}), 401

            request.user = {
                "uid": decoded_token.get("uid") or decoded_token.get("sub"),
                "email": decoded_token.get("email"),
                "name": decoded_token.get("name"),
                "position": decoded_token.get("position", "owner"),
            }
            
            # Call the actual route function - let it handle its own exceptions
            return f(*args, **kwargs)

        except auth.InvalidIdTokenError:
            return jsonify({"error": "Invalid token"}), 401
        except auth.ExpiredIdTokenError:
            return jsonify({"error": "Token expired"}), 401
        except auth.RevokedIdTokenError:
            return jsonify({"error": "Token revoked"}), 401
        except Exception as e:
            # Only catch authentication-related exceptions here
            # Let other exceptions (like ValueError from business logic) propagate
            import traceback
            traceback.print_exc()
            return jsonify({"error": "Authentication failed"}), 401

    return decorated
