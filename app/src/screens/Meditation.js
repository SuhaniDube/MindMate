import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Audio } from 'expo-av';
import { Ionicons } from '@expo/vector-icons';

const Meditation = ({ navigation }) => {
  const [sound, setSound] = useState();
  const [isPlaying, setIsPlaying] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(300); // 5 minutes in seconds
  const [timer, setTimer] = useState(null);

  useEffect(() => {
    // Load the audio file
    async function loadAudio() {
      const { sound } = await Audio.Sound.createAsync(
        require('../../assets/meditationguide.mp3')
      );
      setSound(sound);
    }

    loadAudio();

    // Cleanup
    return () => {
      if (sound) {
        sound.unloadAsync();
      }
    };
  }, []);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const startSession = async () => {
    if (!isPlaying) {
      setIsPlaying(true);
      await sound.playAsync();
      
      const interval = setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev <= 1) {
            clearInterval(interval);
            stopSession();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      
      setTimer(interval);
    }
  };

  const stopSession = async () => {
    if (isPlaying) {
      clearInterval(timer);
      setIsPlaying(false);
      await sound.stopAsync();
    }
  };

  const resetSession = async () => {
    clearInterval(timer);
    setTimeRemaining(300);
    setIsPlaying(false);
    await sound.stopAsync();
    await sound.setPositionAsync(0);
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="chevron-back" size={24} color="#1A1A1A" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Meditation</Text>
      </View>

      {/* Main Content */}
      <View style={styles.content}>
        {/* Meditation Icon */}
        <Image
          source={require('../../assets/favicon.png')}
          style={styles.meditationIcon}
          resizeMode="contain"
        />

        {/* Timer Display */}
        <View style={styles.timerContainer}>
          <Text style={styles.timerText}>{formatTime(timeRemaining)}</Text>
          <Text style={styles.timerLabel}>Time Remaining</Text>
        </View>

        {/* Controls */}
        <View style={styles.controls}>
          {/* Start Button Row */}
          <TouchableOpacity 
            style={[styles.controlButton, styles.startButton]}
            onPress={startSession}
            disabled={isPlaying}
          >
            <Text style={styles.startButtonText}>Start Session</Text>
          </TouchableOpacity>

          {/* Stop and Reset Row */}
          <View style={styles.buttonRow}>
            <TouchableOpacity 
              style={[styles.controlButton, styles.stopButton]}
              onPress={stopSession}
              disabled={!isPlaying}
            >
              <Text style={styles.buttonText}>Stop</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.controlButton, styles.resetButton]}
              onPress={resetSession}
            >
              <Text style={styles.buttonText}>Reset</Text>
            </TouchableOpacity>
          </View>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 24,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  backButton: {
    marginRight: 16,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '600',
    color: '#1A1A1A',
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 24,
    paddingVertical: 40,
  },
  meditationIcon: {
    width: 120,
    height: 120,
    marginBottom: 40,
  },
  timerContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  timerText: {
    fontSize: 48,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 8,
  },
  timerLabel: {
    fontSize: 16,
    color: '#4A4A4A',
  },
  controls: {
    width: '100%',
    maxWidth: 400,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
  },
  controlButton: {
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  startButton: {
    backgroundColor: '#C4634D',
    width: '100%',
  },
  stopButton: {
    backgroundColor: '#4A4A4A',
    width: '48%',
  },
  resetButton: {
    backgroundColor: '#4A4A4A',
    width: '48%',
  },
  startButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '500',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '500',
  },
});

export default Meditation;
