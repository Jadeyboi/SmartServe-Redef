import React from 'react';
import { TouchableOpacity, Text, StyleSheet, Alert } from 'react-native';

export default function ShareLocationButton({ reservation, navigation, style = {} }) {
  const handleShareLocation = () => {
    if (reservation.reservationStatus === 'confirmed') {
      console.log('Share Location pressed for:', reservation.reservationID);
      
      // Navigate to LocationTracking screen with reservation details
      navigation.navigate('LocationTracking', {
        reservationID: reservation.reservationID,
        restaurantName: reservation.restaurantName,
        reservationDate: reservation.reservationDate,
        reservationTime: reservation.reservationTime,
        restaurantAddress: reservation.address,
      });
    } else {
      Alert.alert(
        'Location Sharing Unavailable', 
        'Location sharing is only available for confirmed reservations.'
      );
    }
  };

  // Only show for confirmed reservations
  if (reservation.reservationStatus !== 'confirmed') {
    return null;
  }

  return (
    <TouchableOpacity
      style={[styles.shareLocationButton, style]}
      onPress={handleShareLocation}
      activeOpacity={0.7}
    >
      <Text style={styles.shareLocationIcon}>📍</Text>
      <Text style={styles.shareLocationText}>Share Location</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  shareLocationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#28A745',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginTop: 12,
    shadowColor: '#28A745',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  shareLocationIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  shareLocationText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
});