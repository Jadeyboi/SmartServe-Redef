from flask import Blueprint, g, jsonify,request, send_from_directory
from app.controllers.RestaurantController import RestaurantController
from app.firebase import get_db
from app.utils.firebase_required import firebase_required
import os

restaurant_bp = Blueprint('restaurant_bp',__name__)

@restaurant_bp.route('/add', methods=['POST'])
@firebase_required
def add_restaurant_route():
    user = request.user
    owner_id = user.get("uid")  # 🔥 use normalized_uid

    if not owner_id:
        return jsonify({"error": "Owner ID not found in token"}), 401

    # Handle both JSON and form data
    if request.content_type and 'multipart/form-data' in request.content_type:
        # Handle form data with file upload
        data = request.form
    else:
        # Handle JSON data
        data = request.get_json()
    
    restaurant, status_code = RestaurantController.add_restaurant(data, owner_id)
    return jsonify(restaurant), status_code

@restaurant_bp.route('/owned', methods=['GET'])
@firebase_required
def get_all_restaurants_route():
    user = request.user
    if not user:
        return jsonify({"error": "Unauthorized: token missing or invalid"}), 401

    owner_id = user.get("uid")
    if not owner_id:
        return jsonify({"error": "Owner ID not found"}), 401

    restaurants, status = RestaurantController.get_all_owned_restaurants(owner_id)
    return jsonify(restaurants), status


def get_snapshot_value(snapshot):
    """Helper to safely get data from Firebase snapshot"""
    return snapshot if isinstance(snapshot, dict) else snapshot.val()

@restaurant_bp.route("/<restaurant_id>", methods=["GET"])
@firebase_required
def get_restaurant_by_id(restaurant_id):
    try:
        current_user = request.user
        print("Current user:", current_user)

        restaurants_snapshot = get_db().child("restaurants").get()

        if hasattr(restaurants_snapshot, 'val'):
            restaurants = restaurants_snapshot.val()
        elif isinstance(restaurants_snapshot, dict):
            restaurants = restaurants_snapshot
        else:
            return jsonify({"error": "No restaurants found"}), 404

        print("All restaurants in DB:", restaurants)

        restaurant = restaurants.get(restaurant_id)
        if not restaurant:
            return jsonify({"error": "Restaurant not found"}), 404

        return jsonify({"restaurant": restaurant}), 200

    except Exception as e:
        print("Error fetching restaurant:", e)
        return jsonify({"error": "Internal server error"}), 500
    
@restaurant_bp.route("/debug", methods=["GET"])
def debug_restaurants():
    try:
        db = get_db() 
        snapshot = db.child("restaurants").get()
        print("Snapshot object:", snapshot)
        print("Snapshot val:", snapshot.val())
        return jsonify(snapshot.val()), 200
    except Exception as e:
        print("Error fetching restaurants:", e)
        return jsonify({"error": str(e)}), 500

 #LIST OF RESTAURANTS FOR PATRONS DASHBOARD
@restaurant_bp.route('/all', methods=['GET'])
def get_all_available_restaurants_route():
    """
    Public endpoint to fetch all restaurants
    """
    restaurants, status = RestaurantController.get_all_available_restaurants()
    return jsonify(restaurants), status

@restaurant_bp.route('/delete/<restaurant_id>', methods=['DELETE'])
def delete_restaurant_route(restaurant_id):
    user = request.user
    if not user:
        return jsonify({"error": "Unauthorized"}), 401

    owner_id = user.get("uid")
    if not owner_id:
        return jsonify({"error": "Owner ID not found"}), 401

    result, status = RestaurantController.delete_restaurant(restaurant_id, owner_id)
    return jsonify(result), status

@restaurant_bp.route('/<restaurant_id>', methods=['PUT'])
@firebase_required
def update_restaurant_route(restaurant_id):
    """Update restaurant details"""
    user = request.user
    if not user:
        return jsonify({"error": "Unauthorized"}), 401

    owner_id = user.get("uid")
    if not owner_id:
        return jsonify({"error": "Owner ID not found"}), 401

    data = request.get_json()
    result, status = RestaurantController.update_restaurant(restaurant_id, owner_id, data)
    return jsonify(result), status

@restaurant_bp.route('/<restaurant_id>/photo', methods=['PUT'])
@firebase_required
def update_restaurant_photo_route(restaurant_id):
    """Update restaurant photo"""
    print(f"[DEBUG] Photo upload request received for restaurant: {restaurant_id}")
    print(f"[DEBUG] Request files: {request.files}")
    print(f"[DEBUG] Request headers: {dict(request.headers)}")
    
    user = request.user
    if not user:
        print("[ERROR] No user in request")
        return jsonify({"error": "Unauthorized"}), 401

    owner_id = user.get("uid")
    if not owner_id:
        print("[ERROR] No owner_id in user")
        return jsonify({"error": "Owner ID not found"}), 401

    print(f"[DEBUG] User authenticated, owner_id: {owner_id}")

    # Check if photo file is provided
    if 'photo' not in request.files:
        print("[ERROR] No photo in request.files")
        return jsonify({"error": "No photo file provided"}), 400
    
    photo_file = request.files['photo']
    if photo_file.filename == '':
        print("[ERROR] Empty filename")
        return jsonify({"error": "No photo file selected"}), 400

    print(f"[DEBUG] Photo file received: {photo_file.filename}")
    result, status = RestaurantController.update_restaurant_photo(restaurant_id, owner_id, photo_file)
    print(f"[DEBUG] Update result: {result}, status: {status}")
    return jsonify(result), status

# Route to serve uploaded restaurant photos
@restaurant_bp.route('/uploads/restaurants/<filename>')
def uploaded_file(filename):
    """Serve uploaded restaurant photos"""
    try:
        upload_folder = os.path.join(os.getcwd(), 'uploads', 'restaurants')
        print(f"[DEBUG] Serving image: {filename} from {upload_folder}")  # Debug log
        return send_from_directory(upload_folder, filename)
    except Exception as e:
        print(f"[ERROR] Error serving image {filename}: {e}")  # Debug log
        return jsonify({"error": "File not found"}), 404


#FOR TABLE STATUS SA OWNER AND PATRONS
@restaurant_bp.route("/<restaurant_id>/vacancy", methods=["GET"])
def get_table_vacancy_by_restaurantID_route(restaurant_id):
    """
    Public endpoint for customers to see table vacancies of a restaurant
    """
    result, status = RestaurantController.get_table_vacancy_by_restaurantID(restaurant_id)
    return jsonify(result), status