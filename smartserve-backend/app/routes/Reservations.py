import uuid
from flask import Blueprint, request, jsonify
from app.controllers.ReservationController import ReservationController
from app.utils.firebase_required import firebase_required
from app.firebase import get_db

reservation_bp = Blueprint('reservation_bp', __name__)

#FOR PATRONS CREATING RESERVATIONS
@reservation_bp.route("/create/reservation", methods=["POST"])
@firebase_required
def create_reservation_route():
    try:
        data = request.get_json()
        if not data:
            return jsonify({"error": "Missing request body"}), 400

        customerID = request.user.get("uid")
        if not customerID:
            return jsonify({"error": "Unauthorized"}), 401

        
        required_fields = ["restaurantID", "restaurantName", "address",
                           "customerName", "capacity", "reservationDate", "reservationTime"]
        missing = [f for f in required_fields if not data.get(f)]
        if missing:
            return jsonify({"error": f"Missing required fields: {', '.join(missing)}"}), 400

        
        reservation = ReservationController.create_reservation(data, customerID)

        return jsonify(reservation), 201
    
    except ValueError as e:
        # Handle business logic errors (like no vacant tables)
        return jsonify({"error": str(e)}), 400
    except Exception as e:
        # Handle unexpected errors
        import traceback
        traceback.print_exc()
        return jsonify({"error": f"Failed to create reservation: {str(e)}"}), 500

#FOR RESTAURANT OWNERS GETTING PENDING RESERVATIONS
@reservation_bp.route("/<restaurant_id>/pending", methods=["GET"])
@firebase_required
def get_pending_reservations(restaurant_id):
    db = get_db()

    try:
        reservations_ref = db.child("reservations").child("pending").get()

        pending_reservations = []

        if isinstance(reservations_ref, dict):
            for res_id, res_data in reservations_ref.items():
                if isinstance(res_data, dict) and res_data.get("restaurantID") == restaurant_id:
                    res_data["id"] = res_id
                    pending_reservations.append(res_data)

        return jsonify({"pending_reservations": pending_reservations}), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500

