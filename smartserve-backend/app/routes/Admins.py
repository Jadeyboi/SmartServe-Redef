from flask import Blueprint, jsonify, request
from app.controllers.AdminController import AdminController
from app.utils.firebase_required import firebase_required

admin_bp = Blueprint('admin_bp', __name__)

@admin_bp.route('/admins/login', methods=['POST'])
def admin_login_route():
    data = request.get_json()
    if not data:
        return {"error": "Request body missing"}, 400

    login_response, status_code = AdminController.login_admin(data)
    return jsonify(login_response), status_code

@admin_bp.route('/admins/signup', methods=['POST'])
def admin_signup_route():
    data = request.get_json()

    data.setdefault('position', 'admin')
    data.setdefault('middlename', '')

    required_fields = ['firstname', 'lastname', 'email', 'password']
    missing_fields = [field for field in required_fields if not data.get(field)]

    if missing_fields:
        return {"error": f"Missing required fields: {','.join(missing_fields)}"}, 400

    return AdminController.signup_admin(data)
