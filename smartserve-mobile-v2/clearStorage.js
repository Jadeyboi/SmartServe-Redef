import AsyncStorage from '@react-native-async-storage/async-storage';

// Run this once to clear all stored data
export const clearAllStorage = async () => {
  try {
    await AsyncStorage.clear();
    console.log('✅ All AsyncStorage cleared');
  } catch (error) {
    console.error('Error clearing storage:', error);
  }
};

// Call it
clearAllStorage();
