from flask import Blueprint,request,jsonify
from app.utils.firebase_required import firebase_required
from app.controllers.ChefController import ChefController
from app.utils.auth_utils import AuthUtils

chef_bp = Blueprint('chef_bp',__name__)

@chef_bp.route('/chefs/login', methods=['POST'])
def chef_login_route():
    data = request.get_json()
    if not data:
        return {"error": "Request body missing"}, 400

    login_response, status_code = ChefController.login_chef(data)
    return jsonify(login_response), status_code

@chef_bp.route('/chefs/signup',methods = ['POST'])
def chef_signup_route():
    data = request.get_json()

    data.setdefault('position','chef')
    data.setdefault('middlename','')

    required_fields = ['firstname', 'lastname', 'email', 'password']
    missing_fields = [field for field in required_fields if not data.get(field)]

    if missing_fields:
        return {"error": f"Missing required fields: {','.join(missing_fields)}"}, 400

    return ChefController.signup_chef(data)

@chef_bp.route('/chefs',methods=['GET'])
@firebase_required
def get_all_chefs_route():
    return ChefController.get_all_chefs()

@chef_bp.route('/chefs/orders', methods=['GET'])
@firebase_required
def get_chef_orders():
    """Get all orders for the chef to prepare"""
    try:
        restaurant_id = request.args.get('restaurant_id')
        status = request.args.get('status')  # Optional filter by status
        
        orders = ChefController.get_orders(restaurant_id, status)
        return jsonify({
            'success': True,
            'data': orders
        }), 200
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@chef_bp.route('/chefs/orders/<order_id>/status', methods=['PUT'])
@firebase_required
def update_order_status(order_id):
    """Update the status of an order"""
    try:
        data = request.get_json()
        new_status = data.get('status')
        
        if not new_status:
            return jsonify({
                'success': False,
                'error': 'Status is required'
            }), 400
        
        # Valid statuses: pending, preparing, completed, rejected, outoforder
        valid_statuses = ['pending', 'preparing', 'completed', 'rejected', 'outoforder']
        if new_status not in valid_statuses:
            return jsonify({
                'success': False,
                'error': f'Invalid status. Must be one of: {", ".join(valid_statuses)}'
            }), 400
        
        updated_order = ChefController.update_order_status(order_id, new_status)
        return jsonify({
            'success': True,
            'data': updated_order
        }), 200
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@chef_bp.route('/chefs/orders/<order_id>', methods=['GET'])
@firebase_required
def get_order_details(order_id):
    """Get details of a specific order"""
    try:
        order = ChefController.get_order_by_id(order_id)
        if not order:
            return jsonify({
                'success': False,
                'error': 'Order not found'
            }), 404
        
        return jsonify({
            'success': True,
            'data': order
        }), 200
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500