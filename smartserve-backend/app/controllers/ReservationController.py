from datetime import datetime
from app.firebase import get_db  
from app.models.Reservation import Reservation
from app.controllers.RestaurantController import RestaurantController
from app.utils.id_generator import IDGenerator

class ReservationController:

    STATUSES = ["pending", "confirmed", "cancelled"]

    @staticmethod
    def create_reservation(data, customerID):
        db = get_db()
        reservationID = IDGenerator.generate('reservation')
        now = datetime.utcnow().isoformat()
        reservationStatus = "pending"

        restaurantID = data.get("restaurantID")
        reservationDate = data.get("reservationDate")
        reservationTime = data.get("reservationTime")

        if not restaurantID or not reservationDate or not reservationTime:
            raise ValueError("restaurantID, reservationDate and reservationTime are required")

        # helper to read snapshots that might be dict or .val()
        def snapshot_val(node):
            return node.val() if hasattr(node, "val") else node

        # ✅ 1. Check if customer already has a reservation at same date + time (any restaurant)
        all_statuses = ["pending", "pending_payment", "confirmed"]
        for status in all_statuses:
            reservations_snapshot = db.child("reservations").child(status).get()
            reservations_data = (
                reservations_snapshot if isinstance(reservations_snapshot, dict)
                else reservations_snapshot.val() if hasattr(reservations_snapshot, "val")
                else None
            )

            if reservations_data:
                for _, res_data in reservations_data.items():
                    if (
                        res_data.get("customerID") == customerID
                        and res_data.get("reservationDate") == reservationDate
                        and res_data.get("reservationTime") == reservationTime
                    ):
                        raise ValueError("You already have a reservation at this date and time.")


# available_tables = RestaurantController.get_available_tables_by_restaurantID(restaurantID)
# if not available_tables:
#     raise ValueError("The restaurant has no vacant tables right now. Please try again later.")


        # ✅ 2. Get available tables for this restaurant
        # DEMO MODE: Disabled table availability check
        # available_tables = RestaurantController.get_available_tables_by_restaurantID(restaurantID)
        # if not available_tables:
        #     raise ValueError("The restaurant has no vacant tables right now. Please try again later.")
        
# ✅ 3. Try to atomically assign a table
# assigned = None
# for entry in available_tables:
#     ai_id = entry["aiID"]
#     table_id = entry["tableID"]

#     # re-read object
#     obj_snap = db.child("detection").child("latest").child(ai_id).child("objects").child(table_id).get()
#     obj = snapshot_val(obj_snap)
#     if not obj or obj.get("status") != "vacant":
#         continue

#     try:
#         db.child("detection").child("latest").child(ai_id).child("objects").child(table_id).update({
#             "status": "reserved"
#         })
#         assigned = {"aiID": ai_id, "tableID": table_id}
#         break
#     except Exception:
#         continue

