import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import DashboardScreen from './DashboardScreen';
import ReservationScreen from './ReservationScreen';
import MessageScreen from './MessageScreen';
import ProfileScreen from './ProfileScreen';
import CustomTabBar from '../components/CustomTabBar';

export default function MainScreen({ onLogout }) {
  const [activeTab, setActiveTab] = useState('Dashboard');

  const renderScreen = () => {
    switch (activeTab) {
      case 'Dashboard':
        return <DashboardScreen />;
      case 'Reservation':
        return <ReservationScreen />;
      case 'Message':
        return <MessageScreen />;
      case 'Profile':
        return <ProfileScreen onLogout={onLogout} />;
      default:
        return <DashboardScreen />;
    }
  };

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.content}>
          {renderScreen()}
        </View>
      </SafeAreaView>
      <CustomTabBar activeTab={activeTab} onTabPress={setActiveTab} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  safeArea: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
});
