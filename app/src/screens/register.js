import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { API_URL } from '../config';

const Register = ({ navigation }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState({
    name: '',
    age: '',
    gender: '',
    occupation: '',
    lifestyle_type: '',
    medication: false,
    sleep_type: '',
    physical_activity: '',
    mood_tendency: '',
    stress_sensitivity: '',
    email: '',
    password: '',
  });

  const questions = [
    {
      id: 'name',
      question: "What's your name?",
      type: 'text',
      placeholder: 'Enter your name',
    },
    {
      id: 'age',
      question: "How old are you?",
      type: 'number',
      placeholder: 'Enter your age',
    },
    {
      id: 'gender',
      question: "What's your gender?",
      type: 'select',
      options: [
        { value: 'male', label: 'Male 👨' },
        { value: 'female', label: 'Female 👩' },
        { value: 'other', label: 'Other 🏳️‍🌈' },
      ],
    },
    {
      id: 'occupation',
      question: "What do you do?",
      type: 'select',
      options: [
        { value: 'student', label: 'Student 📚' },
        { value: 'employee', label: 'Employee 💼' },
        { value: 'entrepreneur', label: 'Entrepreneur 💡' },
        { value: 'other', label: 'Other 🎯' },
      ],
    },
    {
      id: 'lifestyle_type',
      question: "What's your lifestyle like?",
      type: 'select',
      options: [
        { value: 'active', label: 'Active & Energetic ⚡' },
        { value: 'balanced', label: 'Balanced & Moderate 🌱' },
        { value: 'relaxed', label: 'Relaxed & Easy-going 🌴' },
      ],
    },
    {
      id: 'medication',
      question: "Are you currently taking any medication for mental health?",
      type: 'boolean',
      options: [
        { value: true, label: 'Yes 💊' },
        { value: false, label: 'No ❌' },
      ],
    },
    {
      id: 'sleep_type',
      question: "How would you describe your sleep pattern?",
      type: 'select',
      options: [
        { value: 'short', label: 'Short Sleeper ⏰' },
        { value: 'normal', label: 'Normal Sleeper 🌙' },
        { value: 'long', label: 'Long Sleeper 😴' },
      ],
    },
    {
      id: 'physical_activity',
      question: "What's your physical activity level?",
      type: 'select',
      options: [
        { value: 'high', label: 'Very Active 🏃‍♂️' },
        { value: 'moderate', label: 'Moderately Active 🚶‍♂️' },
        { value: 'low', label: 'Less Active 🛋️' },
      ],
    },
    {
      id: 'mood_tendency',
      question: "How would you describe your typical mood?",
      type: 'select',
      options: [
        { value: 'very_positive', label: 'Very Positive 😊' },
        { value: 'positive', label: 'Generally Positive 🙂' },
        { value: 'neutral', label: 'Neutral 😐' },
        { value: 'negative', label: 'Generally Negative 😕' },
        { value: 'very_negative', label: 'Very Negative 😢' },
      ],
    },
    {
      id: 'stress_sensitivity',
      question: "How sensitive are you to stress?",
      type: 'select',
      options: [
        { value: 'very_low', label: 'Very Low 🧘‍♂️' },
        { value: 'low', label: 'Low 😌' },
        { value: 'moderate', label: 'Moderate 🤔' },
        { value: 'high', label: 'High 😰' },
        { value: 'very_high', label: 'Very High 😫' },
      ],
    },
    {
      id: 'email',
      question: "What's your email address?",
      type: 'text',
      placeholder: 'Enter your email',
      keyboardType: 'email-address',
    },
    {
      id: 'password',
      question: "Create a password",
      type: 'text',
      placeholder: 'Enter your password',
      secureTextEntry: true,
    },
  ];

  const handleNext = () => {
    if (currentStep < questions.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      handleSubmit();
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = async () => {
    try {
      const requiredFields = ['email', 'password', 'name', 'age', 'gender', 'occupation'];
      const missingFields = requiredFields.filter(field => !formData[field]);
      
      if (missingFields.length > 0) {
        alert(`Please fill in all required fields: ${missingFields.join(', ')}`);
        return;
      }

      console.log('Submitting registration data:', formData);

      const response = await fetch(`${API_URL}/api/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();
      console.log('Registration response:', data);

      if (response.ok) {
        alert('Registration successful! Please sign in.');
        navigation.navigate('SignIn');
      } else {
        alert(data.error || 'Registration failed. Please try again.');
      }
    } catch (error) {
      console.error('Registration error:', error);
      alert('An error occurred during registration. Please try again.');
    }
  };

  const renderQuestion = () => {
    const currentQuestion = questions[currentStep];
    
    return (
      <View style={styles.questionContainer}>
        <Text style={styles.questionText}>{currentQuestion.question}</Text>
        
        {currentQuestion.type === 'select' ? (
          <View style={styles.optionsContainer}>
            {currentQuestion.options.map((option, index) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.optionButton,
                  formData[currentQuestion.id] === option.value && styles.selectedOption,
                ]}
                onPress={() => {
                  setFormData({ ...formData, [currentQuestion.id]: option.value });
                  handleNext();
                }}
              >
                <Text style={styles.optionText}>{option.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        ) : currentQuestion.type === 'boolean' ? (
          <View style={styles.optionsContainer}>
            {currentQuestion.options.map((option, index) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.optionButton,
                  formData[currentQuestion.id] === option.value && styles.selectedOption,
                ]}
                onPress={() => {
                  setFormData({ ...formData, [currentQuestion.id]: option.value });
                  handleNext();
                }}
              >
                <Text style={styles.optionText}>{option.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        ) : (
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              placeholder={currentQuestion.placeholder}
              placeholderTextColor="#666"
              keyboardType={currentQuestion.keyboardType || 'default'}
              secureTextEntry={currentQuestion.secureTextEntry}
              value={formData[currentQuestion.id]}
              onChangeText={(text) => setFormData({ ...formData, [currentQuestion.id]: text })}
            />
            <TouchableOpacity style={styles.nextButton} onPress={handleNext}>
              <Text style={styles.nextButtonText}>Next</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.header}>
          <TouchableOpacity onPress={handleBack} style={styles.backButton}>
            <Text style={styles.backButtonText}>←</Text>
          </TouchableOpacity>
          <Text style={styles.progressText}>
            {currentStep + 1} of {questions.length}
          </Text>
        </View>

        <ScrollView style={styles.scrollView}>
          {renderQuestion()}
        </ScrollView>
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
    padding: 24,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 32,
  },
  backButton: {
    padding: 8,
  },
  backButtonText: {
    fontSize: 24,
    color: '#C4634D',
  },
  progressText: {
    marginLeft: 16,
    fontSize: 16,
    color: '#666',
  },
  scrollView: {
    flex: 1,
  },
  questionContainer: {
    flex: 1,
  },
  questionText: {
    fontSize: 24,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 32,
  },
  optionsContainer: {
    gap: 16,
  },
  optionButton: {
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
  },
  selectedOption: {
    backgroundColor: '#C4634D',
  },
  optionText: {
    fontSize: 18,
    color: '#1A1A1A',
  },
  inputContainer: {
    gap: 16,
  },
  input: {
    width: '100%',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    padding: 16,
    fontSize: 16,
  },
  nextButton: {
    backgroundColor: '#C4634D',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
  },
  nextButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '500',
  },
});

export default Register; 