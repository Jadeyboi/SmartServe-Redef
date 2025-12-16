import uuid
from firebase_admin import db
from app.models.Menu import Menu
from app.firebase import get_db
from flask import jsonify
from app.utils.id_generator import IDGenerator

class MenuController:
    @staticmethod
    def add_menu(data):
        menuName = data.get("menuName")
        restaurantID = data.get("restaurantID")

        menu_id = IDGenerator.generate('menu')  

        new_menu = Menu(
            menuID=menu_id,
            menuName=menuName,
            restaurantID=restaurantID,
        )

        db = get_db()
 
        db.child("menus").child(menu_id).set(new_menu.to_dict())

        return jsonify({
            "Success": True,
            "message": "Menu added successfully",
            "menu": new_menu.to_dict(),
            "key": menu_id
        }), 201

    @staticmethod
    def get_menu_by_id(menu_id):
        db = get_db()
        snap = db.child("menus").child(menu_id).get()

        if hasattr(snap, 'val'):
            menu_data = snap.val()
        else:
            menu_data = snap  

        if not menu_data:
            return jsonify({"error": "Menu not found"}), 404

        return jsonify(menu_data), 200

    @staticmethod
    def get_menu_with_dishes(menuID):
        try:
            
            menu_snapshot = db.reference("menus").order_by_child("menuID").equal_to(menuID).get()
            if not menu_snapshot:
                return {"message": "Menu not found"}, 404

            menu_data = list(menu_snapshot.values())[0]

            dishes_snapshot = db.reference("dishes").order_by_child("menuID").equal_to(menuID).get()
            dishes_data = list(dishes_snapshot.values()) if dishes_snapshot else []

            menu_data["dishes"] = dishes_data

            return menu_data, 200

        except Exception as e:
            return {"error": str(e)}, 500
        
    @staticmethod
    def get_menu_by_restaurant(restaurantID):
        db = get_db()
        result = []

        menus_snapshot = db.child("menus").get()

        if isinstance(menus_snapshot, dict):
            for key, val in menus_snapshot.items():
                if val.get("restaurantID") == restaurantID:
                    result.append(val)

        elif hasattr(menus_snapshot, "val"):
            menus = menus_snapshot.val()
            if isinstance(menus, dict):
                for key, val in menus.items():
                    if val.get("restaurantID") == restaurantID:
                        result.append(val)

        return result

    @staticmethod
    def delete_menu(menu_id):
        try:
            db_ref = get_db()
            menu_ref = db_ref.child("menus").child(menu_id)
            snapshot = menu_ref.get()

            # Handle Admin SDK Reference vs dict
            if hasattr(snapshot, "val"):
                menu_data = snapshot.val()
            else:
                menu_data = snapshot

            if not menu_data:
                return jsonify({"error": f"Menu {menu_id} not found"}), 404

            menu_ref.delete()

            return jsonify({
                "success": True,
                "message": f"Menu {menu_id} deleted successfully"
            }), 200
        except Exception as e:
            print(f"[ERROR] Failed to delete Menu {menu_id}: {e}")
            return jsonify({"error": str(e)}), 500






        