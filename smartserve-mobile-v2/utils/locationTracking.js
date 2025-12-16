/**
 * Location Tracking Utility
 * Handles customer location tracking for confirmed reservations
 */
import * as Location from 'expo-location';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL } from '../config';

class LocationTracker {
  constructor() {
    this.trackingInterval = null;
    this.isTracking = false;
    this.currentReservation = null;
  }

  /**
   * Request location permissions from user
   */
  async requestPermissions() {
    try {
      const { status: foregroundStatus } = await Location.requestForegroundPermissionsAsync();
      
      if (foregroundStatus !== 'granted') {
        return {
          success: false,
          error: 'Location permission denied. Please enable location access in settings.'
        };
      }

      // Request background permissions for continuous tracking
      const { status: backgroundStatus } = await Location.requestBackgroundPermissionsAsync();
      
      return {
        success: true,
        hasForeground: foregroundStatus === 'granted',
        hasBackground: backgroundStatus === 'granted'
      };
    } catch (error) {
      console.error('Error requesting location permissions:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Check if location permissions are granted
   */
  async hasPermissions() {
    try {
      const { status } = await Location.getForegroundPermissionsAsync();
      return status === 'granted';
    } catch (error) {
      console.error('Error checking permissions:', error);
      return false;
    }
  }

  /**
   * Get current location
   */
  async getCurrentLocation() {
    try {
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      
      return {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        accuracy: location.coords.accuracy,
        timestamp: location.timestamp
      };
    } catch (error) {
      console.error('Error getting current location:', error);
      throw error;
    }
  }

  /**
   * Send location update to backend
   */
  async sendLocationUpdate(reservationID, customerID, latitude, longitude, accuracy) {
    try {
      const token = await AsyncStorage.getItem('access_token');
      
      if (!token) {
        throw new Error('No authentication token found');
      }

      const response = await fetch(`${API_BASE_URL}/tracking/location/update`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          reservationID,
          customerID,
          latitude,
          longitude,
          accuracy: accuracy || 10
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to update location');
      }

      return {
        success: true,
        data: data.data
      };
    } catch (error) {
      console.error('Error sending location update:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Start tracking location for a reservation
   */
  async startTracking(reservationID, customerID) {
    try {
      // Check if already tracking
      if (this.isTracking) {
        console.log('Already tracking location');
        return { success: true, message: 'Already tracking' };
      }

      // Check permissions
      const hasPermission = await this.hasPermissions();
      if (!hasPermission) {
        const permissionResult = await this.requestPermissions();
        if (!permissionResult.success) {
          return permissionResult;
        }
      }

      this.isTracking = true;
      this.currentReservation = { reservationID, customerID };

      // Save tracking state
      await AsyncStorage.setItem('tracking_reservation', JSON.stringify({
        reservationID,
        customerID,
        startedAt: new Date().toISOString()
      }));

      // Send initial location
      const location = await this.getCurrentLocation();
      await this.sendLocationUpdate(
        reservationID,
        customerID,
        location.latitude,
        location.longitude,
        location.accuracy
      );

      // Start periodic updates (every 30 seconds)
      this.trackingInterval = setInterval(async () => {
        try {
          const loc = await this.getCurrentLocation();
          await this.sendLocationUpdate(
            reservationID,
            customerID,
            loc.latitude,
            loc.longitude,
            loc.accuracy
          );
          console.log('Location updated:', loc.latitude, loc.longitude);
        } catch (error) {
          console.error('Error in tracking interval:', error);
        }
      }, 30000); // 30 seconds

      return {
        success: true,
        message: 'Location tracking started'
      };
    } catch (error) {
      console.error('Error starting location tracking:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Stop tracking location
   */
  async stopTracking() {
    try {
      if (this.trackingInterval) {
        clearInterval(this.trackingInterval);
        this.trackingInterval = null;
      }

      this.isTracking = false;
      this.currentReservation = null;

      // Clear tracking state
      await AsyncStorage.removeItem('tracking_reservation');

      return {
        success: true,
        message: 'Location tracking stopped'
      };
    } catch (error) {
      console.error('Error stopping location tracking:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Resume tracking if app was closed
   */
  async resumeTrackingIfNeeded() {
    try {
      const trackingData = await AsyncStorage.getItem('tracking_reservation');
      
      if (trackingData) {
        const { reservationID, customerID } = JSON.parse(trackingData);
        console.log('Resuming location tracking for reservation:', reservationID);
        return await this.startTracking(reservationID, customerID);
      }

      return { success: false, message: 'No active tracking session' };
    } catch (error) {
      console.error('Error resuming tracking:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Get tracking status
   */
  getTrackingStatus() {
    return {
      isTracking: this.isTracking,
      reservation: this.currentReservation
    };
  }
}

// Export singleton instance
export default new LocationTracker();
