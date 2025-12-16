import traceback
import uuid
import os
from werkzeug.utils import secure_filename
from flask import jsonify, request
from app.firebase import get_db
from app.models.Restaurant import Restaurant
from app.utils.id_generator import IDGenerator

class RestaurantController:

    # Allowed file extensions for upload
    ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif'}
    UPLOAD_FOLDER = 'uploads/restaurants'

    @staticmethod
    def allowed_file(filename):
        return '.' in filename and \
               filename.rsplit('.', 1)[1].lower() in RestaurantController.ALLOWED_EXTENSIONS

    @staticmethod
    def add_restaurant(data, owner_id):
        try:
            # Handle both form data and JSON data
            if hasattr(data, 'get'):
                # Form data (multipart)
                restaurant_name = data.get("restaurantName")
                address = data.get("address")
                contact_number = data.get("contactNumber")
                photo_file = request.files.get('photo') if request.files else None
            else:
                # JSON data
                restaurant_name = data.get("restaurantName")
                address = data.get("address")
                contact_number = data.get("contactNumber")
                photo_file = None

            if not restaurant_name or not address:
                return {"error": "restaurantName and address are required"}, 400

            db = get_db()
            restaurant_id = IDGenerator.generate('restaurant')
            photo_url = None

            # Handle photo upload if provided
            if photo_file and photo_file.filename != '':
                if RestaurantController.allowed_file(photo_file.filename):
                    # Create upload directory if it doesn't exist
                    os.makedirs(RestaurantController.UPLOAD_FOLDER, exist_ok=True)
                    
                    # Generate unique filename
                    filename = secure_filename(photo_file.filename)
                    file_extension = filename.rsplit('.', 1)[1].lower()
                    unique_filename = f"{restaurant_id}.{file_extension}"
                    file_path = os.path.join(RestaurantController.UPLOAD_FOLDER, unique_filename)
                    
                    # Save file
                    photo_file.save(file_path)
                    
                    # Store path for database - this will be served at /restaurants/uploads/restaurants/filename
                    photo_url = f"/uploads/restaurants/{unique_filename}"
                    print(f"📸 Saved photo to: {file_path}")
                    print(f"📸 Photo URL stored in DB: {photo_url}")
                else:
                    return {"error": "Invalid file type. Only PNG, JPG, JPEG, and GIF are allowed."}, 400

            restaurant = Restaurant(
                restaurantID=restaurant_id,
                restaurantName=restaurant_name,
                address=address,
                contactNumber=contact_number,
                ownerID=owner_id,
                photoURL=photo_url
            )

            db.child("restaurants").child(restaurant_id).set(restaurant.to_dict())

            return {
                "message": "Restaurant added successfully",
                "restaurant": restaurant.to_dict()
            }, 201

        except Exception as e:
            print(" Error in RestaurantController.add_restaurant:", str(e))
            traceback.print_exc()
            return {"error": "Internal server error"}, 500

    @staticmethod
    def update_restaurant(restaurant_id, owner_id, data):
        """Update restaurant details"""
        try:
            db = get_db()
            
            # Verify restaurant exists and belongs to owner
            restaurant_snapshot = db.child("restaurants").child(restaurant_id).get()
            
            if hasattr(restaurant_snapshot, 'val'):
                restaurant_data = restaurant_snapshot.val()
            elif isinstance(restaurant_snapshot, dict):
                restaurant_data = restaurant_snapshot
            else:
                restaurant_data = None
            
            if not restaurant_data:
                return {"error": "Restaurant not found"}, 404
            
            # Verify ownership
            if restaurant_data.get("ownerID") != owner_id:
                return {"error": "Unauthorized: You do not own this restaurant"}, 403
            
            # Update fields
            update_data = {}
            if "restaurantName" in data:
                update_data["restaurantName"] = data["restaurantName"]
            if "address" in data:
                update_data["address"] = data["address"]
            if "contactNumber" in data:
                update_data["contactNumber"] = data["contactNumber"]
            if "status" in data:
                update_data["status"] = data["status"]
            if "operatingHours" in data:
                update_data["operatingHours"] = data["operatingHours"]
            if "cuisine" in data:
                update_data["cuisine"] = data["cuisine"]
            if "features" in data:
                update_data["features"] = data["features"]
            
            if not update_data:
                return {"error": "No valid fields to update"}, 400
            
            # Update in Firebase
            db.child("restaurants").child(restaurant_id).update(update_data)
            
            # Get updated data
            updated_snapshot = db.child("restaurants").child(restaurant_id).get()
            updated_data = updated_snapshot.val() if hasattr(updated_snapshot, 'val') else updated_snapshot
            
            return {
                "message": "Restaurant updated successfully",
                "restaurant": updated_data
            }, 200

        except Exception as e:
            print("❌ Error in RestaurantController.update_restaurant:", str(e))
            traceback.print_exc()
            return {"error": "Internal server error"}, 500

    @staticmethod
    def update_restaurant_photo(restaurant_id, owner_id, photo_file):
        """Update the photo of an existing restaurant"""
        try:
            db = get_db()
            
            # Verify restaurant exists and belongs to owner
            restaurant_snapshot = db.child("restaurants").child(restaurant_id).get()
            
            if hasattr(restaurant_snapshot, 'val'):
                restaurant_data = restaurant_snapshot.val()
            elif isinstance(restaurant_snapshot, dict):
                restaurant_data = restaurant_snapshot
            else:
                restaurant_data = None
            
            if not restaurant_data:
                return {"error": "Restaurant not found"}, 404
            
            # Verify ownership
            if restaurant_data.get("ownerID") != owner_id:
                return {"error": "Unauthorized: You do not own this restaurant"}, 403
            
            # Validate file
            if not RestaurantController.allowed_file(photo_file.filename):
                return {"error": "Invalid file type. Only PNG, JPG, JPEG, and GIF are allowed."}, 400
            
            # Create upload directory if it doesn't exist
            os.makedirs(RestaurantController.UPLOAD_FOLDER, exist_ok=True)
            
            # Delete old photo file if it exists
            old_photo_url = restaurant_data.get("photoURL")
            if old_photo_url and old_photo_url.startswith("/uploads/restaurants/"):
                old_filename = old_photo_url.split("/")[-1]
                old_file_path = os.path.join(RestaurantController.UPLOAD_FOLDER, old_filename)
                if os.path.exists(old_file_path):
                    try:
                        os.remove(old_file_path)
                        print(f"🗑️ Deleted old photo: {old_file_path}")
                    except Exception as e:
                        print(f"⚠️ Failed to delete old photo: {e}")
            
            # Generate unique filename
            filename = secure_filename(photo_file.filename)
            file_extension = filename.rsplit('.', 1)[1].lower()
            unique_filename = f"{restaurant_id}.{file_extension}"
            file_path = os.path.join(RestaurantController.UPLOAD_FOLDER, unique_filename)
            
            # Save file
            photo_file.save(file_path)
            
            # Store path for database
            photo_url = f"/uploads/restaurants/{unique_filename}"
            print(f"📸 Updated photo saved to: {file_path}")
            print(f"📸 New photo URL: {photo_url}")
            
            # Update only the photoURL field in Firebase
            db.child("restaurants").child(restaurant_id).update({"photoURL": photo_url})
            
            return {
                "message": "Restaurant photo updated successfully",
                "photoURL": photo_url
            }, 200

        except Exception as e:
            print("❌ Error in RestaurantController.update_restaurant_photo:", str(e))
            traceback.print_exc()
            return {"error": "Internal server error"}, 500

    @staticmethod
    def get_all_owned_restaurants(owner_id):
        try:
            db = get_db()
            restaurants_snapshot = db.child("restaurants").get()

            if not restaurants_snapshot:
                return {
                    "success": True,
                    "restaurants": []
                }, 200

            if hasattr(restaurants_snapshot, "val"):
                restaurants_data = restaurants_snapshot.val()
            else:
                restaurants_data = restaurants_snapshot

            if not restaurants_data:
                return {
                    "success": True,
                    "restaurants": []
                }, 200

            restaurants = []
            for key, restaurant in restaurants_data.items():
                if restaurant.get("ownerID") == owner_id:
                    restaurant["id"] = key
                    print(f"[DEBUG] Restaurant data: {restaurant}")  # Debug log
                    restaurants.append(restaurant)

            print(f"[DEBUG] Total restaurants for owner {owner_id}: {len(restaurants)}")  # Debug log
            return {
                "success": True,
                "restaurants": restaurants
            }, 200

        except Exception as e:
            print("[ERROR] Error in get_all_restaurants:", e)
            import traceback
            traceback.print_exc()
            return {"error": "Internal server error"}, 500

    @staticmethod
    def update_restaurant_photo(restaurant_id, owner_id, photo_file):
        """Update the photo for a specific restaurant"""
        try:
            db = get_db()
            
            # First verify the restaurant exists and belongs to the owner
            restaurant_ref = db.child("restaurants").child(restaurant_id)
            restaurant_data = restaurant_ref.get()
            
            if not restaurant_data:
                return {"error": "Restaurant not found"}, 404
                
            # Handle both dict and snapshot formats
            if hasattr(restaurant_data, 'val'):
                restaurant_info = restaurant_data.val()
            else:
                restaurant_info = restaurant_data
                
            if not restaurant_info:
                return {"error": "Restaurant not found"}, 404
                
            # Check ownership
            if restaurant_info.get("ownerID") != owner_id:
                return {"error": "Unauthorized: You don't own this restaurant"}, 403

            # Handle photo upload
            photo_url = None
            if photo_file and photo_file.filename:
                # Check file type
                allowed_extensions = {'png', 'jpg', 'jpeg', 'gif'}
                file_ext = photo_file.filename.rsplit('.', 1)[1].lower()
                
                if file_ext not in allowed_extensions:
                    return {"error": "Invalid file type. Only PNG, JPG, JPEG, and GIF are allowed."}, 400

                # Create upload directory if it doesn't exist
                upload_dir = os.path.join(os.getcwd(), 'uploads', 'restaurants')
                os.makedirs(upload_dir, exist_ok=True)
                
                # Generate unique filename using restaurant_id
                unique_filename = f"{restaurant_id}.{file_ext}"
                file_path = os.path.join(upload_dir, unique_filename)
                
                # Delete old photo file if it exists
                old_photo_url = restaurant_info.get('photoURL')
                if old_photo_url:
                    old_filename = old_photo_url.split('/')[-1]
                    old_file_path = os.path.join(upload_dir, old_filename)
                    if os.path.exists(old_file_path):
                        os.remove(old_file_path)
                        print(f"[DEBUG] Deleted old photo: {old_file_path}")
                
                # Save new photo
                photo_file.save(file_path)
                photo_url = f"/uploads/restaurants/{unique_filename}"
                print(f"[DEBUG] Updated photo saved to: {file_path}")
                print(f"[DEBUG] New photo URL: {photo_url}")

                # Update restaurant data with new photo URL
                restaurant_info['photoURL'] = photo_url
                restaurant_ref.set(restaurant_info)
                
                return {
                    "message": "Photo updated successfully",
                    "photoURL": photo_url,
                    "restaurant": restaurant_info
                }, 200
            else:
                return {"error": "No photo file provided"}, 400

        except Exception as e:
            print("[ERROR] Error in update_restaurant_photo:", e)
            import traceback
            traceback.print_exc()
            return {"error": "Internal server error"}, 500

    @staticmethod
    def get_restaurant_by_id(restaurant_id, logged_in_owner_id):
        try:
            print("Fetching restaurant ID:", restaurant_id)

            restaurant_snapshot = get_db().child("restaurants").child(restaurant_id).get()

            if not restaurant_snapshot:
                print("Snapshot is None")
                return {"error": "Restaurant not found"}, 404

            data = restaurant_snapshot.val() if hasattr(restaurant_snapshot, "val") else None
            if not data:
                print("Snapshot val is None")
                return {"error": "Restaurant not found"}, 404

            if data.get("ownerID") != logged_in_owner_id:
                return {"error": "Forbidden: You don't have access to this restaurant"}, 403

            print("Restaurant found:", data)
            return data, 200

        except Exception as e:
            print("Error fetching restaurant:", e)
            return {"error": "Internal server error"}, 500
        
    @staticmethod
    def get_all_available_restaurants():
        """
        Fetch all restaurants in the database
        """
        try:
            db = get_db()
            restaurants_snapshot = db.child("restaurants").get()

            if not restaurants_snapshot:
                return {"success": True, "restaurants": []}, 200

            if hasattr(restaurants_snapshot, "val"):
                restaurants_data = restaurants_snapshot.val()
            else:
                restaurants_data = restaurants_snapshot

            if not restaurants_data:
                return {"success": True, "restaurants": []}, 200

            restaurants = []
            for key, restaurant in restaurants_data.items():
                restaurant["id"] = key
                restaurants.append(restaurant)

            return {"success": True, "restaurants": restaurants}, 200

        except Exception as e:
            print("[ERROR] Error in get_all_restaurants:", e)
            import traceback
            traceback.print_exc()
            return {"error": "Internal server error"}, 500
        
    @staticmethod
    def delete_restaurant(restaurant_id, owner_id):
        try:
            db = get_db()

            # Reference to the restaurant
            restaurant_ref = db.child("restaurants").child(restaurant_id)
            restaurant_snapshot = restaurant_ref.get()

            # Handle both dict and admin snapshot
            restaurant_data = None
            if isinstance(restaurant_snapshot, dict):
                restaurant_data = restaurant_snapshot
            elif hasattr(restaurant_snapshot, "val"):
                restaurant_data = restaurant_snapshot.val()

            if not restaurant_data:
                return {"error": f"Restaurant {restaurant_id} not found"}, 404

            # 🔒 Security check → only allow owner to delete their own restaurant
            if restaurant_data.get("ownerID") != owner_id:
                return {"error": "Forbidden: You do not own this restaurant"}, 403

            # ✅ Use delete() for Firebase Admin SDK
            restaurant_ref.delete()

            return {"success": True, "message": f"Restaurant {restaurant_id} deleted successfully"}, 200

        except Exception as e:
            print(f"[ERROR] Failed to delete restaurant {restaurant_id}: {e}")
            import traceback
            traceback.print_exc()
            return {"error": str(e)}, 500
        
    #KANI MAOY PARA SA TABLE STATUS SA EACH RESTAURANT
    @staticmethod
    def get_table_vacancy_by_restaurantID(restaurant_id):
        """
        Fetch the total number of vacant tables for a given restaurant,
        aggregating across all AIs linked to that restaurant by checking detection results.
        """
        try:
            db = get_db()

            # ✅ Get restaurant details
            restaurant_snapshot = db.child("restaurants").child(restaurant_id).get()
            restaurant_data = restaurant_snapshot.val() if hasattr(restaurant_snapshot, "val") else restaurant_snapshot

            if not restaurant_data:
                return {"error": "Restaurant not found"}, 404

            # ✅ Fetch all AIs
            ais_snapshot = db.child("ais").get()
            ais_data = ais_snapshot.val() if hasattr(ais_snapshot, "val") else ais_snapshot

            total_vacant = 0
            ai_list = []

            if ais_data:
                for ai_id, ai_info in ais_data.items():
                    if ai_info.get("restaurantID") == restaurant_id:
                        # ✅ Now check detection results for this AI
                        detection_snapshot = db.child("detection").child("latest").child(ai_id).get()
                        detection_data = detection_snapshot.val() if hasattr(detection_snapshot, "val") else detection_snapshot

                        vacant_count = 0
                        if detection_data and "objects" in detection_data:
                            for obj_id, obj_info in detection_data["objects"].items():
                                # ✅ Only count tables
                                if obj_info.get("label") == "table" and obj_info.get("status") == "vacant":
                                    vacant_count += 1

                        total_vacant += vacant_count

                        ai_list.append({
                            "aiID": ai_id,
                            "aiName": ai_info.get("aiName"),
                            "vacant_count": vacant_count
                        })

            return {
                "restaurantID": restaurant_id,
                "restaurantName": restaurant_data.get("restaurantName"),
                "vacant_tables": total_vacant,
                "ais": ai_list
            }, 200

        except Exception as e:
            print("[ERROR] Error in get_table_vacancy_by_restaurantID:", e)
            import traceback
            traceback.print_exc()
            return {"error": "Internal server error"}, 500
        
    #HELPER RANI SA RESERVATION    
    @staticmethod
    def get_available_tables_by_restaurantID(restaurant_id):
        """
        Returns a list of available tables for a restaurant.
        Each entry: {"aiID": "<ai_id>", "tableID": "<object_id>"}.
        """
        db = get_db()

        def snapshot_val(node):
            return node.val() if hasattr(node, "val") else node

        available = []

        # get all AIs
        ais_snapshot = db.child("ais").get()
        ais_data = snapshot_val(ais_snapshot)

        if not ais_data or not isinstance(ais_data, dict):
            return available

        for ai_id, ai_info in ais_data.items():
            try:
                if ai_info.get("restaurantID") != restaurant_id:
                    continue

                detection_snapshot = db.child("detection").child("latest").child(ai_id).get()
                detection_data = snapshot_val(detection_snapshot)
                if not detection_data or not isinstance(detection_data, dict):
                    continue

                objects = detection_data.get("objects") or {}
                if not isinstance(objects, dict):
                    continue

                for obj_id, obj_info in objects.items():
                    if not isinstance(obj_info, dict):
                        continue
                    label = obj_info.get("label")
                    status = obj_info.get("status")
                    # only consider explicit table detections
                    if label == "table" and status == "vacant":
                        available.append({"aiID": ai_id, "tableID": obj_id})
            except Exception:
                continue

        return available