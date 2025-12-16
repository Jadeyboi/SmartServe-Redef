import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function CustomTabBar({ activeTab, onTabPress }) {
  const insets = useSafeAreaInsets();
  const tabs = [
    { id: 'Dashboard', icon: '🏠', label: 'Dashboard' },
    { id: 'Reservation', icon: '📅', label: 'Reservation' },
    { id: 'Message', icon: '💬', label: 'Message' },
    { id: 'Profile', icon: '👤', label: 'Profile' },
  ];

  return (
    <View style={[
      styles.container,
      {
        paddingBottom: Platform.OS === 'ios' ? Math.max(insets.bottom, 8) : 8,
      }
    ]}>
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        return (
          <TouchableOpacity
            key={tab.id}
            style={styles.tab}
            onPress={() => onTabPress(tab.id)}
          >
            <Text style={[styles.icon, isActive && styles.activeIcon]}>
              {tab.icon}
            </Text>
            <Text style={[styles.label, isActive && styles.activeLabel]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
    paddingTop: 8,
    minHeight: 60,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    fontSize: 24,
    marginBottom: 4,
    opacity: 0.5,
  },
  activeIcon: {
    opacity: 1,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: '#999',
  },
  activeLabel: {
    color: '#DC143C',
  },
});
