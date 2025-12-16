"""
Location Controller for tracking customer location
"""
from flask import jsonify
from app.firebase import get_db
from datetime import datetime
import math

class LocationController:
    
    @staticmethod
    def calculate_distance(lat1, lon1, lat2, lon2):
        """
        Calculate distance between two coordinates using Haversine formula
        Returns distance in meters
        """
        R = 6371000  # Earth's radius in meters (changed from km to meters)
        
        lat1_rad = math.radians(lat1)
        lat2_rad = math.radians(lat2)
        delta_lat = math.radians(lat2 - lat1)
        delta_lon = math.radians(lon2 - lon1)
        
        a = math.sin(delta_lat/2)**2 + math.cos(lat1_rad) * math.cos(lat2_rad) * math.sin(delta_lon/2)**2
        c = 2 * math.atan2(math.sqrt(a), math.sqrt(1-a))
        
        distance = R * c
        return distance
    
    @staticmethod
    def update_customer_location(data):
        """
        Update customer's current location
        Args:
            data: {
                'reservationID': str,
                'customerID': str,
                'latitude': float,
                'longitude': float
            }
        """
        try:
            reservation_id = data.get('reservationID')
            customer_id = data.get('customerID')
            latitude = data.get('latitude')
            longitude = data.get('longitude')
            
            if not all([reservation_id, customer_id, latitude, longitude]):
                return jsonify({
                    'success': False,
                    'error': 'Missing required fields'
                }), 400
            
            db = get_db()
            
            # Verify reservation exists and is confirmed
            reservation_ref = db.child("reservations").child("confirmed").child(reservation_id)
            reservation = reservation_ref.get()
            reservation_data = reservation.val() if hasattr(reservation, 'val') else reservation
            
            if not reservation_data:
                return jsonify({
                    'success': False,
                    'error': 'Reservation not found or not confirmed'
                }), 404
            
            # Get restaurant location
            restaurant_id = reservation_data.get('restaurantID')
            if not restaurant_id:
                return jsonify({
                    'success': False,
                    'error': 'Restaurant ID not found in reservation'
                }), 400
            
            restaurant_ref = db.child("restaurants").child(restaurant_id)
            restaurant = restaurant_ref.get()
            restaurant_data = restaurant.val() if hasattr(restaurant, 'val') else restaurant
            
            if not restaurant_data:
                return jsonify({
                    'success': False,
                    'error': 'Restaurant not found'
                }), 404
            
            # Get restaurant coordinates
            restaurant_lat = restaurant_data.get('latitude')
            restaurant_lon = restaurant_data.get('longitude')
            
            if not restaurant_lat or not restaurant_lon:
                return jsonify({
                    'success': False,
                    'error': 'Restaurant location not configured'
                }), 400
            
            # Calculate distance (now returns meters)
            distance = LocationController.calculate_distance(
                float(latitude), 
                float(longitude),
                float(restaurant_lat),
                float(restaurant_lon)
            )
            
            # Determine proximity status (distance is now in meters)
            if distance < 500:  # Less than 500 meters
                proximity_status = 'arrived'
            elif distance < 2000:  # Less than 2 km
                proximity_status = 'nearby'
            elif distance < 5000:  # Less than 5 km
                proximity_status = 'approaching'
            else:
                proximity_status = 'far'
            
            # Estimate time (assuming average speed of 30 km/h in city)
            # Convert meters to km, then calculate time
            estimated_minutes = int((distance / 1000 / 30) * 60)
            
            # Update location in Firebase (distance is now in meters)
            location_data = {
                'latitude': latitude,
                'longitude': longitude,
                'distance': round(distance),  # Store as integer meters
                'proximityStatus': proximity_status,
                'estimatedArrivalMinutes': estimated_minutes,
                'lastUpdated': datetime.now().isoformat(),
                'customerID': customer_id,
                'reservationID': reservation_id,
                'restaurantID': restaurant_id
            }
            
            # Store in customer_locations node
            db.child("customer_locations").child(reservation_id).set(location_data)
            
            # Also update the reservation with location info
            reservation_ref.update({
                'customerLocation': location_data,
                'locationLastUpdated': datetime.now().isoformat()
            })
            
            return jsonify({
                'success': True,
                'data': location_data
            }), 200
            
        except Exception as e:
            return jsonify({
                'success': False,
                'error': str(e)
            }), 500
    
    @staticmethod
    def get_customer_location(reservation_id):
        """
        Get customer's current location for a reservation
        """
        try:
            db = get_db()
            
            location_ref = db.child("customer_locations").child(reservation_id)
            location = location_ref.get()
            location_data = location.val() if hasattr(location, 'val') else location
            
            if not location_data:
                return jsonify({
                    'success': False,
                    'error': 'Location not found'
                }), 404
            
            return jsonify({
                'success': True,
                'data': location_data
            }), 200
            
        except Exception as e:
            return jsonify({
                'success': False,
                'error': str(e)
            }), 500
    
    @staticmethod
    def get_tracked_customers(restaurant_id):
        """
        Get all customers being tracked for a restaurant
        """
        try:
            db = get_db()
            
            # Get all customer locations
            locations_ref = db.child("customer_locations")
            locations = locations_ref.get()
            locations_data = locations.val() if hasattr(locations, 'val') else locations
            
            if not locations_data:
                return jsonify({
                    'success': True,
                    'data': []
                }), 200
            
            # Filter by restaurant
            tracked_customers = []
            for reservation_id, location_data in locations_data.items():
                if isinstance(location_data, dict) and location_data.get('restaurantID') == restaurant_id:
                    # Get reservation details
                    reservation_ref = db.child("reservations").child("confirmed").child(reservation_id)
                    reservation = reservation_ref.get()
                    reservation_data = reservation.val() if hasattr(reservation, 'val') else reservation
                    
                    if reservation_data:
                        tracked_customers.append({
                            'reservationID': reservation_id,
                            'customerName': reservation_data.get('customerName', 'Guest'),
                            'customerID': location_data.get('customerID'),
                            'tableNumber': reservation_data.get('assignedTable', 'N/A'),
                            'reservationTime': reservation_data.get('reservationTime'),
                            'location': {
                                'latitude': location_data.get('latitude'),
                                'longitude': location_data.get('longitude'),
                                'distance': location_data.get('distance'),
                                'proximityStatus': location_data.get('proximityStatus'),
                                'estimatedArrivalMinutes': location_data.get('estimatedArrivalMinutes'),
                                'lastUpdated': location_data.get('lastUpdated')
                            },
                            'hasPreOrders': len(reservation_data.get('orders', [])) > 0,
                            'orderCount': len(reservation_data.get('orders', []))
                        })
            
            # Sort by distance (closest first)
            tracked_customers.sort(key=lambda x: x['location']['distance'])
            
            return jsonify({
                'success': True,
                'data': tracked_customers
            }), 200
            
        except Exception as e:
            return jsonify({
                'success': False,
                'error': str(e)
            }), 500
