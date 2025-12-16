# Notification Badge Counter

## Overview
Added a red badge counter on the notification bell icon that shows the number of unread notifications.

## Features

### Badge Display
- **Red circle** with white text
- Shows number of unread notifications
- Displays "9+" if more than 9 unread
- Only visible when count > 0
- Positioned at top-right of bell icon

### Counting Logic
Counts notifications that are newer than last read time:
- ✅ Approved reservations (pending_payment)
- ✅ Confirmed reservations
- ✅ Rejected reservations

### Mark as Read
- Automatically marks all as read when user opens Notifications page
- Saves timestamp in AsyncStorage
- Badge updates when returning to dashboard

## User Experience

### Scenario 1: New Approval
```
1. Restaurant approves reservation
2. Dashboard shows 🔔 with red "1" badge
3. User taps bell
4. Opens Notifications page
5. Returns to dashboard
6. Badge is gone (marked as read)
```

### Scenario 2: Multiple Notifications
```
1. 3 reservations approved
2. Dashboard shows 🔔 with red "3" badge
3. User taps bell
4. Sees all 3 notifications
5. Returns to dashboard
6. Badge is gone
```

### Scenario 3: Many Notifications
```
1. 15 notifications pending
2. Dashboard shows 🔔 with red "9+" badge
3. User taps bell
4. Sees all 15 notifications
5. Returns to dashboard
6. Badge is gone
```

## Implementation

### Files Modified
1. **`screens/DashboardScreen.js`**
   - Added `unreadCount` state
   - Added `checkUnreadNotifications()` function
   - Added badge UI component
   - Added navigation listener to update count

2. **`screens/NotificationsScreen.js`**
   - Added `markAsRead()` function
   - Saves timestamp when page opens

### Data Storage
Uses AsyncStorage to track:
- `notifications_last_read`: ISO timestamp of last read

### Badge Styles
```javascript
notificationBadge: {
  position: 'absolute',
  top: 0,
  right: 0,
  backgroundColor: '#FF3B30',  // iOS red
  borderRadius: 10,
  minWidth: 20,
  height: 20,
  borderWidth: 2,
  borderColor: '#DC143C',  // Matches header
}
```

## How It Works

### 1. Check Unread Count
```javascript
// On dashboard load and focus
checkUnreadNotifications() {
  // Get last read timestamp
  const lastRead = await AsyncStorage.getItem('notifications_last_read');
  
  // Count notifications newer than lastRead
  // - pending_payment (approved)
  // - confirmed
  // - rejected
  
  setUnreadCount(count);
}
```

### 2. Display Badge
```javascript
{unreadCount > 0 && (
  <View style={styles.notificationBadge}>
    <Text style={styles.notificationBadgeText}>
      {unreadCount > 9 ? '9+' : unreadCount}
    </Text>
  </View>
)}
```

### 3. Mark as Read
```javascript
// When Notifications page opens
markAsRead() {
  const now = new Date().toISOString();
  await AsyncStorage.setItem('notifications_last_read', now);
}
```

### 4. Update Badge
```javascript
// Dashboard listens for navigation focus
navigation.addListener('focus', () => {
  checkUnreadNotifications();  // Updates badge
});
```

## Visual Design

### Badge Appearance
- **Color**: Bright red (#FF3B30)
- **Position**: Top-right corner of bell
- **Size**: 20x20px minimum
- **Border**: 2px white border
- **Text**: Bold, white, 11px

### States
| Unread Count | Display |
|--------------|---------|
| 0 | No badge |
| 1-9 | Shows number |
| 10+ | Shows "9+" |

## Testing

### Test Badge Count
1. Create 3 reservations
2. Admin approves all 3
3. Open mobile app dashboard
4. Should see 🔔 with red "3"

### Test Mark as Read
1. Dashboard shows badge with count
2. Tap notification bell
3. Opens Notifications page
4. Press back to dashboard
5. Badge should be gone

### Test Multiple Sessions
1. Get 2 new notifications
2. Open Notifications page (marks as read)
3. Close app
4. Get 1 more notification
5. Open app
6. Should show badge with "1" (not 3)

## Advantages

✅ **Visual Indicator**: Clear at-a-glance notification count  
✅ **Persistent**: Survives app restarts  
✅ **Accurate**: Only counts truly unread notifications  
✅ **User-Friendly**: Automatically marks as read  
✅ **Performance**: Lightweight AsyncStorage usage  
✅ **iOS-Style**: Follows iOS design patterns  

## Future Enhancements

1. **Separate Counts**: Different badges for different types
2. **Vibration**: Vibrate when new notification arrives
3. **Animation**: Pulse animation on new notification
4. **Sound**: Optional notification sound
5. **Settings**: Allow users to disable badge

## Current Status

✅ **Badge Counter**: Fully implemented  
✅ **Mark as Read**: Working  
✅ **Auto-Update**: Updates on navigation  
✅ **Visual Design**: Polished  
✅ **Performance**: Optimized  

## Notes

- Badge updates every time dashboard gains focus
- Uses ISO timestamps for accurate comparison
- Handles timezone differences correctly
- Works offline with cached data
- No server-side changes needed
