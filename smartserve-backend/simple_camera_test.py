#!/usr/bin/env python3
"""
Ultra-simple camera test - just open camera and show one frame
"""

import cv2
import sys

def test_camera_simple():
    print("🎥 Ultra-Simple Camera Test")
    print("=" * 40)
    
    # Test camera 0 first
    camera_index = 0
    print(f"Testing Camera {camera_index}...")
    
    try:
        # Try to open camera
        print("Opening camera...")
        cap = cv2.VideoCapture(camera_index, cv2.CAP_DSHOW)
        
        if not cap.isOpened():
            print(f"❌ Failed to open camera {camera_index}")
            print("Trying camera 1...")
            
            cap = cv2.VideoCapture(1, cv2.CAP_DSHOW)
            if not cap.isOpened():
                print(f"❌ Failed to open camera 1")
                print("Trying camera 2...")
                
                cap = cv2.VideoCapture(2, cv2.CAP_DSHOW)
                if not cap.isOpened():
                    print("❌ All cameras failed!")
                    return False
                else:
                    camera_index = 2
            else:
                camera_index = 1
        
        print(f"✅ Camera {camera_index} opened successfully!")
        
        # Try to read a frame
        print("Reading frame...")
        ret, frame = cap.read()
        
        if ret:
            print(f"✅ Frame read successfully! Shape: {frame.shape}")
            
            # Show the frame
            print("Showing frame for 5 seconds... (Press any key to exit)")
            cv2.imshow(f'Camera {camera_index} Test', frame)
            cv2.waitKey(5000)  # Wait 5 seconds
            cv2.destroyAllWindows()
            
            print(f"✅ Camera {camera_index} is working!")
            cap.release()
            return True
            
        else:
            print("❌ Failed to read frame")
            cap.release()
            return False
            
    except Exception as e:
        print(f"❌ Error: {e}")
        if 'cap' in locals():
            cap.release()
        return False

if __name__ == "__main__":
    success = test_camera_simple()
    
    if success:
        print("\n🎉 SUCCESS! Your camera is working!")
        print("Now try the web interface:")
        print("http://127.0.0.1:5050/ai/camera-test-page")
    else:
        print("\n❌ Camera test failed!")
        print("\n🔧 Troubleshooting:")
        print("1. Make sure no other app is using the camera")
        print("2. Check Windows camera permissions")
        print("3. Try disconnecting/reconnecting camera")
        print("4. Check Device Manager for camera status")
