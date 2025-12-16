from flask import json, jsonify
from app.firebase import get_admin_auth, get_auth, get_db
from pyrebase.pyrebase import HTTPError

class ChefController:

    @staticmethod
    def login_chef(data):
        email = data.get("email")
        password = data.get("password")

        if not email or not password:
            return {"error": "Email and password required"}, 400

        try:
            # Authenticate using Firebase Authentication
            user = get_auth().sign_in_with_email_and_password(email, password)
            uid = user.get("localId")
            id_token = user.get("idToken")

            # Fetch chef profile from Firebase Realtime Database
            user_ref = get_db().child("users").child("chefs").child(uid).get()
            user_data = user_ref.val() if hasattr(user_ref, "val") else user_ref

            if not user_data:
                return {"error": "Chef profile not found"}, 404

            full_name = f"{user_data.get('firstname', '')} {user_data.get('middlename', '')} {user_data.get('lastname', '')}".strip()

            return {
                "user": {
                    "id": uid,
                    "email": user_data.get("email"),
                    "name": full_name if full_name else user_data.get("name", "Chef"),
                    "role": user_data.get("position", "chef"),
                    "restaurantID": user_data.get("restaurantID") or user_data.get("RestaurantID"),
                    "position": user_data.get("position", "chef"),
                },
                "idToken": id_token
            }, 200

        except HTTPError as http_err:
            # Handle Firebase errors
            try:
                error_json = http_err.args[1]
                error_data = json.loads(error_json)
                error_message = error_data.get("error", {}).get("message", "")
            except Exception:
                error_message = "Unknown error"

            if error_message == "EMAIL_NOT_FOUND":
                return {"error": "Chef not found"}, 404
            elif error_message == "INVALID_PASSWORD":
                return {"error": "Incorrect password"}, 401
            elif error_message == "TOO_MANY_ATTEMPTS_TRY_LATER":
                return {"error": "Too many login attempts, try later"}, 429
            else:
                return {"error": f"Authentication failed: {error_message}"}, 400

        except Exception:
            return {"error": "Authentication failed"}, 500
    
    @staticmethod
    def signup_chef(data):
        firstname = data.get("firstname")
        middlename = data.get("middlename", "")
        lastname = data.get("lastname")
        email = data.get("email")
        password = data.get("password")
        position = "chef"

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

        new_chef_id = user_record.uid

        # Save chef profile in Realtime Database
        users_ref = get_db().child("users").child("chefs")

        user_obj = {
            "chefID": new_chef_id,
            "firstname": firstname,
            "middlename": middlename,
            "lastname": lastname,
            "email": email,
            # Firebase manages the password, so don’t store actual hash
            "password": "AUTH_MANAGE",
            "position": position
        }

        users_ref.child(new_chef_id).set(user_obj)

        full_name = f"{firstname} {middlename} {lastname}".replace("  ", " ").strip()

        return jsonify({
            "message": "Chef created successfully",
            "user": {
                "id": new_chef_id,
                "email": email,
                "name": full_name,
                "position": position
            }
        }), 201

    @staticmethod
    def get_all_chefs():
        chefs = get_db().child("users").child("chefs").get()

        if not chefs:
            return jsonify({
                "message": "No chefs found",
                "users": []
            }), 200

        clean_chefs = []

        if isinstance(chefs, dict):
            for uid, chef in chefs.items():
                clean_chefs.append({
                    "ChefID": uid,
                    "Email": chef.get("email"),
                    "Name": f"{chef.get('firstname', '')} {chef.get('middlename', '')} {chef.get('lastname', '')}".strip(),
                    "Position": chef.get("position", "")
                })

        elif isinstance(chefs, list):
            for idx, chef in enumerate(chefs, start=1):
                if chef:
                    clean_chefs.append({
                        "ChefID": f"{idx}",
                        "Email": chef.get("email"),
                        "Name": f"{chef.get('firstname', '')} {chef.get('middlename', '')} {chef.get('lastname', '')}".strip(),
                        "Position": chef.get("position", "")
                    })

        else:
            return jsonify({
                "message": "Invalid data format in firebase for owners",
                "users": []
            }), 500

        return jsonify({
            "message": "All Chefs fetched successfully",
            "users": clean_chefs
        }), 200

    @staticmethod
    def get_orders(restaurant_id=None, status=None):
        """
        Get all pre-orders from confirmed reservations for the chef
        Args:
            restaurant_id: Optional filter by restaurant
            status: Optional filter by order status (pending, preparing, completed, rejected, outoforder)
        Returns:
            List of orders from confirmed reservations
        """
        try:
            db = get_db()
            
            # Get confirmed reservations
            confirmed_ref = db.child("reservations").child("confirmed")
            confirmed_reservations = confirmed_ref.get()
            
            # Handle case when no confirmed reservations exist
            if not confirmed_reservations:
                return []
            
            # Convert to dict if needed
            reservations_dict = confirmed_reservations.val() if hasattr(confirmed_reservations, 'val') else confirmed_reservations
            
            if not reservations_dict:
                return []
            
            order_list = []
            
            # Iterate through each confirmed reservation
            for reservation_id, reservation_data in reservations_dict.items():
                # Apply restaurant filter if provided
                if restaurant_id and reservation_data.get('restaurantID') != restaurant_id:
                    continue
                
                # Get pre-orders from this reservation
                pre_orders = reservation_data.get('orders', [])
                
                if not pre_orders:
                    continue
                
                # Process each pre-order item
                for idx, order in enumerate(pre_orders):
                    # Create a unique order ID combining reservation ID and item index
                    order_id = f"{reservation_id}-{idx}"
                    
                    # Build order object with all necessary fields
                    order_obj = {
                        'id': order_id,
                        'reservationID': reservation_id,
                        'dishName': order.get('dishName', order.get('name', 'Unknown Dish')),
                        'quantity': order.get('quantity', 1),
                        'price': order.get('price', 0),
                        'tableNumber': reservation_data.get('assignedTable', 'N/A'),
                        'customerName': reservation_data.get('customerName', 'Guest'),
                        'restaurantID': reservation_data.get('restaurantID'),
                        'restaurantName': reservation_data.get('restaurantName'),
                        'reservationDate': reservation_data.get('reservationDate'),
                        'reservationTime': reservation_data.get('reservationTime'),
                        'status': order.get('status', 'pending'),  # Order item status
                        'orderTime': reservation_data.get('dateCreated', ''),
                        'specialInstructions': order.get('specialInstructions', order.get('notes', '')),
                        'priority': order.get('priority', 'normal'),
                    }
                    
                    # Apply status filter if provided
                    if status and order_obj.get('status') != status:
                        continue
                    
                    order_list.append(order_obj)
            
            # Sort by reservation date/time (most recent first)
            order_list.sort(key=lambda x: (x.get('reservationDate', ''), x.get('reservationTime', '')), reverse=True)
            
            return order_list
        except Exception as e:
            raise Exception(f"Error fetching orders: {str(e)}")
    
    @staticmethod
    def get_order_by_id(order_id):
        """
        Get a specific pre-order by ID from confirmed reservations
        Args:
            order_id: The order ID in format 'reservationID-itemIndex'
        Returns:
            Order data or None
        """
        try:
            db = get_db()
            
            # Parse order_id to get reservation ID and item index
            try:
                reservation_id, item_index = order_id.rsplit('-', 1)
                item_index = int(item_index)
            except (ValueError, AttributeError):
                return None
            
            # Get the confirmed reservation
            reservation_ref = db.child("reservations").child("confirmed").child(reservation_id)
            reservation = reservation_ref.get()
            
            if not reservation:
                return None
            
            reservation_data = reservation.val() if hasattr(reservation, 'val') else reservation
            
            if not reservation_data:
                return None
            
            # Get orders array
            orders = reservation_data.get('orders', [])
            
            if item_index >= len(orders):
                return None
            
            # Get the specific order item
            order_item = orders[item_index]
            order_item['id'] = order_id
            order_item['reservationID'] = reservation_id
            order_item['tableNumber'] = reservation_data.get('assignedTable', 'N/A')
            order_item['customerName'] = reservation_data.get('customerName', 'Guest')
            order_item['restaurantID'] = reservation_data.get('restaurantID')
            order_item['restaurantName'] = reservation_data.get('restaurantName')
            
            return order_item
        except Exception as e:
            raise Exception(f"Error fetching order: {str(e)}")
    
    @staticmethod
    def update_order_status(order_id, new_status):
        """
        Update the status of a pre-order item in a confirmed reservation
        Args:
            order_id: The order ID in format 'reservationID-itemIndex'
            new_status: New status (pending, preparing, completed, rejected, outoforder)
        Returns:
            Updated order data
        """
        try:
            from datetime import datetime
            
            db = get_db()
            
            # Parse order_id to get reservation ID and item index
            try:
                reservation_id, item_index = order_id.rsplit('-', 1)
                item_index = int(item_index)
            except (ValueError, AttributeError):
                raise Exception("Invalid order ID format. Expected format: reservationID-itemIndex")
            
            # Get the confirmed reservation
            reservation_ref = db.child("reservations").child("confirmed").child(reservation_id)
            reservation = reservation_ref.get()
            
            if not reservation:
                raise Exception("Reservation not found in confirmed reservations")
            
            reservation_data = reservation.val() if hasattr(reservation, 'val') else reservation
            
            if not reservation_data:
                raise Exception("Reservation data is empty")
            
            # Get orders array
            orders = reservation_data.get('orders', [])
            
            if item_index >= len(orders):
                raise Exception(f"Order item index {item_index} out of range")
            
            # Update the specific order item status
            orders[item_index]['status'] = new_status
            orders[item_index]['updatedAt'] = datetime.now().isoformat()
            
            # Add timestamps for specific statuses
            if new_status == 'completed':
                orders[item_index]['completedAt'] = datetime.now().isoformat()
            elif new_status in ['rejected', 'outoforder']:
                orders[item_index]['rejectedAt'] = datetime.now().isoformat()
            
            # Update the reservation with modified orders
            reservation_ref.update({
                'orders': orders,
                'dateUpdated': datetime.now().isoformat()
            })
            
            # Return the updated order item
            updated_order = orders[item_index].copy()
            updated_order['id'] = order_id
            updated_order['reservationID'] = reservation_id
            updated_order['tableNumber'] = reservation_data.get('assignedTable', 'N/A')
            updated_order['customerName'] = reservation_data.get('customerName', 'Guest')
            
            return updated_order
        except Exception as e:
            raise Exception(f"Error updating order status: {str(e)}")