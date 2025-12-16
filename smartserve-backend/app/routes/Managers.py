from flask import Blueprint,request,jsonify
from app.controllers.ManagerController import ManagerController
from app.utils.auth_utils import AuthUtils
from app.utils.firebase_required import firebase_required

manager_bp = Blueprint('manager_bp',__name__)

@manager_bp.route('/managers/login', methods=['POST'])
def manager_login_route():
    data = request.get_json()
    if not data:
        return {"error": "Request body missing"}, 400

    login_response, status_code = ManagerController.login_manager(data)
    return jsonify(login_response), status_code

@manager_bp.route('/managers/signup', methods=['POST'])
def manager_signup_route():
    data = request.get_json()
    
    data.setdefault('position','manager')
    data.setdefault('middlename','')

    required_fields = ['firstname', 'lastname', 'email', 'password']
    missing_fields = [field for field in required_fields if not data.get(field)]

    if missing_fields:
        return{"error": f"Missing required fields:{','.join(missing_fields)}"}, 400
    
    return ManagerController.signup_manager(data)

@manager_bp.route('/managers',methods=['GET'])
@firebase_required
def get_all_managers_route():
    return ManagerController.get_all_managers()