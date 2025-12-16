import { StatusBar } from 'expo-status-bar';
import { useState, useEffect } from 'react';
import { StyleSheet, Text, View, FlatList, TouchableOpacity, TextInput, Platform, ActivityIndicator, Image } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL } from '../config';

export default function DashboardScreen({ navigation }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userName, setUserName] = useState('User');
  const [imageErrors, setImageErrors] = useState({});
  const [unreadCount, setUnreadCount] = useState(0);
  const insets = useSafeAreaInsets();

  useEffect(() => {
    loadUserData();
    fetchRestaurants();
    checkUnreadNotifications();
  }, []);

  useEffect(() => {
    // Listen for navigation focus to update unread count
    const unsubscribe = navigation.addListener('focus', () => {
      checkUnreadNotifications();
    });
    return unsubscribe;
  }, [navigation]);

  const loadUserData = async () => {
    try {
      const userData = await AsyncStorage.getItem('user');
      if (userData) {
        const user = JSON.parse(userData);
        setUserName(user.firstname || user.name || 'User');
      }
    } catch (error) {
      console.error('Error loading user:', error);
    }
  };

  const checkUnreadNotifications = async () => {
    try {
      const token = await AsyncStorage.getItem('access_token');
      const user = JSON.parse(await AsyncStorage.getItem('user'));

      if (!token || !user?.id) {
        setUnreadCount(0);
        return;
      }

      // Fetch reservations
      const response = await fetch(`${API_BASE_URL}/reservations/patrons/${user.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) {
        setUnreadCount(0);
        return;
      }

      const data = await response.json();

      // Count unread notifications
      let count = 0;

      // Get last read timestamp
      const lastRead = await AsyncStorage.getItem('notifications_last_read');
      const lastReadTime = lastRead ? new Date(lastRead) : new Date(0);

      // Count pending payment (approved) reservations
      if (data.pending_payment && data.pending_payment.length > 0) {
        data.pending_payment.forEach(res => {
          const updatedTime = new Date(res.dateUpdated || res.dateCreated);
          if (updatedTime > lastReadTime) {
            count++;
          }
        });
      }

      // Count recently confirmed reservations
      if (data.confirmed && data.confirmed.length > 0) {
        data.confirmed.forEach(res => {
          const updatedTime = new Date(res.dateUpdated || res.dateCreated);
          if (updatedTime > lastReadTime) {
            count++;
          }
        });
      }

      // Count recently rejected reservations
      if (data.rejected && data.rejected.length > 0) {
        data.rejected.forEach(res => {
          const updatedTime = new Date(res.dateUpdated || res.dateCreated);
          if (updatedTime > lastReadTime) {
            count++;
          }
        });
      }

      setUnreadCount(count);
    } catch (error) {
      console.error('Error checking unread notifications:', error);
      setUnreadCount(0);
    }
  };

  const fetchRestaurants = async (retryCount = 0) => {
    const maxRetries = 2;
    
    try {
      const url = `${API_BASE_URL}/restaurants/all`;
      console.log(`Fetching restaurants from: ${url} (attempt ${retryCount + 1}/${maxRetries + 1})`);
      
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15000); // Reduced to 15s
      
      const response = await fetch(url, {
        signal: controller.signal,
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
        }
      });
      
      clearTimeout(timeoutId);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      
      if (data.success && Array.isArray(data.restaurants)) {
        setRestaurants(data.restaurants);
        console.log('✅ Restaurants loaded:', data.restaurants.length);
      } else {
        setRestaurants([]);
      }
    } catch (error) {
      console.error(`❌ Failed to fetch restaurants (attempt ${retryCount + 1}):`, error.name, error.message);
      
      // Retry on timeout or network errors
      if (retryCount < maxRetries && (error.name === 'AbortError' || error.message.includes('Network'))) {
        console.log(`🔄 Retrying in 2 seconds...`);
        await new Promise(resolve => setTimeout(resolve, 2000));
        return fetchRestaurants(retryCount + 1);
      }
      
      setRestaurants([]);
      
      // Show user-friendly error message
      if (error.name === 'AbortError') {
        Alert.alert(
          'Connection Timeout',
          'The server is taking too long to respond. Please check your connection and try again.',
          [{ text: 'OK' }]
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const filteredRestaurants = restaurants.filter(restaurant =>
    (restaurant.restaurantName || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (restaurant.address || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleRestaurantPress = (restaurant) => {
    navigation.navigate('RestaurantDetails', {
      restaurantId: restaurant.restaurantID,
      restaurantName: restaurant.restaurantName,
    });
  };

  const renderRestaurantCard = ({ item }) => {
    const imageUrl = item.photoURL 
      ? `${API_BASE_URL}/restaurants${item.photoURL}` 
      : null;
    const hasImageError = imageErrors[item.restaurantID];
    
    return (
      <TouchableOpacity 
        style={styles.card}
        onPress={() => handleRestaurantPress(item)}
      >
        <View style={styles.cardHeader}>
          {imageUrl && !hasImageError ? (
            <Image
              source={{ uri: imageUrl }}
              style={styles.restaurantImage}
              onError={() => {
                setImageErrors(prev => ({ ...prev, [item.restaurantID]: true }));
              }}
            />
          ) : (
            <View style={styles.imageContainer}>
              <Text style={styles.emoji}>🍽️</Text>
            </View>
          )}
          <View style={styles.cardInfo}>
            <Text style={styles.restaurantName}>
              {item.restaurantName || 'Unknown Restaurant'}
            </Text>
            <Text style={styles.address}>
              📍 {item.address || 'No address'}
            </Text>
            {item.contactNumber && (
              <Text style={styles.phone}>
                📞 {item.contactNumber}
              </Text>
            )}
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      
      {/* Header */}
      <View style={[
        styles.header,
        { paddingTop: insets.top + 10 }
      ]}>
        <View style={{ flex: 1 }}>
          <Text style={styles.greeting}>Hello, {userName}! 👋</Text>
          <Text style={styles.subtitle}>Find your favorite restaurant</Text>
        </View>
        <TouchableOpacity
          style={styles.notificationButton}
          onPress={() => navigation.navigate('Notifications')}
        >
          <Text style={styles.notificationIcon}>🔔</Text>
          {unreadCount > 0 && (
            <View style={styles.notificationBadge}>
              <Text style={styles.notificationBadgeText}>
                {unreadCount > 9 ? '9+' : unreadCount}
              </Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="Search restaurants or cuisine..."
          placeholderTextColor="#999"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {/* Restaurant List */}
      {loading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#DC143C" />
          <Text style={styles.loadingText}>Loading restaurants...</Text>
        </View>
      ) : filteredRestaurants.length === 0 ? (
        <View style={styles.centerContainer}>
          <Text style={styles.emptyIcon}>🍽️</Text>
          <Text style={styles.emptyText}>
            {searchQuery ? 'No restaurants found matching your search' : 'No restaurants available'}
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredRestaurants}
          renderItem={renderRestaurantCard}
          keyExtractor={item => item.restaurantID || Math.random().toString()}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
        />
      )}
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
    backgroundColor: '#DC143C',
    paddingBottom: 30,
    paddingHorizontal: 20,
  },
  greeting: {
    fontSize: 23,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 14,
    color: '#FFFFFF',
    opacity: 0.9,
    marginBottom: 8
  },
  notificationButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  notificationIcon: {
    fontSize: 24,
  },
  notificationBadge: {
    position: 'absolute',
    top: 0,
    right: 0,
    backgroundColor: '#FF3B30',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 5,
    borderWidth: 2,
    borderColor: '#DC143C',
  },
  notificationBadgeText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: 'bold',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginTop: -20,
    marginBottom: 20,
    paddingHorizontal: 15,
    borderRadius: 15,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  searchIcon: {
    fontSize: 20,
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 15,
    fontSize: 16,
    color: '#333',
  },
  listContainer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    padding: 15,
  },
  imageContainer: {
    width: 80,
    height: 80,
    backgroundColor: '#FFF5F5',
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  emoji: {
    fontSize: 40,
  },
  cardInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  restaurantImage: {
    width: 80,
    height: 80,
    backgroundColor: '#FFF5F5',
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  restaurantName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  address: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  phone: {
    fontSize: 14,
    color: '#666',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 24,
  },
});
