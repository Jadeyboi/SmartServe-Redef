import os
import cv2
from collections import Counter
from ultralytics import YOLO

# ---------------- PROJECT ROOT ----------------
PROJECT_ROOT = os.path.dirname(os.path.dirname(os.path.dirname(__file__)))

# ---------------- MODEL PATH ----------------
MODEL_PATH = os.path.join(PROJECT_ROOT, "app", "models", "YOLO", "my_model.pt")
MODEL_PATH = os.path.abspath(MODEL_PATH)

print("🔍 Loading model from:", MODEL_PATH)

# ---------------- LOAD MODEL ----------------
try:
    model = YOLO(MODEL_PATH)
except Exception as e:
    print(f"❌ Failed to load YOLO model: {e}")
    exit()

# ---------------- VIDEO CAPTURE ----------------
video_path = os.path.join(PROJECT_ROOT, "test_video.mp4")  # or use 0 for webcam
video_path = os.path.abspath(video_path)

cap = cv2.VideoCapture(video_path)

if not cap.isOpened():
    print(f"❌ Failed to open video source: {video_path}")
    exit()

print("✅ Video source opened successfully!")

# ---------------- CLASS NAMES ----------------
class_names = model.names
frame_id = 0

while True:
    ret, frame = cap.read()
    if not ret:
        print("⚠️ End of video stream")
        break

    frame_id += 1

    # Run YOLO detection + ByteTrack tracking
    results = model.track(
        frame,
        conf=0.25,
        imgsz=640,
        tracker="bytetrack.yaml",  # uses YOLO's built-in ByteTrack config
        persist=True,              # keeps IDs consistent across frames
        verbose=False
    )

    # Annotated frame from YOLO (with boxes + track IDs)
    annotated_frame = results[0].plot()

    # Collect detections
    detected_labels = []
    for box in results[0].boxes:
        cls = int(box.cls[0].item())
        conf = float(box.conf[0].item())
        xyxy = box.xyxy[0].tolist()
        track_id = int(box.id[0].item()) if box.id is not None else -1
        label = class_names.get(cls, f"class {cls}")

        detected_labels.append(label)
        print(f"🟢 Detected {label} ID={track_id} (conf={conf:.2f}) at {xyxy}")

    # Print summary per frame
    if detected_labels:
        counts = Counter(detected_labels)
        summary = ", ".join([f"{c}×{lbl}" for lbl, c in counts.items()])
        print(f"📊 Frame {frame_id}: {summary}")
    else:
        print(f"📭 Frame {frame_id}: No objects detected")

    # Show result
    cv2.imshow("YOLO + ByteTrack Detection", annotated_frame)

    # Press 'q' to quit
    if cv2.waitKey(1) & 0xFF == ord('q'):
        break

cap.release()
cv2.destroyAllWindows()
