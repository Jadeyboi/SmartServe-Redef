import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  Mail,
  MailOpen,
  Reply,
  Trash2,
  ArrowLeft,
  Send,
  X,
  Clock,
  User,
  Phone,
  MessageSquare,
} from "lucide-react";
import { toast } from "sonner";
import api from "../utils/api";

function Messages() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [messages, setMessages] = useState([]);
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [replyText, setReplyText] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [filter, setFilter] = useState("all"); // all, unread, read
  const [restaurantId, setRestaurantId] = useState(null);
  const isUpdatingRef = useRef(false); // Track when we're updating to prevent polling override

  useEffect(() => {
    // First check URL parameter, then fall back to localStorage
    const urlRestaurantId = searchParams.get("restaurantId");
    const user = JSON.parse(localStorage.getItem("currentUser") || "{}");
    const staff = JSON.parse(localStorage.getItem("currentStaff") || "{}");
    const storedRestaurantId =
      urlRestaurantId ||
      user.restaurantID ||
      staff.restaurantID ||
      staff.RestaurantID ||
      localStorage.getItem("restaurantId") ||
      localStorage.getItem("restaurantID");

    if (storedRestaurantId) {
      setRestaurantId(storedRestaurantId);
    } else {
      toast.error("No restaurant selected");
      setLoading(false);
    }
  }, [searchParams]);

  const fetchMessages = async (restId) => {
    try {
      setLoading(true);
      
      // Fetch messages from backend API
      const response = await fetch(`http://localhost:5050/messages/restaurant/${restId}`);
      
      if (response.ok) {
        const data = await response.json();
        if (data.success && data.messages) {
          // Format messages
          const messagesArray = data.messages.map(msg => ({
            id: msg.messageID || msg.id,
            customerName: msg.customerName || "Unknown",
            customerEmail: msg.customerEmail || "",
            customerPhone: msg.customerPhone || "",
            subject: msg.sender === "customer" ? "Customer Inquiry" : "Restaurant Reply",
            message: msg.message,
            status: msg.status || "unread",
            timestamp: msg.timestamp,
            reply: msg.reply || null,
            repliedAt: msg.repliedAt,
            sender: msg.sender,
            customerID: msg.customerID
          }));
          
          // Group messages by customer conversation
          const conversations = {};
          messagesArray.forEach(msg => {
            if (!conversations[msg.customerID]) {
              conversations[msg.customerID] = [];
            }
            conversations[msg.customerID].push(msg);
          });
          
          // Get the latest message from each conversation
          const latestMessages = Object.values(conversations).map(conv => {
            const sorted = conv.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
            const latest = sorted[0];
            
            // Determine conversation status based on ALL customer messages
            // Only check customer messages for unread status
            const customerMessages = sorted.filter(m => m.sender === "customer");
            const hasUnread = customerMessages.some(m => m.status === "unread");
            
            let conversationStatus;
            if (hasUnread) {
              conversationStatus = "unread";
            } else {
              conversationStatus = "read";
            }
            
            console.log(`Conversation for ${latest.customerName}:`, {
              totalMessages: sorted.length,
              customerMessages: customerMessages.length,
              hasUnread,
              status: conversationStatus,
              statuses: customerMessages.map(m => m.status)
            });
            
            return {
              ...latest,
              status: conversationStatus,
              messageCount: sorted.length
            };
          });
          
          setMessages(latestMessages);
        } else {
          setMessages([]);
        }
      } else {
        throw new Error("Failed to fetch messages");
      }
    } catch (error) {
      console.error("Error fetching messages:", error);
      toast.error("Failed to load messages");
      setMessages([]);
    } finally {
      setLoading(false);
    }
  };

  // Poll for new messages every 5 seconds
  useEffect(() => {
    if (!restaurantId) return;

    fetchMessages(restaurantId); // Initial load

    const interval = setInterval(() => {
      // Skip polling if we're in the middle of updating
      if (!isUpdatingRef.current) {
        fetchMessages(restaurantId);
      }
    }, 5000); // Poll every 5 seconds

    return () => clearInterval(interval);
  }, [restaurantId]);

  const handleMessageClick = async (message) => {
    // Load full conversation for this customer
    try {
      const response = await fetch(`http://localhost:5050/messages/conversation/${restaurantId}/${message.customerID}`);
      if (response.ok) {
        const data = await response.json();
        if (data.success && data.messages) {
          // Format conversation messages
          const conversation = data.messages.map(msg => ({
            id: msg.messageID || msg.id,
            customerName: msg.customerName || "Unknown",
            message: msg.message,
            sender: msg.sender,
            timestamp: msg.timestamp,
            status: msg.status
          }));
          
          // Set selected message with full conversation
          setSelectedMessage({
            ...message,
            conversation: conversation
          });
        }
      }
    } catch (error) {
      console.error("Error loading conversation:", error);
      setSelectedMessage(message);
    }

    // Mark as read if unread
    if (message.status === "unread" && message.sender === "customer") {
      console.log("Marking message as read:", message.id, "Customer:", message.customerID);
      
      try {
        // Set flag to prevent polling from overriding
        isUpdatingRef.current = true;
        
        // Update local state immediately FIRST - mark all messages from this customer as read
        setMessages(prev => {
          const updated = prev.map(msg => 
            msg.customerID === message.customerID && msg.status === "unread" 
              ? { ...msg, status: "read" } 
              : msg
          );
          console.log("Updated messages:", updated.map(m => ({ id: m.id, status: m.status, customer: m.customerID })));
          return updated;
        });
        
        setSelectedMessage(prev => ({ ...prev, status: "read" }));
        
        // Switch to read tab immediately
        setFilter("read");
        console.log("Switched to read tab");
        
        // Then make the API call
        const response = await fetch(`http://localhost:5050/messages/mark-read/${restaurantId}/${message.id}`, {
          method: "PUT"
        });
        console.log("Mark-read API response:", response.status);
        
        // Wait a bit for Firebase to update, then allow polling again
        setTimeout(() => {
          isUpdatingRef.current = false;
          console.log("Polling resumed");
        }, 3000); // Increased to 3 seconds
      } catch (error) {
        console.error("Error marking as read:", error);
        isUpdatingRef.current = false;
      }
    } else if (message.status === "read") {
      console.log("Message already read, switching to read tab");
      // If already read, switch to read tab
      setFilter("read");
    }
  };

  const handleSendReply = async () => {
    if (!replyText.trim()) {
      toast.error("Please enter a reply");
      return;
    }

    try {
      setSending(true);
      
      // Send reply through backend API
      const response = await fetch(`http://localhost:5050/messages/reply/${restaurantId}/${selectedMessage.id}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ reply: replyText })
      });

      if (!response.ok) {
        throw new Error("Failed to send reply");
      }

      toast.success("Reply sent successfully!");
      
      // Reload conversation to show the new reply
      fetchMessages(restaurantId);
      
      setReplyText("");
    } catch (error) {
      console.error("Error sending reply:", error);
      toast.error("Failed to send reply");
    } finally {
      setSending(false);
    }
  };

  const handleDeleteMessage = async (messageId) => {
    if (!confirm("Are you sure you want to delete this message?")) {
      return;
    }

    try {
      await fetch(`http://localhost:5050/messages/delete/${restaurantId}/${messageId}`, {
        method: "DELETE"
      });
      
      toast.success("Message deleted");

      if (selectedMessage?.id === messageId) {
        setSelectedMessage(null);
      }
      
      // The real-time listener will update the UI automatically
    } catch (error) {
      console.error("Error deleting message:", error);
      toast.error("Failed to delete message");
    }
  };

  const filteredMessages = messages.filter((msg) => {
    if (filter === "all") return true;
    return msg.status === filter;
  });

  const formatDate = (timestamp) => {
    if (!timestamp) return "";
    const date = new Date(timestamp);
    return date.toLocaleString();
  };

  const getStatusBadge = (status) => {
    const badges = {
      unread: "bg-blue-100 text-blue-800",
      read: "bg-gray-100 text-gray-800",
    };
    return badges[status] || badges.read;
  };

  return (
    <div className="min-h-screen restaurant-bg">
      {/* Header */}
      <div className="glass-effect shadow-lg border-b border-white/20">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate(-1)}
                className="p-3 hover:bg-white/50 rounded-xl transition-all duration-200"
              >
                <ArrowLeft className="w-6 h-6 text-gray-600" />
              </button>
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-red-600 via-red-700 to-red-800 bg-clip-text text-transparent">
                  Messages
                </h1>
                <p className="text-gray-600">Manage inquiries from customers</p>
              </div>
            </div>

            {/* Filter Tabs */}
            <div className="flex space-x-2">
              {["all", "unread", "read"].map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    filter === f
                      ? "bg-red-600 text-white"
                      : "bg-white/50 text-gray-700 hover:bg-white/70"
                  }`}
                >
                  {f.charAt(0).toUpperCase() + f.slice(1)}
                  {f !== "all" && (
                    <span className="ml-2 px-2 py-0.5 rounded-full bg-white/20 text-xs">
                      {messages.filter((m) => m.status === f).length}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Messages List */}
          <div className="lg:col-span-1 space-y-3">
            <div className="card p-4">
              <h2 className="text-lg font-semibold mb-4 flex items-center">
                <Mail className="w-5 h-5 mr-2 text-red-600" />
                Inbox ({filteredMessages.length})
              </h2>

              {loading ? (
                <div className="text-center py-8">
                  <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-red-600 border-t-transparent"></div>
                </div>
              ) : filteredMessages.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <Mail className="w-12 h-12 mx-auto mb-3 text-gray-400" />
                  <p>No messages found</p>
                </div>
              ) : (
                <div className="space-y-2 max-h-[calc(100vh-300px)] overflow-y-auto">
                  {filteredMessages.map((message) => (
                    <div
                      key={message.id}
                      onClick={() => handleMessageClick(message)}
                      className={`p-3 rounded-lg cursor-pointer transition-all ${
                        selectedMessage?.id === message.id
                          ? "bg-red-50 border-2 border-red-600"
                          : "bg-gray-50 hover:bg-gray-100"
                      }`}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          {message.status === "unread" ? (
                            <Mail className="w-4 h-4 text-blue-600" />
                          ) : (
                            <MailOpen className="w-4 h-4 text-gray-400" />
                          )}
                          <span
                            className={`font-semibold text-sm ${
                              message.status === "unread"
                                ? "text-gray-900"
                                : "text-gray-600"
                            }`}
                          >
                            {message.customerName}
                          </span>
                        </div>
                        <span
                          className={`text-xs px-2 py-1 rounded-full ${getStatusBadge(
                            message.status
                          )}`}
                        >
                          {message.status}
                        </span>
                      </div>
                      <p className="text-sm font-medium text-gray-700 mb-1">
                        {message.subject}
                      </p>
                      <p className="text-xs text-gray-500 line-clamp-2">
                        {message.message}
                      </p>
                      <div className="flex items-center text-xs text-gray-400 mt-2">
                        <Clock className="w-3 h-3 mr-1" />
                        {formatDate(message.timestamp)}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Message Detail */}
          <div className="lg:col-span-2">
            {selectedMessage ? (
              <div className="card p-6">
                {/* Message Header */}
                <div className="flex items-start justify-between mb-6 pb-4 border-b">
                  <div className="flex-1">
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">
                      {selectedMessage.subject}
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
                      <div className="flex items-center text-gray-600">
                        <User className="w-4 h-4 mr-2" />
                        {selectedMessage.customerName}
                      </div>
                      <div className="flex items-center text-gray-600">
                        <Mail className="w-4 h-4 mr-2" />
                        {selectedMessage.customerEmail}
                      </div>
                      {selectedMessage.customerPhone && (
                        <div className="flex items-center text-gray-600">
                          <Phone className="w-4 h-4 mr-2" />
                          {selectedMessage.customerPhone}
                        </div>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={() => handleDeleteMessage(selectedMessage.id)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>

                {/* Conversation History */}
                <div className="mb-6">
                  <h3 className="text-sm font-semibold text-gray-700 mb-3">Conversation</h3>
                  <div className="space-y-3 max-h-96 overflow-y-auto">
                    {selectedMessage.conversation && selectedMessage.conversation.length > 0 ? (
                      selectedMessage.conversation.map((msg, index) => (
                        <div
                          key={index}
                          className={`p-4 rounded-lg ${
                            msg.sender === "customer"
                              ? "bg-gray-50 border-l-4 border-blue-500"
                              : "bg-green-50 border-l-4 border-green-500"
                          }`}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-sm font-semibold text-gray-700">
                              {msg.sender === "customer" ? msg.customerName : "Restaurant"}
                            </span>
                            <span className="text-xs text-gray-500">
                              {formatDate(msg.timestamp)}
                            </span>
                          </div>
                          <p className="text-gray-800 whitespace-pre-wrap">{msg.message}</p>
                        </div>
                      ))
                    ) : (
                      <div className="bg-gray-50 p-4 rounded-lg">
                        <div className="flex items-center text-xs text-gray-500 mb-2">
                          <Clock className="w-4 h-4 mr-1" />
                          {formatDate(selectedMessage.timestamp)}
                        </div>
                        <p className="text-gray-800 whitespace-pre-wrap">
                          {selectedMessage.message}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Reply Section */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Send Reply
                  </label>
                  <textarea
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    rows="4"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                    placeholder="Type your reply here..."
                  ></textarea>
                  <button
                    onClick={handleSendReply}
                    disabled={sending || !replyText.trim()}
                    className="mt-3 flex items-center px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    {sending ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                        Sending...
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4 mr-2" />
                        Send Reply
                      </>
                    )}
                  </button>
                </div>
              </div>
            ) : (
              <div className="card p-12 text-center">
                <MessageSquare className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-600 mb-2">
                  No message selected
                </h3>
                <p className="text-gray-500">
                  Select a message from the inbox to view details
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Messages;
