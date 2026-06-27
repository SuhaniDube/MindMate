import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import BottomNavBar from '../components/BottomNavBar';
import { Ionicons } from '@expo/vector-icons';

const Exercise = ({ navigation, route }) => {
  const { userData } = route.params || {};
  const [selectedAsana, setSelectedAsana] = useState(null);

  const yogaAsanas = [
    {
      name: 'Sukhasana (Easy Pose)',
      steps: [
        'Sit and Cross Your Legs – Sit on the floor, cross your legs, and keep your spine straight.',
        'Relax Your Hands & Shoulders – Place hands on knees, relax shoulders, and keep an upright posture.',
        'Breathe & Meditate – Close your eyes, take deep breaths, and stay in the pose for a few minutes.'
      ],
      image: require('../../assets/sukhasana.jpg')
    },
    {
      name: 'Rag Doll Pose (Uttanasana Variation)',
      steps: [
        'Stand & Fold – Stand with feet hip-width apart, hinge at the hips, and fold forward.',
        'Hold Elbows & Relax – Bend your knees slightly, let your head hang, and hold opposite elbows.',
        'Sway & Breathe – Gently sway side to side, relax your neck, and take deep breaths.'
      ],
      image: require('../../assets/ragdoll.jpg')
    },
    {
      name: 'Savasana (Corpse Pose)',
      steps: [
        'Lie Down Comfortably – Lie flat on your back with arms and legs slightly apart, palms facing up.',
        'Relax Your Body – Close your eyes, release tension from head to toe, and breathe naturally.',
        'Stay Still & Breathe – Remain in this pose for 5–10 minutes, focusing on deep relaxation.'
      ],
      image: require('../../assets/savasana.jpg')
    },
    {
      name: 'Janu Shirasasana (One-Legged Seated Forward Bend)',
      steps: [
        'Sit & Extend One Leg – Sit with your legs extended, then bend one knee and place the foot against the inner thigh of the opposite leg.',
        'Fold Forward – Inhale, lengthen your spine, and exhale as you hinge at the hips, reaching toward the extended foot.',
        'Hold & Breathe – Relax your head, keep your back straight, and breathe deeply for 20–30 seconds before switching sides.'
      ],
      image: require('../../assets/janu-shirasasana.jpg')
    }
  ];

  const renderAsanaDetail = (asana) => {
    return (
      <View style={styles.asanaDetailContainer}>
        <TouchableOpacity 
          style={styles.closeButton}
          onPress={() => setSelectedAsana(null)}
        >
          <Ionicons name="close" size={24} color="#1A1A1A" />
        </TouchableOpacity>
        <Text style={styles.asanaTitle}>{asana.name}</Text>
        <Image 
          source={asana.image}
          style={styles.asanaImage}
          resizeMode="contain"
        />
        <View style={styles.stepsContainer}>
          {asana.steps.map((step, index) => (
            <View key={index} style={styles.stepItem}>
              <Text style={styles.stepNumber}>{index + 1}</Text>
              <Text style={styles.stepText}>{step}</Text>
            </View>
          ))}
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="chevron-back" size={24} color="#1A1A1A" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Exercise</Text>
      </View>

      <ScrollView style={styles.content}>
        <Text style={styles.subtitle}>Stay active, stay healthy</Text>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Yoga Asanas</Text>
          <View style={styles.asanaGrid}>
            {yogaAsanas.map((asana, index) => (
              <TouchableOpacity 
                key={index}
                style={styles.asanaCard}
                onPress={() => setSelectedAsana(asana)}
              >
                <Image 
                  source={asana.image}
                  style={styles.asanaThumbnail}
                  resizeMode="cover"
                />
                <Text style={styles.asanaName}>{asana.name}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

      </ScrollView>

      {selectedAsana && (
        <View style={styles.modalOverlay}>
          {renderAsanaDetail(selectedAsana)}
        </View>
      )}

      <BottomNavBar navigation={navigation} currentScreen="Exercise" userData={userData} />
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
  subtitle: {
    fontSize: 16,
    color: '#4A4A4A',
    marginBottom: 32,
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
  asanaGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 16,
  },
  asanaCard: {
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    width: '47%',
    marginBottom: 16,
    overflow: 'hidden',
  },
  asanaThumbnail: {
    width: '100%',
    height: 120,
  },
  asanaName: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1A1A1A',
    padding: 12,
    textAlign: 'center',
  },
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  asanaDetailContainer: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    width: '100%',
    maxHeight: '80%',
  },
  closeButton: {
    alignSelf: 'flex-end',
    marginBottom: 16,
  },
  asanaTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 16,
    textAlign: 'center',
  },
  asanaImage: {
    width: '100%',
    height: 200,
    marginBottom: 20,
  },
  stepsContainer: {
    gap: 12,
  },
  stepItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  stepNumber: {
    width: 24,
    height: 24,
    backgroundColor: '#F0F0F0',
    borderRadius: 12,
    textAlign: 'center',
    lineHeight: 24,
    fontSize: 14,
    fontWeight: '500',
    color: '#1A1A1A',
  },
  stepText: {
    flex: 1,
    fontSize: 16,
    color: '#4A4A4A',
    lineHeight: 24,
  },
  workoutGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 16,
  },
  workoutCard: {
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    padding: 20,
    width: '47%',
    alignItems: 'center',
    marginBottom: 16,
  },
  workoutTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1A1A1A',
    marginBottom: 8,
  },
  workoutDuration: {
    fontSize: 14,
    color: '#4A4A4A',
  },
  progressCard: {
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    padding: 20,
  },
  progressText: {
    fontSize: 16,
    color: '#4A4A4A',
    marginBottom: 8,
  },
});

export default Exercise; 