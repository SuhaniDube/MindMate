import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, TouchableOpacity, Dimensions, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import BottomNavBar from '../components/BottomNavBar';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LineChart, BarChart } from 'react-native-chart-kit';
import { api } from '../services/api';

const { width } = Dimensions.get('window');

const Track = ({ navigation }) => {
  const [userData, setUserData] = useState(null);
  const [surveyData, setSurveyData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedMetric, setSelectedMetric] = useState('mood');
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Load user data
      const storedUserData = await AsyncStorage.getItem('userData');
      if (!storedUserData) {
        console.error('User data not found in AsyncStorage');
        throw new Error('User not logged in');
      }
      
      const parsedData = JSON.parse(storedUserData);
      console.log('User data loaded:', parsedData);
      setUserData(parsedData);
      
      // Fetch survey data from Firebase
      try {
        const apiUrl = `${api.baseURL}/api/survey/${parsedData.uid}`;
        console.log('Fetching survey data from:', apiUrl);
        
        const response = await fetch(apiUrl);
        console.log('API Response status:', response.status);
        
        if (!response.ok) {
          throw new Error(`Failed to fetch survey data: ${response.status} ${response.statusText}`);
        }
        
        const surveyData = await response.json();
        console.log('Survey data received:', surveyData);
        
        if (Array.isArray(surveyData) && surveyData.length > 0) {
          console.log('Setting survey data, count:', surveyData.length);
          setSurveyData(surveyData);
        } else {
          console.warn('Received empty survey data array from API');
          // Check local storage as fallback
          const localSurveyData = await AsyncStorage.getItem('dailySurvey');
          if (localSurveyData) {
            const parsedLocalData = JSON.parse(localSurveyData);
            console.log('Using local survey data:', parsedLocalData);
            setSurveyData([parsedLocalData]);
          } else {
            console.warn('No local survey data found either');
            setSurveyData([]);
          }
        }
      } catch (serverError) {
        console.error('Server error details:', serverError);
        
        // Fallback to AsyncStorage if server request fails
        const localSurveyData = await AsyncStorage.getItem('dailySurvey');
        if (localSurveyData) {
          console.log('Falling back to local survey data');
          setSurveyData([JSON.parse(localSurveyData)]);
        } else {
          console.warn('No local survey data available');
          setSurveyData([]);
        }
      }
    } catch (error) {
      console.error('Error loading data:', error);
      setError(error.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  const getWellnessScore = () => {
    if (!surveyData || surveyData.length === 0) return 50;
    
    const latestSurvey = surveyData[0];
    
    // Calculate wellness score based on latest survey data
    let score = 50; // Default baseline
    
    // Sleep quality affects score
    if (latestSurvey.sleepQuality === 'Good') score += 15;
    else if (latestSurvey.sleepQuality === 'Moderate') score += 7;
    else score -= 10; // Poor
    
    // Sleep hours affect score
    const sleepHours = latestSurvey.sleepHours;
    if (sleepHours === '8-9') score += 15;
    else if (sleepHours === '6-7') score += 7;
    else if (sleepHours === '4-5') score -= 5;
    else if (sleepHours === '<4') score -= 15;
    
    // Stress level affects score
    if (latestSurvey.stressLevel === 'Low') score += 15;
    else if (latestSurvey.stressLevel === 'Medium') score += 0;
    else if (latestSurvey.stressLevel === 'High') score -= 10;
    else if (latestSurvey.stressLevel === 'Very High') score -= 20;
    
    // Exercise affects score
    const exercise = latestSurvey.exerciseHours;
    if (exercise === '1.5' || exercise === '2+') score += 15;
    else if (exercise === '1') score += 10;
    else if (exercise === '0.5') score += 5;
    else score -= 5; // 0
    
    // Bound score between 0 and 100
    return Math.max(0, Math.min(100, score));
  };

  const getChartData = () => {
    if (!surveyData || surveyData.length === 0) {
      return {
        labels: ['No Data'],
        datasets: [{ data: [0] }]
      };
    }
    
    // Sort survey data by date
    const sortedData = [...surveyData].sort((a, b) => new Date(a.date) - new Date(b.date));
    
    // Get the last 7 entries (or less if not enough data)
    const recentData = sortedData.slice(-7);
    
    const labels = recentData.map(entry => {
      const date = new Date(entry.date);
      return `${date.getMonth() + 1}/${date.getDate()}`;
    });
    
    let dataPoints = [];
    
    // Prepare data based on selected metric
    switch(selectedMetric) {
      case 'mood':
        // Convert mood to numeric value for visualization
        dataPoints = recentData.map(entry => {
          const moodMap = {
            'Happy': 5, 'Excited': 5, 'Confident': 5, 'Relaxed': 4,
            'Guilty': 2, 'Bored': 2, 'Anxious': 1, 'Angry': 1, 
            'Sad': 1, 'Lonely': 1, 'Overwhelmed': 0, 'Exhausted': 0,
            'Frustrated': 0
          };
          return moodMap[entry.mood] || 3;
        });
        break;
      case 'sleepHours':
        dataPoints = recentData.map(entry => {
          const sleepMap = {
            '<4': 2, '4-5': 4, '6-7': 6, '8-9': 8, '10+': 10
          };
          return sleepMap[entry.sleepHours] || 0;
        });
        break;
      case 'stressLevel':
        dataPoints = recentData.map(entry => {
          const stressMap = {
            'Low': 1, 'Medium': 2, 'High': 3, 'Very High': 4
          };
          return stressMap[entry.stressLevel] || 0;
        });
        break;
      case 'screenTime':
        dataPoints = recentData.map(entry => {
          const screenTimeMap = {
            '<1': 1, '1-2': 1.5, '2-4': 3, '4-6': 5, 
            '6-8': 7, '8-10': 9, '10+': 11
          };
          return screenTimeMap[entry.screenTime] || 0;
        });
        break;
      case 'exerciseHours':
        dataPoints = recentData.map(entry => {
          const exerciseMap = {
            '0': 0, '0.5': 0.5, '1': 1, '1.5': 1.5, '2+': 2
          };
          return exerciseMap[entry.exerciseHours] || 0;
        });
        break;
      default:
        dataPoints = [0];
    }
    
    return {
      labels,
      datasets: [{ data: dataPoints }]
    };
  };
  
  const getMetricTitle = () => {
    const titles = {
      'mood': 'Mood',
      'sleepHours': 'Sleep Hours',
      'stressLevel': 'Stress Level',
      'screenTime': 'Screen Time',
      'exerciseHours': 'Exercise Hours'
    };
    return titles[selectedMetric] || 'Metric';
  };

  const renderMetricButtons = () => {
    const metrics = [
      { id: 'mood', label: 'Mood' },
      { id: 'sleepHours', label: 'Sleep' },
      { id: 'stressLevel', label: 'Stress' },
      { id: 'screenTime', label: 'Screen Time' },
      { id: 'exerciseHours', label: 'Exercise' }
    ];
    
    return (
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.metricsScroll}>
        {metrics.map(metric => (
          <TouchableOpacity
            key={metric.id}
            style={[
              styles.metricButton,
              selectedMetric === metric.id && styles.selectedMetricButton
            ]}
            onPress={() => setSelectedMetric(metric.id)}
          >
            <Text 
              style={[
                styles.metricButtonText,
                selectedMetric === metric.id && styles.selectedMetricButtonText
              ]}
            >
              {metric.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    );
  };

  const renderWellnessGauge = () => {
    const score = getWellnessScore();
    let color = '#FF6B6B'; // Red for lower scores
    
    if (score >= 70) {
      color = '#4CAF50'; // Green for high scores
    } else if (score >= 40) {
      color = '#FFC107'; // Yellow/orange for medium scores
    }
    
    // Calculate the filled portion of the circle
    const circumference = 2 * Math.PI * 70; // radius = 70
    const fillPercent = score / 100;
    const dashOffset = circumference * (1 - fillPercent);
    
    return (
      <View style={styles.gaugeContainer}>
        <Text style={styles.gaugeTitle}>Overall Wellness</Text>
        <View style={styles.circleContainer}>
          {/* Background Circle */}
          <View style={styles.circleBackground} />
          
          {/* Progress Circle */}
          <View style={styles.progressCircleContainer}>
            <View
              style={[
                styles.progressCircle,
                {
                  borderColor: color,
                  // Give it just the right portion filled
                  borderTopWidth: score > 50 ? 10 : 0,
                  borderRightWidth: score > 25 ? 10 : 0,
                  borderBottomWidth: score > 0 ? 10 : 0, 
                  borderLeftWidth: score > 75 ? 10 : 0 
                }
              ]}
            />
          </View>
          
          {/* Display the score in the center */}
          <View style={styles.scoreContainer}>
            <Text style={styles.scoreText}>{`${score}%`}</Text>
            <Text style={styles.scoreLabel}>Wellness</Text>
          </View>
        </View>
      </View>
    );
  };

  const renderRecentMood = () => {
    if (!surveyData || surveyData.length === 0) return null;
    
    const latestSurvey = surveyData[0];
    const mood = latestSurvey.mood;
    
    // Map moods to emojis
    const moodEmojis = {
      'Happy': '😊', 'Excited': '🤩', 'Confident': '💪', 'Relaxed': '😌',
      'Guilty': '😔', 'Bored': '😒', 'Anxious': '😰', 'Angry': '😠', 
      'Sad': '😢', 'Lonely': '🥺', 'Overwhelmed': '😫', 'Exhausted': '😴',
      'Frustrated': '😤'
    };
    
    return (
      <View style={styles.recentMoodContainer}>
        <Text style={styles.recentMoodTitle}>Recent Mood</Text>
        <Text style={styles.moodEmoji}>{moodEmojis[mood] || '😐'}</Text>
        <Text style={styles.moodText}>{mood || 'Unknown'}</Text>
      </View>
    );
  };

  const renderNoDataMessage = () => (
    <View style={styles.noDataContainer}>
      <Text style={styles.noDataText}>No survey data available yet.</Text>
      <Text style={styles.noDataSubtext}>Complete your daily survey to see your progress!</Text>
      <TouchableOpacity
        style={styles.surveyButton}
        onPress={() => navigation.navigate('Home')}
      >
        <Text style={styles.surveyButtonText}>Take Daily Survey</Text>
      </TouchableOpacity>
    </View>
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#C4634D" />
          <Text style={styles.loadingText}>Loading your data...</Text>
        </View>
        <BottomNavBar navigation={navigation} currentScreen="Track" />
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Error: {error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={fetchData}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
        <BottomNavBar navigation={navigation} currentScreen="Track" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView 
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <View style={styles.header}>
          <Text style={styles.heading}>Track Your Progress</Text>
          <Text style={styles.subheading}>Monitor your wellness journey</Text>
        </View>
        
        {surveyData.length === 0 ? (
          renderNoDataMessage()
        ) : (
          <>
            <View style={styles.metricsContainer}>
              {renderMetricButtons()}
            </View>
          
            <View style={styles.chartContainer}>
              <Text style={styles.chartTitle}>{getMetricTitle()} Trends</Text>
              <LineChart
                data={getChartData()}
                width={width - 32}
                height={220}
                chartConfig={{
                  backgroundColor: '#fff',
                  backgroundGradientFrom: '#fff',
                  backgroundGradientTo: '#fff',
                  decimalPlaces: 1,
                  color: (opacity = 1) => `rgba(196, 99, 77, ${opacity})`,
                  style: {
                    borderRadius: 16,
                  },
                }}
                bezier
                style={styles.chart}
              />
            </View>
            
            <View style={styles.gaugeRow}>
              {renderWellnessGauge()}
              {renderRecentMood()}
            </View>
            
            <View style={styles.statsContainer}>
              <Text style={styles.statsTitle}>Daily Statistics</Text>
              
              {surveyData.length > 0 && (
                <View style={styles.statsGrid}>
                  <View style={styles.statItem}>
                    <Text style={styles.statLabel}>Sleep Quality</Text>
                    <Text style={styles.statValue}>{surveyData[0].sleepQuality || 'N/A'}</Text>
                  </View>
                  <View style={styles.statItem}>
                    <Text style={styles.statLabel}>Sleep Hours</Text>
                    <Text style={styles.statValue}>{surveyData[0].sleepHours || 'N/A'}</Text>
                  </View>
                  <View style={styles.statItem}>
                    <Text style={styles.statLabel}>Stress Level</Text>
                    <Text style={styles.statValue}>{surveyData[0].stressLevel || 'N/A'}</Text>
                  </View>
                  <View style={styles.statItem}>
                    <Text style={styles.statLabel}>Screen Time</Text>
                    <Text style={styles.statValue}>{surveyData[0].screenTime || 'N/A'}</Text>
                  </View>
                  <View style={styles.statItem}>
                    <Text style={styles.statLabel}>Water Intake</Text>
                    <Text style={styles.statValue}>{surveyData[0].waterIntake || 'N/A'} L</Text>
                  </View>
                  <View style={styles.statItem}>
                    <Text style={styles.statLabel}>Exercise</Text>
                    <Text style={styles.statValue}>{surveyData[0].exerciseHours || 'N/A'} hrs</Text>
                  </View>
                </View>
              )}
            </View>
          </>
        )}
      </ScrollView>
      <BottomNavBar navigation={navigation} currentScreen="Track" />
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
    padding: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#4A4A4A',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  errorText: {
    fontSize: 16,
    color: '#FF3B30',
    textAlign: 'center',
    marginBottom: 16,
  },
  retryButton: {
    backgroundColor: '#C4634D',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '500',
  },
  header: {
    marginBottom: 24,
  },
  heading: {
    fontSize: 28,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 4,
  },
  subheading: {
    fontSize: 16,
    color: '#4A4A4A',
  },
  noDataContainer: {
    padding: 24,
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    alignItems: 'center',
    marginVertical: 24,
  },
  noDataText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1A1A1A',
    textAlign: 'center',
    marginBottom: 8,
  },
  noDataSubtext: {
    fontSize: 14,
    color: '#4A4A4A',
    textAlign: 'center',
    marginBottom: 24,
  },
  surveyButton: {
    backgroundColor: '#C4634D',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    width: '100%',
  },
  surveyButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '500',
  },
  metricsContainer: {
    marginBottom: 16,
  },
  metricsScroll: {
    flexDirection: 'row',
  },
  metricButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    marginRight: 10,
    backgroundColor: '#F5F5F5',
  },
  selectedMetricButton: {
    backgroundColor: '#C4634D',
  },
  metricButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#4A4A4A',
  },
  selectedMetricButtonText: {
    color: '#fff',
  },
  chartContainer: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 16,
  },
  chart: {
    borderRadius: 12,
    marginVertical: 8,
  },
  gaugeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  gaugeContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 10,
  },
  gaugeTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
    textAlign: 'center',
  },
  circleContainer: {
    width: 160,
    height: 160,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  circleBackground: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: '#E0E0E0',
    position: 'absolute',
  },
  progressCircleContainer: {
    width: 140,
    height: 140,
    borderRadius: 70,
    position: 'absolute',
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  progressCircle: {
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 0,
  },
  scoreContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  scoreText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1A1A1A',
  },
  scoreLabel: {
    fontSize: 12,
    color: '#1A1A1A',
    fontWeight: 'bold',
  },
  recentMoodContainer: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    flex: 1,
    marginLeft: 8,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  recentMoodTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 16,
    textAlign: 'center',
  },
  moodEmoji: {
    fontSize: 48,
    marginBottom: 8,
  },
  moodText: {
    fontSize: 16,
    color: '#4A4A4A',
    fontWeight: '500',
  },
  statsContainer: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  statsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statItem: {
    width: '48%',
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  statLabel: {
    fontSize: 14,
    color: '#4A4A4A',
    marginBottom: 4,
  },
  statValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A1A1A',
  },
});

export default Track;