from flask import Blueprint, Response, jsonify, request
from app.controllers.AIController import AIController
from app.controllers.OwnerController import OwnerController
from app.utils.auth_utils import AuthUtils
from app.firebase import get_db, get_auth, get_admin_auth
from app.utils.firebase_required import firebase_required

ai_bp = Blueprint('ai_bp', __name__)

@ai_bp.route("/ais/<restaurant_id>", methods=["GET"])
def get_ais(restaurant_id):
    result = AIController.get_ais_by_restaurant(restaurant_id)
    return jsonify(result)

@ai_bp.route('/update', methods=['POST'])
def update_detection_route():
    return AIController.update_detection()

@ai_bp.route('/latest/<restaurant_id>', methods=['GET'])
def get_latest_detection_route(restaurant_id):
    return AIController.get_latest_detection(restaurant_id)

@ai_bp.route('/start', methods=['POST'])
def start_detection_route():
    data = request.get_json()
    restaurant_id = data.get("restaurantID")
    ai_id = data.get("aiID")  # optional

    if not restaurant_id:
        return jsonify({"error": "Missing restaurantID"}), 400

    return AIController.start_detection(restaurant_id, ai_id)

@ai_bp.route('/stop', methods=['POST'])
def stop_detection_route():
    return AIController.stop_detection()

@ai_bp.route("/next/<ai_id>", methods=["POST"])
def next_camera(ai_id):
    return AIController.switch_camera(ai_id, "next")

@ai_bp.route("/back/<ai_id>", methods=["POST"])
def back_camera(ai_id):
    return AIController.switch_camera(ai_id, "back")

@ai_bp.route("/start/<ai_id>", methods=["POST"])
@ai_bp.route("/start/<restaurant_id>/<ai_id>", methods=["POST"])
def start_ai(ai_id, restaurant_id=None):
    return AIController.start_detection(restaurant_id, ai_id)

@ai_bp.route("/stop/<ai_id>", methods=["POST"])
def stop_ai(ai_id):
    return AIController.stop_detection(ai_id)


@ai_bp.route("/video_feed/<ai_id>")
def video_feed_route(ai_id):
    return AIController.video_feed(ai_id)

@ai_bp.route('/add/ai', methods=['POST'])
def add_ai_route():
    data = request.get_json()
    if not data:
        return jsonify({"error": "No data provided"}), 400

    try:
        return AIController.add_ai(data)
    except Exception as e:
        print("Error adding AI:", e)
        return jsonify({"error": "An error occurred while adding the AI."}), 500

@ai_bp.route('/list/<restaurant_id>', methods=['GET'])
def list_ais_route(restaurant_id):
    if not restaurant_id:
        return jsonify({"error": "Missing restaurantID"}), 400

    result = AIController.list_ais(restaurant_id)
    return jsonify(result), 200


@ai_bp.route('/update/<ai_id>', methods=['PUT'])
def update_ai_route(ai_id):
    data = request.get_json()
    return AIController.update_ai(ai_id, data)

@ai_bp.route('/delete/<ai_id>', methods=['DELETE'])
def delete_ai_route(ai_id):
    return AIController.delete_ai(ai_id)

@ai_bp.route("/vacant-tables/<ai_id>", methods=["GET"])
def get_vacant_tables_route(ai_id):
    result, status = AIController.get_vacant_tables(ai_id)
    return jsonify(result), status