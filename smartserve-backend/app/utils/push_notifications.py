"""
Push Notification Utility using Firebase Cloud Messaging (FCM)
"""
from firebase_admin import messaging
from app.firebase import get_db

class PushNotificationService:
    """Service for sending push notifications via FCM"""
    
    @staticmethod
    def send_notification(user_id, title, body, data=None):
        """
        Send push notification to a specific user
        
        Args:
            user_id (str): User ID to send notification to
            title (str): Notification title
            body (str): Notification body text
            data (dict): Additional data payload (optional)
            
        Returns:
            dict: {'success': bool, 'message': str}
        """
        try:
            db = get_db()
            
            # Get user's FCM token from Firebase
            user_ref = db.child("users").child(user_id)
            user_data = user_ref.get()
            user_val = user_data.val() if hasattr(user_data, 'val') else user_data
            
            if not user_val:
                return {
                    'success': False,
                    'message': f'User {user_id} not found'
                }
            
            fcm_token = user_val.get('fcmToken')
            
            if not fcm_token:
                print(f"⚠️ No FCM token found for user {user_id}")
                return {
                    'success': False,
                    'message': 'User has no FCM token registered'
                }
            
            # Create notification message
            message = messaging.Message(
                notification=messaging.Notification(
                    title=title,
                    body=body,
                ),
                data=data or {},
                token=fcm_token,
            )
            
            # Send notification
            response = messaging.send(message)
            
            print(f"✅ Notification sent to user {user_id}: {response}")
            
            return {
                'success': True,
                'message': 'Notification sent successfully',
                'response': response
            }
            
        except Exception as e:
            print(f"❌ Error sending notification: {str(e)}")
            return {
                'success': False,
                'message': str(e)
            }
    
    @staticmethod
    def send_reservation_approved(customer_id, reservation_id, restaurant_name, reservation_date, reservation_time):
        """
        Send notification when reservation is approved
        
        Args:
            customer_id (str): Customer user ID
            reservation_id (str): Reservation ID
            restaurant_name (str): Name of restaurant
            reservation_date (str): Date of reservation
            reservation_time (str): Time of reservation
        """
        title = "🎉 Reservation Approved!"
        body = f"Your reservation at {restaurant_name} for {reservation_date} at {reservation_time} has been approved. You can now proceed with payment."
        
        data = {
            'type': 'reservation_approved',
            'reservationId': reservation_id,
            'restaurantName': restaurant_name,
            'reservationDate': reservation_date,
            'reservationTime': reservation_time,
            'action': 'open_payment'
        }
        
        return PushNotificationService.send_notification(
            customer_id,
            title,
            body,
            data
        )
    
    @staticmethod
    def send_reservation_rejected(customer_id, reservation_id, restaurant_name, reason=None):
        """
        Send notification when reservation is rejected
        
        Args:
            customer_id (str): Customer user ID
            reservation_id (str): Reservation ID
            restaurant_name (str): Name of restaurant
            reason (str): Reason for rejection (optional)
        """
        title = "❌ Reservation Declined"
        body = f"Unfortunately, your reservation at {restaurant_name} has been declined."
        
        if reason:
            body += f" Reason: {reason}"
        
        data = {
            'type': 'reservation_rejected',
            'reservationId': reservation_id,
            'restaurantName': restaurant_name,
            'reason': reason or ''
        }
        
        return PushNotificationService.send_notification(
            customer_id,
            title,
            body,
            data
        )
    
    @staticmethod
    def send_payment_reminder(customer_id, reservation_id, restaurant_name, hours_remaining):
        """
        Send reminder to complete payment
        
        Args:
            customer_id (str): Customer user ID
            reservation_id (str): Reservation ID
            restaurant_name (str): Name of restaurant
            hours_remaining (int): Hours until reservation expires
        """
        title = "⏰ Payment Reminder"
        body = f"Don't forget to complete payment for your reservation at {restaurant_name}. You have {hours_remaining} hours remaining."
        
        data = {
            'type': 'payment_reminder',
            'reservationId': reservation_id,
            'restaurantName': restaurant_name,
            'hoursRemaining': str(hours_remaining),
            'action': 'open_payment'
        }
        
        return PushNotificationService.send_notification(
            customer_id,
            title,
            body,
            data
        )
    
    @staticmethod
    def send_reservation_confirmed(customer_id, reservation_id, restaurant_name, reservation_date, reservation_time):
        """
        Send notification when payment is completed and reservation is confirmed
        
        Args:
            customer_id (str): Customer user ID
            reservation_id (str): Reservation ID
            restaurant_name (str): Name of restaurant
            reservation_date (str): Date of reservation
            reservation_time (str): Time of reservation
        """
        title = "✅ Reservation Confirmed!"
        body = f"Your reservation at {restaurant_name} for {reservation_date} at {reservation_time} is confirmed. See you soon!"
        
        data = {
            'type': 'reservation_confirmed',
            'reservationId': reservation_id,
            'restaurantName': restaurant_name,
            'reservationDate': reservation_date,
            'reservationTime': reservation_time,
            'action': 'view_reservation'
        }
        
        return PushNotificationService.send_notification(
            customer_id,
            title,
            body,
            data
        )
