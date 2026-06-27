import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Alert, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import BottomNavBar from '../components/BottomNavBar';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import * as FileSystem from 'expo-file-system';
import { parse } from 'csv-parse/sync';

const Recommendation = ({ navigation }) => {
  const [recommendations, setRecommendations] = useState([]);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadUserData();
    loadRecommendations();
  }, []);

  const loadUserData = async () => {
    try {
      const data = await AsyncStorage.getItem('userSurveyData');
      if (data) {
        const parsedData = JSON.parse(data);
        // Validate the data structure
        if (typeof parsedData === 'object' && parsedData !== null) {
          setUserData(parsedData);
        } else {
          throw new Error('Invalid user data format');
        }
      } else {
        console.log('No user data found');
      }
    } catch (err) {
      console.error('Error loading user data:', err);
      setError('Failed to load user data. Please complete the daily survey first.');
    }
  };

  const loadRecommendations = async () => {
    try {
      const filePath = FileSystem.documentDirectory + 'updated_recommendations_merged.csv';
      
      // Check if file exists
      const fileInfo = await FileSystem.getInfoAsync(filePath);
      if (!fileInfo.exists) {
        throw new Error('Recommendations file not found');
      }

      const fileContent = await FileSystem.readAsStringAsync(filePath);
      if (!fileContent) {
        throw new Error('Empty recommendations file');
      }

      const records = parse(fileContent, {
        columns: true,
        skip_empty_lines: true,
      });

      if (!Array.isArray(records) || records.length === 0) {
        throw new Error('No recommendations found in the file');
      }

      const processedRecommendations = processRecommendations(records);
      setRecommendations(processedRecommendations);
    } catch (err) {
      console.error('Error loading recommendations:', err);
      setError('Failed to load recommendations. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const processRecommendations = (records) => {
    if (!userData) {
      // Return general recommendations if no user data
      return records.slice(0, 4).map((record, index) => ({
        id: index.toString(),
        title: record.recommendation_1,
        category: 'general',
        priority: 'medium',
        description: getRecommendationDescription(record.recommendation_1),
      }));
    }

    try {
      // Find the most similar user profile from the dataset
      const similarProfile = records.find(record => {
        const sleepHoursMatch = Math.abs(parseFloat(record.Sleep_Hours) - parseFloat(userData.sleepHours)) < 2;
        const sleepQualityMatch = record.Sleep_Quality === userData.sleepQuality;
        const stressLevelMatch = Math.abs(parseFloat(record.Stress_Level) - parseFloat(userData.stressLevel)) < 1;
        return sleepHoursMatch && sleepQualityMatch && stressLevelMatch;
      });

      if (similarProfile) {
        return [
          {
            id: '1',
            title: similarProfile.recommendation_1,
            category: 'primary',
            priority: 'high',
            description: getRecommendationDescription(similarProfile.recommendation_1),
          },
          {
            id: '2',
            title: similarProfile.recommendation_2,
            category: 'secondary',
            priority: 'medium',
            description: getRecommendationDescription(similarProfile.recommendation_2),
          },
          {
            id: '3',
            title: similarProfile.recommendation_3,
            category: 'secondary',
            priority: 'medium',
            description: getRecommendationDescription(similarProfile.recommendation_3),
          },
          {
            id: '4',
            title: similarProfile.recommendation_4,
            category: 'secondary',
            priority: 'low',
            description: getRecommendationDescription(similarProfile.recommendation_4),
          },
        ];
      }

      // If no similar profile found, return general recommendations
      return records.slice(0, 4).map((record, index) => ({
        id: index.toString(),
        title: record.recommendation_1,
        category: 'general',
        priority: 'medium',
        description: getRecommendationDescription(record.recommendation_1),
      }));
    } catch (err) {
      console.error('Error processing recommendations:', err);
      return [];
    }
  };

  const getRecommendationDescription = (recommendation) => {
    const category = recommendation.split(':')[0];
    switch (category) {
      case 'Exercise':
        return 'Physical activities to improve overall health and well-being';
      case 'Music':
        return 'Soothing or uplifting music to enhance mood and reduce stress';
      case 'Quotes':
        return 'Inspirational quotes to boost morale and encourage positive thinking';
      case 'Meditation':
        return 'Mindfulness practices to enhance relaxation and mental clarity';
      case 'Self Journal':
        return 'Personal reflection to process thoughts and emotions';
      case 'Expert Therapy':
        return 'Professional guidance for mental well-being';
      case 'Podcast':
        return 'Educational content for knowledge and inspiration';
      case 'Motivational Stories':
        return 'Inspiring narratives for personal growth';
      default:
        return 'General wellness recommendation';
    }
  };

  const filterRecommendations = (query) => {
    setSearchQuery(query);
  };

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'Exercise':
        return 'fitness-outline';
      case 'Music':
        return 'musical-notes-outline';
      case 'Quotes':
        return 'quote-outline';
      case 'Meditation':
        return 'leaf-outline';
      case 'Self Journal':
        return 'journal-outline';
      case 'Expert Therapy':
        return 'people-outline';
      case 'Podcast':
        return 'mic-outline';
      case 'Motivational Stories':
        return 'book-outline';
      default:
        return 'star-outline';
    }
  };

  const renderRecommendationItem = ({ item }) => {
    if (!item || !item.title) return null;

    const category = item.title.split(':')[0];
    return (
      <TouchableOpacity
        style={[
          styles.recommendationCard,
          item.priority === 'high' && styles.highPriorityCard,
        ]}
        onPress={() => {
          if (navigation && item.category) {
            navigation.navigate(item.category, { recommendation: item });
          } else {
            Alert.alert('Error', 'Unable to navigate to this recommendation');
          }
        }}
      >
        <View style={styles.cardContent}>
          <View style={styles.cardHeader}>
            <Ionicons
              name={getCategoryIcon(category)}
              size={24}
              color="#007AFF"
            />
            <Text style={styles.poseName}>{item.title}</Text>
            <Ionicons name="chevron-forward" size={24} color="#007AFF" />
          </View>
          <Text style={styles.description}>{item.description}</Text>
          <View style={styles.cardFooter}>
            <View style={styles.categoryTag}>
              <Text style={styles.categoryText}>{item.category}</Text>
            </View>
            <View style={styles.priorityTag}>
              <Text style={styles.priorityText}>{item.priority}</Text>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const renderCategoryFilter = () => (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.categoryContainer}
    >
      {['all', 'primary', 'secondary', 'general'].map((category) => (
        <TouchableOpacity
          key={category}
          style={[
            styles.categoryButton,
            selectedCategory === category && styles.selectedCategory,
          ]}
          onPress={() => setSelectedCategory(category)}
        >
          <Text
            style={[
              styles.categoryButtonText,
              selectedCategory === category && styles.selectedCategoryText,
            ]}
          >
            {category.charAt(0).toUpperCase() + category.slice(1)}
          </Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );

  const renderUserMetrics = () => (
    <View style={styles.metricsContainer}>
      <Text style={styles.metricsTitle}>Your Daily Progress</Text>
      <View style={styles.metricsGrid}>
        <View style={styles.metricItem}>
          <Ionicons name="fitness-outline" size={24} color="#007AFF" />
          <Text style={styles.metricValue}>{userData?.exerciseHours || '0'} hrs</Text>
          <Text style={styles.metricLabel}>Exercise</Text>
        </View>
        <View style={styles.metricItem}>
          <Ionicons name="water-outline" size={24} color="#00BCD4" />
          <Text style={styles.metricValue}>{userData?.waterIntake || '0'} L</Text>
          <Text style={styles.metricLabel}>Water</Text>
        </View>
        <View style={styles.metricItem}>
          <Ionicons name="moon-outline" size={24} color="#9C27B0" />
          <Text style={styles.metricValue}>{userData?.sleepHours || '0'} hrs</Text>
          <Text style={styles.metricLabel}>Sleep</Text>
        </View>
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading personalized recommendations...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  }

  const filteredRecommendations = recommendations.filter(rec => {
    const matchesSearch = rec.title.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || rec.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.heading}>Your Recommendations</Text>
          <Text style={styles.subheading}>
            {userData ? 'Based on your daily survey responses' : 'Complete the daily survey for personalized recommendations'}
          </Text>
        </View>

        {renderUserMetrics()}

        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color="#666" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search recommendations..."
            value={searchQuery}
            onChangeText={filterRecommendations}
            placeholderTextColor="#666"
          />
        </View>

        {renderCategoryFilter()}

        {filteredRecommendations.length > 0 ? (
          filteredRecommendations.map((item) => renderRecommendationItem({ item }))
        ) : (
          <View style={styles.noResultsContainer}>
            <Text style={styles.noResultsText}>No recommendations found</Text>
          </View>
        )}
      </ScrollView>
      <BottomNavBar navigation={navigation} currentScreen="Recommendation" />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  header: {
    marginBottom: 24,
  },
  heading: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
  },
  subheading: {
    fontSize: 16,
    color: '#666',
    marginTop: 4,
  },
  metricsContainer: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  metricsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  metricsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  metricItem: {
    alignItems: 'center',
    flex: 1,
  },
  metricValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 4,
  },
  metricLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingHorizontal: 12,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 16,
  },
  categoryContainer: {
    marginBottom: 16,
  },
  categoryButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F0F0F0',
    marginRight: 8,
  },
  selectedCategory: {
    backgroundColor: '#007AFF',
  },
  categoryButtonText: {
    color: '#666',
    fontWeight: '500',
  },
  selectedCategoryText: {
    color: '#fff',
  },
  recommendationCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  highPriorityCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#007AFF',
  },
  cardContent: {
    padding: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  poseName: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginLeft: 12,
  },
  description: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  categoryTag: {
    backgroundColor: '#F0F0F0',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  categoryText: {
    fontSize: 12,
    color: '#666',
  },
  priorityTag: {
    backgroundColor: '#E3F2FD',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  priorityText: {
    fontSize: 12,
    color: '#007AFF',
    fontWeight: '500',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    color: 'red',
    fontSize: 16,
  },
  noResultsContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  noResultsText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
});

export default Recommendation; 