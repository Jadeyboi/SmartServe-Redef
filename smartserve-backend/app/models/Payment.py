from firebase_admin import db

class Payment:
    def __init__(self):
        self.ref = db.reference("payments")
        self.reservation_ref = db.reference("reservations")

    def log_payment_intent(self, reservation_id, payment_intent_id):
        self.ref.push({
            "reservation_id": reservation_id,
            "stripe_payment_intent_id": payment_intent_id,
            "status": "created"
        })

    def mark_reservation_confirmed(self, reservation_id):
        """Move reservation from pending_payment to confirmed"""
        # Check pending_payment status
        pending_payment_ref = self.reservation_ref.child("pending_payment").child(reservation_id)
        reservation_data = pending_payment_ref.get()
        
        if reservation_data:
            # Update status and move to confirmed
            reservation_data["reservationStatus"] = "confirmed"
            
            # Save to confirmed
            self.reservation_ref.child("confirmed").child(reservation_id).set(reservation_data)
            
            # Remove from pending_payment
            pending_payment_ref.delete()
            
            print(f"✅ Moved reservation {reservation_id} to confirmed")
        else:
            print(f"⚠️ Reservation {reservation_id} not found in pending_payment")

        # Update all related payments
        payments = self.ref.order_by_child("reservation_id").equal_to(reservation_id).get()
        if payments:
            for key in payments.keys():
                self.ref.child(key).update({"status": "succeeded"})