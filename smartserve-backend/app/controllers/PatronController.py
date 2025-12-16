import json
from flask import jsonify, request
from app.firebase import get_admin_auth, get_auth, get_db
from app.models.Patrons import Patron  
from pyrebase.pyrebase import HTTPError

class PatronController:

    @staticmethod
    def login_patron(data):
        email = data.get("email")
        password = data.get("password")

        if not email or not password:
            return {"error": "Email and password required"}, 400

        try:
            # Sign in with Firebase Authentication
            user = get_auth().sign_in_with_email_and_password(email, password)
            uid = user.get("localId")
            id_token = user.get("idToken")

            # Get patron profile from Firebase Realtime Database
            user_ref = get_db().child("users").child("patrons").child(uid).get()
            user_data = user_ref.val() if hasattr(user_ref, "val") else user_ref

            if not user_data:
                return {"error": "User profile not found"}, 404

            return {
                "user": {
                    "id": uid,
                    "email": user_data.get("email"),
                    "name": user_data.get("name", f"{user_data.get('firstname', '')} {user_data.get('lastname', '')}".strip()),
                    "position": user_data.get("position", "patron"),
                },
                "idToken": id_token
            }, 200

        except HTTPError as http_err:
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
    def signup_patron(data):
        firstname = data.get("firstname")
        middlename = data.get("middlename", "")
        lastname = data.get("lastname")
        email = data.get("email")
        password = data.get("password")
        position = "patron"

        if not all([firstname, lastname, email, password]):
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

        patron_id = user_record.uid

        # Save patron profile in Realtime Database
        users_ref = get_db().child("users").child("patrons")

        user_obj = Patron(
            patronID=patron_id,
            firstname=firstname,
            middlename=middlename,
            lastname=lastname,
            email=email,
            # Firebase manages the password, we store placeholder
            password="AUTH_MANAGE",
            position=position
        )

        users_ref.child(patron_id).set(user_obj.to_dict())

        full_name = f"{firstname} {middlename} {lastname}".replace("  ", " ").strip()

        return jsonify({
            "message": "Patron created successfully",
            "user": {
                "id": patron_id,
                "email": email,
                "name": full_name,
                "position": position
            }
        }), 201

    @staticmethod
    def get_all_patrons():
        patrons = get_db().child("users").child("patrons").get()

        if not patrons:
            return jsonify({"users": []}), 200

        clean_patrons = []

        if isinstance(patrons, dict):  
            for uid, patron in patrons.items():
                if isinstance(patron, dict):  
                    clean_patrons.append({
                        "PatronID": uid,
                        "Email": patron.get("email"),
                        "Name": f"{patron.get('firstname', '')} {patron.get('middlename', '')} {patron.get('lastname', '')}".strip(),
                        "Position": patron.get("position", "")
                    })

        elif isinstance(patrons, list):  
            for idx, patron in enumerate(patrons, start=1):
                if isinstance(patron, dict): 
                    clean_patrons.append({
                        "PatronID": f"PatronID:{idx}",
                        "Email": patron.get("email"),
                        "Name": f"{patron.get('firstname', '')} {patron.get('middlename', '')} {patron.get('lastname', '')}".strip(),
                        "Position": patron.get("position", "")
                    })
        else:
            return jsonify({
                "message": "Invalid data format in Firebase for patrons",
                "users": []
            }), 500

        return jsonify({
            "message": "All patrons fetched successfully",
            "users": clean_patrons
        }), 200

    @staticmethod
    def get_patron_by_id(user_id):
        user = get_db().child("users").child("patrons").child(user_id).get()

        if not user:
            return jsonify({"error": "User not found"}), 404

        full_name = f"{user.get('firstname', '')} {user.get('middlename', '')} {user.get('lastname', '')}".strip()

        return jsonify({
            "user": {
                "id": user_id,
                "email": user.get("email"),
                "name": full_name,
                "position": user.get("position", "")
            }
        }), 200

    @staticmethod
    def get_patron_by_email(email):
        users = get_db().child("users").child("patrons").get()

        if not users:
            return jsonify({"error": "User not found"}), 404

        for uid, user in users.items():
            if user.get("email", "").lower() == email.lower():
                full_name = f"{user.get('firstname', '')} {user.get('middlename', '')} {user.get('lastname', '')}".strip()
                return jsonify({
                    "user": {
                        "id": uid,
                        "email": user["email"],
                        "name": full_name,
                        "position": user.get("position", "")
                    }
                }), 200

        return jsonify({"error": "User not found"}), 404

    @staticmethod
    def update_patron(user_id, data):
        """Update patron profile information"""
        try:
            # Get current patron data
            patron_ref = get_db().child("users").child("patrons").child(user_id)
            current_patron_result = patron_ref.get()
            current_patron = current_patron_result.val() if hasattr(current_patron_result, "val") else current_patron_result

            if not current_patron:
                return jsonify({"error": "Patron not found"}), 404

            # Prepare update data
            update_data = {}
            if "firstname" in data:
                update_data["firstname"] = data["firstname"]
            if "lastname" in data:
                update_data["lastname"] = data["lastname"]
            if "middlename" in data:
                update_data["middlename"] = data["middlename"]
            if "email" in data:
                update_data["email"] = data["email"]
                # Also update Firebase Auth email if changed
                try:
                    get_admin_auth().update_user(user_id, email=data["email"])
                except Exception as e:
                    return jsonify({"error": f"Failed to update email: {str(e)}"}), 400

            # Update in Firebase Realtime Database
            patron_ref.update(update_data)

            # Get updated patron data
            updated_patron_result = patron_ref.get()
            updated_patron = updated_patron_result.val() if hasattr(updated_patron_result, "val") else updated_patron_result
            
            full_name = f"{updated_patron.get('firstname', '')} {updated_patron.get('middlename', '')} {updated_patron.get('lastname', '')}".strip()

            return jsonify({
                "message": "Profile updated successfully",
                "user": {
                    "id": user_id,
                    "email": updated_patron.get("email"),
                    "name": full_name,
                    "firstname": updated_patron.get("firstname"),
                    "lastname": updated_patron.get("lastname"),
                    "middlename": updated_patron.get("middlename"),
                    "position": updated_patron.get("position", "patron")
                }
            }), 200

        except Exception as e:
            return jsonify({"error": f"Failed to update profile: {str(e)}"}), 500
