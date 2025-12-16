"""
Location tracking routes
"""
from flask import Blueprint, request
from app.controllers.LocationController import LocationController
from app.utils.firebase_required import firebase_required

location_bp = Blueprint('location_bp', __name__)

@location_bp.route('/location/update', methods=['POST'])
@firebase_required
def update_location():
    """Update customer location"""
    data = request.get_json()
    return LocationController.update_customer_location(data)

@location_bp.route('/location/<reservation_id>', methods=['GET'])
@firebase_required
def get_location(reservation_id):
    """Get customer location for a reservation"""
    return LocationController.get_customer_location(reservation_id)

@location_bp.route('/location/restaurant/<restaurant_id>', methods=['GET'])
@firebase_required
def get_tracked_customers(restaurant_id):
    """Get all tracked customers for a restaurant"""
    return LocationController.get_tracked_customers(restaurant_id)
