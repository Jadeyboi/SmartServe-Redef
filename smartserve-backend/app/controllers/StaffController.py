import json
from flask import jsonify
from app.firebase import get_admin_auth, get_auth, get_db
from app.models.Staffs import Staff
from pyrebase.pyrebase import HTTPError

class StaffController:

    @staticmethod
    def login_staff(data):
        email = data.get("email")
        password = data.get("password")

        if not email or not password:
            return {"error": "Email and password required"}, 400

        try:
            # Authenticate with Firebase Authentication
            user = get_auth().sign_in_with_email_and_password(email, password)
            uid = user.get("localId")
            id_token = user.get("idToken")

            # Fetch staff profile from Firebase DB - check all staff collections
            db = get_db()
            user_data = None
            staff_role = None
            
            # Check all possible staff collections
            roles = ["staffs", "chefs", "managers", "cashiers", "waiters"]
            for role in roles:
                user_ref = db.child("users").child(role).child(uid).get()
                temp_data = user_ref.val() if hasattr(user_ref, "val") else user_ref
                if temp_data:
                    user_data = temp_data
                    staff_role = role
                    break

            if not user_data:
                return {"error": "Staff profile not found"}, 404

            full_name = f"{user_data.get('firstname', '')} {user_data.get('middlename', '')} {user_data.get('lastname', '')}".strip()

            return {
                "user": {
                    "id": uid,
                    "email": user_data.get("email"),
                    "name": full_name if full_name else user_data.get("name", "Staff"),
                    "position": user_data.get("position", "staff"),
                    "restaurantID": user_data.get("restaurantID") or user_data.get("RestaurantID"),
                    "role": staff_role,
                },
                "idToken": id_token
            }, 200

        except HTTPError as http_err:
            # Handle Firebase errors gracefully
            try:
                error_json = http_err.args[1]
                error_data = json.loads(error_json)
                error_message = error_data.get("error", {}).get("message", "")
            except Exception:
                error_message = "Unknown error"

            if error_message == "EMAIL_NOT_FOUND":
                return {"error": "Staff not found"}, 404
            elif error_message == "INVALID_PASSWORD":
                return {"error": "Incorrect password"}, 401
            elif error_message == "TOO_MANY_ATTEMPTS_TRY_LATER":
                return {"error": "Too many login attempts, try later"}, 429
            else:
                return {"error": f"Authentication failed: {error_message}"}, 400

        except Exception:
            return {"error": "Authentication failed"}, 500

    @staticmethod
    def signup_staff(data):
        firstname = data.get("firstname")
        middlename = data.get("middlename", "")
        lastname = data.get("lastname")
        email = data.get("email")
        password = data.get("password")
        position = data.get("position")
        restaurant_id = data.get("restaurantID") or data.get("RestaurantID") or data.get("restaurant_id")
        contact_number = data.get("contactNumber") or data.get("phone") or ""

        if not all([firstname, lastname, email, password, position]):
            return jsonify({"error": "Missing required fields"}), 400

        if not restaurant_id:
            print("[WARNING] Staff signup without restaurantID")

        new_user_id = None
        user_already_exists = False
        
        try:
            # Try to create user in Firebase Authentication
            user_record = get_admin_auth().create_user(
                email=email,
                password=password,
                display_name=f"{firstname} {lastname}"
            )
            new_user_id = user_record.uid
            print(f"[INFO] Created new Firebase Auth user: {new_user_id}")
        except Exception as e:
            error_str = str(e)
            # Check if user already exists
            if "EMAIL_EXISTS" in error_str or "email already exists" in error_str.lower():
                print(f"[INFO] User with email {email} already exists in Firebase Auth, fetching existing user")
                try:
                    # Get the existing user by email
                    existing_user = get_admin_auth().get_user_by_email(email)
                    new_user_id = existing_user.uid
                    user_already_exists = True
                    print(f"[INFO] Found existing user with UID: {new_user_id}")
                except Exception as fetch_error:
                    print(f"[ERROR] Failed to fetch existing user: {fetch_error}")
                    return jsonify({"error": f"User exists but could not be retrieved: {str(fetch_error)}"}), 400
            else:
                return jsonify({"error": f"Firebase Auth error: {error_str}"}), 400

        # Save staff profile in Realtime Database
        # Determine the correct collection based on position
        position_lower = position.lower()
        if position_lower in ["chef", "manager", "cashier", "waiter", "staff"]:
            collection_name = position_lower + "s"
        else:
            collection_name = "staffs"  # Default to staffs
        
        # Check if 'users' parent node exists, otherwise use direct access
        db = get_db()
        test_snapshot = db.child("users").get()
        test_data = test_snapshot.val() if hasattr(test_snapshot, "val") else test_snapshot
        
        if test_data and isinstance(test_data, dict):
            # 'users' parent exists, use it
            users_ref = db.child("users").child(collection_name)
            print(f"[INFO] Using database path: users/{collection_name}")
        else:
            # No 'users' parent, use direct access
            users_ref = db.child(collection_name)
            print(f"[INFO] Using database path: /{collection_name}")

        from datetime import datetime
        join_date = datetime.now().isoformat()

        user_obj = Staff(
            staffID=new_user_id,
            firstname=firstname,
            middlename=middlename,
            lastname=lastname,
            email=email,
            password="AUTH_MANAGE",  # Store placeholder instead of real password
            position=position,
            restaurantID=restaurant_id,
            contactNumber=contact_number,
            joinDate=join_date
        )

        # Check if staff profile already exists in this collection
        existing_profile = users_ref.child(new_user_id).get()
        existing_data = existing_profile.val() if hasattr(existing_profile, "val") else existing_profile
        
        if existing_data:
            # Update existing profile with new restaurant ID and data
            print(f"[INFO] Updating existing staff profile {new_user_id} in {collection_name}")
            users_ref.child(new_user_id).update(user_obj.to_dict())
            action = "updated"
        else:
            # Create new profile
            users_ref.child(new_user_id).set(user_obj.to_dict())
            action = "created"
        
        print(f"[INFO] {action.capitalize()} staff member {new_user_id} for restaurant {restaurant_id} in collection {collection_name}")

        full_name = f"{firstname} {middlename} {lastname}".replace("  ", " ").strip()

        return jsonify({
            "message": f"Staff {action} successfully" + (" (existing Firebase Auth user)" if user_already_exists else ""),
            "user": {
                "id": new_user_id,
                "email": email,
                "name": full_name,
                "position": position,
                "restaurantID": restaurant_id
            }
        }), 201

    @staticmethod
    def get_all_staffs():
        staffs = get_db().child("users").child("staffs").get()

        if not staffs:
            return jsonify({
                "message": "No staffs found",
                "users": []
            }), 200

        clean_staffs = []

        if isinstance(staffs, dict):
            for uid, staff in staffs.items():
                clean_staffs.append({
                    "StaffID": uid,
                    "Email": staff.get("email"),
                    "Name": f"{staff.get('firstname', '')} {staff.get('middlename', '')} {staff.get('lastname', '')}".strip(),
                    "Position": staff.get("position", "")
                })

        elif isinstance(staffs, list):
            for idx, staff in enumerate(staffs, start=1):
                if staff:
                    clean_staffs.append({
                        "StaffID": f"{idx}",
                        "Email": staff.get("email"),
                        "Name": f"{staff.get('firstname', '')} {staff.get('middlename', '')} {staff.get('lastname', '')}".strip(),
                        "Position": staff.get("position", "")
                    })

        else:
            return jsonify({
                "message": "Invalid data format in firebase for owners",
                "users": []
            }), 500

        return jsonify({
            "message": "All staffs fetched successfully",
            "users": clean_staffs
        }), 200
    
    @staticmethod
    def get_staffs_by_restaurant(restaurant_id: str):
        try:
            db = get_db()
            roles = ["chefs", "managers", "staffs", "cashiers", "waiters"]
            clean_staffs = []

            print(f"[DEBUG] Fetching staffs for restaurant: {restaurant_id}")

            # Check both with and without 'users' parent node
            for role in roles:
                # Try with 'users' parent first
                snapshot = db.child("users").child(role).get()
                role_data = snapshot.val() if hasattr(snapshot, "val") else snapshot
                
                # If no data found, try without 'users' parent (direct access)
                if not role_data:
                    print(f"[DEBUG] No data in users/{role}, trying /{role} directly")
                    snapshot = db.child(role).get()
                    role_data = snapshot.val() if hasattr(snapshot, "val") else snapshot

                if not role_data:
                    print(f"[DEBUG] No data found for role: {role}")
                    continue

                print(f"[DEBUG] Processing role: {role}, found {len(role_data) if isinstance(role_data, dict) else 'unknown'} entries")

                if isinstance(role_data, dict):
                    for uid, staff in role_data.items():
                        if not isinstance(staff, dict):
                            continue
                        staff_restaurant_id = staff.get("restaurantID") or staff.get("RestaurantID") or staff.get("restaurant_id")
                        print(f"[DEBUG] Staff {uid}: email={staff.get('email')}, restaurantID={staff_restaurant_id} (type: {type(staff_restaurant_id).__name__})")
                        print(f"[DEBUG] Target restaurantID={restaurant_id} (type: {type(restaurant_id).__name__})")
                        print(f"[DEBUG] Comparison: '{staff_restaurant_id}' == '{restaurant_id}' -> {str(staff_restaurant_id) == str(restaurant_id)}")
                        
                        if staff and staff_restaurant_id and str(staff_restaurant_id) == str(restaurant_id):
                            full_name = f"{staff.get('firstname', '')} {staff.get('middlename', '')} {staff.get('lastname', '')}".strip()
                            position = staff.get("position", role[:-1] if role.endswith('s') else role)
                            
                            staff_obj = {
                                "id": uid,
                                "StaffID": uid,
                                "Email": staff.get("email") or staff.get("Email", ""),
                                "email": staff.get("email") or staff.get("Email", ""),
                                "Name": full_name or "Unknown",
                                "name": full_name or "Unknown",
                                "Position": position,
                                "position": position,
                                "Role": role,
                                "role": position,
                                "RestaurantID": staff_restaurant_id,
                                "restaurantID": staff_restaurant_id,
                                "status": staff.get("status", "active"),
                                "joinDate": staff.get("joinDate") or staff.get("createdAt", ""),
                                "phone": staff.get("phone", ""),
                                "lastLogin": staff.get("lastLogin", "Never")
                            }
                            clean_staffs.append(staff_obj)
                            print(f"[DEBUG] Added staff: {full_name} ({position})")

                elif isinstance(role_data, list):
                    for idx, staff in enumerate(role_data, start=1):
                        if staff and isinstance(staff, dict):
                            staff_restaurant_id = staff.get("restaurantID") or staff.get("RestaurantID") or staff.get("restaurant_id")
                            print(f"[DEBUG] Staff {idx}: email={staff.get('email')}, restaurantID={staff_restaurant_id}")
                            if staff_restaurant_id and str(staff_restaurant_id) == str(restaurant_id):
                                full_name = f"{staff.get('firstname', '')} {staff.get('middlename', '')} {staff.get('lastname', '')}".strip()
                                position = staff.get("position", role[:-1] if role.endswith('s') else role)
                                
                                staff_obj = {
                                    "id": f"{idx}",
                                    "StaffID": f"{idx}",
                                    "Email": staff.get("email") or staff.get("Email", ""),
                                    "email": staff.get("email") or staff.get("Email", ""),
                                    "Name": full_name or "Unknown",
                                    "name": full_name or "Unknown",
                                    "Position": position,
                                    "position": position,
                                    "Role": role,
                                    "role": position,
                                    "RestaurantID": staff_restaurant_id,
                                    "restaurantID": staff_restaurant_id,
                                    "status": staff.get("status", "active"),
                                    "joinDate": staff.get("joinDate") or staff.get("createdAt", ""),
                                    "phone": staff.get("phone", ""),
                                    "lastLogin": staff.get("lastLogin", "Never")
                                }
                                clean_staffs.append(staff_obj)

            print(f"[DEBUG] Total staffs found: {len(clean_staffs)}")

            return jsonify({
                "message": f"Staffs for restaurant {restaurant_id} fetched successfully",
                "users": clean_staffs,
                "staffs": clean_staffs,
                "count": len(clean_staffs)
            }), 200

        except Exception as e:
            print(f"[ERROR] Failed to fetch staffs for restaurant {restaurant_id}: {str(e)}")
            import traceback
            traceback.print_exc()
            return jsonify({
                "error": f"Failed to fetch staffs: {str(e)}",
                "users": [],
                "staffs": []
            }), 500