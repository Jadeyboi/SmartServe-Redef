# Staff Messaging Guide

## Overview
Staff members can now view and reply to customer messages through the Staff Messages page.

## Features

### For Staff:
- ✅ View all customer messages for their assigned restaurant
- ✅ Filter messages by status (All, Unread, Read)
- ✅ View full conversation history with each customer
- ✅ Reply to customer inquiries
- ✅ Automatic message status updates (unread → read)
- ✅ Real-time polling for new messages (every 5 seconds)

## How to Access

1. **Login as Staff**
   - Go to `/staff-login`
   - Enter your staff credentials
   - Make sure your account has a `restaurantID` assigned

2. **Navigate to Messages**
   - From Staff Home, click "Customer Messages"
   - Or go directly to `/staff/messages`

## Using the Messages Page

### Message List (Left Panel)
- Shows all customer conversations
- Badge indicates message status (Unread/Read)
- Click on any message to view full conversation

### Message Detail (Right Panel)
- Shows customer information (name, email, phone)
- Displays full conversation history
- Color-coded messages:
  - **Blue border**: Customer messages
  - **Green border**: Restaurant replies

### Replying to Messages
1. Select a message from the list
2. Type your reply in the text area
3. Click "Send Reply"
4. Reply is sent to the customer via Firebase

### Message Status
- **Unread**: New messages from customers
- **Read**: Messages that have been opened
- When you open an unread message, it automatically marks as read

## Technical Details

### API Endpoints Used
- `GET /messages/restaurant/{restaurantId}` - Fetch all messages
- `GET /messages/conversation/{restaurantId}/{customerId}` - Get conversation
- `PUT /messages/mark-read/{restaurantId}/{messageId}` - Mark as read
- `POST /messages/reply/{restaurantId}/{messageId}` - Send reply

### Data Flow
1. Staff opens messages page
2. System fetches messages for staff's restaurant
3. Messages are grouped by customer
4. Staff can view and reply to any conversation
5. Replies are stored in Firebase and visible to customers in mobile app

## Requirements

### Staff Account Setup
Staff must have:
- Valid staff account in the system
- `restaurantID` field populated
- Proper authentication token

### Restaurant Assignment
```javascript
// Staff user object should have:
{
  "restaurantID": "uuid-of-restaurant",
  "name": "Staff Name",
  "role": "staff"
}
```

## Troubleshooting

### "No restaurant assigned to your account"
- Contact admin to assign a restaurant to your staff account
- Check that `restaurantID` is set in your user profile

### Messages not loading
- Check that backend is running on `http://localhost:5050`
- Verify restaurant has messages in Firebase
- Check browser console for errors

### Can't send replies
- Ensure you're logged in as staff
- Check that message ID is valid
- Verify backend API is accessible

## Related Components
- **Owner Messages**: `/messages` - For restaurant owners
- **Mobile Messages**: Mobile app - For customers
- **Backend**: `MessageController.py` - Handles all message operations
