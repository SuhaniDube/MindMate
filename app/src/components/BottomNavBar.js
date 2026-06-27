import React from 'react';
import { View, TouchableOpacity, Image, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const BottomNavBar = ({ navigation, currentScreen, userData }) => {
  return (
    <View style={styles.container}>
      <TouchableOpacity 
        style={styles.navItem} 
        onPress={() => navigation.navigate('Track')}
      >
        <Ionicons 
          name={currentScreen === 'Track' ? 'fitness' : 'fitness-outline'} 
          size={24} 
          color={currentScreen === 'Track' ? '#007AFFs' : '#8E8E93'} 
        />
      </TouchableOpacity>

      <TouchableOpacity 
        style={styles.navItem} 
        onPress={() => navigation.navigate('Home')}
      >
        <Ionicons 
          name={currentScreen === 'Home' ? 'home' : 'home-outline'} 
          size={24} 
          color={currentScreen === 'Home' ? '#007AFF' : '#8E8E93'} 
        />
      </TouchableOpacity>

      <TouchableOpacity 
        style={styles.navItem} 
        onPress={() => navigation.navigate('Recommendation')}
      >
        <Ionicons 
          name={currentScreen === 'Recommendation' ? 'heart' : 'heart-outline'} 
          size={24} 
          color={currentScreen === 'Recommendation' ? '#007AFF' : '#8E8E93'} 
        />
      </TouchableOpacity>

      <TouchableOpacity 
        style={styles.navItem} 
        onPress={() => navigation.navigate('Profile', { uid: userData?.uid })}
      >
        <Ionicons 
          name={currentScreen === 'Profile' ? 'person' : 'person-outline'} 
          size={24} 
          color={currentScreen === 'Profile' ? '#007AFF' : '#8E8E93'} 
        />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  navItem: {
    padding: 8,
  },
});

export default BottomNavBar; 