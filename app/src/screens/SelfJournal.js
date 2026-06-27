import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

const SelfJournal = ({ navigation }) => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [wordCount, setWordCount] = useState(0);
  const [questionSet, setQuestionSet] = useState([]);
  const [currentQuestionNumber, setCurrentQuestionNumber] = useState(1);

  const allQuestions = [
    // General Well-Being
    "How are you really feeling today?",
    "What's one thing that made you smile today?",
    "If your emotions had a color right now, what would it be?",
    "What's been on your mind the most lately?",
    "Are you getting enough rest and relaxation?",
    // Stress & Anxiety
    "What's something that's been making you feel overwhelmed?",
    "Can you take a deep breath with me right now? In… and out… How do you feel?",
    "If stress had a shape, what would yours look like today?",
    "What's one small step you can take to lighten your load?",
    "Have you done anything today just for yourself?",
    // Self-Care & Coping
    "What's one activity that helps you feel calm and grounded?",
    "When was the last time you treated yourself with kindness?",
    "If you could take a self-care day, what would you do?",
    "What's one thing you can do right now to show yourself some love?",
    "Have you had enough water and nourishing food today?",
    // ... add all other questions here
  ];

  useEffect(() => {
    // Select 4 random questions when component mounts
    const getRandomQuestions = () => {
      const shuffled = [...allQuestions].sort(() => 0.5 - Math.random());
      return shuffled.slice(0, 4);
    };
    setQuestionSet(getRandomQuestions());
  }, []);

  const calculateWordCount = (text) => {
    const words = text.trim().split(/\s+/);
    return text.trim() === '' ? 0 : words.length;
  };

  const handleTextChange = (text) => {
    setAnswer(text);
    setWordCount(calculateWordCount(text));
  };

  const handleNext = () => {
    if (currentQuestionIndex < 3) {
      setCurrentQuestionIndex(prev => prev + 1);
      setCurrentQuestionNumber(prev => prev + 1);
      setAnswer('');
      setWordCount(0);
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
      setCurrentQuestionNumber(prev => prev - 1);
      setAnswer('');
      setWordCount(0);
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
        <Text style={styles.headerTitle}>Self Journal</Text>
      </View>

      <ScrollView style={styles.content}>
        {/* Question Number */}
        <Text style={styles.questionNumber}>Question {currentQuestionNumber}/4</Text>

        {/* Question Container */}
        <View style={styles.questionContainer}>
          <Text style={styles.questionText}>
            {questionSet[currentQuestionIndex]}
          </Text>
        </View>

        {/* Answer Input */}
        <View style={styles.answerContainer}>
          <TextInput
            style={styles.answerInput}
            multiline
            placeholder="Write your answer here (60-80 words)"
            value={answer}
            onChangeText={handleTextChange}
          />
          <Text style={[
            styles.wordCount,
            (wordCount >= 60 && wordCount <= 80) ? styles.wordCountValid : styles.wordCountInvalid
          ]}>
            {wordCount} words
          </Text>
        </View>

        {/* Navigation Buttons */}
        <View style={styles.controls}>
          <View style={styles.buttonRow}>
            <TouchableOpacity 
              style={[styles.controlButton, styles.navigationButton]}
              onPress={handlePrevious}
              disabled={currentQuestionIndex === 0}
            >
              <Ionicons name="chevron-back" size={24} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.controlButton, styles.navigationButton]}
              onPress={handleNext}
              disabled={currentQuestionIndex === 3 || wordCount < 60}
            >
              <Ionicons name="chevron-forward" size={24} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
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
  questionNumber: {
    fontSize: 16,
    color: '#4A4A4A',
    marginBottom: 16,
    textAlign: 'center',
  },
  questionContainer: {
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    padding: 20,
    marginBottom: 24,
  },
  questionText: {
    fontSize: 20,
    fontWeight: '500',
    color: '#1A1A1A',
    textAlign: 'center',
    lineHeight: 28,
  },
  answerContainer: {
    marginBottom: 32,
  },
  answerInput: {
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    padding: 16,
    minHeight: 150,
    textAlignVertical: 'top',
    fontSize: 16,
    marginBottom: 8,
  },
  wordCount: {
    textAlign: 'right',
    fontSize: 14,
    marginTop: 8,
  },
  wordCountValid: {
    color: '#4CAF50',
  },
  wordCountInvalid: {
    color: '#FF6B6B',
  },
  controls: {
    width: '100%',
    maxWidth: 400,
    alignSelf: 'center',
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
  navigationButton: {
    backgroundColor: '#C4634D',
    width: '48%',
    height: 50,
  },
});

export default SelfJournal;
