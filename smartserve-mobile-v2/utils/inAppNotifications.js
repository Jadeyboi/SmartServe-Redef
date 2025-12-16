/**
 * In-App Notification System
 * Shows notifications when user opens the app (no FCM required)
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alert } from 'react-native';
import { API_BASE_URL } from '../config';

class InAppNotificationService {
  /**
   * Check for new notifications when app opens
   */
  static async checkForNotifications() {
    try {
      const token = await AsyncStorage.getItem('access_token');
      const user = JSON.parse(await AsyncStorage.getItem('user'));
      
      if (!token || !user?.id) {
        return;
      }

      // Get user's reservations
      const response = await fetch(`${API_BASE_URL}/reservations/patrons/${user.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) {
        return;
      }

      const data = await response.json();
      
      // Check for newly approved reservations (pending_payment status)
      const lastCheckTime = await AsyncStorage.getItem('last_notification_check');
      const currentTime = new Date().getTime();
      
      // Get pending payment reservations
      const pendingPayment = data.pending_payment || [];
      
      if (pendingPayment.length > 0) {
        // Check if we've already notified about these
        const notifiedIds = JSON.parse(await AsyncStorage.getItem('notified_reservations') || '[]');
        
        const newApprovals = pendingPayment.filter(res => !notifiedIds.includes(res.reservationID));
        
        if (newApprovals.length > 0) {
          // Show notification for first new approval
          const reservation = newApprovals[0];
          
          Alert.alert(
            '🎉 Reservation Approved!',
            `Your reservation at ${reservation.restaurantName} for ${reservation.reservationDate} at ${reservation.reservationTime} has been approved.\n\nYou can now proceed with payment.`,
            [
              {
                text: 'Later',
                style: 'cancel'
              },
              {
                text: 'Pay Now',
                onPress: () => {
                  // Navigation will be handled by the component
                  return { action: 'payment', reservationId: reservation.reservationID };
                }
              }
            ]
          );
          
          // Mark as notified
          const updatedNotified = [...notifiedIds, ...newApprovals.map(r => r.reservationID)];
          await AsyncStorage.setItem('notified_reservations', JSON.stringify(updatedNotified));
        }
      }
      
      // Update last check time
      await AsyncStorage.setItem('last_notification_check', currentTime.toString());
      
    } catch (error) {
      console.log('Error checking notifications:', error);
    }
  }

  /**
   * Clear notification history (for testing)
   */
  static async clearNotificationHistory() {
    await AsyncStorage.removeItem('notified_reservations');
    await AsyncStorage.removeItem('last_notification_check');
  }
}

export default InAppNotificationService;
