import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
  Animated
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL } from '../config';

export default function MessageScreen({ navigation, route }) {
  const { restaurantId, restaurantName } = route.params;
  const insets = useSafeAreaInsets();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [customerID, setCustomerID] = useState(null);
  const [customerName, setCustomerName] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const flatListRef = useRef(null);
  const [fadeAnim] = useState(new Animated.Value(0));

  useEffect(() => {
    loadUserData();
    loadMessages();
    
    // Fade in animation
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
    
    // Poll for new messages every 3 seconds
    const interval = setInterval(() => {
      loadMessages(false);
    }, 3000);
    
    // Cleanup interval on unmount
    return () => clearInterval(interval);
  }, []);

  const loadUserData = async () => {
    try {
      const user = JSON.parse(await AsyncStorage.getItem('user'));
      if (user) {
        setCustomerID(user.patronID || user.patron_id || user.id || user.userID);
        setCustomerName(user.firstname || user.name || user.customerName || 'Customer');
      }
    } catch (error) {
      console.error('Error loading user data:', error);
    }
  };

  const loadMessages = async (showLoader = true) => {
    if (showLoader) {
      setLoading(true);
    }

    try {
      const user = JSON.parse(await AsyncStorage.getItem('user'));
      const customerId = user?.patronID || user?.patron_id || user?.id || user?.userID;
      
      if (!user || !customerId) {
        console.log('Cannot load messages - no customer ID');
        setLoading(false);
        return;
      }

      const url = `${API_BASE_URL}/messages/conversation/${restaurantId}/${customerId}`;
      console.log('Loading messages from:', url);
      
      const response = await fetch(url);
      
      if (response.ok) {
        const data = await response.json();
        console.log('Messages response:', data);
        
        if (data.success && data.messages) {
          const formattedMessages = data.messages.map(msg => ({
            id: msg.messageID || msg.id || Date.now().toString(),
            text: msg.message,
            sender: msg.sender === 'customer' ? 'user' : 'restaurant',
            timestamp: new Date(msg.timestamp).getTime()
          }));
          
          // Sort messages by timestamp (oldest first)
          formattedMessages.sort((a, b) => a.timestamp - b.timestamp);
          
          console.log(`Loaded ${formattedMessages.length} messages`);
          setMessages(formattedMessages);
          
          // Scroll to bottom after loading messages
          setTimeout(() => {
            flatListRef.current?.scrollToEnd({ animated: true });
          }, 100);
        } else {
          console.log('No messages in response');
          setMessages([]);
        }
      } else {
        console.error('Failed to load messages, status:', response.status);
      }
    } catch (error) {
      console.error('Error loading messages:', error);
      if (showLoader) {
        Alert.alert('Error', 'Failed to load messages. Please try again.');
      }
    } finally {
      if (showLoader) {
        setLoading(false);
      }
    }
  };

  const sendMessage = async () => {
    console.log('Send button pressed');
    
    if (!input.trim() || sending) {
      console.log('Input is empty or already sending');
      return;
    }

    const messageText = input.trim();
    setSending(true);
    
    // Add message to UI immediately for better UX
    const optimisticMessage = {
      id: `temp-${Date.now()}`,
      text: messageText,
      sender: 'user',
      timestamp: Date.now(),
      pending: true
    };
    
    const newMessages = [...messages, optimisticMessage];
    setMessages(newMessages);
    setInput('');
    
    // Scroll to bottom
    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 100);

    // Send to backend
    try {
      const token = await AsyncStorage.getItem('access_token');
      const user = JSON.parse(await AsyncStorage.getItem('user'));
      
      if (!token) {
        Alert.alert('Error', 'Please log in to send messages');
        // Remove optimistic message
        setMessages(messages);
        return;
      }

      const customerId = user.patronID || user.patron_id || user.id || user.userID;
      const customerNameValue = user.firstname || user.name || user.customerName || 'Customer';
      
      if (!user || !customerId) {
        console.log('User data:', user);
        Alert.alert('Error', 'User ID not found. Please log in again.');
        // Remove optimistic message
        setMessages(messages);
        return;
      }

      console.log('Sending message to backend...');
      console.log('Customer ID:', customerId);
      console.log('Customer Name:', customerNameValue);
      
      const response = await fetch(`${API_BASE_URL}/messages/send`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          restaurantID: restaurantId,
          restaurantName: restaurantName,
          customerName: customerNameValue,
          message: messageText
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error('Backend error:', errorData);
        throw new Error(errorData.error || 'Failed to send message');
      }

      console.log('✅ Message sent successfully');
      
      // Replace optimistic message with confirmed message
      const confirmedMessage = {
        ...optimisticMessage,
        id: Date.now().toString(),
        pending: false
      };
      
      setMessages(prev => 
        prev.map(msg => 
          msg.id === optimisticMessage.id ? confirmedMessage : msg
        )
      );
      
    } catch (error) {
      console.error('❌ Error sending message:', error);
      Alert.alert('Error', 'Failed to send message: ' + error.message);
      
      // Remove optimistic message on error
      setMessages(messages);
    } finally {
      setSending(false);
    }
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = (now - date) / (1000 * 60 * 60);
    
    if (diffInHours < 24) {
      return date.toLocaleTimeString([], { 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: true 
      });
    } else {
      return date.toLocaleDateString([], { 
        month: 'short', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    }
  };

  const renderMessage = ({ item, index }) => {
    const isUser = item.sender === 'user';
    const showDate = index === 0 || 
      new Date(item.timestamp).toDateString() !== 
      new Date(messages[index - 1]?.timestamp).toDateString();

    return (
      <View style={styles.messageContainer}>
        {showDate && (
          <View style={styles.dateSeparator}>
            <Text style={styles.dateText}>
              {new Date(item.timestamp).toLocaleDateString([], {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}
            </Text>
          </View>
        )}
        
        <View style={[
          styles.messageBubble,
          isUser ? styles.userBubble : styles.restaurantBubble
        ]}>
          <Text style={[
            styles.messageText,
            isUser ? styles.userText : styles.restaurantText
          ]}>
            {item.text}
          </Text>
          
          <View style={styles.messageFooter}>
            <Text style={[
              styles.messageTime,
              isUser ? styles.userTime : styles.restaurantTime
            ]}>
              {formatTime(item.timestamp)}
            </Text>
            
            {item.pending && (
              <ActivityIndicator 
                size="small" 
                color={isUser ? '#fff' : '#DC143C'} 
                style={styles.pendingIndicator}
              />
            )}
          </View>
        </View>
      </View>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyIcon}>💬</Text>
      <Text style={styles.emptyTitle}>Start a Conversation</Text>
      <Text style={styles.emptyDescription}>
        Send a message to {restaurantName} about your dining experience, 
        reservations, or any questions you have.
      </Text>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#DC143C" />
        <Text style={styles.loadingText}>Loading conversation...</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <TouchableOpacity 
          onPress={() => navigation.goBack()} 
          style={styles.backButton}
          activeOpacity={0.7}
        >
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        
        <View style={styles.headerInfo}>
          <View style={styles.headerIcon}>
            <Text style={styles.restaurantEmoji}>🍽️</Text>
          </View>
          <View>
            <Text style={styles.headerTitle}>{restaurantName}</Text>
            <Text style={styles.headerSubtitle}>Restaurant Chat</Text>
          </View>
        </View>
        
        <TouchableOpacity 
          style={styles.refreshButton}
          onPress={() => loadMessages(true)}
        >
          <Text style={styles.refreshIcon}>🔄</Text>
        </TouchableOpacity>
      </View>

      {/* Messages */}
      <Animated.View style={[styles.chatContainer, { opacity: fadeAnim }]}>
        {messages.length === 0 ? (
          renderEmptyState()
        ) : (
          <FlatList
            ref={flatListRef}
            data={messages}
            keyExtractor={(item) => item.id}
            renderItem={renderMessage}
            contentContainerStyle={styles.messagesList}
            showsVerticalScrollIndicator={false}
            onContentSizeChange={() => 
              flatListRef.current?.scrollToEnd({ animated: true })
            }
          />
        )}
      </Animated.View>

      {/* Input */}
      <View style={styles.inputContainer}>
        <View style={styles.inputWrapper}>
          <TextInput
            style={styles.input}
            placeholder="Type your message..."
            value={input}
            onChangeText={setInput}
            multiline
            maxLength={500}
            placeholderTextColor="#999"
          />
          
          <TouchableOpacity 
            style={[
              styles.sendButton, 
              (!input.trim() || sending) && styles.sendButtonDisabled
            ]}
            onPress={sendMessage}
            disabled={!input.trim() || sending}
            activeOpacity={0.7}
          >
            {sending ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Text style={styles.sendIcon}>➤</Text>
            )}
          </TouchableOpacity>
        </View>
        
        {input.length > 0 && (
          <Text style={styles.characterCount}>
            {input.length}/500
          </Text>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#F8F9FA' 
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    gap: 12,
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 16,
    backgroundColor: '#DC143C',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  backButton: { 
    padding: 8,
  },
  backIcon: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  headerInfo: { 
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginLeft: 12,
  },
  headerIcon: { 
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  restaurantEmoji: {
    fontSize: 20,
  },
  headerTitle: { 
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  headerSubtitle: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 2,
  },
  refreshButton: {
    padding: 8,
  },
  refreshIcon: {
    fontSize: 20,
  },
  chatContainer: {
    flex: 1,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#374151',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyDescription: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 24,
  },
  messagesList: {
    paddingVertical: 16,
    paddingHorizontal: 16,
  },
  messageContainer: {
    marginBottom: 12,
  },
  dateSeparator: {
    alignItems: 'center',
    marginVertical: 16,
  },
  dateText: {
    fontSize: 12,
    color: '#9CA3AF',
    backgroundColor: '#E5E7EB',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  messageBubble: { 
    padding: 12,
    borderRadius: 16,
    maxWidth: '80%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  userBubble: { 
    alignSelf: 'flex-end',
    backgroundColor: '#DC143C',
    borderBottomRightRadius: 6,
  },
  restaurantBubble: { 
    alignSelf: 'flex-start',
    backgroundColor: '#fff',
    borderBottomLeftRadius: 6,
  },
  messageText: { 
    fontSize: 16,
    lineHeight: 20,
  },
  userText: { 
    color: '#fff' 
  },
  restaurantText: { 
    color: '#1F2937' 
  },
  messageFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  messageTime: { 
    fontSize: 11,
    opacity: 0.7,
  },
  userTime: { 
    color: '#fff',
    marginLeft: 'auto',
  },
  restaurantTime: { 
    color: '#6B7280',
  },
  pendingIndicator: {
    marginLeft: 6,
  },
  inputContainer: { 
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 12,
  },
  input: { 
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#F3F4F6',
    borderRadius: 20,
    fontSize: 16,
    maxHeight: 100,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  sendButton: { 
    backgroundColor: '#DC143C',
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sendButtonDisabled: { 
    backgroundColor: '#D1D5DB',
  },
  sendIcon: {
    fontSize: 18,
    color: '#fff',
    fontWeight: 'bold',
  },
  characterCount: {
    fontSize: 12,
    color: '#9CA3AF',
    textAlign: 'right',
    marginTop: 4,
  },
});
