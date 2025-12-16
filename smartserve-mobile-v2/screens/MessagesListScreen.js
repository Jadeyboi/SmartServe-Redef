import React, { useState, useEffect, useCallback } from 'react';
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  RefreshControl,
  Animated
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL } from '../config';

export default function MessagesListScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [fadeAnim] = useState(new Animated.Value(0));

  // Reload conversations when screen gains focus
  useFocusEffect(
    useCallback(() => {
      loadConversations();
    }, [])
  );

  useEffect(() => {
    // Fade in animation
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, []);

  const loadConversations = async (showLoader = true) => {
    if (showLoader) {
      setLoading(true);
    }

    try {
      // Get user info
      const user = JSON.parse(await AsyncStorage.getItem('user'));
      if (!user) {
        console.log('No user found');
        setLoading(false);
        return;
      }

      // Try different user ID field names
      const userId = user.patronID || user.patron_id || user.id || user.userID;
      if (!userId) {
        console.log('No user ID found');
        setLoading(false);
        return;
      }

      console.log('Loading conversations for user:', userId);

      // Fetch all messages for this user from API
      const token = await AsyncStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/messages/user/${userId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        console.log('Messages data:', data);

        // Group messages by restaurant
        const conversationsMap = {};
        
        if (data.messages && Array.isArray(data.messages)) {
          data.messages.forEach(msg => {
            const restaurantId = msg.restaurantId || msg.restaurantID;
            const restaurantName = msg.restaurantName || 'Restaurant';
            
            if (!conversationsMap[restaurantId]) {
              conversationsMap[restaurantId] = {
                id: restaurantId,
                restaurantName: restaurantName,
                lastMessage: msg.message,
                timestamp: new Date(msg.timestamp).getTime(),
                unreadCount: 0, // Can be implemented later
              };
            } else {
              // Update if this message is newer
              const msgTime = new Date(msg.timestamp).getTime();
              if (msgTime > conversationsMap[restaurantId].timestamp) {
                conversationsMap[restaurantId].lastMessage = msg.message;
                conversationsMap[restaurantId].timestamp = msgTime;
              }
            }
          });
        }

        // Convert to array and sort by timestamp (newest first)
        const conversationsArray = Object.values(conversationsMap)
          .sort((a, b) => b.timestamp - a.timestamp);
        
        if (conversationsArray.length > 0) {
          setConversations(conversationsArray);
          await AsyncStorage.setItem('conversations', JSON.stringify(conversationsArray));
          console.log('✅ Loaded', conversationsArray.length, 'conversations from API');
        } else {
          // No conversations from API, check local storage
          await loadFromLocalStorage();
        }
      } else {
        console.log('API request failed, falling back to local storage');
        await loadFromLocalStorage();
      }
    } catch (error) {
      console.error('Error loading conversations:', error);
      await loadFromLocalStorage();
    } finally {
      if (showLoader) {
        setLoading(false);
      }
      setRefreshing(false);
    }
  };

  const loadFromLocalStorage = async () => {
    try {
      const stored = await AsyncStorage.getItem('conversations');
      if (stored) {
        const storedConversations = JSON.parse(stored);
        setConversations(storedConversations);
        console.log('Loaded', storedConversations.length, 'conversations from local storage');
      } else {
        setConversations([]);
      }
    } catch (error) {
      console.error('Error loading from local storage:', error);
      setConversations([]);
    }
  };

  const formatTime = (timestamp) => {
    const now = new Date();
    const messageTime = new Date(timestamp);
    const diffInMs = now - messageTime;
    const diffInMinutes = Math.floor(diffInMs / (1000 * 60));
    const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
    const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));

    if (diffInMinutes < 1) {
      return 'Just now';
    } else if (diffInMinutes < 60) {
      return `${diffInMinutes}m ago`;
    } else if (diffInHours < 24) {
      return `${diffInHours}h ago`;
    } else if (diffInDays < 7) {
      return `${diffInDays}d ago`;
    } else {
      return messageTime.toLocaleDateString([], {
        month: 'short',
        day: 'numeric'
      });
    }
  };

  const handleConversationPress = (conversation) => {
    // Navigate to the Message screen using the parent stack navigator
    navigation.getParent()?.navigate('Message', {
      restaurantId: conversation.id,
      restaurantName: conversation.restaurantName,
    });
  };

  const clearAllConversations = () => {
    Alert.alert(
      'Clear All Conversations',
      'Are you sure you want to delete all conversations? This action cannot be undone.',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: async () => {
            try {
              await AsyncStorage.removeItem('conversations');
              setConversations([]);
              Alert.alert('Success', 'All conversations have been cleared.');
            } catch (error) {
              console.error('Error clearing conversations:', error);
              Alert.alert('Error', 'Failed to clear conversations.');
            }
          },
        },
      ]
    );
  };

  const renderConversationItem = ({ item }) => (
    <TouchableOpacity
      style={styles.conversationItem}
      onPress={() => handleConversationPress(item)}
      activeOpacity={0.7}
    >
      <View style={styles.iconContainer}>
        <Text style={styles.restaurantIcon}>🍽️</Text>
      </View>
      
      <View style={styles.textContainer}>
        <View style={styles.headerRow}>
          <Text style={styles.restaurantName} numberOfLines={1}>
            {item.restaurantName}
          </Text>
          <Text style={styles.timestamp}>
            {formatTime(item.timestamp)}
          </Text>
        </View>
        
        <Text style={styles.lastMessage} numberOfLines={2}>
          {item.lastMessage}
        </Text>
        
        {item.unreadCount > 0 && (
          <View style={styles.unreadBadge}>
            <Text style={styles.unreadText}>
              {item.unreadCount > 99 ? '99+' : item.unreadCount}
            </Text>
          </View>
        )}
      </View>
      
      <Text style={styles.chevron}>›</Text>
    </TouchableOpacity>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Text style={styles.emptyIcon}>💬</Text>
      <Text style={styles.emptyStateText}>No conversations yet</Text>
      <Text style={styles.emptyStateSubtext}>
        Start messaging restaurants from their details page to see conversations here
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <Text style={styles.headerTitle}>Messages</Text>
        
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.headerButton}
            onPress={() => loadConversations(true)}
          >
            <Text style={styles.refreshIcon}>🔄</Text>
          </TouchableOpacity>
          
          {conversations.length > 0 && (
            <TouchableOpacity
              style={styles.headerButton}
              onPress={clearAllConversations}
            >
              <Text style={styles.trashIcon}>🗑️</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Content */}
      <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#DC143C" />
            <Text style={styles.loadingText}>Loading conversations...</Text>
          </View>
        ) : conversations.length === 0 ? (
          renderEmptyState()
        ) : (
          <FlatList
            data={conversations}
            keyExtractor={(item) => item.id.toString()}
            renderItem={renderConversationItem}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContainer}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={() => {
                  setRefreshing(true);
                  loadConversations(false);
                }}
                colors={['#DC143C']}
                tintColor="#DC143C"
              />
            }
          />
        )}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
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
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  headerButton: {
    padding: 8,
  },
  refreshIcon: {
    fontSize: 20,
  },
  trashIcon: {
    fontSize: 20,
  },
  content: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
  },
  listContainer: {
    paddingVertical: 8,
  },
  conversationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#DC143C',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  restaurantIcon: {
    fontSize: 24,
  },
  textContainer: {
    flex: 1,
    position: 'relative',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  restaurantName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    flex: 1,
    marginRight: 8,
  },
  timestamp: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  lastMessage: {
    color: '#6B7280',
    fontSize: 14,
    lineHeight: 18,
  },
  unreadBadge: {
    position: 'absolute',
    top: 0,
    right: 0,
    backgroundColor: '#DC143C',
    borderRadius: 12,
    paddingHorizontal: 6,
    paddingVertical: 2,
    minWidth: 20,
    alignItems: 'center',
  },
  unreadText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  chevron: {
    fontSize: 20,
    color: '#D1D5DB',
    marginLeft: 8,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyStateText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#374151',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyStateSubtext: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 24,
  },
});