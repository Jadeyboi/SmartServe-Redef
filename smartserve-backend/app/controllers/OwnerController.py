from flask import json, jsonify
from app.firebase import get_db, get_auth, get_admin_auth
from app.models.Owners import Owner
from pyrebase.pyrebase import HTTPError


class OwnerController:

    @staticmethod
    def login_owner(data):
        email = data.get("email")
        password = data.get("password")

        if not email or not password:
            return {"error": "Email and password required"}, 400

        try:
            user = get_auth().sign_in_with_email_and_password(email, password)
            uid = user.get("localId")
            id_token = user.get("idToken")

            # Get user profile from Firebase database
            user_ref = get_db().child("users").child("owners").child(uid).get()
            user_data = user_ref.val() if hasattr(user_ref, "val") else user_ref

            if not user_data:
                return {"error": "User profile not found"}, 404

            return {
                "user": {
                    "id": uid,
                    "email": user_data.get("email"),
                    "name": f"{user_data.get('firstname', '')} {user_data.get('lastname', '')}".strip(),
                    "position": user_data.get("position", "owner"),
                },
                "idToken": id_token
            }, 200

        except HTTPError as http_err:
            # Safely extract Firebase error message
            try:
                error_json = http_err.args[1]  # Pyrebase puts response text in args[1]
                error_data = json.loads(error_json)
                error_message = error_data.get("error", {}).get("message", "")
            except Exception:
                error_message = "Unknown error"

            if error_message == "EMAIL_NOT_FOUND":
                return {"error": "User not found"}, 404
            elif error_message == "INVALID_PASSWORD":
                return {"error": "Incorrect password"}, 401
            elif error_message == "TOO_MANY_ATTEMPTS_TRY_LATER":
                return {"error": "Too many login attempts, try later"}, 429
            else:
                return {"error": f"Authentication failed: {error_message}"}, 400

        except Exception:
            return {"error": "Authentication failed"}, 500
            
    @staticmethod
    def signup_owner(data):
        firstname = data.get("firstname")
        middlename = data.get("middlename", "")
        lastname = data.get("lastname")
        email = data.get("email")
        password = data.get("password")
        position = data.get("position")

        if not all([firstname, lastname, email, password, position]):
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

        new_user_id = user_record.uid

        # Save profile in Realtime Database
        users_ref = get_db().child("users").child("owners")

        user_obj = Owner(
            ownerID=new_user_id,
            firstname=firstname,
            middlename=middlename,
            lastname=lastname,
            email=email,
            password="AUTH_MANAGE",
            position=position
        )

        users_ref.child(new_user_id).set(user_obj.to_dict())

        full_name = f"{firstname} {middlename} {lastname}".replace("  ", " ").strip()

        return jsonify({
            "message": "Owner created successfully",
            "user": {
                "id": new_user_id,
                "email": email,
                "name": full_name,
                "position": position
            }
        }), 201

    @staticmethod
    def get_all_owners():
        owners = get_db().child("users").child("owners").get()

        if not owners:
            return jsonify({
                "message": "No owners found",
                "users": []
            }), 200

        clean_owners = []

        if isinstance(owners, dict):
            for uid, owner in owners.items():
                clean_owners.append({
                    "OwnerID": uid,
                    "Email": owner.get("email"),
                    "Name": f"{owner.get('firstname', '')} {owner.get('middlename', '')} {owner.get('lastname', '')}".strip(),
                    "Position": owner.get("position", "")
                })

        return jsonify({
            "message": "All owners fetched successfully",
            "users": clean_owners
        }), 200

    @staticmethod
    def get_owner_by_id(user_id):
        user = get_db().child("users").child("owners").child(user_id).get()

        if not user:
            return jsonify({"error": "User not found"}), 404

        user_data = user if isinstance(user, dict) else user.val()

        full_name = f"{user_data.get('firstname', '')} {user_data.get('middlename', '')} {user_data.get('lastname', '')}".strip()

        return jsonify({
            "user": {
                "id": user_id,
                "email": user_data.get("email"),
                "name": full_name,
                "position": user_data.get("position", "")
            }
        }), 200
