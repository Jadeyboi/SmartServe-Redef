"""
Message Routes
"""
from flask import Blueprint, request, jsonify
from app.controllers.MessageController import MessageController
from app.utils.firebase_required import firebase_required

messages_bp = Blueprint("messages", __name__)

@messages_bp.route("/send", methods=["POST"])
@firebase_required
def send_message_route():
    """
    Send a message from customer to restaurant
    """
    data = request.get_json()
    customerID = request.user.get("uid")
    result, status = MessageController.send_message(data, customerID)
    return jsonify(result), status

@messages_bp.route("/restaurant/<restaurant_id>", methods=["GET"])
def get_restaurant_messages_route(restaurant_id):
    """
    Get all messages for a restaurant
    """
    result, status = MessageController.get_messages_by_restaurant(restaurant_id)
    return jsonify(result), status

@messages_bp.route("/conversation/<restaurant_id>/<customer_id>", methods=["GET"])
def get_conversation_route(restaurant_id, customer_id):
    """
    Get conversation between customer and restaurant
    """
    result, status = MessageController.get_conversation(restaurant_id, customer_id)
    return jsonify(result), status

@messages_bp.route("/reply/<restaurant_id>/<message_id>", methods=["POST"])
def reply_to_message_route(restaurant_id, message_id):
    """
    Restaurant replies to a message
    """
    data = request.get_json()
    reply_text = data.get("reply")
    result, status = MessageController.reply_to_message(message_id, restaurant_id, reply_text)
    return jsonify(result), status

@messages_bp.route("/mark-read/<restaurant_id>/<message_id>", methods=["PUT"])
def mark_as_read_route(restaurant_id, message_id):
    """
    Mark a message as read
    """
    result, status = MessageController.mark_as_read(message_id, restaurant_id)
    return jsonify(result), status

@messages_bp.route("/delete/<restaurant_id>/<message_id>", methods=["DELETE"])
def delete_message_route(restaurant_id, message_id):
    """
    Delete a message
    """
    result, status = MessageController.delete_message(message_id, restaurant_id)
    return jsonify(result), status
