#!/usr/bin/env python3
"""
Simple test script to verify backend can start without errors
"""

import sys
import os

# Add the app directory to Python path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'app'))

def test_imports():
    """Test if all required modules can be imported"""
    try:
        print("Testing imports...")
        
        # Test basic Flask imports
        from flask import Flask
        print("✓ Flask imported successfully")
        
        # Test Firebase
        from app.firebase import get_db
        print("✓ Firebase imported successfully")
        
        # Test AI Controller
        from app.controllers.AIController import AIController
        print("✓ AI Controller imported successfully")
        
        # Test YOLO model loading
        try:
            from ultralytics import YOLO
            print("✓ Ultralytics imported successfully")
            
            # Test if model file exists
            model_path = os.path.join(os.path.dirname(__file__), "app", "models", "YOLO", "my_model.pt")
            if os.path.exists(model_path):
                print(f"✓ YOLO model file found: {model_path}")
            else:
                print(f"⚠ YOLO model file not found: {model_path}")
                
        except ImportError as e:
            print(f"⚠ Ultralytics import failed: {e}")
            print("  Install with: pip install ultralytics")
        
        # Test OpenCV
        try:
            import cv2
            print(f"✓ OpenCV imported successfully (version: {cv2.__version__})")
        except ImportError as e:
            print(f"⚠ OpenCV import failed: {e}")
            print("  Install with: pip install opencv-python")
        
        print("\n✅ All critical imports successful!")
        return True
        
    except Exception as e:
        print(f"❌ Import test failed: {e}")
        return False

def test_ai_endpoints():
    """Test if AI endpoints can be created without errors"""
    try:
        print("\nTesting AI endpoints...")
        
        from app.controllers.AIController import AIController
        
        # Test get_latest_detection method
        result = AIController.get_latest_detection("test_restaurant")
        print("✓ get_latest_detection method works")
        
        # Test list_ais method
        result = AIController.list_ais("test_restaurant")
        print("✓ list_ais method works")
        
        print("✅ AI endpoints test successful!")
        return True
        
    except Exception as e:
        print(f"❌ AI endpoints test failed: {e}")
        return False

if __name__ == "__main__":
    print("🧪 Backend Test Script")
    print("=" * 50)
    
    # Test imports
    if not test_imports():
        print("\n❌ Backend test failed - imports not working")
        sys.exit(1)
    
    # Test AI endpoints
    if not test_ai_endpoints():
        print("\n❌ Backend test failed - AI endpoints not working")
        sys.exit(1)
    
    print("\n🎉 All tests passed! Backend should work correctly.")
    print("\nTo start the backend, run:")
    print("python main.py")
