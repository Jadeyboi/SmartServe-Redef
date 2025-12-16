from flask import Blueprint, jsonify,request, current_app
from app.controllers.DishController import DishController
from app.utils.firebase_required import firebase_required
dishes_bp = Blueprint("dishes_bp",__name__)

@dishes_bp.route("/add/dish", methods=['POST'])
@firebase_required
def add_dish_route():
    data = request.get_json()
    return DishController.add_dish(data)

@dishes_bp.route("/upload/image", methods=['POST'])
@firebase_required
def upload_dish_image_route():
    """
    Upload dish image endpoint
    Expects multipart/form-data with 'image' field
    """
    if 'image' not in request.files:
        return jsonify({"error": "No image file provided"}), 400
    
    file = request.files['image']
    upload_folder = current_app.config.get('UPLOAD_FOLDER', 'uploads')
    
    return DishController.upload_image(file, upload_folder)

@dishes_bp.route("/owned/<menu_id>", methods=['GET'])
@firebase_required
def get_owned_dishes_by_menu_route(menu_id):
    dishes = DishController.get_owned_dishes_by_menu(menu_id)
    return jsonify(dishes), 200

@dishes_bp.route("/delete/<dish_id>", methods=['DELETE'])
@firebase_required
def delete_dish_route(dish_id):
    result, status = DishController.delete_dish(dish_id)
    return jsonify(result), status
