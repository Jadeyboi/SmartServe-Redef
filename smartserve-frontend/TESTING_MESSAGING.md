# Testing the Real-Time Messaging System

## Prerequisites
1. Backend server running on `http://localhost:5050`
2. Mobile app running (Android emulator or device)
3. Web dashboard open in browser
4. Firebase configured and accessible

## Test Scenario: Customer Messages Restaurant

### Step 1: Setup
1. **Start Backend**
   ```bash
   cd smartserve-backend
   python main.py
   ```
   - Verify server is running on port 5050

2. **Start Mobile App**
   ```bash
   cd smartserve-mobile
   npm start
   ```
   - Open in Android emulator or scan QR code

3. **Open Web Dashboard**
   - Navigate to `http://localhost:5173` (or your frontend port)
   - Log in as restaurant owner

### Step 2: Mobile App - Send Message

1. **Log in as Customer**
   - Open mobile app
   - Log in with customer credentials
   - Or register a new customer account

2. **Browse Restaurants**
   - Navigate to Home/Search
   - Find "Pizza Palace" or any restaurant

3. **Open Restaurant Details**
   - Tap on a restaurant card
   - View restaurant details page

4. **Send Message**
   - Tap the "Message" button (chat bubble icon)
   - Type a message: "Hi, do you have vegetarian options?"
   - Tap send button
   - ✅ Message should send successfully

5. **Verify Message Sent**
   - Message appears in chat with timestamp
   - Message shows on right side (user bubble)
   - Input field clears after sending

### Step 3: Web Dashboard - Receive & Reply

1. **Navigate to Messages**
   - In web dashboard, click "Messages" in sidebar
   - Or navigate to Messages page

2. **Verify Message Received**
   - ✅ New message appears in inbox automatically (no refresh needed)
   - Message shows "unread" status
   - Customer name displayed
   - Message preview visible
   - Timestamp shown

3. **Open Message**
   - Click on the message in inbox
   - ✅ Message details appear on right side
   - Full message text visible
   - Customer information displayed
   - Status changes to "read" automatically

4. **Send Reply**
   - Type reply: "Yes, we have several vegetarian options! Check our menu."
   - Click "Send Reply" button
   - ✅ Reply sent successfully
   - Toast notification appears
   - Message status changes to "replied"

### Step 4: Mobile App - Receive Reply

1. **Check Mobile App**
   - ✅ Reply appears automatically in chat (no refresh needed)
   - Reply shows on left side (restaurant bubble)
   - Timestamp displayed
   - Chat auto-scrolls to new message

2. **Continue Conversation**
   - Send another message: "Great! Can I make a reservation?"
   - ✅ Message appears in web dashboard instantly
   - Reply from web: "Of course! Use the reservation feature in the app."
   - ✅ Reply appears in mobile app instantly

### Step 5: Verify Real-Time Sync

1. **Open Multiple Devices**
   - Open web dashboard in two browser tabs
   - Keep mobile app open

2. **Send Message from Mobile**
   - Type and send a message
   - ✅ Message appears in BOTH web dashboard tabs simultaneously
   - No page refresh needed

3. **Reply from Web**
   - Reply from one web dashboard tab
   - ✅ Reply appears in:
     - Mobile app instantly
     - Other web dashboard tab instantly

## Expected Results

### ✅ Success Criteria

1. **Message Sending**
   - Messages send without errors
   - No duplicate messages
   - Timestamps are accurate
   - Messages appear immediately

2. **Real-Time Updates**
   - No manual refresh needed
   - Updates appear within 1-2 seconds
   - All connected devices update simultaneously

3. **Message Status**
   - Unread → Read → Replied flow works
   - Status updates automatically
   - Visual indicators correct

4. **User Experience**
   - Smooth animations
   - No lag or freezing
   - Error messages clear
   - Loading states appropriate

5. **Data Persistence**
   - Messages saved in Firebase
   - Conversation history maintained
   - Messages survive app restart

## Troubleshooting

### Messages Not Appearing

**Problem**: Message sent but doesn't appear in web dashboard

