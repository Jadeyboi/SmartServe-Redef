"""
Real-time Location Tracking with Socket.IO
"""
import socketio
from flask import request
import logging

# Create Socket.IO server
sio = socketio.Server(
    cors_allowed_origins='*',
    async_mode='threading',
    logger=True,
    engineio_logger=True
)

# Store active connections
# Format: {reservation_id: {'customer_sid': sid, 'staff_sids': [sid1, sid2, ...]}}
active_tracking = {}

logger = logging.getLogger(__name__)

@sio.event
def connect(sid, environ):
    """Handle client connection"""
    # Get auth token from query params
    query_string = environ.get('QUERY_STRING', '')
    auth_token = None
    
    if 'token=' in query_string:
        auth_token = query_string.split('token=')[1].split('&')[0]
    
    if not auth_token:
        logger.warning(f'Client {sid} connected without auth token')
        # Still allow connection, but track it
    else:
        logger.info(f'Client connected: {sid} with token')
    
    # Store auth token for this session
    sio.save_session(sid, {'auth_token': auth_token})
    return True

@sio.event
def disconnect(sid):
    """Handle client disconnection"""
    logger.info(f'Client disconnected: {sid}')
    
    # Remove from active tracking
    for reservation_id, data in list(active_tracking.items()):
        if data.get('customer_sid') == sid:
            data['customer_sid'] = None
            logger.info(f'Customer disconnected from reservation {reservation_id}')
        
        if sid in data.get('staff_sids', []):
            data['staff_sids'].remove(sid)
            logger.info(f'Staff disconnected from reservation {reservation_id}')
        
        # Clean up empty tracking
        if not data.get('customer_sid') and not data.get('staff_sids'):
            del active_tracking[reservation_id]

@sio.event
def join_tracking(sid, data):
    """
    Join a tracking room
    data: {
        'reservation_id': str,
        'role': 'customer' | 'staff',
        'user_id': str
    }
    """
    try:
        reservation_id = data.get('reservation_id')
        role = data.get('role', 'customer')
        user_id = data.get('user_id')
        
        if not reservation_id:
            return {'success': False, 'error': 'reservation_id required'}
        
        # Initialize tracking for this reservation if needed
        if reservation_id not in active_tracking:
            active_tracking[reservation_id] = {
                'customer_sid': None,
                'staff_sids': [],
                'last_location': None
            }
        
        # Add to appropriate role
        if role == 'customer':
            active_tracking[reservation_id]['customer_sid'] = sid
            logger.info(f'Customer {user_id} joined tracking for reservation {reservation_id}')
        else:  # staff
            if sid not in active_tracking[reservation_id]['staff_sids']:
                active_tracking[reservation_id]['staff_sids'].append(sid)
            logger.info(f'Staff {user_id} joined tracking for reservation {reservation_id}')
        
        # Send last known location to newly joined staff
        if role == 'staff' and active_tracking[reservation_id]['last_location']:
            sio.emit('location_update', 
                    active_tracking[reservation_id]['last_location'],
                    room=sid)
        
        return {
            'success': True,
            'message': f'Joined tracking for reservation {reservation_id}',
            'active_trackers': len(active_tracking[reservation_id]['staff_sids'])
        }
        
    except Exception as e:
        logger.error(f'Error in join_tracking: {e}')
        return {'success': False, 'error': str(e)}

@sio.event
def leave_tracking(sid, data):
    """Leave a tracking room"""
    try:
        reservation_id = data.get('reservation_id')
        
        if reservation_id in active_tracking:
            tracking_data = active_tracking[reservation_id]
            
            if tracking_data['customer_sid'] == sid:
                tracking_data['customer_sid'] = None
                logger.info(f'Customer left tracking for reservation {reservation_id}')
            
            if sid in tracking_data['staff_sids']:
                tracking_data['staff_sids'].remove(sid)
                logger.info(f'Staff left tracking for reservation {reservation_id}')
            
            # Clean up if empty
            if not tracking_data['customer_sid'] and not tracking_data['staff_sids']:
                del active_tracking[reservation_id]
        
        return {'success': True}
        
    except Exception as e:
        logger.error(f'Error in leave_tracking: {e}')
        return {'success': False, 'error': str(e)}

@sio.event
def location_update(sid, data):
    """
    Receive location update from customer
    Compact format: {
        'type': 'location_update',
        'userId': str,
        'lat': float,
        'lon': float,
        'accuracy': float,
        'timestamp': int
    }
    """
    try:
        # Get session data for auth
        session = sio.get_session(sid)
        auth_token = session.get('auth_token')
        
        # Extract data from compact format
        user_id = data.get('userId')
        lat = data.get('lat')
        lon = data.get('lon')
        accuracy = data.get('accuracy', 10)
        timestamp = data.get('timestamp')
        
        # Find reservation for this user
        reservation_id = None
        for res_id, tracking_data in active_tracking.items():
            if tracking_data.get('customer_sid') == sid:
                reservation_id = res_id
                break
        
        if not reservation_id:
            return {'success': False, 'error': 'Not tracking any reservation'}
        
        # Store last location in compact format
        location_data = {
            'type': 'location_update',
            'userId': user_id,
            'reservationId': reservation_id,
            'lat': lat,
            'lon': lon,
            'accuracy': accuracy,
            'timestamp': timestamp
        }
        active_tracking[reservation_id]['last_location'] = location_data
        
        # Broadcast to all staff tracking this reservation
        staff_sids = active_tracking[reservation_id]['staff_sids']
        for staff_sid in staff_sids:
            sio.emit('location_update', location_data, room=staff_sid)
        
        logger.info(f'📍 Location update for reservation {reservation_id} sent to {len(staff_sids)} staff')
        
        return {
            'success': True,
            'watchers': len(staff_sids)
        }
        
    except Exception as e:
        logger.error(f'Error in location_update: {e}')
        return {'success': False, 'error': str(e)}

@sio.event
def get_active_tracking(sid, data):
    """Get list of active tracking sessions (for staff)"""
    try:
        restaurant_id = data.get('restaurant_id')
        
        # Return all active tracking sessions
        # In production, filter by restaurant_id
        active_sessions = []
        for reservation_id, tracking_data in active_tracking.items():
            if tracking_data['customer_sid'] and tracking_data['last_location']:
                active_sessions.append({
                    'reservation_id': reservation_id,
                    'location': tracking_data['last_location'],
                    'watchers': len(tracking_data['staff_sids'])
                })
        
        return {
            'success': True,
            'sessions': active_sessions
        }
        
    except Exception as e:
        logger.error(f'Error in get_active_tracking: {e}')
        return {'success': False, 'error': str(e)}

def get_socketio_server():
    """Get the Socket.IO server instance"""
    return sio
