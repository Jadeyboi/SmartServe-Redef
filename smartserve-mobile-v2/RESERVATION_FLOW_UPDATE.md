# Reservation Flow Update

## Overview
Updated the reservation flow to require restaurant approval before payment.

## New Reservation Flow

### 1. Customer Submits Reservation
- Customer fills out reservation details
- Selects date, time, and number of guests
- Can pre-order menu items (optional)
- Clicks "Submit Reservation Request"

### 2. Pending Approval Status
- Reservation is created with status: `pending`
- Customer sees notification:
  ```
  ✅ Reservation Submitted!
  
  Your reservation request has been sent to [Restaurant Name].
  
  ⏳ Status: Pending Approval
  
  The restaurant will review your reservation. Once approved, 
  you'll be able to make payment to confirm your booking.
  
  Estimated Total: ₱XXX.XX
  ```

### 3. Restaurant Reviews
- Restaurant staff/manager sees pending reservation in admin dashboard
- Can approve or reject the reservation
- If approved → Status changes to `payment` (pending payment)
- If rejected → Status changes to `rejected`

### 4. Customer Makes Payment
- Once approved, customer can see "Pay Now" button
- Customer completes payment via PayMongo
- After successful payment → Status changes to `confirmed`

### 5. Confirmed Reservation
- Customer can now share location for tracking
- Restaurant can see customer's ETA
- Reservation is active

## Changes Made

### Mobile App (`ReservationBookingScreen.js`)

#### 1. Added Approval Notice Box
```javascript
<View style={styles.approvalNotice}>
  <Text style={styles.approvalNoticeIcon}>ℹ️</Text>
  <View style={styles.approvalNoticeContent}>
    <Text style={styles.approvalNoticeTitle}>Reservation Process</Text>
    <Text style={styles.approvalNoticeText}>
      1. Submit your reservation request
      2. Wait for restaurant approval
      3. Make payment once approved
      4. Your reservation is confirmed!
    </Text>
  </View>
</View>
```

#### 2. Updated Submit Button Text
- **Before**: "Confirm Reservation"
- **After**: "Submit Reservation Request"

#### 3. Updated Success Alert
- **Before**: Immediately offered "Pay Now" option
- **After**: Shows pending approval message with clear explanation

### Reservation Statuses

| Status | Icon | Description | Customer Action |
|--------|------|-------------|-----------------|
| `pending` | ⏳ | Waiting for restaurant approval | Wait |
| `payment` | 💳 | Approved, pending payment | Pay Now |
| `confirmed` | ✅ | Payment completed | Share Location |
| `rejected` | ❌ | Restaurant declined | None |
| `cancelled` | 🚫 | Cancelled by customer/restaurant | None |

## User Experience Improvements

### Before
1. Customer creates reservation
2. Immediately prompted to pay
3. Confusing if restaurant can't accommodate

### After
1. Customer submits reservation request
2. Clear message about approval process
3. Only pay after restaurant confirms availability
4. Better communication and expectations

## Benefits

1. **Better Communication**: Customers know they need to wait for approval
2. **Reduced Confusion**: No immediate payment pressure
3. **Restaurant Control**: Can review and approve based on availability
4. **Fewer Cancellations**: Restaurant confirms before payment
5. **Improved Trust**: Transparent process builds confidence

## Testing Checklist

- [ ] Create new reservation
- [ ] Verify "pending" status shows in reservations list
- [ ] Verify approval notice appears in booking screen
- [ ] Verify success message mentions approval
- [ ] Restaurant approves reservation
- [ ] Verify "Pay Now" button appears after approval
- [ ] Complete payment
- [ ] Verify status changes to "confirmed"
- [ ] Verify location sharing becomes available

## Files Modified

1. `smartserve-mobile-v2/screens/ReservationBookingScreen.js`
   - Added approval notice component
   - Updated submit button text
   - Modified success alert message
   - Added new styles for approval notice

2. `smartserve-mobile-v2/screens/ReservationScreen.js`
   - Already had proper status handling
   - Shows pending status correctly
   - Payment button only appears for approved reservations

## Next Steps

1. Test the complete flow end-to-end
2. Add push notifications for approval status changes
3. Add email notifications for reservation updates
4. Consider adding estimated approval time
