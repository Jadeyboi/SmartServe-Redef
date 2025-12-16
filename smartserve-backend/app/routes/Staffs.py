import datetime
import os
from flask import Blueprint,request,jsonify
import jwt
from app.auth.Authentication import SECRET_KEY
from app.controllers.StaffController import StaffController
from app.utils.auth_utils import AuthUtils
from app.utils.firebase_required import firebase_required


staff_bp = Blueprint('staff_bp',__name__)

@staff_bp.route('/staffs/login', methods=['POST'])
def login_staff_route():
    data = request.get_json()
    if not data:
        return {"error": "Request body missing"}, 400

    login_response, status_code = StaffController.login_staff(data)
    return jsonify(login_response), status_code


@staff_bp.route('/staffs/signup',methods = ['POST'])
def staff_signup_route():
    data = request.get_json()

    data.setdefault('position','staff')
    data.setdefault('middlename','')

    required_fields = ['firstname', 'lastname', 'email', 'password']
    missing_fields = [field for field in required_fields if not data.get(field)]

    if missing_fields:
        return {"error": f"Missing required fields: {','.join(missing_fields)}"}, 400

    return StaffController.signup_staff(data)

@staff_bp.route('/staffs',methods=['GET'])
def get_all_staffs_route():
    return StaffController.get_all_staffs()

@staff_bp.route('/staffs/<restaurant_id>', methods=['GET'])
def get_staffs_by_restaurant_route(restaurant_id):
    return StaffController.get_staffs_by_restaurant(restaurant_id)

@staff_bp.route('/staffs/debug/all', methods=['GET'])
def debug_all_staffs():
    """Debug endpoint to see all staff in database"""
    from app.firebase import get_db
    db = get_db()
    roles = ["chefs", "managers", "staffs", "cashiers", "waiters"]
    all_data = {}
    
    for role in roles:
        # Try with 'users' parent first
        snapshot = db.child("users").child(role).get()
        role_data = snapshot.val() if hasattr(snapshot, "val") else snapshot
        
        # If no data found, try direct path
        if not role_data:
            snapshot = db.child(role).get()
            role_data = snapshot.val() if hasattr(snapshot, "val") else snapshot
        
        if role_data:
            all_data[role] = role_data
    
    return jsonify({
        "message": "All staff data from database",
        "data": all_data
    }), 200