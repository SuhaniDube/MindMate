import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, ScrollView } from 'react-native';
import { Audio } from 'expo-av';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

const Music = ({ navigation }) => {
  const [sound, setSound] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTrack, setCurrentTrack] = useState(null);
  const [tracks] = useState([
    {
      id: 1,
      title: 'Relaxing Music 1',
      source: require('../../assets/music1.mp3'),
      duration: '3:45',
    },
    {
      id: 2,
      title: 'Relaxing Music 2',
      source: require('../../assets/music2.mp3'),
      duration: '4:20',
    },
    {
      id: 3,
      title: 'Relaxing Music 3',
      source: require('../../assets/music3.mp3'),
      duration: '5:15',
    },
  ]);

  useEffect(() => {
    return sound
      ? () => {
          console.log('Unloading Sound');
          sound.unloadAsync();
        }
      : undefined;
  }, [sound]);

  const playSound = async (track) => {
    try {
      // If there's a sound playing, stop it first
      if (sound) {
        await sound.stopAsync();
        await sound.unloadAsync();
      }

      // Load and play the new sound
      const { sound: newSound } = await Audio.Sound.createAsync(track.source);
      setSound(newSound);
      setCurrentTrack(track);
      setIsPlaying(true);
      await newSound.playAsync();
    } catch (error) {
      console.error('Error playing sound:', error);
    }
  };

  const pauseSound = async () => {
    try {
      if (sound) {
        await sound.pauseAsync();
        setIsPlaying(false);
      }
    } catch (error) {
      console.error('Error pausing sound:', error);
    }
  };

  const resumeSound = async () => {
    try {
      if (sound) {
        await sound.playAsync();
        setIsPlaying(true);
      }
    } catch (error) {
      console.error('Error resuming sound:', error);
    }
  };

  const stopSound = async () => {
    try {
      if (sound) {
        await sound.stopAsync();
        await sound.unloadAsync();
        setSound(null);
        setCurrentTrack(null);
        setIsPlaying(false);
      }
    } catch (error) {
      console.error('Error stopping sound:', error);
    }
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
        <Text style={styles.headerTitle}>Music</Text>
      </View>

      {/* Main Content */}
      <View style={styles.content}>
        <View style={styles.tracksContainer}>
          {tracks.map((track) => (
            <TouchableOpacity
              key={track.id}
              style={[
                styles.trackItem,
                currentTrack?.id === track.id && styles.activeTrack,
              ]}
              onPress={() => {
                if (currentTrack?.id === track.id) {
                  if (isPlaying) {
                    pauseSound();
                  } else {
                    resumeSound();
                  }
                } else {
                  playSound(track);
                }
              }}
            >
              <View style={styles.trackInfo}>
                <Text style={styles.trackTitle}>{track.title}</Text>
                <Text style={styles.trackDuration}>{track.duration}</Text>
              </View>
              <Ionicons
                name={currentTrack?.id === track.id && isPlaying ? 'pause-circle' : 'play-circle'}
                size={40}
                color="#C4634D"
              />
            </TouchableOpacity>
          ))}
        </View>

        {currentTrack && (
          <View style={styles.controls}>
            <TouchableOpacity style={styles.controlButton} onPress={stopSound}>
              <Ionicons name="stop-circle" size={40} color="#C4634D" />
            </TouchableOpacity>
          </View>
        )}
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
    padding: 24,
  },
  tracksContainer: {
    marginBottom: 30,
  },
  trackItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F5F5F5',
    padding: 15,
    borderRadius: 12,
    marginBottom: 15,
  },
  activeTrack: {
    backgroundColor: '#FFE5E5',
  },
  trackInfo: {
    flex: 1,
  },
  trackTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 4,
  },
  trackDuration: {
    fontSize: 14,
    color: '#4A4A4A',
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 20,
  },
  controlButton: {
    padding: 10,
  },
});

export default Music;
