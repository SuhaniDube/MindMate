import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import BottomNavBar from '../components/BottomNavBar';
import { Ionicons } from '@expo/vector-icons';

const quotes = [
  { text: "The only way to do great work is to love what you do.", author: "Steve Jobs", category: "Motivation" },
  { text: "Happiness is not something ready made. It comes from your own actions.", author: "Dalai Lama", category: "Happiness" },
  { text: "The journey of a thousand miles begins with one step.", author: "Lao Tzu", category: "Motivation" },
  { text: "Peace comes from within. Do not seek it without.", author: "Buddha", category: "Peace" },
  { text: "Success is not final, failure is not fatal: it is the courage to continue that counts.", author: "Winston Churchill", category: "Success" },
  { text: "The best way to predict the future is to create it.", author: "Peter Drucker", category: "Success" },
  { text: "Happiness is when what you think, what you say, and what you do are in harmony.", author: "Mahatma Gandhi", category: "Happiness" },
  { text: "Inner peace begins the moment you choose not to allow another person or event to control your emotions.", author: "Pema Chodron", category: "Peace" },
  { text: "The only limit to our realization of tomorrow will be our doubts of today.", author: "Franklin D. Roosevelt", category: "Motivation" },
  { text: "Success usually comes to those who are too busy to be looking for it.", author: "Henry David Thoreau", category: "Success" },
  { text: "The greatest happiness you can have is knowing that you do not necessarily require happiness.", author: "William Saroyan", category: "Happiness" },
  { text: "Peace is not absence of conflict, it is the ability to handle conflict by peaceful means.", author: "Ronald Reagan", category: "Peace" },
  { text: "The future belongs to those who believe in the beauty of their dreams.", author: "Eleanor Roosevelt", category: "Motivation" },
  { text: "Success is walking from failure to failure with no loss of enthusiasm.", author: "Winston Churchill", category: "Success" },
  { text: "Happiness is not in the mere possession of money; it lies in the joy of achievement.", author: "Franklin D. Roosevelt", category: "Happiness" },
  { text: "Peace cannot be kept by force; it can only be achieved by understanding.", author: "Albert Einstein", category: "Peace" },
  { text: "The only person you are destined to become is the person you decide to be.", author: "Ralph Waldo Emerson", category: "Motivation" },
  { text: "Success is not the key to happiness. Happiness is the key to success.", author: "Albert Schweitzer", category: "Success" },
  { text: "Happiness is not a destination, it's a journey.", author: "Zig Ziglar", category: "Happiness" },
  { text: "Peace is the beauty of life. It is sunshine. It is the smile of a child.", author: "Menachem Begin", category: "Peace" }
];

const Quotes = ({ navigation, route }) => {
  const { userData } = route.params || {};
  const [currentQuote, setCurrentQuote] = useState(quotes[0]);

  useEffect(() => {
    getRandomQuote();
  }, []);

  const getRandomQuote = () => {
    const randomIndex = Math.floor(Math.random() * quotes.length);
    setCurrentQuote(quotes[randomIndex]);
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
        <Text style={styles.headerTitle}>Daily Quotes</Text>
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.quoteCard}>
          <Text style={styles.quoteText}>"{currentQuote.text}"</Text>
          <Text style={styles.quoteAuthor}>- {currentQuote.author}</Text>
          <TouchableOpacity style={styles.newQuoteButton} onPress={getRandomQuote}>
            <Text style={styles.newQuoteButtonText}>Next Quote</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.allQuotesSection}>
          <Text style={styles.sectionTitle}>All Quotes</Text>
          {quotes.map((quote, index) => (
            <View key={index} style={styles.quoteItem}>
              <Text style={styles.quoteItemText}>"{quote.text}"</Text>
              <Text style={styles.quoteItemAuthor}>- {quote.author}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
      <BottomNavBar navigation={navigation} currentScreen="Quotes" userData={userData} />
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
  quoteCard: {
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    padding: 24,
    alignItems: 'center',
    marginBottom: 32,
  },
  quoteText: {
    fontSize: 20,
    fontStyle: 'italic',
    color: '#1A1A1A',
    textAlign: 'center',
    marginBottom: 16,
  },
  quoteAuthor: {
    fontSize: 16,
    fontWeight: '500',
    color: '#4A4A4A',
    marginBottom: 16,
  },
  newQuoteButton: {
    backgroundColor: '#4A90E2',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  newQuoteButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '500',
  },
  allQuotesSection: {
    marginTop: 32,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 16,
  },
  quoteItem: {
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  quoteItemText: {
    fontSize: 16,
    fontStyle: 'italic',
    color: '#1A1A1A',
    marginBottom: 8,
  },
  quoteItemAuthor: {
    fontSize: 14,
    color: '#4A4A4A',
  },
});

export default Quotes; 