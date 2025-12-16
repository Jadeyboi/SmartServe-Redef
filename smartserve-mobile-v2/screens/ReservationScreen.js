import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  RefreshControl,
  Platform,
  Animated
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import { API_BASE_URL } from '../config';
import ShareLocationButton from '../components/ShareLocationButton';
import InAppNotificationService from '../utils/inAppNotifications';

const STATUS_CONFIG = {
  payment: { 
    color: '#007BFF', 
    icon: '💳', 
    label: 'Pending Payment',
    description: 'Complete payment to confirm your reservation'
  },
  pending: { 
    color: '#FF8C00', 
    icon: '⏳', 
    label: 'Pending',
    description: 'Waiting for restaurant confirmation'
  },
  confirmed: { 
    color: '#28A745', 
    icon: '✅', 
    label: 'Confirmed',
    description: 'Your reservation is confirmed'
  },
  rejected: { 
    color: '#6F42C1', 
    icon: '❌', 
    label: 'Rejected',
    description: 'Restaurant declined your reservation'
  },
  cancelled: { 
    color: '#DC3545', 
    icon: '🚫', 
    label: 'Cancelled',
    description: 'Reservation was cancelled'
  }
};

export default function ReservationScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [expandedId, setExpandedId] = useState(null);
  const [filter, setFilter] = useState('payment');
  const [animatedValue] = useState(new Animated.Value(0));

  const animate = (toValue) => {
    Animated.timing(animatedValue, {
      toValue,
      duration: 300,
      useNativeDriver: true,
    }).start();
  };

  const getAuthToken = async () => {
    return await AsyncStorage.getItem('access_token');
  };

  const fetchPendingPayment = async (restaurantId) => {
    try {
      const token = await getAuthToken();
      if (!token) {
        console.log('No auth token, skipping pending payment fetch');
        return [];
      }

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);

      const response = await fetch(
        `${API_BASE_URL}/reservations/${restaurantId}/pending_payment`,
        { 
          headers: { Authorization: `Bearer ${token}` },
          signal: controller.signal
        }
      );
      
      clearTimeout(timeoutId);
      
      if (!response.ok) {
        console.log('Pending payment fetch failed:', response.status);
        return [];
      }
      
      const data = await response.json();
      return data.pending_payment_reservations || [];
    } catch (err) {
      console.log('Error fetching pending payment (non-critical):', err.message);
      return [];
    }
  };

  const fetchReservations = async (showLoader = true) => {
    if (showLoader) {
      setLoading(true);
      animate(1);
    }

    try {
      const token = await getAuthToken();
      const user = JSON.parse(await AsyncStorage.getItem('user'));
      if (!token || !user?.id) {
        throw new Error('Please log in to view your reservations');
      }

      const response = await fetch(`${API_BASE_URL}/reservations/patrons/${user.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch reservations');
      }
      
      const data = await response.json();

      let allReservations = [
        ...(data.pending || []).map((r) => ({ ...r, reservationStatus: 'pending' })),
        ...(data.pending_payment || []).map((r) => ({ ...r, reservationStatus: 'payment' })),
        ...(data.confirmed || []).map((r) => ({ ...r, reservationStatus: 'confirmed' })),
        ...(data.rejected || []).map((r) => ({ ...r, reservationStatus: 'rejected' })),
        ...(data.cancelled || []).map((r) => ({ ...r, reservationStatus: 'cancelled' })),
      ];

      const combinedReservations = allReservations;
      
      // Sort by date (newest first)
      combinedReservations.sort((a, b) => {
        const dateA = new Date(`${a.reservationDate} ${a.reservationTime}`);
        const dateB = new Date(`${b.reservationDate} ${b.reservationTime}`);
        return dateB - dateA;
      });

      setReservations(combinedReservations);
    } catch (error) {
      console.error('Fetch reservations error:', error);
      Alert.alert('Error', error.message || 'Unable to load reservations');
    } finally {
      setLoading(false);
      setRefreshing(false);
      animate(0);
    }
  };

  const handlePayment = (reservation) => {
    // Calculate total from orders array
    let calculatedTotal = 0;
    if (reservation.orders && Array.isArray(reservation.orders)) {
      calculatedTotal = reservation.orders.reduce((sum, order) => {
        const price = parseFloat(order.price) || 0;
        const quantity = parseInt(order.quantity) || 1;
        return sum + (price * quantity);
      }, 0);
    }
    
    // Use calculated total, or fallback to orderTotal/total fields, or 500 as last resort
    const amount = calculatedTotal > 0 ? calculatedTotal : (reservation.orderTotal || reservation.total || 500);
    
    console.log('Navigating to payment:', {
      reservationId: reservation.reservationID || reservation.id,
      amount: amount.toString(),
      restaurantName: reservation.restaurantName,
      orders: reservation.orders,
      calculatedTotal
    });
    
    navigation.navigate('Payment', {
      reservationId: reservation.reservationID || reservation.id,
      amount: amount.toString(),
      restaurantName: reservation.restaurantName || 'Restaurant'
    });
  };

  useFocusEffect(
    useCallback(() => {
      fetchReservations();
      // Check for in-app notifications
      InAppNotificationService.checkForNotifications();
    }, [])
  );

  const filteredReservations = reservations.filter((r) => r.reservationStatus === filter);
  const statusConfig = STATUS_CONFIG[filter];

  const renderReservationCard = (reservation) => {
    const isExpanded = expandedId === reservation.reservationID;
    const config = STATUS_CONFIG[reservation.reservationStatus];
    
    return (
      <TouchableOpacity
        key={reservation.reservationID}
        style={[
          styles.card,
          { borderLeftColor: config.color }
        ]}
        onPress={() => setExpandedId(isExpanded ? null : reservation.reservationID)}
        activeOpacity={0.7}
      >
        <View style={styles.cardHeader}>
          <View style={styles.cardLeft}>
            <Text style={styles.restaurantName}>{reservation.restaurantName}</Text>
            <View style={styles.dateTimeRow}>
              <Text style={styles.dateText}>📅 {reservation.reservationDate}</Text>
              <Text style={styles.timeText}>🕐 {reservation.reservationTime}</Text>
            </View>
            <Text style={styles.guestCount}>👥 {reservation.capacity} guests</Text>
            {reservation.reservationStatus === 'confirmed' && !isExpanded && (
              <Text style={styles.tapHint}>
                📍 Tap to share location
              </Text>
            )}
          </View>
          
          <View style={styles.cardRight}>
            <View style={[styles.statusBadge, { backgroundColor: config.color + '20' }]}>
              <Text style={styles.statusIcon}>{config.icon}</Text>
              <Text style={[styles.statusText, { color: config.color }]}>
                {config.label}
              </Text>
            </View>
            <Text style={styles.expandIcon}>
              {isExpanded ? '▲' : '▼'}
            </Text>
          </View>
        </View>

        {isExpanded && (
          <View style={styles.expandedContent}>
            <View style={styles.divider} />
            
            <View style={styles.detailsSection}>
              <Text style={styles.sectionTitle}>Reservation Details</Text>
              
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Customer:</Text>
                <Text style={styles.detailValue}>{reservation.customerName}</Text>
              </View>
              
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Address:</Text>
                <Text style={styles.detailValue}>{reservation.address}</Text>
              </View>
              
              {reservation.orderTotal && (
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Total Amount:</Text>
                  <Text style={[styles.detailValue, styles.amountText]}>
                    ₱{parseFloat(reservation.orderTotal).toFixed(2)}
                  </Text>
                </View>
              )}
              
              {reservation.specialRequests && (
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Special Requests:</Text>
                  <Text style={styles.detailValue}>{reservation.specialRequests}</Text>
                </View>
              )}
            </View>

            {/* Action Buttons */}
            <View style={styles.actionsSection}>
              {reservation.reservationStatus === 'payment' && (
                <TouchableOpacity
                  style={[styles.actionButton, styles.payButton]}
                  onPress={() => handlePayment(reservation)}
                >
                  <Text style={styles.actionButtonIcon}>💳</Text>
                  <Text style={styles.actionButtonText}>Pay Now</Text>
                </TouchableOpacity>
              )}
              
              {reservation.reservationStatus === 'confirmed' && (
                <TouchableOpacity
                  style={[styles.actionButton, styles.shareLocationButton]}
                  onPress={() => {
                    console.log('Share Location pressed for:', reservation.reservationID);
                    navigation.navigate('LocationTracking', {
                      reservationID: reservation.reservationID,
                      restaurantName: reservation.restaurantName,
                      reservationDate: reservation.reservationDate,
                      reservationTime: reservation.reservationTime,
                      restaurantAddress: reservation.address,
                    });
                  }}
                >
                  <Text style={styles.actionButtonIcon}>📍</Text>
                  <Text style={styles.actionButtonText}>Share Location</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyIcon}>{statusConfig.icon}</Text>
      <Text style={styles.emptyTitle}>
        No {statusConfig.label} Reservations
      </Text>
      <Text style={styles.emptyDescription}>{statusConfig.description}</Text>
      
      {filter !== 'payment' && (
        <TouchableOpacity
          style={styles.createReservationButton}
          onPress={() => navigation.navigate('Dashboard')}
        >
          <Text style={styles.createReservationButtonText}>Browse Restaurants</Text>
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
        <Text style={styles.headerTitle}>My Reservations</Text>
        <TouchableOpacity
          style={styles.refreshButton}
          onPress={() => fetchReservations()}
        >
          <Text style={styles.refreshIcon}>🔄</Text>
        </TouchableOpacity>
      </View>

      {/* Filter Tabs */}
      <View style={styles.filterContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterContent}
        >
          {Object.entries(STATUS_CONFIG).map(([status, config]) => {
            const isActive = filter === status;
            const count = reservations.filter(r => r.reservationStatus === status).length;
            
            return (
              <TouchableOpacity
                key={status}
                style={[
                  styles.filterTab,
                  {
                    borderColor: config.color,
                    backgroundColor: isActive ? config.color : '#fff'
                  }
                ]}
                onPress={() => setFilter(status)}
              >
                <Text style={styles.filterIcon}>{config.icon}</Text>
                <Text style={[
                  styles.filterLabel,
                  { color: isActive ? '#fff' : config.color }
                ]}>
                  {config.label}
                </Text>
                {count > 0 && (
                  <View style={[styles.filterBadge, isActive && styles.filterBadgeActive]}>
                    <Text style={[styles.filterBadgeText, isActive && styles.filterBadgeTextActive]}>
                      {count}
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Content */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#DC143C" />
          <Text style={styles.loadingText}>Loading reservations...</Text>
        </View>
      ) : (
        <ScrollView
          style={styles.scrollContainer}
          contentContainerStyle={styles.scrollContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                fetchReservations(false);
              }}
              colors={['#DC143C']}
              tintColor="#DC143C"
            />
          }
        >
          {filteredReservations.length === 0 ? (
            renderEmptyState()
          ) : (
            <View style={styles.reservationsList}>
              {filteredReservations.map(renderReservationCard)}
            </View>
          )}
        </ScrollView>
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
  headerTitle: {
    flex: 1,
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
  },
  refreshButton: {
    padding: 8,
  },
  refreshIcon: {
    fontSize: 20,
  },
  filterContainer: {
    backgroundColor: '#fff',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  filterContent: {
    paddingHorizontal: 16,
    gap: 12,
  },
  filterTab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 2,
    minHeight: 40,
  },
  filterIcon: {
    fontSize: 16,
    marginRight: 6,
  },
  filterLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginRight: 6,
  },
  filterBadge: {
    backgroundColor: '#E0E0E0',
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 2,
    minWidth: 20,
    alignItems: 'center',
  },
  filterBadgeActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
  },
  filterBadgeText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#666',
  },
  filterBadgeTextActive: {
    color: '#fff',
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
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 20,
  },
  reservationsList: {
    padding: 16,
    gap: 12,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  cardLeft: {
    flex: 1,
    marginRight: 12,
  },
  restaurantName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 8,
  },
  dateTimeRow: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 4,
  },
  dateText: {
    fontSize: 14,
    color: '#6B7280',
  },
  timeText: {
    fontSize: 14,
    color: '#6B7280',
  },
  guestCount: {
    fontSize: 14,
    color: '#6B7280',
  },
  cardRight: {
    alignItems: 'flex-end',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 4,
  },
  statusIcon: {
    fontSize: 14,
    marginRight: 4,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  expandIcon: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  expandedContent: {
    marginTop: 12,
  },
  divider: {
    height: 1,
    backgroundColor: '#E5E7EB',
    marginVertical: 12,
  },
  detailsSection: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#374151',
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  detailLabel: {
    fontSize: 14,
    color: '#6B7280',
    flex: 1,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
    flex: 2,
    textAlign: 'right',
  },
  amountText: {
    color: '#DC143C',
    fontWeight: 'bold',
  },
  actionsSection: {
    gap: 8,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
  },
  payButton: {
    backgroundColor: '#007BFF',
  },
  shareLocationButton: {
    backgroundColor: '#28A745',
  },
  actionButtonIcon: {
    fontSize: 16,
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
    paddingVertical: 64,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#374151',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyDescription: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 24,
  },
  createReservationButton: {
    backgroundColor: '#DC143C',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  createReservationButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  tapHint: {
    fontSize: 13,
    color: '#28A745',
    marginTop: 6,
    fontWeight: '600',
  },
});
