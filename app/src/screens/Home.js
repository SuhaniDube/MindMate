import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, ScrollView, Alert, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import BottomNavBar from '../components/BottomNavBar';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api } from '../services/api';

const SurveyModal = React.memo(({ 
  visible, 
  currentQuestionIndex, 
  surveyQuestions, 
  surveyData, 
  onSelectOption, 
  onNext, 
  onPrevious, 
  onClose 
}) => {
  const currentQuestion = surveyQuestions[currentQuestionIndex] || { options: [], field: '', question: '' };
  const progress = ((currentQuestionIndex + 1) / surveyQuestions.length) * 100;
  
  const renderOptions = React.useMemo(() => {
    if (!currentQuestion) return null;
    
    return currentQuestion.options.map((option, index) => (
      <TouchableOpacity
        key={index}
        style={[
          styles.optionButton,
          surveyData[currentQuestion.field] === option && styles.selectedOption
        ]}
        onPress={() => onSelectOption(currentQuestion.field, option)}
      >
        <Text style={[
          styles.optionText,
          surveyData[currentQuestion.field] === option && styles.selectedOptionText
        ]}>
          {option}
        </Text>
      </TouchableOpacity>
    ));
  }, [currentQuestion, surveyData, onSelectOption]);

  if (!currentQuestion) {
    return null;
  }

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent={true}
    >
      <View style={styles.modalContainer}>
        <View style={styles.modalContent}>
          <View style={styles.progressContainer}>
            <View style={[styles.progressBar, { width: `${progress}%` }]} />
            <Text style={styles.progressText}>
              Question {currentQuestionIndex + 1} of {surveyQuestions.length}
            </Text>
          </View>

          <View>
            <Text style={styles.modalTitle}>{currentQuestion.question}</Text>
            
            <View style={styles.optionsGrid}>
              {renderOptions}
            </View>
          </View>

          <View style={styles.modalButtons}>
            {currentQuestionIndex > 0 && (
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={onPrevious}
              >
                <Text style={[styles.modalButtonText, styles.cancelButtonText]}>Previous</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              style={[styles.modalButton, styles.submitButton]}
              onPress={onNext}
            >
              <Text style={styles.modalButtonText}>
                {currentQuestionIndex === surveyQuestions.length - 1 ? 'Submit' : 'Next'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
});

const Home = ({ navigation, route }) => {
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [apiStatus, setApiStatus] = useState('checking');
  const [streak, setStreak] = useState(0);
  const [lastActivityDate, setLastActivityDate] = useState(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [showSurvey, setShowSurvey] = useState(false);
  const [surveyData, setSurveyData] = useState({
    mood: '',
    sleepHours: '',
    sleepQuality: '',
    screenTime: '',
    stressLevel: '',
    waterIntake: '',
    exerciseHours: '',
    socialInteraction: '',
    workload: '',
  });

  const surveyQuestions = [
    {
      question: "How are you feeling today?",
      options: ['Lonely', 'Anxious', 'Sad', 'Happy', 'Angry', 'Guilty', 'Bored', 'Overwhelmed', 'Exhausted', 'Excited', 'Frustrated', 'Confident', 'Relaxed'],
      field: "mood"
    },
    {
      question: "How many hours did you sleep?",
      options: ['<4', '4-5', '6-7', '8-9', '10+'],
      field: "sleepHours"
    },
    {
      question: "How was your sleep quality?",
      options: ['Poor', 'Moderate', 'Good'],
      field: "sleepQuality"
    },
    {
      question: "Screen time today (hours)?",
      options: ['<1', '1-2', '2-4', '4-6', '6-8', '8-10', '10+'],
      field: "screenTime"
    },
    {
      question: "Stress level today?",
      options: ['Low', 'Medium', 'High', 'Very High'],
      field: "stressLevel"
    },
    {
      question: "Water intake (liters)?",
      options: ['<1', '1-2', '2-3', '3-4', '4-5'],
      field: "waterIntake"
    },
    {
      question: "Exercise hours?",
      options: ['0', '0.5', '1', '1.5', '2+'],
      field: "exerciseHours"
    },
    {
      question: "Social interaction (hours)?",
      options: ['<1', '1-2', '2-3', '3-4', '4+'],
      field: "socialInteraction"
    },
    {
      question: "Workload level?",
      options: ['1-3', '4-6', '7-9', '10+'],
      field: "workload"
    }
  ];

  const initializeApp = useCallback(async () => {
    try {
      setLoading(true);
      
      // Check API status first
      await api.checkStatus();
      setApiStatus('online');

      // Load user data
      await loadUserData();
      
      // Load streak data
      await loadStreakData();
    } catch (error) {
      console.error('Initialization error:', error);
      setApiStatus('error');
      Alert.alert(
        'Connection Error',
        'Unable to connect to the server. Please check your internet connection and try again.',
        [{ text: 'OK' }]
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    initializeApp();
  }, [initializeApp]);

  const loadUserData = async () => {
    try {
      // First try to get data from route params
      if (route.params?.userData) {
        setUserData(route.params.userData);
        return;
      }

      // If no route params, try AsyncStorage
      const storedUserData = await AsyncStorage.getItem('userData');
      
      if (storedUserData) {
        try {
          const parsedData = JSON.parse(storedUserData);
          setUserData(parsedData);
          return;
        } catch (parseError) {
          console.error('Error parsing stored user data:', parseError);
          await AsyncStorage.removeItem('userData');
        }
      }

      // If no valid data found, redirect to SignIn
      Alert.alert(
        'Session Expired',
        'Please log in again to continue.',
        [{ text: 'OK', onPress: () => navigation.navigate('SignIn') }]
      );
    } catch (error) {
      console.error('Error loading user data:', error);
      Alert.alert(
        'Error',
        'Failed to load user data. Please try logging in again.',
        [{ text: 'OK', onPress: () => navigation.navigate('SignIn') }]
      );
    }
  };

  const loadStreakData = async () => {
    try {
      const storedStreak = await AsyncStorage.getItem('userStreak');
      const storedLastActivity = await AsyncStorage.getItem('lastActivityDate');
      
      if (storedStreak) {
        setStreak(parseInt(storedStreak));
      }
      if (storedLastActivity) {
        setLastActivityDate(new Date(storedLastActivity));
      }
    } catch (error) {
      console.error('Error loading streak data:', error);
    }
  };

  const updateStreak = async () => {
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      if (!lastActivityDate) {
        // First activity ever
        setStreak(1);
        setLastActivityDate(today);
        await AsyncStorage.setItem('userStreak', '1');
        await AsyncStorage.setItem('lastActivityDate', today.toISOString());
        return;
      }

      const lastActivity = new Date(lastActivityDate);
      lastActivity.setHours(0, 0, 0, 0);
      
      const daysDifference = Math.floor((today - lastActivity) / (1000 * 60 * 60 * 24));
      
      if (daysDifference === 1) {
        // Next day, increment streak
        const newStreak = streak + 1;
        setStreak(newStreak);
        setLastActivityDate(today);
        await AsyncStorage.setItem('userStreak', newStreak.toString());
        await AsyncStorage.setItem('lastActivityDate', today.toISOString());
      } else if (daysDifference > 1) {
        // Streak broken, reset to 1
        setStreak(1);
        setLastActivityDate(today);
        await AsyncStorage.setItem('userStreak', '1');
        await AsyncStorage.setItem('lastActivityDate', today.toISOString());
      }
    } catch (error) {
      console.error('Error updating streak:', error);
    }
  };

  const handleNavigation = async (screen) => {
    console.log('Navigation attempted to:', screen);
    console.log('Current userData:', userData);
    
    if (!userData) {
      console.log('No user data found, redirecting to SignIn');
      Alert.alert('Error', 'Please log in to continue');
      navigation.navigate('SignIn');
      return;
    }
    
    // Update streak when starting an activity
    if (screen !== 'Chat' && screen !== 'SignIn') {
      await updateStreak();
    }
    
    console.log('Navigating to:', screen);
    navigation.navigate(screen);
  };

  const handleSurveySubmit = async () => {
    try {
      if (!userData || !userData.uid) {
        Alert.alert('Error', 'User not logged in. Please log in to submit survey.');
        return;
      }

      // Save survey data to AsyncStorage
      const surveyDataWithDate = {
        ...surveyData,
        date: new Date().toISOString(),
        userId: userData.uid,
      };
      
      await AsyncStorage.setItem('dailySurvey', JSON.stringify(surveyDataWithDate));
      
      // Send data to Firebase via Flask server
      try {
        const response = await fetch(`${api.baseURL}/api/survey`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(surveyDataWithDate),
        });
        
        const result = await response.json();
        
        if (!response.ok) {
          console.error('Survey submission error:', result);
          throw new Error(result.error || 'Failed to submit survey to server');
        }
        
        console.log('Survey submitted to server:', result);
      } catch (serverError) {
        console.error('Server error:', serverError);
        // Allow continuing even if server submission fails
        // Data is already saved to AsyncStorage for offline access
      }
      
      // Update streak
      await updateStreak();
      
      // Close survey and reset data
      setShowSurvey(false);
      setSurveyData({
        mood: '',
        sleepHours: '',
        sleepQuality: '',
        screenTime: '',
        stressLevel: '',
        waterIntake: '',
        exerciseHours: '',
        socialInteraction: '',
        workload: '',
      });
      
      Alert.alert('Success', 'Daily survey completed successfully!');
    } catch (error) {
      console.error('Error submitting survey:', error);
      Alert.alert('Error', 'Failed to save survey data. Please try again.');
    }
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex < surveyQuestions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      handleSurveySubmit();
    }
  };

  const handlePreviousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    }
  };

  const handleSelectOption = useCallback((field, option) => {
    setSurveyData(prev => ({ ...prev, [field]: option }));
    // Auto-advance to next question after a short delay
    setTimeout(handleNextQuestion, 500);
  }, []);

  if (loading) {
    console.log('Rendering loading state');
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text>Loading...</Text>
          {apiStatus === 'error' && (
            <Text style={styles.errorText}>
              Warning: Cannot connect to server. Some features may not work.
            </Text>
          )}
        </View>
      </SafeAreaView>
    );
  }

  console.log('Rendering main view with userData:', userData);
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.content}>
        {/* Header Section */}
        <View style={styles.header}>
          <Image
            source={require('../../assets/favicon.png')}
            style={styles.appIcon}
            resizeMode="contain"
          />
          <Text style={styles.heading}>Hey {userData?.name || 'User'}</Text>
          <Text style={styles.subheading}>How are you feeling today?</Text>
          <View style={styles.streakContainer}>
            <Text style={styles.streakText}>🔥 {streak} Day Streak</Text>
          </View>
          {apiStatus === 'error' && (
            <Text style={styles.errorText}>
              Warning: Cannot connect to server. Some features may not work.
            </Text>
          )}
        </View>

        {/* Daily Survey Button */}
        <TouchableOpacity 
          style={styles.surveyButton}
          onPress={() => setShowSurvey(true)}
        >
          <Text style={styles.surveyButtonText}>Take Daily Survey</Text>
        </TouchableOpacity>

        {/* Activities Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Activities</Text>
          <View style={styles.activitiesGrid}>
            <TouchableOpacity 
              style={[styles.activityButton, !userData && styles.disabledButton]}
              onPress={() => handleNavigation('Meditation')}
              disabled={!userData}
            >
              <Text style={styles.emojiText}>🧘‍♂️</Text>
              <Text style={styles.activityButtonText}>Meditation</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.activityButton, !userData && styles.disabledButton]}
              onPress={() => handleNavigation('Music')}
              disabled={!userData}
            >
              <Text style={styles.emojiText}>🎵</Text>
              <Text style={styles.activityButtonText}>Music</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.activityButton, !userData && styles.disabledButton]}
              onPress={() => handleNavigation('SelfJournal')}
              disabled={!userData}
            >
              <Text style={styles.emojiText}>📝</Text>
              <Text style={styles.activityButtonText}>Self Journal</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.activityButton, !userData && styles.disabledButton]}
              onPress={() => handleNavigation('GoodReads')}
              disabled={!userData}
            >
              <Text style={styles.emojiText}>📚</Text>
              <Text style={styles.activityButtonText}>Good Reads</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.activityButton, !userData && styles.disabledButton]}
              onPress={() => handleNavigation('Exercise')}
              disabled={!userData}
            >
              <Text style={styles.emojiText}>💪</Text>
              <Text style={styles.activityButtonText}>Exercise</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.activityButton, !userData && styles.disabledButton]}
              onPress={() => handleNavigation('ExpertTalk')}
              disabled={!userData}
            >
              <Text style={styles.emojiText}>👨‍⚕️</Text>
              <Text style={styles.activityButtonText}>Expert Talk</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.activityButton, !userData && styles.disabledButton]}
              onPress={() => handleNavigation('Quotes')}
              disabled={!userData}
            >
              <Text style={styles.emojiText}>💭</Text>
              <Text style={styles.activityButtonText}>Quotes</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
      <BottomNavBar navigation={navigation} currentScreen="Home" userData={userData} />
      <SurveyModal 
        visible={showSurvey}
        currentQuestionIndex={currentQuestionIndex}
        surveyQuestions={surveyQuestions}
        surveyData={surveyData}
        onSelectOption={handleSelectOption}
        onNext={handleNextQuestion}
        onPrevious={handlePreviousQuestion}
        onClose={() => setShowSurvey(false)}
      />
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
  },
  appIcon: {
    width: 60,
    height: 60,
    marginBottom: 16,
  },
  heading: {
    fontSize: 32,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 8,
  },
  subheading: {
    fontSize: 16,
    color: '#4A4A4A',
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
  activitiesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 16,
  },
  activityButton: {
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    padding: 20,
    width: '47%',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    minHeight: 120,
  },
  emojiText: {
    fontSize: 32,
    marginBottom: 8,
  },
  activityButtonText: {
    color: '#1A1A1A',
    fontSize: 16,
    fontWeight: '500',
    textAlign: 'center',
  },
  errorText: {
    color: '#FF3B30',
    fontSize: 14,
    textAlign: 'center',
    marginTop: 8,
  },
  disabledButton: {
    opacity: 0.5,
  },
  streakContainer: {
    backgroundColor: '#FFE5E5',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginTop: 16,
    alignSelf: 'center',
  },
  streakText: {
    color: '#FF6B6B',
    fontSize: 16,
    fontWeight: 'bold',
  },
  surveyButton: {
    backgroundColor: '#C4634D',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginBottom: 32,
  },
  surveyButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '500',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    width: '90%',
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  progressContainer: {
    width: '100%',
    height: 4,
    backgroundColor: '#F5F5F5',
    borderRadius: 2,
    marginBottom: 20,
    position: 'relative',
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#C4634D',
    borderRadius: 2,
  },
  progressText: {
    position: 'absolute',
    right: 0,
    top: -20,
    fontSize: 12,
    color: '#4A4A4A',
  },
  optionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 12,
    marginVertical: 20,
  },
  optionButton: {
    backgroundColor: '#F5F5F5',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
    minWidth: '45%',
    alignItems: 'center',
  },
  selectedOption: {
    backgroundColor: '#C4634D',
    transform: [{ scale: 1.05 }],
  },
  optionText: {
    color: '#1A1A1A',
    fontSize: 16,
    fontWeight: '500',
  },
  selectedOptionText: {
    color: '#fff',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  modalButton: {
    flex: 1,
    padding: 15,
    borderRadius: 12,
    marginHorizontal: 5,
  },
  cancelButton: {
    backgroundColor: '#F5F5F5',
  },
  submitButton: {
    backgroundColor: '#C4634D',
  },
  modalButtonText: {
    color: '#fff',
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '600',
  },
  cancelButtonText: {
    color: '#1A1A1A',
  },
});

export default Home;
