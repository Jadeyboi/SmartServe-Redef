# Real-Time Messaging System Guide

## Overview
The messaging system connects customers (mobile app) with restaurants (web dashboard) using Firebase Realtime Database for instant communication.

## How It Works

### Mobile App (Customer Side)
1. **Starting a Conversation**
   - Customer navigates to a restaurant's details
   - Taps the message icon to start a conversation
   - Messages are sent through the backend API and stored in Firebase

2. **Real-Time Updates**
   - Messages are synced in real-time using Firebase listeners
   - Customer sees restaurant replies instantly
   - Conversation history is maintained per restaurant

3. **Message Flow**
   - Customer types message → Sent to backend API → Stored in Firebase
   - Firebase listener updates UI automatically
   - Messages are grouped by restaurant

### Web Dashboard (Restaurant Side)
1. **Viewing Messages**
   - Navigate to Messages page from restaurant dashboard
   - See all customer inquiries in real-time
   - Filter by: All, Unread, Read, Replied

2. **Message Details**
   - Click on a message to view full conversation
   - See customer name, email, phone (if available)
   - View message timestamp and status

3. **Replying to Customers**
   - Type reply in the text area
   - Click "Send Reply" button
   - Reply is sent through backend API
   - Customer receives reply instantly in mobile app

4. **Message Management**
   - Mark messages as read automatically when opened
   - Delete messages if needed
   - Messages update in real-time across all devices

## Firebase Structure

```
messages/
  └── {restaurantID}/
      └── {messageID}/
          ├── messageID: "uuid"
          ├── restaurantID: "restaurant-uuid"
          ├── restaurantName: "Restaurant Name"
          ├── customerID: "customer-uuid"
          ├── customerName: "Customer Name"
          ├── message: "Message text"
          ├── sender: "customer" | "restaurant"
          ├── timestamp: "ISO timestamp"
          ├── status: "unread" | "read" | "replied"
          └── replyTo: "message-id" (for replies)
```

## API Endpoints

### Send Message (Customer)
```
POST /messages/send
Authorization: Bearer {token}
Body: {
  restaurantID: string,
  restaurantName: string,
  customerName: string,
  message: string
}
```

### Get Restaurant Messages
```
GET /messages/restaurant/{restaurantID}
```

### Get Conversation
```
GET /messages/conversation/{restaurantID}/{customerID}
```

### Reply to Message
```
POST /messages/reply/{restaurantID}/{messageID}
Body: {
  reply: string
}
```

### Mark as Read
```
PUT /messages/mark-read/{restaurantID}/{messageID}
```

### Delete Message
```
DELETE /messages/delete/{restaurantID}/{messageID}
```

## Features

### Real-Time Synchronization
- Messages appear instantly without page refresh
- Both mobile and web use Firebase listeners
- Automatic UI updates when data changes

### Message Status Tracking
- **Unread**: New customer message not yet viewed
- **Read**: Restaurant has viewed the message
- **Replied**: Restaurant has sent a reply

### Conversation Grouping
- Messages are grouped by customer
- Latest message from each customer shown in inbox
- Full conversation history available when clicked

### User Experience
- Mobile: Smooth chat interface with auto-scroll
- Web: Inbox-style layout with message preview
- Both: Real-time updates without manual refresh

## Testing

1. **Mobile App**
   - Log in as a customer
   - Browse restaurants
   - Send a message to a restaurant
   - Wait for reply (appears automatically)

2. **Web Dashboard**
   - Log in as restaurant owner/staff
   - Navigate to Messages page
   - See the customer message appear
   - Reply to the message
   - Customer receives it instantly

## Troubleshooting

### Messages Not Appearing
- Check Firebase configuration in both apps
- Verify backend API is running
- Check browser/app console for errors
- Ensure restaurantID is correct

### Real-Time Updates Not Working
- Verify Firebase listeners are set up correctly
- Check network connection
- Ensure Firebase rules allow read/write access

### Authentication Issues
- Verify JWT token is valid
- Check token is included in API requests
- Ensure user is logged in

## Security

- Messages require authentication
- Customers can only send messages when logged in
- Restaurants can only view their own messages
- Firebase rules should restrict access appropriately

## Future Enhancements

- [ ] Push notifications for new messages
- [ ] Image/file attachments
- [ ] Message search functionality
- [ ] Typing indicators
- [ ] Read receipts
- [ ] Message templates for common replies
- [ ] Bulk message operations
