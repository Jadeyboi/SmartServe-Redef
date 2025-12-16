from flask import Blueprint
from app.controllers.PaymentController import PaymentController

payment_bp = Blueprint("payments",__name__)

# 🔹 Register your endpoints
@payment_bp.route("/createpayment", methods=["POST"])
def create_payment_intent():
    return PaymentController.create_payment_intent()

@payment_bp.route("/reservations/<reservation_id>/confirm", methods=["POST"])
def confirm_reservation(reservation_id):
    return PaymentController.confirm_reservation(reservation_id)