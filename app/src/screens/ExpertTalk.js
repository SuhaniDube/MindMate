import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import BottomNavBar from '../components/BottomNavBar';
import { Ionicons } from '@expo/vector-icons';

const ExpertTalk = ({ navigation, route }) => {
  const { userData } = route.params || {};

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="chevron-back" size={24} color="#1A1A1A" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Expert Talk</Text>
      </View>

      <ScrollView style={styles.content}>
        <Text style={styles.subtitle}>Connect with mental health professionals</Text>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Experts</Text>
          <View style={styles.expertList}>
            <TouchableOpacity style={styles.expertCard}>
              <View style={styles.expertInfo}>
                <Text style={styles.expertName}>Dr. R.K. Suri</Text>
                <Text style={styles.expertSpecialty}>Hypnotherapy & Psychoanalysis</Text>
                <Text style={styles.expertBio}>Ph.D. in Psychology • 40+ years experience in depression and complex mental health issues</Text>
                <Text style={styles.expertContact}>+91 7645342689</Text>
              </View>
              <View style={styles.expertStats}>
                <Text style={styles.expertRating}>⭐ 4.9</Text>
                <Text style={styles.expertExperience}>40+ years experience</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity style={styles.expertCard}>
              <View style={styles.expertInfo}>
                <Text style={styles.expertName}>Dr. Karuna Singh</Text>
                <Text style={styles.expertSpecialty}>Psychotherapy & Marital Counseling</Text>
                <Text style={styles.expertBio}>MPhil in Clinical Psychology (RCI-certified) • 25 years experience with children and adults</Text>
                <Text style={styles.expertContact}>+91 7721014545</Text>
              </View>
              <View style={styles.expertStats}>
                <Text style={styles.expertRating}>⭐ 4.8</Text>
                <Text style={styles.expertExperience}>25+ years experience</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity style={styles.expertCard}>
              <View style={styles.expertInfo}>
                <Text style={styles.expertName}>Dr. J.P. Das</Text>
                <Text style={styles.expertSpecialty}>Educational Psychology</Text>
                <Text style={styles.expertBio}>Ph.D. in Psychology • Creator of PASS Theory of Intelligence • Special needs expert</Text>
                <Text style={styles.expertContact}>+91 9146027423</Text>
              </View>
              <View style={styles.expertStats}>
                <Text style={styles.expertRating}>⭐ 4.9</Text>
                <Text style={styles.expertExperience}>35+ years experience</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity style={styles.expertCard}>
              <View style={styles.expertInfo}>
                <Text style={styles.expertName}>Dr. G.D. Boaz</Text>
                <Text style={styles.expertSpecialty}>Educational & Social Psychology</Text>
                <Text style={styles.expertBio}>Ph.D. in Psychology • Pioneer in psychology education and research in India</Text>
                <Text style={styles.expertContact}>+91 8764569817</Text>
              </View>
              <View style={styles.expertStats}>
                <Text style={styles.expertRating}>⭐ 4.8</Text>
                <Text style={styles.expertExperience}>30+ years experience</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity style={styles.expertCard}>
              <View style={styles.expertInfo}>
                <Text style={styles.expertName}>Dr. Preeti Maharaj</Text>
                <Text style={styles.expertSpecialty}>Mindfulness & Emotional Healing</Text>
                <Text style={styles.expertBio}>Master's in Psychology • Expert in self-actualization and emotional health</Text>
                <Text style={styles.expertContact}>+91 9634567237</Text>
              </View>
              <View style={styles.expertStats}>
                <Text style={styles.expertRating}>⭐ 4.7</Text>
                <Text style={styles.expertExperience}>15+ years experience</Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>

      </ScrollView>
      <BottomNavBar navigation={navigation} currentScreen="ExpertTalk" userData={userData} />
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
  expertList: {
    gap: 16,
  },
  expertCard: {
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    padding: 20,
  },
  expertInfo: {
    marginBottom: 12,
  },
  expertName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 4,
  },
  expertSpecialty: {
    fontSize: 16,
    color: '#4A4A4A',
    marginBottom: 4,
  },
  expertBio: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  expertContact: {
    fontSize: 14,
    color: '#4A4A4A',
    fontWeight: '500',
  },
  expertStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  expertRating: {
    fontSize: 14,
    color: '#FFB800',
  },
  expertExperience: {
    fontSize: 14,
    color: '#4A4A4A',
  },
  sessionCard: {
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    padding: 20,
  },
  sessionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 8,
  },
  sessionTime: {
    fontSize: 16,
    color: '#4A4A4A',
    marginBottom: 8,
  },
  sessionDescription: {
    fontSize: 14,
    color: '#666',
  },
});

export default ExpertTalk; 