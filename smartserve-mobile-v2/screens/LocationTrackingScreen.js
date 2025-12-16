import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  ScrollView,
  Linking,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import LocationTracker from '../utils/locationTracking';

export default function LocationTrackingScreen({ navigation, route }) {
  const insets = useSafeAreaInsets();
  const { reservationID, restaurantName, reservationDate, reservationTime, restaurantAddress } = route.params || {};
  
  const [isTracking, setIsTracking] = useState(false);
  const [loading, setLoading] = useState(false);
  const [hasPermission, setHasPermission] = useState(false);
  const [reservationInfo, setReservationInfo] = useState(null);
  const [currentLocation, setCurrentLocation] = useState(null);

  useEffect(() => {
    checkPermissions();
    loadReservationInfo();
    checkTrackingStatus();
  }, []);

  const checkPermissions = async () => {
    const permitted = await LocationTracker.hasPermissions();
    setHasPermission(permitted);
  };

  const loadReservationInfo = async () => {
    try {
      // Get reservation info from params or storage
      if (reservationID && restaurantName) {
        setReservationInfo({
          reservationID: reservationID,
          restaurantName: restaurantName,
          reservationDate: reservationDate,
          reservationTime: reservationTime,
        });
      }
    } catch (error) {
      console.error('Error loading reservation info:', error);
    }
  };

  const checkTrackingStatus = () => {
    const status = LocationTracker.getTrackingStatus();
    setIsTracking(status.isTracking);
    if (status.lastLocation) {
      setCurrentLocation(status.lastLocation);
    }
  };

  const handleToggleTracking = async () => {
    if (isTracking) {
      // Stop tracking
      Alert.alert(
        'Stop Location Sharing',
        'Are you sure you want to stop sharing your location? The restaurant won\'t be able to track your arrival.',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Stop',
            style: 'destructive',
            onPress: async () => {
              setLoading(true);
              const result = await LocationTracker.stopTracking();
              setLoading(false);
              
              if (result.success) {
                setIsTracking(false);
                setCurrentLocation(null);
                Alert.alert('Success', 'Location sharing stopped');
              } else {
                Alert.alert('Error', result.error || 'Failed to stop tracking');
              }
            },
          },
        ]
      );
    } else {
      // Start tracking
      if (!reservationInfo) {
        Alert.alert('Error', 'No reservation information found');
        return;
      }

      setLoading(true);

      // Request permissions if needed
      if (!hasPermission) {
        const permResult = await LocationTracker.requestPermissions();
        if (!permResult.success) {
          setLoading(false);
          Alert.alert(
            'Permission Required',
            permResult.error || 'Location permission is required to share your location with the restaurant.',
            [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Open Settings', onPress: () => {
                // Open app settings
                Linking.openSettings();
              }},
            ]
          );
          return;
        }
        setHasPermission(true);
      }

      // Get customer ID
      const user = JSON.parse(await AsyncStorage.getItem('user'));
      const customerId = user?.patronID || user?.patron_id || user?.id || user?.userID;
      if (!customerId) {
        setLoading(false);
        Alert.alert('Error', 'User information not found');
        return;
      }

      // Start tracking
      const result = await LocationTracker.startTracking(
        reservationInfo.reservationID,
        customerId
      );

      setLoading(false);

      if (result.success) {
        setIsTracking(true);
        
        // Get current location to display
        if (result.location) {
          setCurrentLocation(result.location);
        }

        Alert.alert(
          'Location Sharing Started',
          'Your location is now being shared with the restaurant. They will be notified when you\'re nearby.'
        );
      } else {
        Alert.alert('Error', result.error || 'Failed to start tracking');
      }
    }
  };

  const refreshLocation = async () => {
    if (!isTracking) return;
    
    setLoading(true);
    try {
      const loc = await LocationTracker.getCurrentLocation();
      setCurrentLocation(loc);
    } catch (error) {
      Alert.alert('Error', 'Failed to get current location');
    }
    setLoading(false);
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        
        <View style={styles.headerInfo}>
          <Text style={styles.headerTitle}>Share Location</Text>
          <Text style={styles.headerSubtitle}>{restaurantName}</Text>
        </View>
        
        <TouchableOpacity
          style={styles.refreshButton}
          onPress={refreshLocation}
        >
          <Text style={styles.refreshIcon}>🔄</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} contentContainerStyle={styles.scrollContent}>
        {/* Reservation Details */}
        <View style={styles.reservationCard}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardIcon}>📅</Text>
            <Text style={styles.cardTitle}>Reservation Details</Text>
          </View>
          
          <View style={styles.cardContent}>
            <Text style={styles.detailText}>🍽️ {restaurantName}</Text>
            <Text style={styles.detailText}>📅 {reservationDate}</Text>
            <Text style={styles.detailText}>🕐 {reservationTime}</Text>
            {restaurantAddress && (
              <Text style={styles.detailText}>📍 {restaurantAddress}</Text>
            )}
          </View>
        </View>

        {/* Location Status */}
        <View style={styles.locationCard}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardIcon}>📍</Text>
            <Text style={styles.cardTitle}>Location Status</Text>
          </View>
          
          <View style={styles.cardContent}>
            {loading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#DC143C" />
                <Text style={styles.loadingText}>Processing location...</Text>
              </View>
            ) : isTracking ? (
              <View>
                <Text style={styles.activeText}>
                  📍 Location sharing is active
                </Text>
                {currentLocation ? (
                  <>
                    <Text style={styles.coordinatesText}>
                      {currentLocation.latitude.toFixed(6)}, {currentLocation.longitude.toFixed(6)}
                    </Text>
                    <Text style={styles.accuracyText}>
                      Accuracy: ±{Math.round(currentLocation.accuracy)}m
                    </Text>
                    <Text style={styles.updateNote}>
                      📍 Updates every 30 seconds
                    </Text>
                  </>
                ) : (
                  <Text style={styles.waitingText}>Getting your location...</Text>
                )}
              </View>
            ) : (
              <Text style={styles.inactiveText}>
                📍 Location sharing is inactive
              </Text>
            )}
          </View>
        </View>

        {/* Share Location Button */}
        <TouchableOpacity
          style={[
            styles.shareButton, 
            loading && styles.shareButtonDisabled,
            isTracking ? styles.shareButtonStop : styles.shareButtonStart
          ]}
          onPress={handleToggleTracking}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Text style={styles.shareButtonIcon}>
              {isTracking ? '⏹️' : '📍'}
            </Text>
          )}
          <Text style={styles.shareButtonText}>
            {loading 
              ? 'Processing...' 
              : isTracking 
                ? 'Stop Sharing Location' 
                : 'Start Sharing Location'
            }
          </Text>
        </TouchableOpacity>

        {/* Info Section */}
        <View style={styles.infoCard}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardIcon}>ℹ️</Text>
            <Text style={styles.cardTitle}>How it Works</Text>
          </View>
          
          <View style={styles.cardContent}>
            <Text style={styles.infoText}>
              • Your location will be shared with the restaurant
            </Text>
            <Text style={styles.infoText}>
              • They can track your arrival and prepare your table
            </Text>
            <Text style={styles.infoText}>
              • Location sharing stops automatically after your reservation
            </Text>
            <Text style={styles.infoText}>
              • You can stop sharing anytime by returning to this screen
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 16,
    backgroundColor: '#DC143C',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  backButton: {
    padding: 8,
  },
  backIcon: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  headerInfo: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  headerSubtitle: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 2,
  },
  refreshButton: {
    padding: 8,
  },
  refreshIcon: {
    fontSize: 20,
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
  },
  reservationCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  locationCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  infoCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  cardContent: {
    gap: 8,
  },
  detailText: {
    fontSize: 16,
    color: '#6B7280',
    marginBottom: 4,
  },
  loadingContainer: {
    alignItems: 'center',
    paddingVertical: 20,
    gap: 12,
  },
  loadingText: {
    fontSize: 16,
    color: '#6B7280',
  },
  activeText: {
    fontSize: 16,
    color: '#28A745',
    marginBottom: 8,
    fontWeight: '600',
  },
  inactiveText: {
    fontSize: 16,
    color: '#9CA3AF',
    textAlign: 'center',
    paddingVertical: 20,
  },
  coordinatesText: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 4,
    fontFamily: 'monospace',
  },
  accuracyText: {
    fontSize: 12,
    color: '#9CA3AF',
    marginBottom: 8,
  },
  updateNote: {
    fontSize: 12,
    color: '#9CA3AF',
    fontStyle: 'italic',
  },
  waitingText: {
    fontSize: 14,
    color: '#9CA3AF',
    fontStyle: 'italic',
  },
  shareButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 16,
    marginBottom: 16,
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  shareButtonStart: {
    backgroundColor: '#28A745',
  },
  shareButtonStop: {
    backgroundColor: '#DC3545',
  },
  shareButtonDisabled: {
    backgroundColor: '#9CA3AF',
  },
  shareButtonIcon: {
    fontSize: 20,
  },
  shareButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  infoText: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
  },
});
