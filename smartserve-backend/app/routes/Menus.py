from flask import Blueprint, jsonify, request
from app.controllers.MenuController import MenuController
from app.firebase import get_db
from app.utils.firebase_required import firebase_required
menu_bp = Blueprint('menu_bp',__name__)

@menu_bp.route('/add/menu', methods=['POST'])
@firebase_required
def add_menu_route():
    data = request.get_json()
    return MenuController.add_menu(data)

@menu_bp.route("/<restaurant_id>/menu", methods=["GET"])
def get_menu_by_restaurant_route(restaurant_id):
    try:
        menus = MenuController.get_menu_by_restaurant(restaurant_id)
        return jsonify({
            "success": True,
            "menus": menus
        }), 200
    except Exception as e:
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500

@menu_bp.route("/owned/<menu_id>", methods=["GET"])
def get_menu_by_id_route(menu_id):
    return MenuController.get_menu_by_id(menu_id)

@menu_bp.route('/dishes/<menuID>', methods=['GET'])
@firebase_required
def get_menu_with_dishes_route(menuID):
    menu_data, status = MenuController.get_menu_with_dishes(menuID)
    return menu_data, status

@menu_bp.route('/delete/<menu_id>', methods=['DELETE'])
@firebase_required
def delete_menu_route(menu_id):
    return MenuController.delete_menu(menu_id)