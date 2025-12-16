from flask import Blueprint, request, jsonify
from app.controllers.OwnerController import OwnerController
from app.utils.firebase_required import firebase_required

owner_bp = Blueprint('owner_bp', __name__)

# Login with email & password
@owner_bp.route('/owners/login', methods=['POST'])
def owner_login_route():
    data = request.get_json()
    if not data:
        return {"error": "Request body missing"}, 400

    login_response, status_code = OwnerController.login_owner(data)
    return jsonify(login_response), status_code


# Signup
@owner_bp.route('/owners/signup', methods=['POST'])
def owner_signup_route():
    data = request.get_json()

    data.setdefault('position', 'owner')
    data.setdefault('middlename', '')

    required_fields = ['firstname', 'lastname', 'email', 'password']
    missing_fields = [field for field in required_fields if not data.get(field)]

    if missing_fields:
        return {"error": f"Missing required fields: {','.join(missing_fields)}"}, 400

    return OwnerController.signup_owner(data)


# Get all owners (requires Firebase token)
@owner_bp.route('/owners', methods=['GET'])
@firebase_required
def get_all_owners_route():
    return OwnerController.get_all_owners()


# Get owner by ID
@owner_bp.route('/owners/<user_id>', methods=['GET'])
def get_owners_by_id_route(user_id):
    return OwnerController.get_owner_by_id(user_id)
