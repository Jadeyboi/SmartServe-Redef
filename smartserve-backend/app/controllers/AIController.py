import math
from flask import Response, jsonify
import uuid, threading, cv2, time
from app.firebase import get_db
from app.models.AI import AI
from datetime import datetime
from ultralytics import YOLO
import os

# ---------------- CONFIG ----------------
BATCH_SIZE = 1
IMGSZ = 480
CONF = 0.4

# ---------------- LOAD YOLO MODEL ----------------
MODEL_PATH = os.path.join(os.path.dirname(__file__), "../models/YOLO/my_model.pt")

model = None
class_names = {}

VALID_CLASSES = {
    "person": [],
    "chair": [],
    "table": []
}

LABEL_TO_GROUP = {}

def load_yolo_model():
    global model, class_names, VALID_CLASSES, LABEL_TO_GROUP
    try:
        if os.path.exists(MODEL_PATH):
            print(f"[INFO] Loading custom YOLO model from: {MODEL_PATH}")
            model = YOLO(MODEL_PATH, task="detect")
        else:
            print("[WARNING] Custom model not found. Loading yolov8l.pt fallback")
            model = YOLO("yolov8l.pt", task="detect")

        try:
            model = model.fuse() or model
        except Exception:
            pass

        class_names = model.names
        print(f"[DEBUG] YOLO classes loaded: {class_names}")

        # ---------------- NORMALIZE CLASSES ----------------
        VALID_CLASSES = {"person": [], "chair": [], "table": []}
        LABEL_TO_GROUP = {}

        for cid, cname in class_names.items():
            cname = cname.lower().strip()
            # Person group
            if "person" in cname or cname in ["adult-person", "child"]:
                VALID_CLASSES["person"].append(cid)
                LABEL_TO_GROUP[cid] = "person"
            # Chair group
            elif "chair" in cname or "sofa" in cname:
                VALID_CLASSES["chair"].append(cid)
                LABEL_TO_GROUP[cid] = "chair"
            # Table group
            elif "table" in cname:
                VALID_CLASSES["table"].append(cid)
                LABEL_TO_GROUP[cid] = "table"

        print("[DEBUG] VALID_CLASSES:", VALID_CLASSES)
        return True

    except Exception as e:
        print(f"[ERROR] Failed to load YOLO model: {e}")
        return False

if not load_yolo_model():
    print("[FATAL] YOLO model not loaded. Detection disabled.")


# ---------------- GLOBAL STATE ----------------
detecting = {}
caps = {}
latest_frames = {}
object_tracks = {}
next_object_id = {}

# ---------------- HELPERS ----------------
def normalize_stream_index(url_stream):
    try:
        return int(url_stream)
    except (ValueError, TypeError):
        return 0

def iou(a, b):
    xA, yA = max(a[0], b[0]), max(a[1], b[1])
    xB, yB = min(a[2], b[2]), min(a[3], b[3])
    inter = max(0, xB - xA) * max(0, yB - yA)
    areaA = (a[2]-a[0]) * (a[3]-a[1])
    areaB = (b[2]-b[0]) * (b[3]-b[1])
    return inter / (areaA + areaB - inter) if (areaA + areaB - inter) > 0 else 0


