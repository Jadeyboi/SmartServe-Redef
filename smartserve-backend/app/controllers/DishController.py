import uuid
import os
from flask import jsonify,request
from werkzeug.utils import secure_filename
from app.models.Dish import Dish
from app.firebase import get_db
from app.utils.id_generator import IDGenerator

ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'webp'}

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

class DishController:

    @staticmethod
    def add_dish(data):
        db = get_db()

        dish_id = IDGenerator.generate('dish') 
        menu_id = data.get("menuID")  

        if not menu_id:
            return {"error": "menuID is required"}, 400

        
        new_dish = Dish(
            dishID=dish_id,
            imageURL=data.get("imageURL"),
            dishName=data.get("dishName"),
            dishDescription=data.get("dishDescription"),
            price=data.get("price"),
            category=data.get("category"),
            status=data.get("status", "available"), 
            menuID=menu_id
        )

        
        db.child("dishes").child(dish_id).set(new_dish.to_dict())

        return {"message": "Dish added successfully", "dish": new_dish.to_dict()}, 201

    @staticmethod
    def get_owned_dishes_by_menu(menu_id):
        db = get_db()
        dishes_snapshot = db.child("dishes").get()

        dishes_data = None

       
        if isinstance(dishes_snapshot, dict):
            dishes_data = dishes_snapshot
        
        elif hasattr(dishes_snapshot, "val"):
            dishes_data = dishes_snapshot.val()

        if not dishes_data:
            return []

        dishes = [
            {"id": key, **value}
            for key, value in dishes_data.items()
            if value.get("menuID") == menu_id
        ]

        return dishes

    @staticmethod
    def delete_dish(dish_id):
        try:
            db = get_db()

            # Reference to the dish
            dish_ref = db.child("dishes").child(dish_id)
            dish_snapshot = dish_ref.get()

            # Handle both dict and admin snapshot
            dish_data = None
            if isinstance(dish_snapshot, dict):
                dish_data = dish_snapshot
            elif hasattr(dish_snapshot, "val"):
                dish_data = dish_snapshot.val()

            if not dish_data:
                return {"error": f"Dish {dish_id} not found"}, 404

            # ✅ Use delete() for Firebase Admin
            dish_ref.delete()

            return {"message": f"Dish {dish_id} deleted successfully"}, 200

        except Exception as e:
            print(f"[ERROR] Failed to delete dish {dish_id}: {e}")
            return {"error": str(e)}, 500

    @staticmethod
    def upload_image(file, upload_folder):
        """
        Upload and save dish image file
        Returns the URL/path to the uploaded image
        """
        try:
            if not file:
                return {"error": "No file provided"}, 400

            if file.filename == '':
                return {"error": "No file selected"}, 400

            if not allowed_file(file.filename):
                return {"error": f"File type not allowed. Allowed types: {', '.join(ALLOWED_EXTENSIONS)}"}, 400

            # Create uploads directory if it doesn't exist
            dishes_upload_folder = os.path.join(upload_folder, 'dishes')
            os.makedirs(dishes_upload_folder, exist_ok=True)

            # Generate unique filename
            file_extension = file.filename.rsplit('.', 1)[1].lower()
            unique_filename = f"{uuid.uuid4()}.{file_extension}"
            filename = secure_filename(unique_filename)

            # Save file
            file_path = os.path.join(dishes_upload_folder, filename)
            file.save(file_path)

            # Return the URL path (relative to server)
            image_url = f"/uploads/dishes/{filename}"

            return {"message": "Image uploaded successfully", "imageURL": image_url}, 201

        except Exception as e:
            print(f"[ERROR] Failed to upload image: {e}")
            return {"error": f"Failed to upload image: {str(e)}"}, 500
