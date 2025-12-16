import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  Platform,
  KeyboardAvoidingView
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL } from '../config';

export default function ReservationBookingScreen({ route, navigation }) {
  const { restaurantId, restaurantName, restaurantAddress, restaurantPhone } = route.params || {};
  const insets = useSafeAreaInsets();
  
  // Log received params
  console.log('🟢 ReservationBookingScreen received params:', {
    restaurantId,
    restaurantName,
    restaurantAddress,
    restaurantPhone,
    allParams: route.params
  });

  // State Management
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [loadingMenu, setLoadingMenu] = useState(true);
  const [menuItems, setMenuItems] = useState([]);
  const [cart, setCart] = useState([]);
  const [cartTotal, setCartTotal] = useState(0);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [currentOnlineTime, setCurrentOnlineTime] = useState(null);
  
  // Form Data
  const [formData, setFormData] = useState({
    customerName: '',
    capacity: '',
    reservationDate: '',
    reservationTime: '',
    specialRequests: ''
  });
  
  const [errors, setErrors] = useState({});

  // Initialize user data and fetch time
  useEffect(() => {
    initializeData();
  }, []);

  // Calculate cart total
  useEffect(() => {
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    setCartTotal(total);
  }, [cart]);

  const initializeData = async () => {
    try {
      // Load user data
      const userData = await AsyncStorage.getItem('user');
      if (userData) {
        const user = JSON.parse(userData);
        setFormData(prev => ({
          ...prev,
          customerName: user.firstname || user.name || ''
        }));
      }
      
      // Fetch current time
      await fetchOnlineTime();
      
      // Fetch menu
      if (restaurantId) {
        await fetchMenu();
      }
    } catch (error) {
      console.error('Initialization error:', error);
      setLoadingMenu(false);
    }
  };

  const fetchOnlineTime = async () => {
    try {
      const response = await fetch('https://worldtimeapi.org/api/timezone/Asia/Manila');
      const data = await response.json();
      const onlineTime = new Date(data.datetime);
      setCurrentOnlineTime(onlineTime);
      return onlineTime;
    } catch (error) {
      console.log('Using device time');
      const deviceTime = new Date();
      setCurrentOnlineTime(deviceTime);
      return deviceTime;
    }
  };

  const fetchMenu = async () => {
    try {
      setLoadingMenu(true);
      const token = await AsyncStorage.getItem('access_token');
      
      // Fetch restaurant menu
      const menuUrl = `${API_BASE_URL}/menus/${restaurantId}/menu`;
      const menuResponse = await fetch(menuUrl);
      const menuData = await menuResponse.json();
      
      if (!menuData.success) {
        console.log('No menu available');
        setMenuItems([]);
        return;
      }
      
      // Fetch dishes for each menu
      const allDishes = [];
      for (const menu of menuData.menus) {
        try {
          const dishUrl = `${API_BASE_URL}/menus/dishes/${menu.menuID}`;
          const dishResponse = await fetch(dishUrl, {
            headers: token ? { Authorization: `Bearer ${token}` } : {}
          });
          
          if (dishResponse.ok) {
            const dishData = await dishResponse.json();
            const dishes = Array.isArray(dishData?.dishes) ? dishData.dishes : 
                          (Array.isArray(dishData) ? dishData : []);
            
            dishes.forEach(dish => {
              allDishes.push({
                id: dish.dishID,
                name: dish.dishName,
                price: parseFloat(dish.price) || 0,
                category: menu.menuName,
                description: dish.description || ''
              });
            });
          }
        } catch (err) {
          console.log('Error fetching dishes:', err);
        }
      }
      
      setMenuItems(allDishes);
    } catch (error) {
      console.error('Menu fetch error:', error);
      Alert.alert('Error', 'Failed to load menu');
    } finally {
      setLoadingMenu(false);
    }
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setErrors(prev => ({ ...prev, [field]: '' }));
  };

  const generateDates = () => {
    const dates = [];
    const today = new Date();
    
    for (let i = 0; i < 30; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      dates.push({
        value: date.toISOString().split('T')[0],
        display: date.toLocaleDateString('en-US', { 
          weekday: 'short', 
          month: 'short', 
          day: 'numeric' 
        }),
        isToday: i === 0
      });
    }
    
    return dates;
  };

  const generateTimeSlots = () => {
    const slots = [];
    const now = currentOnlineTime || new Date();
    const selectedDateStr = formData.reservationDate;
    const todayStr = now.toISOString().split('T')[0];
    const isToday = selectedDateStr === todayStr;
    
    // Calculate minimum time (2 hours from now if today)
    let minHour = 9;
    let minMinute = 0;
    
    if (isToday) {
      const twoHoursLater = new Date(now.getTime() + 2 * 60 * 60 * 1000);
      minHour = twoHoursLater.getHours();
      minMinute = twoHoursLater.getMinutes();
      
      // Round up to next 30-minute slot
      if (minMinute > 0 && minMinute <= 30) {
        minMinute = 30;
      } else if (minMinute > 30) {
        minHour += 1;
        minMinute = 0;
      }
      
      if (minHour < 9) {
        minHour = 9;
        minMinute = 0;
      }
      
      if (minHour >= 21) {
        return [];
      }
    }
    
    // Generate time slots from 9 AM to 9 PM
    for (let hour = 9; hour <= 21; hour++) {
      for (let minute = 0; minute < 60; minute += 30) {
        if (hour === 21 && minute > 0) continue;
        
        if (isToday && (hour < minHour || (hour === minHour && minute < minMinute))) {
          continue;
        }
        
        const h = hour.toString().padStart(2, '0');
        const m = minute.toString().padStart(2, '0');
        const period = hour >= 12 ? 'PM' : 'AM';
        const displayHour = hour > 12 ? hour - 12 : (hour === 0 ? 12 : hour);
        
        slots.push({
          value: `${h}:${m}`,
          display: `${displayHour}:${m} ${period}`
        });
      }
    }
    
    return slots;
  };

  const validateStep1 = () => {
    const newErrors = {};
    
    if (!formData.customerName || !formData.customerName.trim()) {
      newErrors.customerName = 'Name is required';
    }
    
    const capacity = parseInt(formData.capacity);
    if (!formData.capacity || isNaN(capacity) || capacity <= 0) {
      newErrors.capacity = 'Please enter a valid number of guests';
    }
    
    if (!formData.reservationDate) {
      newErrors.reservationDate = 'Please select a date';
    }
    
    if (!formData.reservationTime) {
      newErrors.reservationTime = 'Please select a time';
    }
    
    console.log('🔵 Validation errors:', newErrors);
    console.log('🔵 Form data:', formData);
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const updateCart = (item, delta) => {
    setCart(prevCart => {
      const existingItem = prevCart.find(c => c.id === item.id);
      
      if (existingItem) {
        const newQuantity = existingItem.quantity + delta;
        if (newQuantity <= 0) {
          return prevCart.filter(c => c.id !== item.id);
        }
        return prevCart.map(c => 
          c.id === item.id ? { ...c, quantity: newQuantity } : c
        );
      } else if (delta > 0) {
        return [...prevCart, { ...item, quantity: 1 }];
      }
      
      return prevCart;
    });
  };

  const getItemQuantity = (itemId) => {
    const item = cart.find(c => c.id === itemId);
    return item ? item.quantity : 0;
  };

  const handleReservationSubmit = async () => {
    if (!validateStep1()) {
      return;
    }
    
    setLoading(true);
    
    try {
      const token = await AsyncStorage.getItem('access_token');
      if (!token) {
        Alert.alert('Error', 'Please log in to make a reservation');
        navigation.navigate('Login');
        return;
      }
      
      // Ensure all required fields are present
      if (!restaurantId || !restaurantName) {
        Alert.alert('Error', 'Restaurant information is missing');
        setLoading(false);
        return;
      }
      
      const payload = {
        restaurantID: restaurantId,
        restaurantName: restaurantName,
        address: restaurantAddress || '',
        customerName: formData.customerName.trim(),
        capacity: parseInt(formData.capacity) || 1,  // Convert to number
        reservationDate: formData.reservationDate,
        reservationTime: formData.reservationTime,
        specialRequests: formData.specialRequests || '',
        orders: cart.map(item => ({
          id: item.id,
          name: item.name,
          price: item.price,
          quantity: item.quantity
        })),
        orderTotal: parseFloat(cartTotal.toFixed(2))  // Ensure proper decimal format
      };
      
      console.log('🔵 Submitting reservation with payload:', JSON.stringify(payload, null, 2));
      console.log('🔵 API URL:', `${API_BASE_URL}/reservations/create/reservation`);
      
      const response = await fetch(`${API_BASE_URL}/reservations/create/reservation`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
      
      console.log('🔵 Response status:', response.status);
      const responseText = await response.text();
      console.log('🔵 Response text:', responseText);
      
      let data;
      try {
        data = JSON.parse(responseText);
      } catch (parseError) {
        console.error('🔴 Failed to parse response:', parseError);
        throw new Error('Invalid response from server');
      }
      
      if (response.ok) {
        const reservationId = data.reservationID || data.id;
        
        // Show success with approval notice
        Alert.alert(
          '✅ Reservation Submitted!',
          `Your reservation request has been sent to ${restaurantName}.\n\n⏳ Status: Pending Approval\n\nThe restaurant will review your reservation. Once approved, you'll be able to make payment to confirm your booking.\n\nEstimated Total: ₱${cartTotal.toFixed(2)}`,
          [
            {
              text: 'OK',
              onPress: () => navigation.goBack()
            }
          ]
        );
        
        // Reset form
        setFormData({
          customerName: formData.customerName,
          capacity: '',
          reservationDate: '',
          reservationTime: '',
          specialRequests: ''
        });
        setCart([]);
        setCurrentStep(1);
        
      } else {
        console.error('🔴 Reservation failed:', data);
        const errorMessage = data.error || data.message || data.errors || 'Failed to create reservation';
        Alert.alert('Error', typeof errorMessage === 'object' ? JSON.stringify(errorMessage) : errorMessage);
      }
    } catch (error) {
      console.error('🔴 Reservation error:', error);
      console.error('🔴 Error details:', error.message);
      Alert.alert(
        'Error', 
        `Failed to create reservation: ${error.message || 'Please try again'}`
      );
    } finally {
      setLoading(false);
    }
  };

  const renderStep1 = () => (
    <ScrollView style={styles.stepContainer} showsVerticalScrollIndicator={false}>
      <Text style={styles.stepTitle}>Reservation Details</Text>
      
      {/* Customer Name */}
      <View style={styles.inputGroup}>
        <Text style={styles.label}>Full Name</Text>
        <TextInput
          style={[styles.input, errors.customerName && styles.inputError]}
          value={formData.customerName}
          onChangeText={(text) => handleInputChange('customerName', text)}
          placeholder="Enter your full name"
          placeholderTextColor="#999"
        />
        {errors.customerName && (
          <Text style={styles.errorText}>{errors.customerName}</Text>
        )}
      </View>

      {/* Number of Guests */}
      <View style={styles.inputGroup}>
        <Text style={styles.label}>Number of Guests</Text>
        <TextInput
          style={[styles.input, errors.capacity && styles.inputError]}
          value={formData.capacity}
          onChangeText={(text) => handleInputChange('capacity', text)}
          placeholder="How many people?"
          placeholderTextColor="#999"
          keyboardType="numeric"
        />
        {errors.capacity && (
          <Text style={styles.errorText}>{errors.capacity}</Text>
        )}
      </View>

      {/* Date Selection */}
      <View style={styles.inputGroup}>
        <Text style={styles.label}>Reservation Date</Text>
        <TouchableOpacity
          style={[styles.input, errors.reservationDate && styles.inputError]}
          onPress={() => setShowDatePicker(true)}
        >
          <Text style={formData.reservationDate ? styles.inputText : styles.placeholder}>
            {formData.reservationDate ? 
              new Date(formData.reservationDate + 'T00:00:00').toLocaleDateString('en-US', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              }) : 
              'Select a date'
            }
          </Text>
          <Text style={styles.inputIcon}>📅</Text>
        </TouchableOpacity>
        {errors.reservationDate && (
          <Text style={styles.errorText}>{errors.reservationDate}</Text>
        )}
      </View>

      {/* Time Selection */}
      <View style={styles.inputGroup}>
        <Text style={styles.label}>Reservation Time</Text>
        <TouchableOpacity
          style={[styles.input, errors.reservationTime && styles.inputError]}
          onPress={() => setShowTimePicker(true)}
        >
          <Text style={formData.reservationTime ? styles.inputText : styles.placeholder}>
            {formData.reservationTime ? 
              (() => {
                const [h, m] = formData.reservationTime.split(':');
                const hour = parseInt(h);
                const period = hour >= 12 ? 'PM' : 'AM';
                const displayHour = hour > 12 ? hour - 12 : (hour === 0 ? 12 : hour);
                return `${displayHour}:${m} ${period}`;
              })() : 
              'Select a time'
            }
          </Text>
          <Text style={styles.inputIcon}>🕐</Text>
        </TouchableOpacity>
        {errors.reservationTime && (
          <Text style={styles.errorText}>{errors.reservationTime}</Text>
        )}
      </View>

      {/* Special Requests */}
      <View style={styles.inputGroup}>
        <Text style={styles.label}>Special Requests (Optional)</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          value={formData.specialRequests}
          onChangeText={(text) => handleInputChange('specialRequests', text)}
          placeholder="Any special requests or dietary restrictions?"
          placeholderTextColor="#999"
          multiline
          numberOfLines={3}
          textAlignVertical="top"
        />
      </View>

      {/* Next Button */}
      <TouchableOpacity
        style={styles.primaryButton}
        onPress={() => {
          if (validateStep1()) {
            setCurrentStep(2);
          }
        }}
      >
        <Text style={styles.primaryButtonText}>Continue to Menu</Text>
      </TouchableOpacity>
    </ScrollView>
  );

  const renderStep2 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>Pre-order Menu (Optional)</Text>
      <Text style={styles.stepSubtitle}>
        Pre-order your food to save time at the restaurant
      </Text>

      {loadingMenu ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#DC143C" />
          <Text style={styles.loadingText}>Loading menu...</Text>
        </View>
      ) : menuItems.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>🍽️</Text>
          <Text style={styles.emptyText}>No menu items available</Text>
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={() => setCurrentStep(3)}
          >
            <Text style={styles.primaryButtonText}>Skip to Confirmation</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          <FlatList
            data={menuItems}
            keyExtractor={(item) => item.id.toString()}
            showsVerticalScrollIndicator={false}
            style={styles.menuList}
            renderItem={({ item }) => (
              <View style={styles.menuItem}>
                <View style={styles.menuItemInfo}>
                  <Text style={styles.menuItemName}>{item.name}</Text>
                  <Text style={styles.menuItemCategory}>{item.category}</Text>
                  <Text style={styles.menuItemPrice}>₱{item.price.toFixed(2)}</Text>
                </View>
                
                <View style={styles.quantityControls}>
                  {getItemQuantity(item.id) > 0 ? (
                    <>
                      <TouchableOpacity
                        style={styles.quantityButton}
                        onPress={() => updateCart(item, -1)}
                      >
                        <Text style={styles.quantityButtonText}>−</Text>
                      </TouchableOpacity>
                      <Text style={styles.quantityText}>{getItemQuantity(item.id)}</Text>
                      <TouchableOpacity
                        style={styles.quantityButton}
                        onPress={() => updateCart(item, 1)}
                      >
                        <Text style={styles.quantityButtonText}>+</Text>
                      </TouchableOpacity>
                    </>
                  ) : (
                    <TouchableOpacity
                      style={styles.addButton}
                      onPress={() => updateCart(item, 1)}
                    >
                      <Text style={styles.addButtonText}>Add</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            )}
          />

          {/* Cart Summary */}
          {cart.length > 0 && (
            <View style={styles.cartSummary}>
              <View style={styles.cartHeader}>
                <Text style={styles.cartTitle}>Order Summary</Text>
                <TouchableOpacity onPress={() => setCart([])}>
                  <Text style={styles.clearText}>Clear All</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.cartTotal}>
                <Text style={styles.cartTotalLabel}>Total:</Text>
                <Text style={styles.cartTotalAmount}>₱{cartTotal.toFixed(2)}</Text>
              </View>
            </View>
          )}

          {/* Action Buttons */}
          <View style={styles.buttonRow}>
            <TouchableOpacity
              style={styles.secondaryButton}
              onPress={() => setCurrentStep(3)}
            >
              <Text style={styles.secondaryButtonText}>Skip</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.primaryButton}
              onPress={() => setCurrentStep(3)}
            >
              <Text style={styles.primaryButtonText}>Continue</Text>
            </TouchableOpacity>
          </View>
        </>
      )}
    </View>
  );

  const renderStep3 = () => (
    <ScrollView style={styles.stepContainer} showsVerticalScrollIndicator={false}>
      <Text style={styles.stepTitle}>Confirm Reservation</Text>
      
      {/* Restaurant Info */}
      <View style={styles.confirmSection}>
        <Text style={styles.confirmSectionTitle}>Restaurant</Text>
        <Text style={styles.confirmText}>{restaurantName}</Text>
        <Text style={styles.confirmSubtext}>{restaurantAddress}</Text>
      </View>

      {/* Reservation Details */}
      <View style={styles.confirmSection}>
        <Text style={styles.confirmSectionTitle}>Reservation Details</Text>
        <View style={styles.confirmRow}>
          <Text style={styles.confirmLabel}>Name:</Text>
          <Text style={styles.confirmValue}>{formData.customerName}</Text>
        </View>
        <View style={styles.confirmRow}>
          <Text style={styles.confirmLabel}>Guests:</Text>
          <Text style={styles.confirmValue}>{formData.capacity} people</Text>
        </View>
        <View style={styles.confirmRow}>
          <Text style={styles.confirmLabel}>Date:</Text>
          <Text style={styles.confirmValue}>
            {new Date(formData.reservationDate + 'T00:00:00').toLocaleDateString('en-US', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            })}
          </Text>
        </View>
        <View style={styles.confirmRow}>
          <Text style={styles.confirmLabel}>Time:</Text>
          <Text style={styles.confirmValue}>
            {(() => {
              const [h, m] = formData.reservationTime.split(':');
              const hour = parseInt(h);
              const period = hour >= 12 ? 'PM' : 'AM';
              const displayHour = hour > 12 ? hour - 12 : (hour === 0 ? 12 : hour);
              return `${displayHour}:${m} ${period}`;
            })()}
          </Text>
        </View>
        {formData.specialRequests && (
          <View style={styles.confirmRow}>
            <Text style={styles.confirmLabel}>Special Requests:</Text>
            <Text style={styles.confirmValue}>{formData.specialRequests}</Text>
          </View>
        )}
      </View>

      {/* Pre-order Summary */}
      {cart.length > 0 && (
        <View style={styles.confirmSection}>
          <Text style={styles.confirmSectionTitle}>Pre-ordered Items</Text>
          {cart.map(item => (
            <View key={item.id} style={styles.confirmRow}>
              <Text style={styles.confirmLabel}>
                {item.name} x{item.quantity}
              </Text>
              <Text style={styles.confirmValue}>
                ₱{(item.price * item.quantity).toFixed(2)}
              </Text>
            </View>
          ))}
          <View style={[styles.confirmRow, styles.totalRow]}>
            <Text style={styles.totalLabel}>Total Amount:</Text>
            <Text style={styles.totalValue}>₱{cartTotal.toFixed(2)}</Text>
          </View>
        </View>
      )}

      {/* Approval Notice */}
      <View style={styles.approvalNotice}>
        <Text style={styles.approvalNoticeIcon}>ℹ️</Text>
        <View style={styles.approvalNoticeContent}>
          <Text style={styles.approvalNoticeTitle}>Reservation Process</Text>
          <Text style={styles.approvalNoticeText}>
            1. Submit your reservation request{'\n'}
            2. Wait for restaurant approval{'\n'}
            3. Make payment once approved{'\n'}
            4. Your reservation is confirmed!
          </Text>
        </View>
      </View>

      {/* Submit Button */}
      <TouchableOpacity
        style={[styles.primaryButton, loading && styles.disabledButton]}
        onPress={handleReservationSubmit}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator size="small" color="#fff" />
        ) : (
          <Text style={styles.primaryButtonText}>Submit Reservation Request</Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.secondaryButton}
        onPress={() => setCurrentStep(1)}
      >
        <Text style={styles.secondaryButtonText}>Edit Details</Text>
      </TouchableOpacity>
    </ScrollView>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => {
            if (currentStep > 1) {
              setCurrentStep(currentStep - 1);
            } else {
              navigation.goBack();
            }
          }}
        >
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Make Reservation</Text>
        <View style={styles.headerSpace} />
      </View>

      {/* Step Indicator */}
      <View style={styles.stepIndicator}>
        {[1, 2, 3].map(step => (
          <View key={step} style={styles.stepWrapper}>
            <View style={[
              styles.stepCircle,
              currentStep >= step && styles.stepCircleActive
            ]}>
              <Text style={[
                styles.stepNumber,
                currentStep >= step && styles.stepNumberActive
              ]}>
                {step}
              </Text>
            </View>
            {step < 3 && (
              <View style={[
                styles.stepLine,
                currentStep > step && styles.stepLineActive
              ]} />
            )}
          </View>
        ))}
      </View>

      {/* Step Labels */}
      <View style={styles.stepLabels}>
        <Text style={[styles.stepLabel, currentStep >= 1 && styles.stepLabelActive]}>
          Details
        </Text>
        <Text style={[styles.stepLabel, currentStep >= 2 && styles.stepLabelActive]}>
          Menu
        </Text>
        <Text style={[styles.stepLabel, currentStep >= 3 && styles.stepLabelActive]}>
          Confirm
        </Text>
      </View>

      {/* Content */}
      <KeyboardAvoidingView 
        style={styles.content}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        {currentStep === 1 && renderStep1()}
        {currentStep === 2 && renderStep2()}
        {currentStep === 3 && renderStep3()}
      </KeyboardAvoidingView>

      {/* Date Picker Modal */}
      <Modal
        visible={showDatePicker}
        transparent
        animationType="slide"
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Date</Text>
              <TouchableOpacity onPress={() => setShowDatePicker(false)}>
                <Text style={styles.closeIcon}>✕</Text>
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.modalScroll}>
              {generateDates().map(date => (
                <TouchableOpacity
                  key={date.value}
                  style={[
                    styles.modalOption,
                    formData.reservationDate === date.value && styles.modalOptionActive
                  ]}
                  onPress={() => {
                    handleInputChange('reservationDate', date.value);
                    setShowDatePicker(false);
                  }}
                >
                  <Text style={[
                    styles.modalOptionText,
                    formData.reservationDate === date.value && styles.modalOptionTextActive
                  ]}>
                    {date.display}
                    {date.isToday && ' (Today)'}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Time Picker Modal */}
      <Modal
        visible={showTimePicker}
        transparent
        animationType="slide"
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Time</Text>
              <TouchableOpacity onPress={() => setShowTimePicker(false)}>
                <Text style={styles.closeIcon}>✕</Text>
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.modalScroll}>
              {generateTimeSlots().length === 0 ? (
                <View style={styles.noSlotsContainer}>
                  <Text style={styles.noSlotsText}>
                    No available time slots for this date
                  </Text>
                  <Text style={styles.noSlotsSubtext}>
                    Reservations require 2 hours advance booking
                  </Text>
                </View>
              ) : (
                generateTimeSlots().map(slot => (
                  <TouchableOpacity
                    key={slot.value}
                    style={[
                      styles.modalOption,
                      formData.reservationTime === slot.value && styles.modalOptionActive
                    ]}
                    onPress={() => {
                      handleInputChange('reservationTime', slot.value);
                      setShowTimePicker(false);
                    }}
                  >
                    <Text style={[
                      styles.modalOptionText,
                      formData.reservationTime === slot.value && styles.modalOptionTextActive
                    ]}>
                      {slot.display}
                    </Text>
                  </TouchableOpacity>
                ))
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  backButton: {
    padding: 8,
  },
  backIcon: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  headerTitle: {
    flex: 1,
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  headerSpace: {
    width: 40,
  },
  stepIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
  },
  stepWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stepCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#E0E0E0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepCircleActive: {
    backgroundColor: '#DC143C',
  },
  stepNumber: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#999',
  },
  stepNumberActive: {
    color: '#fff',
  },
  stepLine: {
    width: 60,
    height: 2,
    backgroundColor: '#E0E0E0',
    marginHorizontal: 8,
  },
  stepLineActive: {
    backgroundColor: '#DC143C',
  },
  stepLabels: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 40,
    marginBottom: 20,
  },
  stepLabel: {
    fontSize: 12,
    color: '#999',
  },
  stepLabelActive: {
    color: '#DC143C',
    fontWeight: 'bold',
  },
  content: {
    flex: 1,
  },
  stepContainer: {
    flex: 1,
    padding: 20,
  },
  stepTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  stepSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 20,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    color: '#333',
  },
  input: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    backgroundColor: '#F8F9FA',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  inputError: {
    borderColor: '#DC143C',
  },
  inputText: {
    fontSize: 16,
    color: '#000',
  },
  placeholder: {
    fontSize: 16,
    color: '#999',
  },
  inputIcon: {
    fontSize: 20,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  errorText: {
    fontSize: 12,
    color: '#DC143C',
    marginTop: 4,
  },
  primaryButton: {
    backgroundColor: '#DC143C',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 20,
    flex: 1,
  },
  primaryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  secondaryButton: {
    borderWidth: 1,
    borderColor: '#DC143C',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 12,
    flex: 1,
  },
  secondaryButtonText: {
    color: '#DC143C',
    fontSize: 16,
    fontWeight: 'bold',
  },
  disabledButton: {
    opacity: 0.6,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#666',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 18,
    color: '#666',
    marginBottom: 24,
  },
  menuList: {
    flex: 1,
  },
  menuItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    marginBottom: 12,
  },
  menuItemInfo: {
    flex: 1,
  },
  menuItemName: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  menuItemCategory: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  menuItemPrice: {
    fontSize: 16,
    color: '#DC143C',
    fontWeight: 'bold',
  },
  quantityControls: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  quantityButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#DC143C',
    alignItems: 'center',
    justifyContent: 'center',
  },
  quantityButtonText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  quantityText: {
    marginHorizontal: 16,
    fontSize: 16,
    fontWeight: 'bold',
  },
  addButton: {
    backgroundColor: '#DC143C',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
  },
  addButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  cartSummary: {
    backgroundColor: '#F8F9FA',
    padding: 16,
    borderRadius: 12,
    marginTop: 20,
  },
  cartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  cartTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  clearText: {
    color: '#DC143C',
    fontSize: 14,
  },
  cartTotal: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cartTotalLabel: {
    fontSize: 16,
  },
  cartTotalAmount: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#DC143C',
  },
  confirmSection: {
    backgroundColor: '#F8F9FA',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  confirmSectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  confirmText: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  confirmSubtext: {
    fontSize: 14,
    color: '#666',
  },
  confirmRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  confirmLabel: {
    fontSize: 14,
    color: '#666',
  },
  confirmValue: {
    fontSize: 14,
    fontWeight: '600',
    flex: 1,
    textAlign: 'right',
  },
  totalRow: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  totalValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#DC143C',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '70%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  closeIcon: {
    fontSize: 24,
    color: '#666',
  },
  modalScroll: {
    maxHeight: 400,
  },
  modalOption: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  modalOptionActive: {
    backgroundColor: '#DC143C',
  },
  modalOptionText: {
    fontSize: 16,
    color: '#000',
  },
  modalOptionTextActive: {
    color: '#fff',
    fontWeight: 'bold',
  },
  noSlotsContainer: {
    padding: 40,
    alignItems: 'center',
  },
  noSlotsText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#666',
    textAlign: 'center',
  },
  noSlotsSubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 8,
    textAlign: 'center',
  },
  approvalNotice: {
    flexDirection: 'row',
    backgroundColor: '#E3F2FD',
    borderLeftWidth: 4,
    borderLeftColor: '#2196F3',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  approvalNoticeIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  approvalNoticeContent: {
    flex: 1,
  },
  approvalNoticeTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1976D2',
    marginBottom: 8,
  },
  approvalNoticeText: {
    fontSize: 14,
    color: '#424242',
    lineHeight: 20,
  },
});