import React from 'react';
import { Text } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import DashboardScreen from '../screens/DashboardScreen';
import ReservationScreen from '../screens/ReservationScreen';
import MessagesListScreen from '../screens/MessagesListScreen';
import ProfileScreen from '../screens/ProfileScreen';

const Tab = createBottomTabNavigator();

function TabIcon({ icon, color }) {
  return (
    <Text style={{ fontSize: 24, color: color }}>
      {icon}
    </Text>
  );
}

export default function MainNavigator({ onLogout }) {
  const screenOpts = {
    tabBarActiveTintColor: '#DC143C',
    tabBarInactiveTintColor: '#999',
    tabBarStyle: {
      minHeight: 60,
      paddingTop: 8,
    },
    headerShown: false,
    tabBarSafeAreaInsets: {
      bottom: 0, // Let the system handle safe areas
    },
  };

  return (
    <Tab.Navigator screenOptions={screenOpts}>
      <Tab.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{
          tabBarIcon: ({ color }) => <TabIcon icon="🏠" color={color} />,
        }}
      />
      <Tab.Screen
        name="Reservation"
        component={ReservationScreen}
        options={{
          tabBarIcon: ({ color }) => <TabIcon icon="📅" color={color} />,
        }}
      />
      <Tab.Screen
        name="Messages"
        component={MessagesListScreen}
        options={{
          tabBarIcon: ({ color }) => <TabIcon icon="💬" color={color} />,
        }}
      />
      <Tab.Screen
        name="Profile"
        options={{
          tabBarIcon: ({ color }) => <TabIcon icon="👤" color={color} />,
        }}
      >
        {() => <ProfileScreen onLogout={onLogout} />}
      </Tab.Screen>
    </Tab.Navigator>
  );
}