# if not assigned:
#     raise ValueError("Failed to reserve a table — please try again (tables may have been taken).")




        # For demo: Always assume tables are available
        available_tables = [{"aiID": "demo-ai", "tableID": "demo-table-1"}]

        # ✅ 3. Try to atomically assign a table
        # DEMO MODE: Simplified table assignment
        assigned = None
        
        # Try to get real tables first
        real_tables = RestaurantController.get_available_tables_by_restaurantID(restaurantID)
        if real_tables:
            # Use real table assignment logic
            for entry in real_tables:
                ai_id = entry["aiID"]
                table_id = entry["tableID"]

                # re-read object
                obj_snap = db.child("detection").child("latest").child(ai_id).child("objects").child(table_id).get()
                obj = snapshot_val(obj_snap)
                if not obj or obj.get("status") != "vacant":
                    continue

                try:
                    db.child("detection").child("latest").child(ai_id).child("objects").child(table_id).update({
                        "status": "reserved"
                    })
                    assigned = {"aiID": ai_id, "tableID": table_id}
                    break
                except Exception:
                    continue
        
        # If no real tables, use demo assignment
        if not assigned:
            assigned = {"aiID": "demo-ai", "tableID": f"Table-{reservationID[:8]}"}

        # ✅ 4. Create reservation record
        orders = data.get("orders", [])

        new_reservation = Reservation(
            reservationID=reservationID,
            restaurantID=restaurantID,
            restaurantName=data.get("restaurantName"),
            customerID=customerID,
            address=data.get("address"),
            customerName=data.get("customerName"),
            capacity=data.get("capacity"),
            reservationStatus=reservationStatus,
            reservationDate=reservationDate,
            dateCreated=now,
            dateUpdated=now,
            reservationTime=reservationTime,
        )

        reservation_dict = new_reservation.to_dict()
        reservation_dict["orders"] = orders
        reservation_dict["assignedTable"] = assigned["tableID"]
        reservation_dict["assignedAI"] = assigned["aiID"]

        # Save to pending
        db.child("reservations").child("pending").child(reservationID).set(reservation_dict)

        return reservation_dict
    
    @staticmethod
    def get_reservations_by_restaurant(restaurantID):
        """
        Get all reservations for a specific restaurant across all statuses
        """
        db = get_db()
        all_reservations = db.child("reservations").get()
        restaurant_reservations = []

        if all_reservations.each():
            for status_node in all_reservations.each():  
                status = status_node.key()
                reservations_by_status = status_node.val()

                if isinstance(reservations_by_status, dict):
                    for _, res_data in reservations_by_status.items():
                        if res_data.get("restaurantID") == restaurantID:
                            res_data["status"] = status  
                            restaurant_reservations.append(res_data)

        return restaurant_reservations
    
    #Para sa Owner ni siya mag update ng status ng reservation
    @staticmethod
    def update_reservation_status(reservationID, new_status):
        allowed_transitions = {
            "pending": ["pending_payment", "cancelled", "rejected"],
            "pending_payment": ["confirmed", "cancelled"],
            "confirmed": ["cancelled"],
        }

        db = get_db()
        current_status = None
        reservation_data = None

        # 🔍 Search all status nodes
        for status in allowed_transitions.keys():
            snapshot = db.child("reservations").child(status).child(reservationID).get()
            # Handle both Pyrebase and dict responses
            data = snapshot.val() if hasattr(snapshot, 'val') else snapshot
            if data:
                print(f"[DEBUG] Found reservation in '{status}'")
                current_status = status
                reservation_data = data
                break

        if not reservation_data:
            raise ValueError("Reservation not found in any status")

        # ✅ Check valid transition
        if new_status not in allowed_transitions.get(current_status, []):
            raise ValueError(f"Invalid status transition: {current_status} → {new_status}")

        # Update metadata
        reservation_data["reservationStatus"] = new_status
        reservation_data["dateUpdated"] = datetime.utcnow().isoformat()

        # Move to new node
        db.child("reservations").child(new_status).child(reservationID).set(reservation_data)

        # Delete from old node
        db.child("reservations").child(current_status).child(reservationID).delete()

        return reservation_data

    
    #Para sa Patron ni siya makuha ang mga reservations niya
    @staticmethod
    def get_patron_reservations(patron_id):
        db = get_db()
        patron_reservations = {
            "pending": [], 
            "pending_payment": [],  # Added for approved reservations awaiting payment
            "confirmed": [], 
            "cancelled": [], 
            "rejected": []
        }

        try:
            for status in ["pending", "pending_payment", "confirmed", "cancelled", "rejected"]:
                status_ref = db.child("reservations").child(status).get()
                
                # Safely convert to dict only if data exists
                if status_ref is None:
                    continue

                # If using Pyrebase
                status_data = status_ref.val() if hasattr(status_ref, "val") else status_ref

                if status_data:
                    for res_id, res_data in status_data.items():
                        if isinstance(res_data, dict) and res_data.get("customerID") == patron_id:
                            res_data["id"] = res_id
                            res_data["reservationID"] = res_id  # Ensure reservationID is set
                            res_data["status"] = status
                            patron_reservations[status].append(res_data)

            return patron_reservations, 200
        except Exception as e:
            return {"error": str(e)}, 500