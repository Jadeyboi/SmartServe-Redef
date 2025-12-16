from flask import Blueprint, jsonify, request
from app.controllers.PatronController import PatronController
from app.utils.auth_utils import AuthUtils
from app.utils.firebase_required import firebase_required

patron_bp = Blueprint('patron_bp', __name__)

@patron_bp.route('/patrons/login', methods=['POST'])
def login_patron_route():
    data = request.get_json()
    if not data:
        return {"error": "Request body missing"}, 400

    login_response, status_code = PatronController.login_patron(data)
    return jsonify(login_response), status_code

@patron_bp.route('/patrons/signup', methods=['POST'])
def signup():
    data = request.get_json()

    data.setdefault('position','patron')
    data.setdefault('middlename', '')

    required_fields = ['firstname', 'lastname', 'email', 'password', 'position']
    missing_fields = [field for field in required_fields if not data.get(field)]

    if missing_fields:  
        return {"error": f"Missing required fields: {', '.join(missing_fields)}"}, 400

    return PatronController.signup_patron(data)

@patron_bp.route('/patrons', methods=['GET'])
@firebase_required
def get_all_patrons_route():
    return PatronController.get_all_patrons()

@patron_bp.route('/patrons/<user_id>', methods=['GET', 'PUT'])
@firebase_required
def patron_by_id_route(user_id):
    if request.method == 'GET':
        return PatronController.get_patron_by_id(user_id)
    elif request.method == 'PUT':
        data = request.get_json()
        if not data:
            return {"error": "Request body missing"}, 400
        return PatronController.update_patron(user_id, data)

@patron_bp.route('/patrons/email', methods=['GET'])
@firebase_required
def get_patrons_by_email_route():
    email = request.args.get('email')
    if not email:
        return {"error": "Email query parameter is required."}, 400
    return PatronController.get_patron_by_email(email)