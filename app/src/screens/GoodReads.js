import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

const GoodReads = ({ navigation }) => {
  const [currentStoryIndex, setCurrentStoryIndex] = useState(0);

  // Array of inspiring stories
  const stories = [
    {
      title: "APJ Abdul Kalam",
      text: "Dr. APJ Abdul Kalam, the 'Missile Man of India,' rose from humble beginnings in Rameswaram to become India's 11th President. Despite financial hardships, he pursued aerospace engineering and played a crucial role in India's missile and space programs. His journey is an inspiration for millions, emphasizing hard work, dedication, and simplicity."
    },
    {
      title: "Steve Jobs",
      text: "Steve Jobs, the co-founder of Apple Inc., was once a college dropout who faced multiple failures, including being fired from his own company. However, he made a comeback, transforming Apple into one of the most valuable tech giants with revolutionary products like the iPhone, iPad, and MacBook."
    },
    {
      title: "Oprah Winfrey",
      text: "Born into poverty, Oprah Winfrey faced numerous hardships, including abuse and discrimination. However, her determination and talent led her to become one of the most influential talk show hosts in the world. She built a media empire and is now a philanthropist and billionaire."
    },
    {
      title: "Elon Musk",
      text: "Elon Musk, the visionary entrepreneur behind Tesla, SpaceX, and more, faced multiple business failures and near-bankruptcy. Despite setbacks, he persisted in his goal of revolutionizing technology, transportation, and space exploration. His story highlights perseverance and innovation."
    },
    {
      title: "J.K. Rowling",
      text: "J.K. Rowling, the author of Harry Potter, was once a struggling single mother living on welfare. After facing multiple rejections, she finally published her first book, which became a global phenomenon. Her journey showcases the power of imagination and resilience."
    },
    {
      title: "Dhirubhai Ambani",
      text: "Dhirubhai Ambani started as a small trader but later founded Reliance Industries, one of India's largest conglomerates. Through vision, risk-taking, and determination, he built an empire from scratch, inspiring many aspiring entrepreneurs."
    },
    {
      title: "Cristiano Ronaldo",
      text: "Coming from a poor background, Cristiano Ronaldo worked tirelessly to become one of the greatest footballers of all time. His journey from a small island in Portugal to global fame reflects dedication, hard work, and a never-give-up attitude."
    },
    {
      title: "Ratan Tata",
      text: "Ratan Tata led Tata Group to global heights despite challenges. His bold decisions, including acquiring Jaguar-Land Rover and launching Tata Nano, made a significant impact. His leadership and philanthropy inspire millions."
    },
    {
      title: "Sundar Pichai",
      text: "Sundar Pichai, born in a middle-class Indian family, worked his way up to become the CEO of Google. His journey from IIT Kharagpur to Silicon Valley showcases the power of education, perseverance, and humility."
    },
    {
      title: "Albert Einstein",
      text: "Albert Einstein, initially labeled a slow learner, revolutionized physics with his Theory of Relativity. Despite failures, his curiosity and persistence led to groundbreaking discoveries that changed science forever."
    },
    {
      title: "Lionel Messi",
      text: "Lionel Messi, one of the greatest footballers of all time, was diagnosed with a growth hormone deficiency as a child. Despite financial struggles, his talent was recognized by FC Barcelona, who offered to pay for his treatment. Through relentless hard work and dedication, he overcame challenges to become a multiple-time Ballon d'Or winner and a World Cup champion, inspiring millions worldwide."
    }
  ];

  const nextStory = () => {
    setCurrentStoryIndex((prevIndex) => 
      prevIndex === stories.length - 1 ? 0 : prevIndex + 1
    );
  };

  const previousStory = () => {
    setCurrentStoryIndex((prevIndex) => 
      prevIndex === 0 ? stories.length - 1 : prevIndex - 1
    );
  };

  const randomStory = () => {
    const randomIndex = Math.floor(Math.random() * stories.length);
    setCurrentStoryIndex(randomIndex);
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="chevron-back-outline" size={24} color="#1A1A1A" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Inspiring Stories</Text>
      </View>

      {/* Main Content */}
      <ScrollView style={styles.content}>
        {/* Book Icon */}
        <Image
          source={require('../../assets/favicon.png')}
          style={styles.bookIcon}
          resizeMode="contain"
        />

        {/* Story Container */}
        <View style={styles.storyContainer}>
          <Text style={styles.storyTitle}>{stories[currentStoryIndex].title}</Text>
          <Text style={styles.storyText}>{stories[currentStoryIndex].text}</Text>
        </View>

        {/* Controls */}
        <View style={styles.controls}>
          {/* Navigation Buttons */}
          <View style={styles.buttonRow}>
            <TouchableOpacity 
              style={[styles.controlButton, styles.navigationButton]}
              onPress={previousStory}
            >
              <Ionicons name="chevron-back-outline" size={24} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.controlButton, styles.randomButton]}
              onPress={randomStory}
            >
              <Ionicons name="shuffle-outline" size={24} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.controlButton, styles.navigationButton]}
              onPress={nextStory}
            >
              <Ionicons name="chevron-forward-outline" size={24} color="#fff" />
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
  bookIcon: {
    width: 120,
    height: 120,
    alignSelf: 'center',
    marginVertical: 20,
  },
  storyContainer: {
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
  },
  storyTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1A1A1A',
    marginBottom: 16,
    textAlign: 'center',
  },
  storyText: {
    fontSize: 16,
    color: '#4A4A4A',
    lineHeight: 24,
    textAlign: 'justify',
  },
  controls: {
    marginTop: 20,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  controlButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navigationButton: {
    backgroundColor: '#C4634D',
  },
  randomButton: {
    backgroundColor: '#4A90E2',
  },
});

export default GoodReads;