# ---------------- AI CONTROLLER ----------------
class AIController:
    @staticmethod
    def add_ai(data):
        ai_name = data.get("aiName")
        restaurant_id = data.get("restaurantID")
        url_stream = data.get("urlStream", "0")
        current_index = normalize_stream_index(url_stream)
        if not ai_name or not restaurant_id:
            return jsonify({"error": "AI name and restaurantID are required"}), 400

        ai_id = str(uuid.uuid4()).split("-")[0].upper()
        new_ai = AI(aiID=ai_id, aiName=ai_name, restaurantID=restaurant_id, urlStream=str(current_index))
        ai_dict = new_ai.to_dict()
        ai_dict['currentIndex'] = current_index
        get_db().child("ais").child(ai_id).set(ai_dict)

        return jsonify({
            "success": True,
            "message": "AI added successfully",
            "ai": ai_dict,
            "key": ai_id
        }), 201

    @staticmethod
    def list_ais(restaurant_id):
        try:
            ais_snapshot = get_db().child("ais").get()
            ais_data = ais_snapshot.val() if hasattr(ais_snapshot, "val") else ais_snapshot
            
            print(f"[DEBUG] Listing AIs for restaurant {restaurant_id}")
            print(f"[DEBUG] All AIs in database: {list(ais_data.keys()) if ais_data else 'None'}")
            
            if not ais_data:
                return {"ais": []} 

            result = [
                {
                    "aiID": ai_id,
                    "aiName": ai.get("aiName") or f"AI-{ai_id[:6]}",
                    "restaurantID": ai.get("restaurantID"),
                    "urlStream": ai.get("urlStream", ""),
                    "currentIndex": ai.get("currentIndex", 0),
                    "status": "active" if detecting.get(ai_id, False) else "inactive",
                }
                for ai_id, ai in ais_data.items()
                if isinstance(ai, dict) and ai.get("restaurantID") == restaurant_id
            ]

            print(f"[DEBUG] Found {len(result)} AIs for restaurant {restaurant_id}")
            
            if not result:
                return {"ais": [], "message": "No AI found for this restaurant"}

            return {"ais": result}
        except Exception as e:
            print(f"[ERROR] Failed to get AIs by restaurant: {e}")
            return {"ais": [], "error": str(e)}

    @staticmethod
    def delete_ai(ai_id):
        try:
            
            if detecting.get(ai_id, False):
                AIController.stop_detection(ai_id)

            # Get the DB reference from your helper
            db_ref = get_db()  # This is already a Reference object
            ai_ref = db_ref.child("ais").child(ai_id)
            snapshot = ai_ref.get()
            
            # Check if snapshot has data using .val() method or direct check
            ai_data = snapshot.val() if hasattr(snapshot, "val") else snapshot
            
            if not ai_data:
                print(f"[WARNING] AI {ai_id} not found in database")
                return jsonify({"error": f"AI {ai_id} not found"}), 404

            ai_ref.delete()  # Admin SDK uses delete()
            print(f"[INFO] AI {ai_id} deleted from database")

            # Clean up local state
            detecting.pop(ai_id, None)
            caps.pop(ai_id, None)
            latest_frames.pop(ai_id, None)
            object_tracks.pop(ai_id, None)
            next_object_id.pop(ai_id, None)

            return jsonify({
                "success": True,
                "message": f"AI {ai_id} deleted successfully"
            }), 200

        except Exception as e:
            print(f"[ERROR] Failed to delete AI {ai_id}: {e}")
            return jsonify({"error": str(e)}), 500

    @staticmethod
    def get_latest_detection(ai_id):
        try:
            latest = get_db().child("detection").child("latest").child(ai_id).get()
            return latest.val() if hasattr(latest, "val") else latest
        except Exception as e:
            print(f"[ERROR] Failed to get latest detection for AI {ai_id}: {e}")
            return None

    @staticmethod
    def _open_video_source(source):
        if str(source).isdigit():
            index = int(source)
            for backend in [cv2.CAP_DSHOW, cv2.CAP_MSMF, cv2.CAP_ANY]:
                for attempt in range(3):
                    cap = cv2.VideoCapture(index, backend)
                    if cap.isOpened():
                        cap.set(cv2.CAP_PROP_FRAME_WIDTH, 480)
                        cap.set(cv2.CAP_PROP_FRAME_HEIGHT, 480)
                        return cap
                    cap.release()
                    time.sleep(0.5)
            return None
        else:
            if not os.path.exists(source):
                backend_dir = os.path.dirname(os.path.dirname(os.path.dirname(file)))
                source = os.path.join(backend_dir, source)
            if os.path.exists(source):
                cap = cv2.VideoCapture(source)
                if cap.isOpened():
                    return cap
            return None

    @staticmethod
    def start_detection(restaurant_id, ai_id):
        global detecting, caps
        if detecting.get(ai_id):
            return jsonify({"message": f"Detection already running for AI {ai_id}"}), 200
        if model is None:
            return jsonify({"error": "YOLO model not loaded. Detection cannot start."}), 500
        try:
            ai_snapshot = get_db().child("ais").child(ai_id).get()
            ai_data = ai_snapshot.val() if hasattr(ai_snapshot, "val") else ai_snapshot
            if not ai_data:
                return jsonify({"error": "AI not found"}), 404

            url_stream = ai_data.get("currentIndex")
            if url_stream is None:
                url_stream = ai_data.get("urlStream", "0")
            current_index = normalize_stream_index(url_stream)

            cap = AIController._open_video_source(current_index)
            if not cap:
                return jsonify({"error": f"Failed to open video source {current_index}"}), 500

            caps[ai_id] = cap
            detecting[ai_id] = True
            threading.Thread(target=AIController._run_detection, args=(restaurant_id, ai_id), daemon=True).start()
            return jsonify({"message": f"Detection started for AI {ai_id}"}), 200
        except Exception as e:
            return jsonify({"error": str(e)}), 500

    @staticmethod
    def stop_detection(ai_id):
        global detecting, caps, latest_frames, object_tracks
        detecting[ai_id] = False
        cap = caps.pop(ai_id, None)
        if cap:
            cap.release()
        latest_frames.pop(ai_id, None)
        object_tracks.pop(ai_id, None)
        
        # Clear detection data from Firebase
        try:
            get_db().child("detection").child("latest").child(ai_id).delete()
            print(f"[INFO] Cleared detection data for AI {ai_id}")
        except Exception as e:
            print(f"[ERROR] Failed to clear detection data for AI {ai_id}: {e}")
        
        return jsonify({"message": f"Detection stopped for AI {ai_id}"}), 200

    @staticmethod
    def video_feed(ai_id):
        if ai_id not in detecting or not detecting[ai_id]:
            return "Camera not started", 404
        def generate():
            while detecting.get(ai_id):
                frame = latest_frames.get(ai_id)
                if frame is None:
                    time.sleep(0.05)
                    continue
                yield (b'--frame\r\n'
                       b'Content-Type: image/jpeg\r\n\r\n' + frame + b'\r\n')
        return Response(generate(), mimetype='multipart/x-mixed-replace; boundary=frame')

    # ---------------- UTILS ----------------
    @staticmethod
    def _assign_id(ai_id, label, bbox):
        if ai_id not in object_tracks:
            object_tracks[ai_id] = {}
            next_object_id[ai_id] = 1

        cx = (bbox[0] + bbox[2]) // 2
        cy = (bbox[1] + bbox[3]) // 2

        for oid, obj in object_tracks[ai_id].items():
            if obj["label"] != label:
                continue
            ox1, oy1, ox2, oy2 = obj["bbox"]
            ocx = (ox1 + ox2) // 2
            ocy = (oy1 + oy2) // 2
            if math.hypot(cx - ocx, cy - ocy) < 50:
                obj["bbox"] = bbox
                obj["last_seen"] = time.time()
                return oid

        oid = f"{label}_{next_object_id[ai_id]}"
        next_object_id[ai_id] += 1
        object_tracks[ai_id][oid] = {
            "label": label,
            "bbox": bbox,
            "last_seen": time.time()
        }
        return oid

    # ▼▼▼ ADD THIS NEW METHOD RIGHT HERE ▼▼▼
    @staticmethod
    def is_table_occupied(table_bbox, persons, chairs_nearby=None):
        """
        Improved table occupancy detection using multiple cues
        """
        # 1. Direct overlap with lower threshold
        for person in persons:
            if iou(table_bbox, person) > 0.1:  # Lower from 0.3 to 0.1
                return True
        
        # 2. Proximity check - person NEAR table
        table_center_x = (table_bbox[0] + table_bbox[2]) / 2
        table_center_y = (table_bbox[1] + table_bbox[3]) / 2
        table_width = table_bbox[2] - table_bbox[0]
        table_height = table_bbox[3] - table_bbox[1]
        
        for person in persons:
            person_center_x = (person[0] + person[2]) / 2
            person_center_y = (person[1] + person[3]) / 2
            
            # Calculate distance from table center
            distance_x = abs(person_center_x - table_center_x)
            distance_y = abs(person_center_y - table_center_y)
            
            # If person is within reasonable distance of table
            if distance_x < table_width * 1.8 and distance_y < table_height * 1.8:
                return True
        
        # 3. Optional: Check nearby chairs
        if chairs_nearby:
            for chair in chairs_nearby:
                for person in persons:
                    if iou(chair, person) > 0.2:  # Person on chair
                        return True
        
        return False
    # ▲▲▲ END OF NEW METHOD ▲▲▲

    # ---------------- RUN DETECTION ----------------
    @staticmethod
    def _run_detection(restaurant_id, ai_id):
        cap = caps.get(ai_id)
        if not cap:
            detecting[ai_id] = False
            return

        frame_batch = []
        raw_frames = []

        last_db_update = 0
        DB_UPDATE_INTERVAL = 5

        fps_start = time.time()
        fps_count = 0
        fps_display = 0

        while detecting.get(ai_id) and cap.isOpened():
            ret, frame = cap.read()
            if not ret:
                time.sleep(0.05)
                continue

            frame_batch.append(cv2.cvtColor(frame, cv2.COLOR_BGR2RGB))
            raw_frames.append(frame)

            if len(frame_batch) < BATCH_SIZE:
                continue

            fps_count += len(frame_batch)
            if fps_count >= 10:
                fps_display = fps_count / (time.time() - fps_start)
                fps_start = time.time()
                fps_count = 0

            try:
                results = model.predict(
                    frame_batch,
                    imgsz=IMGSZ,
                    conf=CONF,
                    batch=BATCH_SIZE,
                    verbose=False
                )

                for i, r in enumerate(results):
                    annotated = raw_frames[i].copy()
                    persons = []
                    furniture = []
                    status = {}

                    for box in r.boxes:
                        cls_id = int(box.cls[0])
                        group = LABEL_TO_GROUP.get(cls_id)
                        if not group:
                            continue

                        x1, y1, x2, y2 = map(int, box.xyxy[0])
                        bbox = (x1, y1, x2, y2)

                        if group == "person":
                            persons.append(bbox)
                        else:
                            furniture.append((group, bbox))

                    for label, bbox in furniture:
                        oid = AIController._assign_id(ai_id, label, bbox)
                        
                        # Get chairs near this table (for better accuracy)
                        nearby_chairs = []
                        if label == "table":
                            # Find chairs close to this table
                            for other_label, other_bbox in furniture:
                                if other_label == "chair":
                                    table_center = ((bbox[0] + bbox[2]) // 2, (bbox[1] + bbox[3]) // 2)
                                    chair_center = ((other_bbox[0] + other_bbox[2]) // 2, (other_bbox[1] + other_bbox[3]) // 2)
                                    distance = math.hypot(table_center[0] - chair_center[0], 
                                                         table_center[1] - chair_center[1])
                                    if distance < 250:  # Adjust based on your camera view
                                        nearby_chairs.append(other_bbox)
                        
                        # Use improved occupancy detection
                        if label == "table":
                            occupied = AIController.is_table_occupied(bbox, persons, nearby_chairs)
                        elif label == "chair":
                            occupied = any(iou(bbox, p) > 0.2 for p in persons)  # Slightly lower for chairs
                        else:
                            occupied = any(iou(bbox, p) > 0.3 for p in persons)  # Keep original for other objects

                        status[oid] = {
                            "label": label,
                            "status": "occupied" if occupied else "vacant"
                        }

                        if label == "table":
                            print(f"[DEBUG] Table {oid}: status={status[oid]['status']}")

                        color = (0, 0, 255) if occupied else (0, 255, 0)
                        cv2.rectangle(annotated, (bbox[0], bbox[1]), (bbox[2], bbox[3]), color, 2)
                        cv2.putText(
                            annotated,
                            f"{oid}: {status[oid]['status']}",
                            (bbox[0], max(0, bbox[1] - 10)),
                            cv2.FONT_HERSHEY_SIMPLEX,
                            0.6,
                            color,
                            2
                        )

                    for p in persons:
                        oid = AIController._assign_id(ai_id, "person", p)
                        cv2.rectangle(annotated, (p[0], p[1]), (p[2], p[3]), (255, 255, 0), 2)
                        cv2.putText(
                            annotated,
                            f"{oid}: person",
                            (p[0], max(0, p[1] - 10)),
                            cv2.FONT_HERSHEY_SIMPLEX,
                            0.6,
                            (255, 255, 0),
                            2
                        )

                    ret2, buffer = cv2.imencode(".jpg", annotated)
                    if ret2:
                        latest_frames[ai_id] = buffer.tobytes()

                    now = time.time()

                    if now - last_db_update >= DB_UPDATE_INTERVAL:
                        get_db().child("detection").child("latest").child(ai_id).set({
                            "objects": status,
                            "timestamp": datetime.now().isoformat()
                        })
                        print(f"[DB] Firebase updated for AI {ai_id}")
                        last_db_update = now

            except Exception as e:
                print(f"[ERROR] Detection error: {e}")

            frame_batch.clear()
            raw_frames.clear()

        cap.release()
        detecting[ai_id] = False
        latest_frames.pop(ai_id, None)
        print(f"[INFO] Detection stopped for AI {ai_id}")