"""
Message Controller for handling customer-restaurant messaging
"""
import uuid
from datetime import datetime
from app.firebase import get_db
from app.utils.id_generator import IDGenerator

class MessageController:
    
    @staticmethod
    def send_message(data, customer_id):
        """
        Send a message from customer to restaurant
        """
        try:
            db = get_db()
            
            restaurant_id = data.get("restaurantID")
            restaurant_name = data.get("restaurantName")
            customer_name = data.get("customerName")
            message_text = data.get("message")
            
            if not all([restaurant_id, message_text]):
                raise ValueError("restaurantID and message are required")
            
            message_id = IDGenerator.generate('message')
            timestamp = datetime.utcnow().isoformat()
            
            message_data = {
                "messageID": message_id,
                "restaurantID": restaurant_id,
                "restaurantName": restaurant_name,
                "customerID": customer_id,
                "customerName": customer_name,
                "message": message_text,
                "sender": "customer",
                "timestamp": timestamp,
                "status": "unread"
            }
            
            # Save to Firebase under messages/{restaurantID}/{messageID}
            db.child("messages").child(restaurant_id).child(message_id).set(message_data)
            
            return {
                "success": True,
                "message": "Message sent successfully",
                "data": message_data
            }, 201
            
        except ValueError as e:
            return {"error": str(e)}, 400
        except Exception as e:
            print(f"[ERROR] Error sending message: {e}")
            import traceback
            traceback.print_exc()
            return {"error": "Internal server error"}, 500
    
    @staticmethod
    def get_messages_by_restaurant(restaurant_id):
        """
        Get all messages for a specific restaurant
        """
        try:
            db = get_db()
            
            messages_snapshot = db.child("messages").child(restaurant_id).get()
            
            if hasattr(messages_snapshot, 'val'):
                messages_data = messages_snapshot.val()
            elif isinstance(messages_snapshot, dict):
                messages_data = messages_snapshot
            else:
                messages_data = None
            
            if not messages_data:
                return {
                    "success": True,
                    "messages": []
                }, 200
            
            messages = []
            for msg_id, msg_data in messages_data.items():
                if isinstance(msg_data, dict):
                    msg_data["id"] = msg_id
                    messages.append(msg_data)
            
            # Sort by timestamp (newest first)
            messages.sort(key=lambda x: x.get("timestamp", ""), reverse=True)
            
            return {
                "success": True,
                "messages": messages
            }, 200
            
        except Exception as e:
            print(f"[ERROR] Error fetching messages: {e}")
            import traceback
            traceback.print_exc()
            return {"error": "Internal server error"}, 500
    
    @staticmethod
    def get_conversation(restaurant_id, customer_id):
        """
        Get conversation between a customer and restaurant
        """
        try:
            db = get_db()
            
            messages_snapshot = db.child("messages").child(restaurant_id).get()
            
            if hasattr(messages_snapshot, 'val'):
                messages_data = messages_snapshot.val()
            elif isinstance(messages_snapshot, dict):
                messages_data = messages_snapshot
            else:
                messages_data = None
            
            if not messages_data:
                return {
                    "success": True,
                    "messages": []
                }, 200
            
            # Filter messages for this customer
            conversation = []
            for msg_id, msg_data in messages_data.items():
                if isinstance(msg_data, dict) and msg_data.get("customerID") == customer_id:
                    msg_data["id"] = msg_id
                    conversation.append(msg_data)
            
            # Sort by timestamp (oldest first for chat display)
            conversation.sort(key=lambda x: x.get("timestamp", ""))
            
            return {
                "success": True,
                "messages": conversation
            }, 200
            
        except Exception as e:
            print(f"[ERROR] Error fetching conversation: {e}")
            import traceback
            traceback.print_exc()
            return {"error": "Internal server error"}, 500
    
    @staticmethod
    def reply_to_message(message_id, restaurant_id, reply_text):
        """
        Restaurant replies to a customer message
        """
        try:
            db = get_db()
            
            if not reply_text:
                raise ValueError("Reply text is required")
            
            # Create reply message
            reply_id = IDGenerator.generate('message')
            timestamp = datetime.utcnow().isoformat()
            
            # Get original message to get customer info
            original_msg_snapshot = db.child("messages").child(restaurant_id).child(message_id).get()
            original_msg = original_msg_snapshot.val() if hasattr(original_msg_snapshot, 'val') else original_msg_snapshot
            
            if not original_msg:
                raise ValueError("Original message not found")
            
            reply_data = {
                "messageID": reply_id,
                "restaurantID": restaurant_id,
                "restaurantName": original_msg.get("restaurantName"),
                "customerID": original_msg.get("customerID"),
                "customerName": original_msg.get("customerName"),
                "message": reply_text,
                "sender": "restaurant",
                "timestamp": timestamp,
                "status": "read",
                "replyTo": message_id
            }
            
            # Save reply
            db.child("messages").child(restaurant_id).child(reply_id).set(reply_data)
            
            # Mark original message as read (not replied, since we removed that status)
            db.child("messages").child(restaurant_id).child(message_id).update({
                "status": "read",
                "repliedAt": timestamp
            })
            
            return {
                "success": True,
                "message": "Reply sent successfully",
                "data": reply_data
            }, 200
            
        except ValueError as e:
            return {"error": str(e)}, 400
        except Exception as e:
            print(f"[ERROR] Error sending reply: {e}")
            import traceback
            traceback.print_exc()
            return {"error": "Internal server error"}, 500
    
    @staticmethod
    def mark_as_read(message_id, restaurant_id):
        """
        Mark a message as read - marks all messages in the conversation as read
        """
        try:
            db = get_db()
            
            print(f"[INFO] Marking message as read: {message_id} for restaurant: {restaurant_id}")
            
            # Get the message to find the customer ID
            msg_snapshot = db.child("messages").child(restaurant_id).child(message_id).get()
            msg_data = msg_snapshot.val() if hasattr(msg_snapshot, 'val') else msg_snapshot
            
            print(f"[INFO] Message data: {msg_data}")
            
            if not msg_data:
                print(f"[ERROR] Message not found: {message_id}")
                raise ValueError("Message not found")
            
            customer_id = msg_data.get("customerID")
            print(f"[INFO] Customer ID: {customer_id}")
            
            # Get all messages for this restaurant
            messages_snapshot = db.child("messages").child(restaurant_id).get()
            messages_data = messages_snapshot.val() if hasattr(messages_snapshot, 'val') else messages_snapshot
            
            updated_count = 0
            if messages_data:
                # Mark all unread messages from this customer as read
                for msg_id, msg in messages_data.items():
                    if isinstance(msg, dict) and msg.get("customerID") == customer_id and msg.get("status") == "unread" and msg.get("sender") == "customer":
                        print(f"[INFO] Updating message {msg_id} to read")
                        db.child("messages").child(restaurant_id).child(msg_id).update({
                            "status": "read"
                        })
                        updated_count += 1
            
            print(f"[INFO] Updated {updated_count} messages to read")
            
            return {
                "success": True,
                "message": f"Marked {updated_count} messages as read",
                "updated_count": updated_count
            }, 200
            
        except ValueError as e:
            print(f"[ERROR] ValueError: {e}")
            return {"error": str(e)}, 400
        except Exception as e:
            print(f"[ERROR] Error marking message as read: {e}")
            import traceback
            traceback.print_exc()
            return {"error": "Internal server error"}, 500
    
    @staticmethod
    def delete_message(message_id, restaurant_id):
        """
        Delete a message
        """
        try:
            db = get_db()
            
            db.child("messages").child(restaurant_id).child(message_id).delete()
            
            return {
                "success": True,
                "message": "Message deleted successfully"
            }, 200
            
        except Exception as e:
            print(f"[ERROR] Error deleting message: {e}")
            return {"error": "Internal server error"}, 500