@reservation_bp.route("/<restaurant_id>/pending_payment", methods=["GET"])
@firebase_required
def get_pending_payment_reservations(restaurant_id):
    db = get_db()
    try:
        reservations_ref = db.child("reservations").child("pending_payment").get()
        pending_payment_reservations = []

        if isinstance(reservations_ref, dict):
            for res_id, res_data in reservations_ref.items():
                if isinstance(res_data, dict) and res_data.get("restaurantID") == restaurant_id:
                    res_data["id"] = res_id
                    pending_payment_reservations.append(res_data)

        return jsonify({"pending_payment_reservations": pending_payment_reservations}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# ✅ Get all reservations for a specific restaurant (for owners)
@reservation_bp.route("/<restaurantID>", methods=["GET"])
@firebase_required
def get_reservations_by_restaurant_route(restaurantID):
    res_list = ReservationController.get_reservations_by_restaurant(restaurantID)
    return jsonify({"reservations": res_list}), 200

# ✅ Accept reservation (for owners)
@reservation_bp.route("/<reservation_id>/accept", methods=["PUT"])
@firebase_required
def accept_reservation(reservation_id):
    try:
        from app.utils.push_notifications import PushNotificationService
        
        updated_reservation = ReservationController.update_reservation_status(
            reservation_id, "pending_payment"
        )
        
        # Send push notification to customer
        if updated_reservation:
            customer_id = updated_reservation.get('customerID')
            restaurant_name = updated_reservation.get('restaurantName', 'Restaurant')
            reservation_date = updated_reservation.get('reservationDate', '')
            reservation_time = updated_reservation.get('reservationTime', '')
            
            if customer_id:
                notification_result = PushNotificationService.send_reservation_approved(
                    customer_id,
                    reservation_id,
                    restaurant_name,
                    reservation_date,
                    reservation_time
                )
                print(f"📱 Push notification result: {notification_result}")
        
        return jsonify({
            "message": "Reservation accepted, awaiting payment",
            "reservation": updated_reservation
        }), 200

    except ValueError as e:
        return jsonify({"error": str(e)}), 404
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# ✅ Customer completes payment → moves pending_payment → confirmed
@reservation_bp.route("/<reservation_id>/pay", methods=["PUT"])
@firebase_required
def pay_reservation(reservation_id):
    try:
        updated_reservation = ReservationController.update_reservation_status(
            reservation_id, "confirmed"
        )
        return jsonify({
            "message": "Reservation confirmed",
            "reservation": updated_reservation
        }), 200

    except ValueError as e:
        return jsonify({"error": str(e)}), 404
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# ✅ Cancel reservation (works from pending, pending_payment, or confirmed)
@reservation_bp.route("/<reservation_id>/cancel", methods=["PUT"])
@firebase_required
def cancel_reservation(reservation_id):
    try:
        updated_reservation = ReservationController.update_reservation_status(
            reservation_id, "cancelled"
        )
        return jsonify({
            "message": "Reservation cancelled",
            "reservation": updated_reservation
        }), 200

    except ValueError as e:
        return jsonify({"error": str(e)}), 404
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# ✅ Reject reservation (for owners)
@reservation_bp.route("/<reservation_id>/reject", methods=["PUT"])
@firebase_required
def reject_reservation(reservation_id):
    try:
        from app.utils.push_notifications import PushNotificationService
        
        updated_reservation = ReservationController.update_reservation_status(reservation_id, "rejected")
        
        # Send push notification to customer
        if updated_reservation:
            customer_id = updated_reservation.get('customerID')
            restaurant_name = updated_reservation.get('restaurantName', 'Restaurant')
            
            if customer_id:
                notification_result = PushNotificationService.send_reservation_rejected(
                    customer_id,
                    reservation_id,
                    restaurant_name
                )
                print(f"📱 Push notification result: {notification_result}")
        
        return jsonify({"message": "Reservation rejected", "reservation": updated_reservation}), 200
    except ValueError as e:
        return jsonify({"error": str(e)}), 404
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    
# FOR RESTAURANT OWNERS GETTING ACCEPTED RESERVATIONS
@reservation_bp.route("/<restaurant_id>/confirmed", methods=["GET"])
@firebase_required
def get_confirmed_reservations(restaurant_id):
    db = get_db()
    try:
        reservations_ref = db.child("reservations").child("confirmed").get()
        confirmed_reservations = []

        if isinstance(reservations_ref, dict):
            for res_id, res_data in reservations_ref.items():
                if isinstance(res_data, dict) and res_data.get("restaurantID") == restaurant_id:
                    res_data["id"] = res_id
                    confirmed_reservations.append(res_data)

        return jsonify({"confirmed_reservations": confirmed_reservations}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# FOR RESTAURANT OWNERS GETTING REJECTED RESERVATIONS
@reservation_bp.route("/<restaurant_id>/rejected", methods=["GET"])
@firebase_required
def get_rejected_reservations(restaurant_id):
    db = get_db()
    try:
        reservations_ref = db.child("reservations").child("rejected").get()
        rejected_reservations = []

        if isinstance(reservations_ref, dict):
            for res_id, res_data in reservations_ref.items():
                if isinstance(res_data, dict) and res_data.get("restaurantID") == restaurant_id:
                    res_data["id"] = res_id
                    rejected_reservations.append(res_data)

        return jsonify({"rejected_reservations": rejected_reservations}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    

# DELETE RESERVATION (for owners/staff)
@reservation_bp.route("/<reservation_id>/delete", methods=["DELETE"])
@firebase_required
def delete_reservation(reservation_id):
    """
    Delete a reservation from any status (pending, pending_payment, confirmed, rejected)
    Supports both UUID and readable ID formats (e.g., RES-20251210-0001)
    """
    try:
        db = get_db()
        
        print(f"🗑️ Attempting to delete reservation: {reservation_id}")
        
        # Check all possible statuses
        statuses = ["pending", "pending_payment", "confirmed", "rejected", "cancelled"]
        deleted = False
        found_status = None
        firebase_key = None
        
        for status in statuses:
            try:
                print(f"   Checking {status}...")
                
                # First try direct lookup by UUID (for old format)
                reservation_ref = db.child("reservations").child(status).child(reservation_id)
                reservation = reservation_ref.get()
                reservation_data = reservation.val() if hasattr(reservation, 'val') else reservation
                
                if reservation_data:
                    print(f"   ✅ Found by UUID in {status}")
                    reservation_ref.remove()
                    deleted = True
                    found_status = status
                    firebase_key = reservation_id
                    print(f"   ✅ Deleted reservation {reservation_id} from {status}")
                    break
                
                # If not found by UUID, search by readable ID field
                if not deleted:
                    print(f"   Searching by readable ID in {status}...")
                    all_reservations_ref = db.child("reservations").child(status).get()
                    all_reservations = all_reservations_ref.val() if hasattr(all_reservations_ref, 'val') else all_reservations_ref
                    
                    if isinstance(all_reservations, dict):
                        for key, res_data in all_reservations.items():
                            if isinstance(res_data, dict):
                                # Check if reservationID field matches
                                readable_id = res_data.get('reservationID') or res_data.get('id')
                                if readable_id == reservation_id:
                                    print(f"   ✅ Found by readable ID in {status}: Firebase key={key}, reservationID={readable_id}")
                                    db.child("reservations").child(status).child(key).remove()
                                    deleted = True
                                    found_status = status
                                    firebase_key = key
                                    print(f"   ✅ Successfully deleted reservation from Firebase")
                                    break
                    
                    if deleted:
                        break
                        
                    print(f"   ❌ Not found in {status}")
                    
            except Exception as e:
                print(f"   ⚠️ Error checking {status}: {e}")
                import traceback
                traceback.print_exc()
                continue
        
        if deleted:
            return jsonify({
                "message": "Reservation deleted successfully",
                "reservationId": reservation_id,
                "firebaseKey": firebase_key,
                "status": found_status
            }), 200
        else:
            print(f"   ❌ Reservation {reservation_id} not found in any status")
            return jsonify({"error": "Reservation not found"}), 404
            
    except Exception as e:
        print(f"❌ Error deleting reservation: {e}")
        import traceback
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500

# FOR PATRONS GETTING ALL THEIR RESERVATIONS (PENDING, CONFIRMED, CANCELLED, REJECTED)
@reservation_bp.route("/patrons/<patron_id>", methods=["GET"])
def get_patron_reservations_route(patron_id):
    """
    Fetch all reservations (pending, confirmed, cancelled, rejected)
    for a given patron (customer) by their ID.
    """
    data, status_code = ReservationController.get_patron_reservations(patron_id)
    return jsonify(data), status_code