import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import MainNavigator from './MainNavigator';
import RestaurantDetailsScreen from '../screens/RestaurantDetailsScreen';

const Stack = createStackNavigator();

export default function AppNavigator({ onLogout }) {
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          cardStyle: { backgroundColor: '#fff' },
        }}
      >
        <Stack.Screen name="Main">
          {props => <MainNavigator {...props} onLogout={onLogout} />}
        </Stack.Screen>
        <Stack.Screen 
          name="RestaurantDetails" 
          component={RestaurantDetailsScreen}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}