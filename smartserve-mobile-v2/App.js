import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import LoginScreen from './screens/LoginScreen';
import RegistrationScreen from './screens/RegistrationScreen';
import MainNavigator from './navigation/MainNavigator';
import RestaurantDetailsScreen from './screens/RestaurantDetailsScreen';
import ReservationBookingScreen from './screens/ReservationBookingScreen';
import PaymentScreen from './screens/PaymentScreen';
import MessageScreen from './screens/MessageScreen';
import MenuScreen from './screens/MenuScreen';
import LocationTrackingScreen from './screens/LocationTrackingScreen';
import NotificationsScreen from './screens/NotificationsScreen';

const Stack = createStackNavigator();

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      const token = await AsyncStorage.getItem('access_token');
      
      if (token) {
        // Decode JWT to check expiration (JWT format: header.payload.signature)
        const payload = JSON.parse(atob(token.split('.')[1]));
        const currentTime = Math.floor(Date.now() / 1000);
        
        if (payload.exp && payload.exp > currentTime) {
          // Token is still valid
          setIsLoggedIn(true);
        } else {
          // Token expired, clear it
          console.log('Token expired, clearing storage');
          await AsyncStorage.removeItem('access_token');
          await AsyncStorage.removeItem('user');
        }
      }
    } catch (error) {
      console.error('Error checking auth status:', error);
      // If there's an error, clear storage to be safe
      await AsyncStorage.removeItem('access_token');
      await AsyncStorage.removeItem('user');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    await AsyncStorage.removeItem('access_token');
    await AsyncStorage.removeItem('user');
    setIsLoggedIn(false);
  };

  if (isLoading) {
    return null; // Or a loading screen
  }

  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <Stack.Navigator
          screenOptions={{
            headerShown: false,
          }}
        >
          {isLoggedIn ? (
            <>
              <Stack.Screen name="Main">
                {props => <MainNavigator {...props} onLogout={handleLogout} />}
              </Stack.Screen>
              <Stack.Screen 
                name="RestaurantDetails" 
                component={RestaurantDetailsScreen}
              />
              <Stack.Screen 
                name="ReservationBooking" 
                component={ReservationBookingScreen}
              />
              <Stack.Screen 
                name="Payment" 
                component={PaymentScreen}
              />
              <Stack.Screen 
                name="Message" 
                component={MessageScreen}
              />
              <Stack.Screen 
                name="Menu" 
                component={MenuScreen}
              />
              <Stack.Screen 
                name="LocationTracking" 
                component={LocationTrackingScreen}
              />
              <Stack.Screen 
                name="Notifications" 
                component={NotificationsScreen}
              />
            </>
          ) : (
            <>
              <Stack.Screen name="Login">
                {props => <LoginScreen {...props} onLogin={() => setIsLoggedIn(true)} />}
              </Stack.Screen>
              <Stack.Screen name="Registration" component={RegistrationScreen} />
            </>
          )}
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
