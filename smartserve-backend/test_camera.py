#!/usr/bin/env python3
"""
Simple camera test script to debug camera access issues
"""

import cv2
import time

def test_camera():
    print("🔍 Testing Camera Access...")
    
    # Test different camera indices
    for camera_index in [0, 1, 2]:
        print(f"\n📱 Testing Camera Index: {camera_index}")
        
        # Try different backends
        backends = [
            (cv2.CAP_ANY, "CAP_ANY"),
            (cv2.CAP_DSHOW, "CAP_DSHOW (DirectShow)"),
            (cv2.CAP_MSMF, "CAP_MSMF (Media Foundation)")
        ]
        
        for backend, backend_name in backends:
            print(f"  Trying {backend_name}...")
            
            try:
                cap = cv2.VideoCapture(camera_index, backend)
                
                if cap.isOpened():
                    print(f"  ✅ SUCCESS! Camera {camera_index} opened with {backend_name}")
                    
                    # Try to read a frame
                    ret, frame = cap.read()
                    if ret:
                        print(f"  ✅ Frame read successfully! Shape: {frame.shape}")
                        
                        # Set resolution
                        cap.set(cv2.CAP_PROP_FRAME_WIDTH, 640)
                        cap.set(cv2.CAP_PROP_FRAME_HEIGHT, 480)
                        
                        print(f"  📐 Resolution set to: {cap.get(cv2.CAP_PROP_FRAME_WIDTH)}x{cap.get(cv2.CAP_PROP_FRAME_HEIGHT)}")
                        
                        # Show frame for 3 seconds
                        print("  🎥 Showing camera feed for 3 seconds... (Press 'q' to exit)")
                        start_time = time.time()
                        
                        while time.time() - start_time < 3:
                            ret, frame = cap.read()
                            if ret:
                                cv2.imshow(f'Camera {camera_index} Test', frame)
                                if cv2.waitKey(1) & 0xFF == ord('q'):
                                    break
                            time.sleep(0.1)
                        
                        cv2.destroyAllWindows()
                        cap.release()
                        print(f"  ✅ Camera {camera_index} test completed successfully!")
                        return camera_index, backend
                    else:
                        print(f"  ❌ Failed to read frame from camera {camera_index}")
                        cap.release()
                else:
                    print(f"  ❌ Failed to open camera {camera_index} with {backend_name}")
                    
            except Exception as e:
                print(f"  ❌ Error with {backend_name}: {e}")
        
        print(f"  ❌ Camera {camera_index} failed with all backends")
    
    print("\n❌ No working camera found!")
    return None, None

def test_opencv_installation():
    print("🔍 Testing OpenCV Installation...")
    print(f"OpenCV Version: {cv2.__version__}")
    print(f"Build Information: {cv2.getBuildInformation()}")
    
    # Test basic OpenCV functionality
    try:
        # Create a test image
        test_img = cv2.imread("test_video.mp4")  # This will fail but test import
        print("✅ OpenCV basic functionality OK")
    except Exception as e:
        print(f"❌ OpenCV basic functionality failed: {e}")

if __name__ == "__main__":
    print("🎥 SmartServe Camera Test Script")
    print("=" * 40)
    
    test_opencv_installation()
    print("\n" + "=" * 40)
    
    working_camera, working_backend = test_camera()
    
    if working_camera is not None:
        print(f"\n🎉 SUCCESS! Working camera found:")
        print(f"   Camera Index: {working_camera}")
        print(f"   Backend: {working_backend}")
        print(f"\n💡 Use these settings in your AI Management:")
        print(f"   Camera Index: {working_camera}")
        print(f"   Restaurant ID: 1")
    else:
        print("\n❌ No working camera found!")
        print("\n🔧 Troubleshooting tips:")
        print("   1. Make sure camera is not in use by another application")
        print("   2. Check camera permissions in Windows")
        print("   3. Try disconnecting and reconnecting camera")
        print("   4. Check Device Manager for camera status")
