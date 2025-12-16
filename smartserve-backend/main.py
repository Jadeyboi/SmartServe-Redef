from flask import Flask, send_from_directory
from app.routes.Patrons import patron_bp
from app.routes.AI import ai_bp
from app.routes.Dishes import dishes_bp
from app.routes.Restaurants import restaurant_bp
from app.routes.Menus import menu_bp
from app.routes.Admins import admin_bp
from app.routes.Owners import owner_bp
from app.routes.Reservations import reservation_bp
from app.routes.Managers import manager_bp
from app.routes.Staffs import staff_bp
from app.routes.Chefs import chef_bp
from app.routes.Payments import payment_bp
from app.routes.Messages import messages_bp
from app.routes.Location import location_bp
from flask_cors import CORS
from dotenv import load_dotenv
import os
import socketio
# Import firebase to initialize it
import app.firebase
# Import Socket.IO server
from app.socket_server import get_socketio_server

# Load environment variables
load_dotenv()

def create_app():
    app = Flask(__name__)
    CORS(app)
    
    # Configure file upload settings
    app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024  # 16MB max file size
    app.config['UPLOAD_FOLDER'] = os.path.join(os.getcwd(), 'uploads')
    
    # Ensure upload directories exist
    os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)
    os.makedirs(os.path.join(app.config['UPLOAD_FOLDER'], 'dishes'), exist_ok=True)
    os.makedirs(os.path.join(app.config['UPLOAD_FOLDER'], 'restaurants'), exist_ok=True)

    @app.route('/') 
    def index():
        return {"message": "SmartServe API is running!"}

    @app.route('/uploads/<path:filename>')
    def serve_uploaded_file(filename):
        """Serve uploaded files (images, etc.)"""
        return send_from_directory(app.config['UPLOAD_FOLDER'], filename)

    @app.route('/health')
    def health():
        """Health check endpoint for debugging"""
        try:
            from app.controllers.AIController import AIController
            ai_status = "AI Controller: OK"
        except Exception as e:
            ai_status = f"AI Controller: ERROR - {str(e)}"

        return {
            "status": "running",
            "message": "SmartServe API is running!",
            "ai_status": ai_status,
            "timestamp": "2024-01-01T00:00:00Z"
        }

    app.register_blueprint(owner_bp, url_prefix='/users')
    app.register_blueprint(admin_bp, url_prefix='/users')
    app.register_blueprint(patron_bp, url_prefix='/users')
    app.register_blueprint(manager_bp, url_prefix='/users')
    app.register_blueprint(chef_bp, url_prefix='/users')
    app.register_blueprint(staff_bp, url_prefix='/users')
    app.register_blueprint(reservation_bp, url_prefix='/reservations')
    app.register_blueprint(menu_bp, url_prefix='/menus')
    app.register_blueprint(dishes_bp, url_prefix='/dishes')
    app.register_blueprint(ai_bp, url_prefix='/ai')
    app.register_blueprint(restaurant_bp, url_prefix='/restaurants')
    app.register_blueprint(payment_bp, url_prefix='/payments')
    app.register_blueprint(messages_bp, url_prefix='/messages')
    app.register_blueprint(location_bp, url_prefix='/tracking')

    return app

if __name__ == '__main__':
    app = create_app()
    
    # Wrap Flask app with Socket.IO
    sio = get_socketio_server()
    app_with_socketio = socketio.WSGIApp(sio, app)
    
    # Run with eventlet for better Socket.IO performance
    import eventlet
    import eventlet.wsgi
    
    print("🚀 Starting SmartServe API with Socket.IO...")
    print("📍 Real-time location tracking enabled")
    print(f"🌐 Server running on http://0.0.0.0:5050")
    
    eventlet.wsgi.server(eventlet.listen(('0.0.0.0', 5050)), app_with_socketio)