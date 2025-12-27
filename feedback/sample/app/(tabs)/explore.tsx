import { Platform, StyleSheet, Text, View, ScrollView, FlatList, TouchableOpacity, TextInput, Alert, BackHandler, Animated } from 'react-native';
import { useEffect, useState, useRef } from 'react';
import { useRouter, useFocusEffect } from 'expo-router';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { ThemedText } from '@/components/themed-text';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import { Redirect } from 'expo-router';

interface Feedback {
  id: string;
  client: { id: string; username: string; contact_number: string; email: string };
  domain: string;
  responses: { question: string; answer: string }[];
  suggestions: string;
  representative_name: string;
  rating: number;
  star_rating: string;
  submission_date: string;
}

interface User {
  id: string;
  username: string;
  email: string;
  contact_number: string;
}
export default function TabTwoScreen() {
  const router = useRouter();
  const auth = useAuth();
  const user = auth?.user;
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [showUsers, setShowUsers] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedFeedbacks, setExpandedFeedbacks] = useState<Set<string>>(new Set());
  const [selectedRating, setSelectedRating] = useState<number | null>(null);
  const [bloomingStars, setBloomingStars] = useState<{ id: string; particles: any[] }>({ id: '', particles: [] });
  const bloomAnim = useRef(new Animated.Value(0)).current;

  useFocusEffect(() => {
    const onBackPress = () => {
      if (user?.is_admin) {
        router.replace('/(auth)/admin-login');
        return true; // Prevent default back behavior
      }
      return false; // Allow default back behavior for non-admin users
    };

    const subscription = BackHandler.addEventListener('hardwareBackPress', onBackPress);

    return () => subscription.remove();
  });

  useEffect(() => {
    if (user?.is_admin) {
      fetchData();
    }
  }, [user]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [feedbackResponse, usersResponse] = await Promise.all([
        axios.get('http://192.168.1.183:8000/api/feedback/'),
        axios.get('http://192.168.1.183:8000/api/users/')
      ]);
      setFeedbacks(feedbackResponse.data);
      setUsers(usersResponse.data);
    } catch (error) {
      console.error('Error fetching data:', error);
      Alert.alert('Error', 'Failed to fetch data. Please check backend connection.');
    } finally {
      setLoading(false);
    }
  };

  const filteredUsers = users.filter((user: User) =>
    user.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.contact_number.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Calculate rating counts
  const getRatingCounts = () => {
    const counts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    feedbacks.forEach((feedback) => {
      if (counts.hasOwnProperty(feedback.rating)) {
        counts[feedback.rating as keyof typeof counts]++;
      }
    });
    return counts;
  };

  const ratingCounts = getRatingCounts();

  const filteredFeedbacks = feedbacks.filter((feedback: Feedback) => {
    // Apply rating filter
    if (selectedRating !== null && feedback.rating !== selectedRating) {
      return false;
    }

    // Apply search filter
    return feedback.domain.toLowerCase().includes(searchQuery.toLowerCase()) ||
           feedback.representative_name.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const toggleExpanded = (feedbackId: string) => {
    setExpandedFeedbacks((prev: Set<string>) => {
      const newSet = new Set(prev);
      if (newSet.has(feedbackId)) {
        newSet.delete(feedbackId);
      } else {
        newSet.add(feedbackId);
      }
      return newSet;
    });
  };

  const triggerBloom = (rating: number) => {
    const particles = Array.from({ length: 8 }).map((_, i) => ({
      id: `${Date.now()}-${i}`,
      angle: (i / 8) * Math.PI * 2,
      distance: 40,
    }));
    
    setBloomingStars({ id: `bloom-${Date.now()}`, particles });
    bloomAnim.setValue(0);
    
    Animated.timing(bloomAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start(() => {
      setTimeout(() => setBloomingStars({ id: '', particles: [] }), 800);
    });
  };

  const BloomingStar = ({ particle }: { particle: any }) => {
    const opacity = bloomAnim.interpolate({
      inputRange: [0, 0.5, 1],
      outputRange: [1, 0.7, 0],
    });

    const translateX = bloomAnim.interpolate({
      inputRange: [0, 1],
      outputRange: [0, Math.cos(particle.angle) * particle.distance],
    });

    const translateY = bloomAnim.interpolate({
      inputRange: [0, 1],
      outputRange: [0, Math.sin(particle.angle) * particle.distance],
    });

    return (
      <Animated.View
        style={[
          styles.bloomParticle,
          {
            opacity,
            transform: [{ translateX }, { translateY }],
          },
        ]}
      >
        <Text style={styles.bloomStar}>★</Text>
      </Animated.View>
    );
  };

  if (user?.is_admin) {
    return (
      <LinearGradient colors={['#ec407a', '#641b9a']} style={styles.adminContainer}>
        <ScrollView>
        <View style={styles.headerContainer}>
          <Text style={styles.title}>Admin Dashboard</Text>
        </View>

        {/* Rating Filter Boxes */}
        <View style={styles.ratingFilterContainer}>
          {/* <Text style={styles.ratingFilterTitle}>Filter by Rating:</Text> */}
          <View style={styles.ratingBoxesContainer}>
            {[5, 4, 3, 2, 1].map((rating) => (
              <View key={rating} style={styles.ratingBoxWrapper}>
                <TouchableOpacity
                  style={[
                    styles.ratingBox,
                    selectedRating === rating && styles.ratingBoxSelected
                  ]}
                  onPress={() => {
                    setSelectedRating(selectedRating === rating ? null : rating);
                  }}
                >
                  <Text style={[
                    styles.ratingBoxStars,
                    selectedRating === rating && { color: '#fff' }
                  ]}>
                    {rating}★
                  </Text>
                  <Text style={[
                    styles.ratingBoxCount,
                    selectedRating === rating && { color: '#fff' }
                  ]}>
                    {ratingCounts[rating as keyof typeof ratingCounts]}
                  </Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>
          {selectedRating && (
            <TouchableOpacity
              style={styles.clearFilterButton}
              onPress={() => setSelectedRating(null)}
            >
              <Text style={styles.clearFilterText}>Clear Filter</Text>
            </TouchableOpacity>
          )}
        </View>

        <TextInput
          style={styles.searchInput}
          placeholder="Search..."
          value={searchQuery}
          onChangeText={setSearchQuery}
        />

        {loading ? (
          <Text>Loading data...</Text>
        ) : (
          <View>
            <TouchableOpacity
              style={styles.toggleButton}
              onPress={() => setShowUsers(!showUsers)}
            >
              <Text style={styles.toggleButtonText}>
                {showUsers ? 'Show Feedbacks' : 'Show Users'}
              </Text>
            </TouchableOpacity>

            {showUsers ? (
              <View>
                <Text style={styles.sectionTitle}>All Users ({filteredUsers.length}{searchQuery ? ` / ${users.length}` : ''})</Text>
                <FlatList
                  data={filteredUsers}
                  keyExtractor={(item: User) => item.id}
                  renderItem={({ item }: { item: User }) => (
                    <View style={styles.itemCard}>
                      <Text style={styles.itemTitle}>Username: {item.username}</Text>
                      <Text>Email: {item.email}</Text>
                      <Text>Contact no: {item.contact_number}</Text>
                    </View>
                  )}
                  contentContainerStyle={styles.listContainer}
                  scrollEnabled={false}
                />
              </View>
            ) : (
              <View>
                <Text style={styles.sectionTitle}>All Feedbacks ({filteredFeedbacks.length}{searchQuery ? ` / ${feedbacks.length}` : ''})</Text>
                <FlatList
                  data={filteredFeedbacks}
                  keyExtractor={(item: Feedback) => item.id}
                  renderItem={({ item }: { item: Feedback }) => (
                    <View style={styles.feedbackItem}>
                      <Text style={styles.feedbackTitle}>Domain: {item.domain}</Text>
                      <Text style={styles.feedbackTitle}>Username: {item.client.username}</Text>
                      <Text>Contact no: {item.client.contact_number}</Text>
                      <Text>Email: {item.client.email}</Text>

                      <Text>Representative: {item.representative_name}</Text>
                      <View style={styles.ratingContainer}>
                        <Text style={styles.ratingLabel}>Rating: </Text>
                        <Text style={styles.stars}>
                          {'★'.repeat(item.rating)}{'☆'.repeat(5 - item.rating)}
                        </Text>
                        <Text style={styles.ratingNumber}> ({item.rating}/5)</Text>
                      </View>
                      <Text style={styles.starRatingText}>Star Rating: {item.star_rating}</Text>
                      <TouchableOpacity onPress={() => toggleExpanded(item.id)}>
                        <Text style={styles.responsesHeader}>
                          Responses: {expandedFeedbacks.has(item.id) ? '▼' : '▶'}
                        </Text>
                      </TouchableOpacity>
                      {expandedFeedbacks.has(item.id) && item.responses.map((response: {question: string, answer: string}, index: number) => (
                        <View key={index} style={styles.responseItem}>
                          <Text style={styles.question}>Q: {response.question}</Text>
                          <Text style={styles.answer}>A: {response.answer}</Text>
                        </View>
                      ))}
                      {item.suggestions && <Text style={styles.suggestions}>Suggestions: {item.suggestions}</Text>}
                      <Text>Date: {new Date(item.submission_date).toLocaleDateString()}</Text>
                    </View>
                  )}
                  contentContainerStyle={styles.listContainer}
                  scrollEnabled={false}
                />
              </View>
            )}
          </View>
        )}
        </ScrollView>
      </LinearGradient>
    );
  }

  return (
    // <View style={styles.nonAdminContainer}>
    //   <Text style={styles.title}>Wait</Text>
    //   <Text>Give a Feedback to our Services</Text>
    //   <TouchableOpacity
    //     style={styles.feedbackButton}
    //     onPress={() => router.push('/feedbackform')}
    //   >
    //     <Text style={styles.feedbackButtonText}>Go to Feedback Form</Text>
    //   </TouchableOpacity>
    //   <TouchableOpacity
    //     style={styles.feedbackButton}
    //     onPress={() => router.push('/login')}   // Redirect to Login
    //   >
    //     <Text style={styles.feedbackButtonText}>Go to Login Page</Text>
    //   </TouchableOpacity>
    // </View>
    <Redirect href="/login" />
  );
}

const styles = StyleSheet.create({
  adminContainer: {
    flex: 1,
  },
  headerContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 10,
  },
  backButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#fff',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    alignItems: 'center',
    color: '#fff',
    
  },
  headerSpacer: {
    width: 70, // To balance the back button width
  },
  nonAdminContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  searchInput: {
    height: 40,
    borderColor: '#fff',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    marginHorizontal: 20,
    marginBottom: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
  },
  toggleButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
    marginHorizontal: 20,
    marginBottom: 20,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },
  toggleButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  feedbackButton: {
    backgroundColor: '#2563eb',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    marginTop: 20,
    alignItems: 'center',
  },
  feedbackButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
    textAlign: 'center',
  },
  itemCard: {
    backgroundColor: '#fff',
    padding: 15,
    paddingLeft: 20,
    paddingRight: 20,
    marginHorizontal: 20,
    marginVertical: 8,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  itemTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  feedbackItem: {
    backgroundColor: '#fff',
    padding: 15,
    paddingLeft: 20,
    paddingRight: 20,
    marginHorizontal: 20,
    marginVertical: 8,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  feedbackTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  responsesHeader: {
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 10,
    marginBottom: 5,
    color: '#2563eb',
  },
  responseItem: {
    marginBottom: 8,
    paddingLeft: 8,
  },
  question: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#374151',
  },
  answer: {
    fontSize: 8,
    color: '#2563eb',
    marginLeft: 10,
    fontWeight: '500',
  },
  suggestions: {
    fontSize: 14,
    marginTop: 10,
    fontStyle: 'italic',
    color: '#059669',
  },
  listContainer: {
    paddingBottom: 20,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 8,
  },
  ratingLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#374151',
  },
  stars: {
    fontSize: 18,
    color: '#ffd700',
    marginRight: 8,
  },
  ratingNumber: {
    fontSize: 14,
    color: '#6b7280',
    fontWeight: '500',
  },
  starRatingText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#374151',
    marginBottom: 8,
  },
  ratingFilterContainer: {
    marginHorizontal: 20,
    marginBottom: 20,
  },
  ratingFilterTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 12,
    textAlign: 'center',
  },
  ratingBoxesContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
    gap: 8,
  },
  ratingBoxWrapper: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  ratingBox: {
    width: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 6,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
  ratingBoxSelected: {
    backgroundColor: '#FFD700',
    borderColor: '#FFF',
    shadowColor: '#FFD700',
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  ratingBoxStars: {
    fontSize: 24,
    color: '#FFC107',
    marginBottom: 4,
    fontWeight: '600',
  },
  ratingBoxCount: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#374151',
  },
  bloomContainer: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  bloomParticle: {
    position: 'absolute',
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bloomStar: {
    fontSize: 16,
    color: '#FFD700',
  },
  clearFilterButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 6,
    alignSelf: 'center',
    borderWidth: 1,
    borderColor: '#fff',
  },
  clearFilterText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
});
