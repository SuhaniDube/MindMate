import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { API_URL } from '../config';
import { Ionicons } from '@expo/vector-icons';
import BottomNavbar from '../components/BottomNavBar';
import AsyncStorage from '@react-native-async-storage/async-storage';

const ProfileScreen = ({ route, navigation }) => {
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      setLoading(true);
      // First try to get data from AsyncStorage
      const storedUserData = await AsyncStorage.getItem('userData');
      if (storedUserData) {
        const parsedData = JSON.parse(storedUserData);
        setUserData(parsedData);
        setLoading(false);
        return;
      }

      // If no stored data, fetch from API
      const uid = route.params?.uid;
      if (!uid) {
        setError('User ID not found');
        setLoading(false);
        return;
      }

      const response = await fetch(`${API_URL}/api/user/${uid}`);
      const data = await response.json();
      
      if (response.ok) {
        setUserData(data);
        // Store the fetched data in AsyncStorage
        await AsyncStorage.setItem('userData', JSON.stringify(data));
      } else {
        setError(data.error || 'Failed to load user data');
      }
    } catch (err) {
      console.error('Error loading user data:', err);
      setError('Failed to load user data');
    } finally {
      setLoading(false);
    }
  };

  const handleBackPress = () => {
    navigation.goBack();
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#0000ff" />
        </View>
        <BottomNavbar navigation={navigation} currentScreen="Profile" userData={userData} />
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity 
            style={styles.retryButton}
            onPress={loadUserData}
          >
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
        <BottomNavbar navigation={navigation} currentScreen="Profile" userData={userData} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.heading}>Profile</Text>
        </View>

        <View style={styles.profileHeader}>
          <View style={styles.avatarContainer}>
            <Ionicons name="person-circle" size={80} color="#666" />
          </View>
          <Text style={styles.name}>{userData?.name}</Text>
          <Text style={styles.email}>{userData?.email}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Personal Information</Text>
          <View style={styles.infoRow}>
            <Text style={styles.label}>Age:</Text>
            <Text style={styles.value}>{userData?.age}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.label}>Gender:</Text>
            <Text style={styles.value}>{userData?.gender}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.label}>Occupation:</Text>
            <Text style={styles.value}>{userData?.occupation}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Lifestyle & Health</Text>
          <View style={styles.infoRow}>
            <Text style={styles.label}>Lifestyle Type:</Text>
            <Text style={styles.value}>{userData?.lifestyle_type}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.label}>Sleep Type:</Text>
            <Text style={styles.value}>{userData?.sleep_type}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.label}>Physical Activity:</Text>
            <Text style={styles.value}>{userData?.physical_activity}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.label}>Medication:</Text>
            <Text style={styles.value}>{userData?.medication ? 'Yes' : 'No'}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Mental Health</Text>
          <View style={styles.infoRow}>
            <Text style={styles.label}>Mood Tendency:</Text>
            <Text style={styles.value}>{userData?.mood_tendency}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.label}>Stress Sensitivity:</Text>
            <Text style={styles.value}>{userData?.stress_sensitivity}</Text>
          </View>
        </View>
      </ScrollView>
      <BottomNavbar navigation={navigation} currentScreen="Profile" userData={userData} />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  content: {
    flex: 1,
    padding: 24,
  },
  header: {
    marginBottom: 32,
  },
  heading: {
    fontSize: 32,
    fontWeight: '600',
    color: '#1A1A1A',
  },
  profileHeader: {
    alignItems: 'center',
    marginBottom: 32,
  },
  avatarContainer: {
    marginBottom: 12,
  },
  name: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  email: {
    fontSize: 16,
    color: '#666',
    marginTop: 5,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  label: {
    fontSize: 16,
    color: '#666',
  },
  value: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    color: 'red',
    fontSize: 16,
    marginBottom: 20,
    textAlign: 'center',
  },
  retryButton: {
    backgroundColor: '#C4634D',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '500',
  },
});

export default ProfileScreen; 