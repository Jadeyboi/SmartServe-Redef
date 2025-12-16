# Push Notifications System

## Overview
The system now sends push notifications to customers for important reservation events using Firebase Cloud Messaging (FCM).

## Notification Events

### 1. Reservation Approved ✅
**Trigger**: Restaurant accepts a pending reservation

**Notification**:
- **Title**: "🎉 Reservation Approved!"
- **Body**: "Your reservation at [Restaurant] for [Date] at [Time] has been approved. You can now proceed with payment."
- **Action**: Opens payment screen

**When**: Immediately when restaurant staff clicks "Accept" on a pending reservation

---

### 2. Reservation Rejected ❌
**Trigger**: Restaurant rejects a pending reservation

**Notification**:
- **Title**: "❌ Reservation Declined"
- **Body**: "Unfortunately, your reservation at [Restaurant] has been declined."
- **Action**: Opens reservations list

**When**: Immediately when restaurant staff clicks "Reject" on a pending reservation

---

### 3. Payment Reminder ⏰
**Trigger**: Scheduled reminder for pending payments

**Notification**:
- **Title**: "⏰ Payment Reminder"
- **Body**: "Don't forget to complete payment for your reservation at [Restaurant]. You have [X] hours remaining."
- **Action**: Opens payment screen

**When**: Can be scheduled (e.g., 24 hours before reservation expires)

---

### 4. Reservation Confirmed ✅
**Trigger**: Customer completes payment

**Notification**:
- **Title**: "✅ Reservation Confirmed!"
- **Body**: "Your reservation at [Restaurant] for [Date] at [Time] is confirmed. See you soon!"
- **Action**: Opens reservation details

**When**: Immediately after successful payment

---

## Implementation

### Backend (`smartserve-backend`)

#### 1. Push Notification Service
**File**: `app/utils/push_notifications.py`

```python
from app.utils.push_notifications import PushNotificationService

# Send approval notification
PushNotificationService.send_reservation_approved(
    customer_id="user123",
    reservation_id="RES-20251210-0001",
    restaurant_name="Awesome Restaurant",
    reservation_date="2025-12-15",
    reservation_time="19:00"
)
```

#### 2. Integrated Endpoints

**Accept Reservation** (`/reservations/<id>/accept`)
```python
@reservation_bp.route("/<reservation_id>/accept", methods=["PUT"])
def accept_reservation(reservation_id):
    # ... update status to pending_payment
    # Send notification
    PushNotificationService.send_reservation_approved(...)
```

**Reject Reservation** (`/reservations/<id>/reject`)
```python
@reservation_bp.route("/<reservation_id>/reject", methods=["PUT"])
def reject_reservation(reservation_id):
    # ... update status to rejected
    # Send notification
    PushNotificationService.send_reservation_rejected(...)
```

---

### Mobile App (`smartserve-mobile-v2`)

#### 1. FCM Token Registration
The mobile app needs to register the FCM token with Firebase:

```javascript
// In App.js or user login
import * as Notifications from 'expo-notifications';
import { getToken } from 'firebase/messaging';

// Request permission
const { status } = await Notifications.requestPermissionsAsync();

// Get FCM token
const token = await getToken(messaging);

// Save to Firebase
await firebase.database()
  .ref(`users/${userId}`)
  .update({ fcmToken: token });
```

#### 2. Notification Handler
```javascript
// Listen for notifications
Notifications.addNotificationReceivedListener(notification => {
  const { type, reservationId, action } = notification.request.content.data;
  
  if (type === 'reservation_approved' && action === 'open_payment') {
    navigation.navigate('Payment', { reservationId });
  }
});
```

---

## Setup Requirements

### 1. Firebase Configuration
- Firebase Cloud Messaging must be enabled in Firebase Console
- Service account credentials must be configured
- APNs certificate (for iOS) must be uploaded

### 2. User FCM Token
Users must have an `fcmToken` field in Firebase:
```json
{
  "users": {
    "user123": {
      "email": "customer@example.com",
      "fcmToken": "ExponentPushToken[xxxxxxxxxxxxxx]",
      ...
    }
  }
}
```

### 3. Mobile App Permissions
- Notification permissions must be granted by user
- Background notification handling must be configured

---

## Notification Data Payload

Each notification includes a data payload for app navigation:

### Reservation Approved
```json
{
  "type": "reservation_approved",
  "reservationId": "RES-20251210-0001",
  "restaurantName": "Awesome Restaurant",
  "reservationDate": "2025-12-15",
  "reservationTime": "19:00",
  "action": "open_payment"
}
```

### Reservation Rejected
```json
{
  "type": "reservation_rejected",
  "reservationId": "RES-20251210-0001",
  "restaurantName": "Awesome Restaurant",
  "reason": "Fully booked"
}
```

---

## Testing

### 1. Test Notification Sending
```python
# In Python console or test script
from app.utils.push_notifications import PushNotificationService

result = PushNotificationService.send_notification(
    user_id="test_user_id",
    title="Test Notification",
    body="This is a test",
    data={"test": "data"}
)

print(result)
```

### 2. Check Logs
Backend logs will show notification results:
```
✅ Notification sent to user user123: projects/...
📱 Push notification result: {'success': True, 'message': 'Notification sent successfully'}
```

### 3. Verify on Mobile
- Accept a reservation from admin dashboard
- Check mobile device for notification
- Tap notification to verify navigation

---

## Troubleshooting

### No Notification Received

**Check 1**: User has FCM token
```python
# In Firebase console or backend
db.child("users").child(user_id).get()
# Should have 'fcmToken' field
```

**Check 2**: Notification permissions granted
```javascript
// In mobile app
const { status } = await Notifications.getPermissionsAsync();
console.log('Permission status:', status);
```

**Check 3**: Backend logs
```
⚠️ No FCM token found for user user123
```

**Check 4**: Firebase Cloud Messaging enabled
- Go to Firebase Console
- Project Settings → Cloud Messaging
- Verify API is enabled

---

## Future Enhancements

1. **Scheduled Reminders**: Cron job for payment reminders
2. **Arrival Notifications**: Notify restaurant when customer is nearby
3. **Order Ready**: Notify customer when pre-order is ready
4. **Table Ready**: Notify customer when table is available
5. **Promotional**: Send special offers and promotions
6. **Multi-language**: Support notifications in different languages

---

## Files Modified

1. `smartserve-backend/app/utils/push_notifications.py` - New notification service
2. `smartserve-backend/app/routes/Reservations.py` - Added notifications to accept/reject endpoints

## Files to Create (Mobile App)

1. `smartserve-mobile-v2/utils/notifications.js` - FCM token management
2. `smartserve-mobile-v2/App.js` - Notification listener setup

---

## Security Notes

- FCM tokens are sensitive and should be stored securely
- Notification data should not contain sensitive information
- Always validate user permissions before sending notifications
- Rate limit notification sending to prevent spam
