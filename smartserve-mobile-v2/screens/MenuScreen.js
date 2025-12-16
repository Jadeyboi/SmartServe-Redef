import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
  RefreshControl,
  Animated
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL } from '../config';

export default function MenuScreen({ navigation, route }) {
  const { restaurantId, restaurantName } = route.params || {};
  const insets = useSafeAreaInsets();
  
  const [menus, setMenus] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [fadeAnim] = useState(new Animated.Value(0));

  useEffect(() => {
    console.log('MenuScreen loaded with restaurantId:', restaurantId, 'restaurantName:', restaurantName);
    if (restaurantId) {
      fetchMenus();
      // Fade in animation
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();
    } else {
      setError('No restaurant selected');
      setLoading(false);
    }
  }, [restaurantId]);

  const getAuthToken = async () => {
    try {
      const token = await AsyncStorage.getItem('access_token');
      return token;
    } catch (error) {
      console.error('Error getting auth token:', error);
      return null;
    }
  };

  const fetchMenus = async (showLoader = true) => {
    if (showLoader) {
      setLoading(true);
    }
    setError(null);

    try {
      const token = await getAuthToken();
      const response = await fetch(`${API_BASE_URL}/menus/${restaurantId}/menu`);
      
      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`);
      }
      
      const data = await response.json();
      console.log("Menus fetched:", data);
      console.log("API_BASE_URL being used:", API_BASE_URL);

      if (data.success) {
        const menusWithDishes = await Promise.all(
          data.menus.map(async (menu) => {
            try {
              const dishesResponse = await fetch(`${API_BASE_URL}/menus/dishes/${menu.menuID}`, {
                method: 'GET',
                headers: {
                  'Content-Type': 'application/json',
                  'Authorization': `Bearer ${token}`,
                },
              });

              if (!dishesResponse.ok) {
                console.error(`Failed to fetch dishes for menu ${menu.menuID}:`, dishesResponse.status);
                menu.dishes = [];
                return menu;
              }

              const dishesData = await dishesResponse.json();
              console.log(`Dishes for menu ${menu.menuID}:`, dishesData);
              
              if (dishesData.success) {
                menu.dishes = Array.isArray(dishesData.dishes) ? dishesData.dishes : [];
              } else if (Array.isArray(dishesData)) {
                menu.dishes = dishesData;
              } else if (dishesData.dishes) {
                menu.dishes = Array.isArray(dishesData.dishes) ? dishesData.dishes : [];
              } else {
                menu.dishes = [];
              }
              
              return menu;
            } catch (error) {
              console.error(`Error fetching dishes for menu ${menu.menuID}:`, error);
              menu.dishes = [];
              return menu;
            }
          })
        );
        
        console.log("Final menus with dishes:", menusWithDishes);
        setMenus(menusWithDishes);
      } else {
        console.error("API response error:", data.error);
        setMenus([]);
        if (data.error) {
          setError(data.error);
        }
      }
    } catch (error) {
      console.error('Error fetching menus:', error);
      setError('Failed to load menu. Please try again.');
    } finally {
      if (showLoader) {
        setLoading(false);
      }
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    fetchMenus(false);
  };

  const formatPrice = (price) => {
    if (typeof price === 'string') {
      return price;
    }
    return parseFloat(price).toFixed(2);
  };

  const renderDish = (dish, dishIndex) => (
    <View key={dish.dishID || dishIndex} style={styles.dishItem}>
      <View style={styles.dishContent}>
        <View style={styles.dishInfo}>
          <Text style={styles.dishName}>{dish.dishName}</Text>
          {dish.description && (
            <Text style={styles.dishDescription}>{dish.description}</Text>
          )}
        </View>
        <View style={styles.priceContainer}>
          <Text style={styles.priceSymbol}>₱</Text>
          <Text style={styles.dishPrice}>{formatPrice(dish.price)}</Text>
        </View>
      </View>
    </View>
  );

  const renderMenu = (menu, index) => (
    <View key={menu.menuID || index} style={styles.menuContainer}>
      {/* Menu Category Header */}
      <View style={styles.menuHeader}>
        <View style={styles.menuIconContainer}>
          <Text style={styles.menuIcon}>🍽️</Text>
        </View>
        <Text style={styles.menuName}>{menu.menuName}</Text>
        <View style={styles.menuDivider} />
      </View>

      {/* Dishes */}
      <View style={styles.dishesContainer}>
        {menu.dishes && menu.dishes.length > 0 ? (
          menu.dishes.map((dish, dishIndex) => renderDish(dish, dishIndex))
        ) : (
          <View style={styles.noDishesContainer}>
            <Text style={styles.noDishesIcon}>⏳</Text>
            <Text style={styles.noDishesText}>Coming Soon</Text>
            <Text style={styles.noDishesSubtext}>
              This menu category is being updated
            </Text>
          </View>
        )}
      </View>
    </View>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyIcon}>📋</Text>
      <Text style={styles.emptyTitle}>No Menu Available</Text>
      <Text style={styles.emptySubtext}>
        We're working on updating our menu. Please check back later!
      </Text>
      <TouchableOpacity
        style={styles.retryButton}
        onPress={() => fetchMenus(true)}
      >
        <Text style={styles.retryButtonText}>Try Again</Text>
      </TouchableOpacity>
    </View>
  );

  const renderErrorState = () => (
    <View style={styles.errorContainer}>
      <Text style={styles.errorIcon}>❌</Text>
      <Text style={styles.errorTitle}>
        {error === 'No restaurant selected' ? 'No Restaurant Selected' : 'Error Loading Menu'}
      </Text>
      <Text style={styles.errorSubtext}>
        {error === 'No restaurant selected' 
          ? 'Please go back and select a restaurant' 
          : error || 'Something went wrong while loading the menu'}
      </Text>
      {error !== 'No restaurant selected' && (
        <TouchableOpacity
          style={styles.retryButton}
          onPress={() => fetchMenus(true)}
        >
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      )}
    </View>
  );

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
          <Text style={styles.headerTitle}>Menu</Text>
          {restaurantName && (
            <Text style={styles.headerSubtitle}>{restaurantName}</Text>
          )}
        </View>
        
        <TouchableOpacity
          style={styles.refreshButton}
          onPress={handleRefresh}
        >
          <Text style={styles.refreshIcon}>🔄</Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#DC143C" />
          <Text style={styles.loadingText}>Loading delicious menu...</Text>
        </View>
      ) : error ? (
        renderErrorState()
      ) : (
        <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContainer}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={handleRefresh}
                colors={['#DC143C']}
                tintColor="#DC143C"
              />
            }
          >
            {menus.length === 0 ? (
              renderEmptyState()
            ) : (
              <>
                {/* Restaurant Header */}
                <View style={styles.restaurantHeader}>
                  <View style={styles.restaurantIconContainer}>
                    <Text style={styles.restaurantIcon}>🍽️</Text>
                  </View>
                  <Text style={styles.restaurantName}>
                    {restaurantName || 'Restaurant Menu'}
                  </Text>
                  <Text style={styles.restaurantSubtitle}>
                    Discover our delicious offerings
                  </Text>
                </View>

                {/* Menu Categories */}
                {menus.map((menu, index) => renderMenu(menu, index))}

                {/* Bottom Action */}
                <View style={styles.bottomAction}>
                  <TouchableOpacity
                    style={styles.orderButton}
                    onPress={() => {
                      Alert.alert(
                        'Make Reservation',
                        'Would you like to make a reservation at this restaurant?',
                        [
                          { text: 'Cancel', style: 'cancel' },
                          {
                            text: 'Reserve',
                            onPress: () => {
                              navigation.navigate('ReservationBooking', {
                                restaurantId,
                                restaurantName,
                              });
                            },
                          },
                        ]
                      );
                    }}
                  >
                    <Text style={styles.orderButtonIcon}>📅</Text>
                    <Text style={styles.orderButtonText}>Make Reservation</Text>
                  </TouchableOpacity>
                  <Text style={styles.orderSubtext}>
                    Reserve your table and pre-order from this menu
                  </Text>
                </View>
              </>
            )}
          </ScrollView>
        </Animated.View>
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
    fontWeight: '600',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  errorIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#DC143C',
    textAlign: 'center',
    marginBottom: 8,
  },
  errorSubtext: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 24,
  },
  retryButton: {
    backgroundColor: '#DC143C',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  scrollView: {
    flex: 1,
  },
  scrollContainer: {
    padding: 16,
    paddingBottom: 32,
  },
  restaurantHeader: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  restaurantIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#DC143C',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  restaurantIcon: {
    fontSize: 28,
  },
  restaurantName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
    textAlign: 'center',
    marginBottom: 4,
  },
  restaurantSubtitle: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
  },
  menuContainer: {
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
  menuHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  menuIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#DC143C',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  menuIcon: {
    fontSize: 20,
  },
  menuName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
    flex: 1,
  },
  menuDivider: {
    width: 40,
    height: 3,
    backgroundColor: '#DC143C',
    borderRadius: 2,
  },
  dishesContainer: {
    gap: 12,
  },
  dishItem: {
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  dishContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  dishInfo: {
    flex: 1,
    marginRight: 12,
  },
  dishName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 4,
  },
  dishDescription: {
    fontSize: 14,
    color: '#6B7280',
    fontStyle: 'italic',
    lineHeight: 18,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#DC143C',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    minWidth: 70,
    justifyContent: 'center',
  },
  priceSymbol: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#fff',
    marginRight: 2,
  },
  dishPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
  noDishesContainer: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  noDishesIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  noDishesText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 4,
  },
  noDishesSubtext: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#374151',
    textAlign: 'center',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 24,
  },
  bottomAction: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    marginTop: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  orderButton: {
    backgroundColor: '#DC143C',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 25,
    marginBottom: 8,
    gap: 8,
  },
  orderButtonIcon: {
    fontSize: 16,
  },
  orderButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  orderSubtext: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
  },
});