import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const GetStarted = ({ navigation }) => {
  const handleGetStarted = () => {
    navigation.navigate('SignIn');
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        {/* Main Content Section */}
        <View style={styles.mainContent}>
          {/* Logo Section */}
          <Image
            source={require('../../assets/favicon.png')}
            style={styles.logo}
            resizeMode="contain"
          />

          {/* Text Section */}
          <Text style={styles.heading}>Your ideas,{'\n'}amplified</Text>
          <Text style={styles.description}>
            Privacy-first AI that helps you create{'\n'}in confidence.
          </Text>
        </View>

        {/* Button Section - Fixed at Bottom */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity 
            style={styles.getStartedButton}
            onPress={handleGetStarted}
          >
            <Text style={styles.getStartedButtonText}>Get Started</Text>
          </TouchableOpacity>
        </View>
      </View>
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
    justifyContent: 'space-between', // This spreads the content and button
    padding: 24,
  },
  mainContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    width: 60,
    height: 60,
    marginBottom: 40,
  },
  heading: {
    fontSize: 32,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 16,
    color: '#1A1A1A',
  },
  description: {
    fontSize: 16,
    textAlign: 'center',
    color: '#4A4A4A',
    marginBottom: 40,
  },
  buttonContainer: {
    width: '100%',
    maxWidth: 400,
    alignSelf: 'center',
    paddingBottom: 16, // Add some padding at the bottom
  },
  getStartedButton: {
    backgroundColor: '#C4634D',
    borderRadius: 8,
    padding: 16,
    width: '100%',
    alignItems: 'center',
  },
  getStartedButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '500',
  },
});

export default GetStarted;
