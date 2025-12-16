import os
import time
from datetime import datetime, timezone
import cv2
from ultralytics import YOLO
import requests

# ----------------- Config -----------------
MODEL_PATH = os.path.join(os.path.dirname(__file__), "my_model.pt")
CONFIDENCE = 0.5
DISPLAY_WINDOW = True  # Set to False if you don't want the CV window to pop up

# ----------------- Helper Functions -----------------
def expand_box(box, pad=0.5):
    x1, y1, x2, y2 = box
    w = x2 - x1
    h = y2 - y1
    ex1 = int(max(0, x1 - pad * w))
    ey1 = int(max(0, y1 - pad * h))
    ex2 = int(x2 + pad * w)
    ey2 = int(y2 + pad * h)
    return (ex1, ey1, ex2, ey2)

def point_in_box(point, box):
    x, y = point
    return box[0] <= x <= box[2] and box[1] <= y <= box[3]

# ----------------- Detection Loop -----------------
def start_detection(video_source="test_video.mp4", backend_api=None):
    """
    Run YOLO detection on a given video source.
    
    Args:
        video_source (str): Path to video file or camera index (0,1,...).
        backend_api (str): API endpoint to send results. If None, skips sending.
    """
    try:
        model = YOLO(MODEL_PATH)
    except Exception as e:
        print(f"❌ Failed to load YOLO model: {e}")
        return

    chairs_status = {}
    tables_status = {}
    frame_index = 0

    results = model.track(
        source=video_source,
        tracker="bytetrack.yaml",
        conf=CONFIDENCE,
        stream=True
    )

    for frame in results:
        frame_index += 1
        img = frame.orig_img.copy()
        persons, chairs, tables = [], [], []

        # classify boxes
        for i, box in enumerate(frame.boxes):
            cls_id = int(box.cls[0])
            track_id = int(box.id[0]) if (box.id is not None and len(box.id) > 0) else f"none_{i}"
            class_name = model.names[cls_id].lower()
            x1, y1, x2, y2 = map(int, box.xyxy[0])

            if "person" in class_name:
                persons.append((track_id, (x1, y1, x2, y2)))
            elif "chair" in class_name:
                chairs.append((track_id, (x1, y1, x2, y2)))
            elif "table" in class_name:
                tables.append((track_id, (x1, y1, x2, y2)))

            # Draw boxes for visualization
            color = (0, 255, 0) if "chair" in class_name or "table" in class_name else (0, 0, 255)
            cv2.rectangle(img, (x1, y1), (x2, y2), color, 2)
            cv2.putText(img, class_name, (x1, y1-5), cv2.FONT_HERSHEY_SIMPLEX, 0.5, color, 2)

        # CHAIR occupancy
        for chair_id, chair_box in chairs:
            occupied = any(point_in_box(
                ((p[0]+p[2])//2, (p[1]+p[3])//2), expand_box(chair_box, pad=0.1)
            ) for _, p in persons)
            chairs_status[chair_id] = "Vacant" if not occupied else "Occupied"

        # TABLE occupancy
        for table_id, table_box in tables:
            occupied = any(point_in_box(
                ((p[0]+p[2])//2, (p[1]+p[3])//2), expand_box(table_box, pad=0.15)
            ) for _, p in persons)
            tables_status[table_id] = "Vacant" if not occupied else "Occupied"

        # Package data
        api_data = {
            "vacant_chairs": chairs_status,
            "vacant_tables": tables_status,
            "time": datetime.now(timezone.utc).isoformat()
        }

        # Send data to backend
        if backend_api:
            try:
                requests.post(backend_api, json=api_data)
                print(f"[Frame {frame_index}] Detection updated → {backend_api}")
            except Exception as e:
                print(f"[Frame {frame_index}] Error sending data: {e}")
        else:
            print(f"[Frame {frame_index}] Local Detection: {api_data}")

        # Show frame
        if DISPLAY_WINDOW:
            cv2.imshow("Detection", img)
            if cv2.waitKey(1) & 0xFF == ord('q'):
                break

    if DISPLAY_WINDOW:
        cv2.destroyAllWindows()
    print("✅ Detection finished")
