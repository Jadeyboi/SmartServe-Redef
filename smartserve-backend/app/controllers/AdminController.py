import bcrypt
import uuid
from flask import json, jsonify
from app.firebase import get_admin_auth, get_auth, get_db
from app.models.Admin import Admin
from pyrebase.pyrebase import HTTPError

class AdminController:

    @staticmethod
    def login_admin(data):
        email = data.get("email")
        password = data.get("password")

        if not email or not password:
            return {"error": "Email and password required"}, 400

        try:
            # Authenticate against Firebase Authentication
            user = get_auth().sign_in_with_email_and_password(email, password)
            uid = user.get("localId")
            id_token = user.get("idToken")

            # Fetch admin profile from Firebase Realtime Database
            user_ref = get_db().child("users").child("admins").child(uid).get()
            user_data = user_ref.val() if hasattr(user_ref, "val") else user_ref

            if not user_data:
                return {"error": "Admin profile not found"}, 404

            full_name = f"{user_data.get('firstname', '')} {user_data.get('lastname', '')}".strip()

            return {
                "user": {
                    "id": uid,
                    "email": user_data.get("email"),
                    "name": full_name if full_name else user_data.get("name", "Admin"),
                    "role": user_data.get("position", "admin"),
                },
                "idToken": id_token
            }, 200

        except HTTPError as http_err:
            # Handle Firebase-specific errors
            try:
                error_json = http_err.args[1]
                error_data = json.loads(error_json)
                error_message = error_data.get("error", {}).get("message", "")
            except Exception:
                error_message = "Unknown error"

            if error_message == "EMAIL_NOT_FOUND":
                return {"error": "Admin not found"}, 404
            elif error_message == "INVALID_PASSWORD":
                return {"error": "Incorrect password"}, 401
            elif error_message == "TOO_MANY_ATTEMPTS_TRY_LATER":
                return {"error": "Too many login attempts, try later"}, 429
            else:
                return {"error": f"Authentication failed: {error_message}"}, 400

        except Exception:
            return {"error": "Authentication failed"}, 500
    
    @staticmethod
    def signup_admin(data):
        email = data.get("email")
        password = data.get("password")
        firstname = data.get("firstname")
        lastname = data.get("lastname")
        middlename = data.get("middlename", "")
        position = "admin"  # force admin role

        if not email or not password or not firstname or not lastname:
            return jsonify({"error": "Missing required fields"}), 400

        try:
            # Create user in Firebase Authentication
            user_record = get_admin_auth().create_user(
                email=email,
                password=password,
                display_name=f"{firstname} {lastname}"
            )
        except Exception as e:
            return jsonify({"error": f"Firebase Auth error: {str(e)}"}), 400

        admin_id = user_record.uid

        # Save admin profile in Realtime Database
        users_ref = get_db().child("users").child("admins")

        user_obj = Admin(
            adminID=admin_id,
            firstname=firstname,
            middlename=middlename,
            lastname=lastname,
            email=email,
            # Firebase handles auth, so store placeholder
            password="AUTH_MANAGE",
            position=position
        )

        users_ref.child(admin_id).set(user_obj.to_dict())

        full_name = f"{firstname} {middlename} {lastname}".replace("  ", " ").strip()

        return jsonify({
            "message": "Admin created successfully",
            "admin": {
                "id": admin_id,
                "email": email,
                "name": full_name,
                "position": position
            }
        }), 201