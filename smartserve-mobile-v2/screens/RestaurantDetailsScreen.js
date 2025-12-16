import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Image,
  Alert,
  Linking,
  Platform
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL } from '../config';

export default function RestaurantDetailsScreen({ route, navigation }) {
  const { restaurantId } = route.params || {};
  const insets = useSafeAreaInsets();
  
  const [restaurant, setRestaurant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [imageError, setImageError] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);

  useEffect(() => {
    if (restaurantId) {
      fetchRestaurantDetails();
    } else {
      setError('No restaurant ID provided');
      setLoading(false);
    }
  }, [restaurantId]);

  const fetchRestaurantDetails = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch(`${API_BASE_URL}/restaurants/all`);
      
      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`);
      }
      
      const data = await response.json();
      
      if (data.success && Array.isArray(data.restaurants)) {
        const foundRestaurant = data.restaurants.find(
          r => r.restaurantID === restaurantId
        );
        
        if (foundRestaurant) {
          setRestaurant(foundRestaurant);
        } else {
          setError('Restaurant not found');
        }
      } else {
        setError('Failed to load restaurant data');
      }
    } catch (error) {
      console.error('Error fetching restaurant:', error);
      setError('Failed to load restaurant details');
    } finally {
      setLoading(false);
    }
  };

  const handleCall = () => {
    if (restaurant?.contactNumber) {
      const phoneUrl = `tel:${restaurant.contactNumber}`;
      Linking.canOpenURL(phoneUrl)
        .then(supported => {
          if (supported) {
            Linking.openURL(phoneUrl);
          } else {
            Alert.alert('Error', 'Phone calls are not supported on this device');
          }
        })
        .catch(err => console.error('Error opening phone:', err));
    }
  };

  const handleGetDirections = () => {
    if (restaurant?.address) {
      const url = Platform.select({
        ios: `maps:0,0?q=${encodeURIComponent(restaurant.address)}`,
        android: `geo:0,0?q=${encodeURIComponent(restaurant.address)}`
      });
      
      Linking.openURL(url).catch(() => {
        // Fallback to Google Maps
        Linking.openURL(
          `https://maps.google.com?q=${encodeURIComponent(restaurant.address)}`
        );
      });
    } else {
      Alert.alert('No Address', 'Address information is not available.');
    }
  };

  const handleMessage = async () => {
    try {
      const stored = await AsyncStorage.getItem('conversations');
      let conversations = stored ? JSON.parse(stored) : [];

      const index = conversations.findIndex(
        conv => conv.id === restaurant?.restaurantID
      );

      if (index >= 0) {
        const existing = conversations.splice(index, 1)[0];
        conversations.unshift({
          ...existing,
          timestamp: Date.now(),
        });
      } else {
        const newConversation = {
          id: restaurant?.restaurantID,
          restaurantName: restaurant?.restaurantName,
          lastMessage: 'Start a conversation...',
          timestamp: Date.now(),
        };
        conversations.unshift(newConversation);
      }

      await AsyncStorage.setItem('conversations', JSON.stringify(conversations));
      
      // Navigate to Message screen
      navigation.navigate('Message', {
        restaurantId: restaurant?.restaurantID,
        restaurantName: restaurant?.restaurantName,
      });
    } catch (err) {
      console.error('Error in handleMessage:', err);
      Alert.alert('Error', 'Failed to open message');
    }
  };

  const handleReservation = () => {
    navigation.navigate('ReservationBooking', {
      restaurantId: restaurant?.restaurantID,
      restaurantName: restaurant?.restaurantName,
      restaurantAddress: restaurant?.address,
      restaurantPhone: restaurant?.contactNumber,
    });
  };

  const toggleFavorite = () => {
    setIsFavorite(!isFavorite);
    // TODO: Save favorite status to AsyncStorage or backend
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#DC143C" />
        <Text style={styles.loadingText}>Loading restaurant details...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorIcon}>❌</Text>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity
          style={styles.retryButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.retryButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const imageUrl = restaurant?.photoURL 
    ? `${API_BASE_URL}/restaurants${restaurant.photoURL}` 
    : null;

  return (
    <View style={styles.container}>
      <ScrollView 
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Image Section */}
        <View style={styles.imageSection}>
          {imageUrl && !imageError ? (
            <Image
              source={{ uri: imageUrl }}
              style={styles.heroImage}
              onError={() => setImageError(true)}
            />
          ) : (
            <View style={styles.imagePlaceholder}>
              <Text style={styles.placeholderIcon}>🍽️</Text>
            </View>
          )}
          
          {/* Overlay Header */}
          <View style={[styles.overlayHeader, { paddingTop: insets.top + 10 }]}>
            <TouchableOpacity
              style={styles.headerButton}
              onPress={() => navigation.goBack()}
            >
              <Text style={styles.backIcon}>←</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={styles.headerButton}
              onPress={toggleFavorite}
            >
              <Text style={styles.heartIcon}>
                {isFavorite ? '❤️' : '🤍'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Restaurant Info Section */}
        <View style={styles.infoSection}>
          <Text style={styles.restaurantName}>
            {restaurant?.restaurantName || 'Restaurant'}
          </Text>
          
          {/* Rating */}
          <View style={styles.ratingRow}>
            <Text style={styles.stars}>⭐⭐⭐⭐⭐</Text>
            <Text style={styles.ratingText}>4.5 (123 reviews)</Text>
          </View>

          {/* Quick Actions */}
          <View style={styles.quickActions}>
            <TouchableOpacity 
              style={styles.actionButton}
              onPress={handleCall}
            >
              <Text style={styles.actionIcon}>📞</Text>
              <Text style={styles.actionText}>Call</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.actionButton}
              onPress={handleGetDirections}
            >
              <Text style={styles.actionIcon}>📍</Text>
              <Text style={styles.actionText}>Directions</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.actionButton}
              onPress={handleMessage}
            >
              <Text style={styles.actionIcon}>💬</Text>
              <Text style={styles.actionText}>Message</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.actionButton}
              onPress={() => {
                navigation.navigate('Menu', {
                  restaurantId: restaurant?.restaurantID,
                  restaurantName: restaurant?.restaurantName,
                });
              }}
            >
              <Text style={styles.actionIcon}>📋</Text>
              <Text style={styles.actionText}>Menu</Text>
            </TouchableOpacity>
          </View>

          {/* About Section */}
          <View style={styles.aboutSection}>
            <Text style={styles.sectionTitle}>About</Text>
            <Text style={styles.aboutText}>
              Welcome to {restaurant?.restaurantName}! We're dedicated to serving you 
              the finest dining experience with our carefully crafted menu and warm hospitality.
            </Text>
          </View>

          {/* Details Section */}
          <View style={styles.detailsSection}>
            <Text style={styles.sectionTitle}>Details</Text>
            
            {restaurant?.address && (
              <View style={styles.detailRow}>
                <Text style={styles.detailIcon}>📍</Text>
                <View style={styles.detailTextContainer}>
                  <Text style={styles.detailLabel}>Address</Text>
                  <Text style={styles.detailValue}>{restaurant.address}</Text>
                </View>
              </View>
            )}

            {restaurant?.contactNumber && (
              <View style={styles.detailRow}>
                <Text style={styles.detailIcon}>📞</Text>
                <View style={styles.detailTextContainer}>
                  <Text style={styles.detailLabel}>Phone</Text>
                  <Text style={styles.detailValue}>{restaurant.contactNumber}</Text>
                </View>
              </View>
            )}

            <View style={styles.detailRow}>
              <Text style={styles.detailIcon}>🕐</Text>
              <View style={styles.detailTextContainer}>
                <Text style={styles.detailLabel}>Hours</Text>
                <Text style={styles.detailValue}>Mon-Sun: 10:00 AM - 10:00 PM</Text>
              </View>
            </View>

            <View style={styles.detailRow}>
              <Text style={styles.detailIcon}>🍴</Text>
              <View style={styles.detailTextContainer}>
                <Text style={styles.detailLabel}>Cuisine Type</Text>
                <Text style={styles.detailValue}>Multi-Cuisine Restaurant</Text>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Bottom Reservation Button */}
      <View style={styles.bottomButtonContainer}>
        <TouchableOpacity
          style={styles.reservationButton}
          onPress={handleReservation}
        >
          <Text style={styles.reservationButtonText}>Make Reservation</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollView: {
    flex: 1,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#666',
  },
  errorIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  errorText: {
    fontSize: 16,
    color: '#DC143C',
    textAlign: 'center',
    marginHorizontal: 20,
  },
  retryButton: {
    marginTop: 20,
    backgroundColor: '#DC143C',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  imageSection: {
    position: 'relative',
    height: 300,
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  imagePlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: '#FFF5F5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderIcon: {
    fontSize: 80,
  },
  overlayHeader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  headerButton: {
    width: 40,
    height: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backIcon: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  heartIcon: {
    fontSize: 20,
  },
  infoSection: {
    padding: 20,
    marginBottom: 80, // Space for bottom button
  },
  restaurantName: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 8,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  stars: {
    fontSize: 16,
    marginRight: 8,
  },
  ratingText: {
    fontSize: 16,
    color: '#666',
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  actionButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
    backgroundColor: '#F8F9FA',
    marginHorizontal: 4,
    borderRadius: 12,
  },
  actionIcon: {
    fontSize: 24,
    marginBottom: 4,
  },
  actionText: {
    fontSize: 12,
    color: '#333',
    fontWeight: '600',
  },
  aboutSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 12,
  },
  aboutText: {
    fontSize: 15,
    lineHeight: 22,
    color: '#666',
  },
  detailsSection: {
    marginBottom: 24,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  detailIcon: {
    fontSize: 20,
    marginRight: 12,
    marginTop: 2,
  },
  detailTextContainer: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 13,
    color: '#999',
    marginBottom: 2,
  },
  detailValue: {
    fontSize: 15,
    color: '#333',
    fontWeight: '500',
  },
  bottomButtonContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingVertical: 16,
    paddingBottom: Platform.OS === 'ios' ? 24 : 16,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  reservationButton: {
    backgroundColor: '#DC143C',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  reservationButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});