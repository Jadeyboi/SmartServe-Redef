import os
import requests
import base64
from flask import jsonify, request
from app.models.Payment import Payment

class PaymentController:
    @staticmethod
    def create_payment_intent():
        try:
            data = request.get_json(silent=True)
            if not data:
                return jsonify({"error": "No JSON body provided"}), 400

            print("🔹 Incoming payment request:", data)

            amount = data.get("amount")
            reservation_id = data.get("reservationId")

            if not amount or not reservation_id:
                return jsonify({"error": "Missing required fields"}), 400

            # PayMongo expects amount in centavos (cents)
            if isinstance(amount, str) and amount.replace('.', '').isdigit():
                amount = int(float(amount) * 100)
            elif isinstance(amount, (int, float)):
                amount = int(amount) if amount > 100 else int(amount * 100)
            else:
                return jsonify({"error": "Invalid amount format"}), 400

            print(f"💰 Amount to charge: ₱{amount/100:.2f} ({amount} centavos)")

            # Get PayMongo secret key
            secret_key = os.getenv("PAYMONGO_SECRET_KEY")
            if not secret_key:
                print("❌ PAYMONGO_SECRET_KEY not found in environment")
                return jsonify({"error": "PayMongo not configured"}), 500

            print(f"🔑 Using secret key: {secret_key[:15]}...")

            # Create PaymentIntent via PayMongo API
            auth = base64.b64encode(f"{secret_key}:".encode()).decode()
            
            payload = {
                "data": {
                    "attributes": {
                        "amount": amount,
                        "currency": "PHP",
                        "payment_method_allowed": ["card", "gcash", "paymaya"],
                        "description": f"Reservation payment for {reservation_id}",
                        "statement_descriptor": "SmartServe",
                        "metadata": {
                            "reservation_id": reservation_id
                        }
                    }
                }
            }
            
            print("📤 Sending to PayMongo:", payload)
            
            # Retry logic for PayMongo API
            max_retries = 2
            retry_count = 0
            response = None
            
            while retry_count <= max_retries:
                try:
                    print(f"🔄 Attempt {retry_count + 1}/{max_retries + 1} to connect to PayMongo...")
                    response = requests.post(
                        "https://api.paymongo.com/v1/payment_intents",
                        headers={
                            "Authorization": f"Basic {auth}",
                            "Content-Type": "application/json"
                        },
                        json=payload,
                        timeout=60  # Increased to 60 seconds
                    )
                    break  # Success, exit retry loop
                except requests.exceptions.Timeout:
                    retry_count += 1
                    if retry_count > max_retries:
                        print("❌ PayMongo API timeout after retries")
                        return jsonify({
                            "error": "Payment service is currently slow. Please try again in a moment."
                        }), 503
                    print(f"⚠️ Timeout, retrying... ({retry_count}/{max_retries})")
                except requests.exceptions.RequestException as e:
                    print(f"❌ Network error: {str(e)}")
                    return jsonify({
                        "error": "Unable to connect to payment service. Please check your internet connection."
                    }), 503
            
            if not response:
                return jsonify({"error": "Payment service unavailable"}), 503

            print(f"📥 PayMongo response status: {response.status_code}")
            
            if response.status_code != 200:
                error_detail = response.text
                print("❌ PayMongo error response:", error_detail)
                try:
                    error_json = response.json()
                    error_msg = error_json.get('errors', [{}])[0].get('detail', 'Payment creation failed')
                except:
                    error_msg = "Payment creation failed"
                return jsonify({"error": error_msg, "details": error_detail}), 500

            intent_data = response.json()
            intent_id = intent_data["data"]["id"]
            client_key = intent_data["data"]["attributes"]["client_key"]

            print("✅ PayMongo intent created:", intent_id)

            # Log in Firebase
            payment_model = Payment()
            payment_model.log_payment_intent(reservation_id, intent_id)

            return jsonify({
                "clientKey": client_key,
                "paymentIntentId": intent_id
            }), 200

        except Exception as e:
            print("❌ Error in create_payment_intent:", str(e))
            return jsonify({"error": str(e)}), 500

    @staticmethod
    def confirm_reservation(reservation_id):
        try:
            payment_model = Payment()
            payment_model.mark_reservation_confirmed(reservation_id)
            print(f"✅ Reservation {reservation_id} confirmed")
            return jsonify({"success": True}), 200
        except Exception as e:
            print("❌ Error confirming reservation:", str(e))
            return jsonify({"error": str(e)}), 500