**Solutions**:
1. Check backend console for errors
2. Verify Firebase connection
3. Check browser console for errors
4. Ensure restaurantID is correct
5. Verify Firebase rules allow read/write

**Check**:
```bash
# Backend logs
python main.py
# Look for POST /messages/send

# Browser console
# Look for Firebase connection errors
```

### Real-Time Updates Not Working

**Problem**: Messages don't appear automatically

**Solutions**:
1. Check Firebase listener is set up
2. Verify network connection
3. Check Firebase database rules
4. Ensure Firebase SDK initialized correctly

**Verify Firebase Connection**:
```javascript
// In browser console
console.log(database);
// Should show Firebase database instance
```

### Authentication Errors

**Problem**: "Please log in" or 401 errors

**Solutions**:
1. Verify JWT token in AsyncStorage (mobile)
2. Check token expiration
3. Re-login if needed
4. Verify Authorization header

**Check Token**:
```javascript
// Mobile app
AsyncStorage.getItem("access_token").then(console.log);

// Should show JWT token
```

### Backend Not Receiving Messages

**Problem**: POST request fails

**Solutions**:
1. Verify backend is running
2. Check correct URL (10.0.2.2:5050 for Android emulator)
3. Verify CORS settings
4. Check request body format

**Test Backend**:
```bash
# Test endpoint directly
curl -X GET http://localhost:5050/messages/restaurant/RESTAURANT_ID
```

## Advanced Testing

### Load Testing
1. Send multiple messages rapidly
2. Verify all messages delivered
3. Check for race conditions
4. Monitor Firebase usage

### Edge Cases
1. **Long Messages**: Send very long text
2. **Special Characters**: Test emojis, symbols
3. **Rapid Sending**: Send messages quickly
4. **Network Issues**: Test with poor connection
5. **Multiple Customers**: Multiple customers message same restaurant

### Performance Testing
1. **Response Time**: Measure message delivery time
2. **Firebase Reads**: Monitor database reads
3. **Memory Usage**: Check for memory leaks
4. **Battery Impact**: Monitor mobile battery usage

## Test Data

### Sample Messages

**Customer Messages**:
- "Do you have vegetarian options?"
- "What are your operating hours?"
- "Can I make a reservation for 6 people?"
- "Do you offer delivery?"
- "Is parking available?"

**Restaurant Replies**:
- "Yes, we have several vegetarian dishes!"
- "We're open 9 AM to 9 PM daily."
- "Absolutely! Please use our reservation feature."
- "We currently offer dine-in only."
- "Yes, free parking is available."

## Success Checklist

- [ ] Backend server running
- [ ] Mobile app connected
- [ ] Web dashboard open
- [ ] Customer can send messages
- [ ] Messages appear in web dashboard
- [ ] Restaurant can reply
- [ ] Replies appear in mobile app
- [ ] Real-time updates working
- [ ] No errors in console
- [ ] Message status updates correctly
- [ ] Conversation history maintained
- [ ] Multiple devices sync properly
- [ ] Firebase data structure correct
- [ ] Authentication working
- [ ] Error handling appropriate

## Firebase Data Verification

### Check Firebase Console
1. Go to Firebase Console
2. Navigate to Realtime Database
3. Look for `messages/{restaurantID}/`
4. Verify message structure:
   ```json
   {
     "messageID": "uuid",
     "restaurantID": "restaurant-uuid",
     "restaurantName": "Restaurant Name",
     "customerID": "customer-uuid",
     "customerName": "Customer Name",
     "message": "Message text",
     "sender": "customer",
     "timestamp": "2025-12-03T...",
     "status": "unread"
   }
   ```

## Reporting Issues

If you encounter issues, collect:
1. Backend console logs
2. Browser console errors
3. Mobile app logs
4. Firebase database screenshot
5. Network request details
6. Steps to reproduce

## Next Steps

After successful testing:
1. Test with multiple restaurants
2. Test with multiple customers
3. Test conversation history
4. Test message deletion
5. Test with real devices (not just emulator)
6. Performance optimization if needed
7. Add push notifications (future enhancement)

---

**Happy Testing! 🎉**

The messaging system should provide instant, reliable communication between customers and restaurants!
