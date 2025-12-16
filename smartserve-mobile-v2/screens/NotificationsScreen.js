import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL } from '../config';

export default function NotificationsScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(
    useCallback(() => {
      fetchNotifications();
      markAsRead();
    }, [])
  );

  const markAsRead = async () => {
    try {
      // Save current timestamp as last read time
      const now = new Date().toISOString();
      await AsyncStorage.setItem('notifications_last_read', now);
    } catch (error) {
      console.error('Error marking notifications as read:', error);
    }
  };

  const fetchNotifications = async (showLoader = true) => {
    if (showLoader) setLoading(true);

    try {
      const token = await AsyncStorage.getItem('access_token');
      const user = JSON.parse(await AsyncStorage.getItem('user'));

      if (!token || !user?.id) {
        setNotifications([]);
        return;
      }

      // Fetch user's reservations
      const response = await fetch(`${API_BASE_URL}/reservations/patrons/${user.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch reservations');
      }

      const data = await response.json();

      // Generate notifications from reservation status changes
      const notificationsList = [];

      // Pending Payment (Approved) - Most important
      if (data.pending_payment && data.pending_payment.length > 0) {
        data.pending_payment.forEach(res => {
          notificationsList.push({
            id: `approved-${res.reservationID}`,
            type: 'approved',
            icon: '🎉',
            title: 'Reservation Approved!',
            message: `Your reservation at ${res.restaurantName} has been approved. Complete payment to confirm.`,
            time: res.dateUpdated || res.dateCreated,
            reservationId: res.reservationID,
            restaurantName: res.restaurantName,
            action: 'payment',
            color: '#4CAF50',
          });
        });
      }

      // Confirmed Reservations
      if (data.confirmed && data.confirmed.length > 0) {
        data.confirmed.forEach(res => {
          notificationsList.push({
            id: `confirmed-${res.reservationID}`,
            type: 'confirmed',
            icon: '✅',
            title: 'Reservation Confirmed',
            message: `Your reservation at ${res.restaurantName} for ${res.reservationDate} at ${res.reservationTime} is confirmed!`,
            time: res.dateUpdated || res.dateCreated,
            reservationId: res.reservationID,
            restaurantName: res.restaurantName,
            action: 'view',
            color: '#2196F3',
          });
        });
      }

      // Rejected Reservations
      if (data.rejected && data.rejected.length > 0) {
        data.rejected.forEach(res => {
          notificationsList.push({
            id: `rejected-${res.reservationID}`,
            type: 'rejected',
            icon: '❌',
            title: 'Reservation Declined',
            message: `Your reservation at ${res.restaurantName} has been declined by the restaurant.`,
            time: res.dateUpdated || res.dateCreated,
            reservationId: res.reservationID,
            restaurantName: res.restaurantName,
            action: 'view',
            color: '#F44336',
          });
        });
      }

      // Sort by time (newest first)
      notificationsList.sort((a, b) => {
        const dateA = new Date(a.time);
        const dateB = new Date(b.time);
        return dateB - dateA;
      });

      setNotifications(notificationsList);
    } catch (error) {
      console.error('Error fetching notifications:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleNotificationPress = (notification) => {
    if (notification.action === 'payment') {
      // Navigate to payment
      navigation.navigate('Payment', {
        reservationId: notification.reservationId,
        restaurantName: notification.restaurantName,
      });
    } else {
      // Navigate to reservations
      navigation.navigate('Dashboard', { screen: 'Reservations' });
    }
  };

  const getTimeAgo = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  const renderNotification = (notification) => (
    <TouchableOpacity
      key={notification.id}
      style={[styles.notificationCard, { borderLeftColor: notification.color }]}
      onPress={() => handleNotificationPress(notification)}
      activeOpacity={0.7}
    >
      <View style={styles.notificationIcon}>
        <Text style={styles.iconText}>{notification.icon}</Text>
      </View>
      
      <View style={styles.notificationContent}>
        <Text style={styles.notificationTitle}>{notification.title}</Text>
        <Text style={styles.notificationMessage}>{notification.message}</Text>
        <Text style={styles.notificationTime}>{getTimeAgo(notification.time)}</Text>
      </View>
    </TouchableOpacity>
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
        <Text style={styles.headerTitle}>Notifications</Text>
        <View style={styles.placeholder} />
      </View>

      {/* Content */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#DC143C" />
          <Text style={styles.loadingText}>Loading notifications...</Text>
        </View>
      ) : notifications.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>🔔</Text>
          <Text style={styles.emptyTitle}>No Notifications</Text>
          <Text style={styles.emptyMessage}>
            You'll see updates about your reservations here
          </Text>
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
                fetchNotifications(false);
              }}
              colors={['#DC143C']}
              tintColor="#DC143C"
            />
          }
        >
          {notifications.map(renderNotification)}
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
  placeholder: {
    width: 40,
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
    fontSize: 20,
    fontWeight: 'bold',
    color: '#374151',
    marginBottom: 8,
  },
  emptyMessage: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 24,
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    gap: 12,
  },
  notificationCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
    marginBottom: 12,
  },
  notificationIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  iconText: {
    fontSize: 24,
  },
  notificationContent: {
    flex: 1,
  },
  notificationTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 4,
  },
  notificationMessage: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
    marginBottom: 4,
  },
  notificationTime: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  actionBadge: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  actionBadgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
});
