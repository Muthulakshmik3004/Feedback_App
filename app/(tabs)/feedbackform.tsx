import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View, Modal, FlatList, TextInput, ScrollView, Alert, Dimensions } from 'react-native';
import { Feather } from '@expo/vector-icons';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';

const { height: screenHeight } = Dimensions.get('window');

const domainOptions = [
  'IT Software',
  'IT Hardware',
  'Academy',
  'Industrial Solutions',
  'Digital Marketing',
  'Event Management',
];

const questionsByService = {
  'IT Software': [
  // {
  //   question: 'How satisfied are you with our software development methodology and coding standards?',
  //   options: ['Very Satisfied', 'Satisfied', 'Neutral', 'Dissatisfied', 'Very Dissatisfied']
  // },
  // {
  //   question: 'How would you rate the scalability and performance of our software solutions?',
  //   options: ['Excellent', 'Good', 'Average', 'Poor', 'Very Poor']
  // },
  // {
  //   question: 'Did our software security measures meet your requirements?',
  //   options: ['Exceeded expectations', 'Met expectations', 'Below expectations', 'Significantly below expectations', 'Completely inadequate']
  // },
  // {
  //   question: 'How effective was our post-deployment support and maintenance?',
  //   options: ['Very Effective', 'Effective', 'Neutral', 'Ineffective', 'Very Ineffective']
  // },
  // {
  //   question: 'How would you rate our UI/UX design quality?',
  //   options: ['Excellent', 'Good', 'Average', 'Poor']
  // },
  // {
  //   question: 'Rate the functionality and features delivered.',
  //   options: ['Excellent', 'Good', 'Average', 'Poor']
  // },
  // {
  //   question: 'How would you rate our bug-fixing and issue resolution speed?',
  //   options: ['Very Fast', 'Fast', 'Normal', 'Slow', 'Very Slow']
  // },
  // {
  //   question: 'How satisfied are you with the integration of software with your existing systems?',
  //   options: ['Very Satisfied', 'Satisfied', 'Neutral', 'Dissatisfied', 'Very Dissatisfied']
  // },
  {
    question: 'How cost-effective was the software project?',
    options: ['Excellent', 'Good', 'Average', 'Poor']
  },
  {
    question: 'Was the project delivered within the agreed timeline?',
    options: ['On Time', 'Slight Delay', 'Major Delay']
  },
  {
    question: 'Overall, how satisfied are you with our software service?',
    options: ['Excellent', 'Good', 'Average', 'Poor']
  },
  // {
  //   question: 'Would you recommend our software services?',
  //   options: ['Yes', 'Maybe', 'No']
  // },
  //   {
  //     question: 'How satisfied are you with our software development methodology and coding standards?',
  //     options: ['Very Satisfied', 'Satisfied', 'Neutral', 'Dissatisfied', 'Very ']
  //   },
  //   {
  //     question: 'How would you rate the scalability and performance of our software solutions?',
  //     options: ['Excellent', 'Good', 'Average', 'Poor', 'Very Poor']
  //   },
  {
    question: 'Rate the communication and progress updates provided during the project.',
    options: ['Excellent', 'Good', 'Average', 'Poor']
  },
    {
      question: 'Did our software security measures meet your requirements?',
      options: ['Exceeded expectations', 'Met expectations', 'Below expectations', 'Significantly below', 'Completely inadequate']
    },
    // {
    //   question: 'How effective was our post-deployment support and maintenance?',
    //   options: ['Very Effective', 'Effective', 'Neutral', 'Ineffective', 'Very Ineffective']
    // }
  ],
  'IT Hardware': [
  // {
  //   question: 'Which IT hardware service did you available?',
  //   options: ['Desktop Service', 'Laptop Service', 'Printer Service', 'Network Setup', 'CCTV Installation', 'Server Maintenance', 'Hardware Upgrade', 'Other']
  // },
  // {
  //   question: 'How would you rate the diagnosis and problem identification?',
  //   options: ['Excellent', 'Good', 'Average', 'Poor']
  // },
  // {
  //   question: 'How would you rate the repair/replacement quality?',
  //   options: ['Excellent', 'Good', 'Average', 'Poor']
  // },
  // {
  //   question: 'Was the hardware issue resolved completely?',
  //   options: ['Yes', 'Partially', 'No']
  // },
  {
    question: 'Rate the speed of repair/service.',
    options: ['Very Fast', 'Fast', 'Normal', 'Slow', 'Very Slow']
  },
  // {
  //   question: 'Rate technician professionalism and knowledge.',
  //   options: ['Excellent', 'Good', 'Average', 'Poor']
  // },
  // {
  //   question: 'How was the communication and updates provided?',
  //   options: ['Excellent', 'Good', 'Average', 'Poor']
  // },
  {
    question: 'Rate the quality of hardware/components used.',
    options: ['Excellent', 'Good', 'Average', 'Poor']
  },
  {
    question: 'How cost-effective was the hardware service?',
    options: ['Excellent', 'Good', 'Average', 'Poor']
  },
  // {
  //   question: 'Was the service completed within the promised time?',
  //   options: ['On Time', 'Slight Delay', 'Major Delay']
  // },
  {
    question: 'What is your overall satisfaction with the hardware service?',
    options: ['Excellent', 'Good', 'Average', 'Poor']
  },
  // {
  //   question: 'Would you recommend our hardware service?',
  //   options: ['Yes', 'Maybe', 'No']
  // },
    // {
    //   question: 'How satisfied are you with the hardware specifications and compatibility?',
    //   options: ['Very Satisfied', 'Satisfied', 'Neutral', 'Dissatisfied', 'Very Dissatisfied']
    // },
    // {
    //   question: 'How would you rate the hardware reliability and uptime performance?',
    //   options: ['Excellent', 'Good', 'Average', 'Poor', 'Very Poor']
    // },
    // {
    //   question: 'Did our hardware maintenance and warranty services meet your needs?',
    //   options: ['Exceeded expectations', 'Met expectations', 'Below expectations', 'Significantly below', 'Completely failed']
    // },
    {
      question: 'How effective was our hardware installation and configuration process?',
      options: ['Very Effective', 'Effective', 'Neutral', 'Ineffective', 'Very Ineffective']
    }
  ],
  'Academy': [
  //   {
  //   question: 'Which course did you enroll in?',
  //   options: ['Python', 'Data Science', 'Java', 'Web Development', 'Cloud Computing', 'Full Stack Development', 'Communication Skills', 'Other']
  // },
  {
    question: 'Rate the trainer’s knowledge.',
    options: ['Excellent', 'Good', 'Average', 'Poor']
  },
  {
    question: 'Rate the teaching method of the trainer.',
    options: ['Excellent', 'Good', 'Average', 'Poor']
  },
  {
    question: 'How was the course content quality?',
    options: ['Excellent', 'Good', 'Average', 'Poor']
  },
  {
    question: 'How helpful were the practical sessions?',
    options: ['Very Helpful', 'Helpful', 'Average', 'Not Helpful']
  },
  // {
  //   question: 'Rate the quality of learning materials.',
  //   options: ['Excellent', 'Good', 'Average', 'Poor']
  // },
  // {
  //   question: 'How would you rate the infrastructure & facilities?',
  //   options: ['Excellent', 'Good', 'Average', 'Poor']
  // },
  // {
  //   question: 'How was the behavior of the support staff?',
  //   options: ['Excellent', 'Good', 'Average', 'Poor']
  // },
  // {
  //   question: 'How effective was doubt clearing?',
  //   options: ['Excellent', 'Good', 'Average', 'Poor']
  // },
  // {
  //   question: 'Are you satisfied with the course duration?',
  //   options: ['Too Long', 'Perfect', 'Too Short']
  // },
  // {
  //   question: 'Rate the placement support provided.',
  //   options: ['Excellent', 'Good', 'Average', 'Poor', 'Not Applicable']
  // },
  {
    question: 'Rate your overall academy experience.',
    options: ['Excellent', 'Good', 'Average', 'Poor']
  },
  // {
  //   question: 'Would you recommend our academy?',
  //   options: ['Yes', 'Maybe', 'No']
  // },
  //   {
  //     question: 'How satisfied are you with the curriculum design and course structure?',
  //     options: ['Very Satisfied', 'Satisfied', 'Neutral', 'Dissatisfied', 'Very Dissatisfied']
  //   },
  //   {
  //     question: 'How practical and industry-relevant was the training content?',
  //     options: ['Very Practical', 'Practical', 'Somewhat Practical', 'Not Very Practical', 'Not Practical at All']
  //   },
  //   {
  //     question: 'How effective were the hands-on exercises and real-world projects?',
  //     options: ['Very Effective', 'Effective', 'Neutral', 'Ineffective', 'Very Ineffective']
  //   },
  //   {
  //     question: 'How would you rate the overall learning experience and skill development?',
  //     options: ['Excellent', 'Good', 'Average', 'Poor', 'Very Poor']
  //   }
  ],
  'Industrial Solutions': [
  //     {
  //   question: 'What industrial solution did we provide?',
  //   options: ['Industrial Automation', 'PLC & SCADA', 'Robotics Integration', 'Electrical System Setup', 'Mechanical System Installation', 'HVAC System', 'Maintenance Service', 'Energy Management Solution', 'Safety & Compliance', 'Other']
  // },
  {
    question: 'How is the system performance after our service?',
    options: ['Excellent', 'Good', 'Average', 'Poor']
  },
  // {
  //   question: 'Rate the installation/setup quality.',
  //   options: ['Excellent', 'Good', 'Average', 'Poor']
  // },
  {
    question: 'Rate the equipment quality used.',
    options: ['Excellent', 'Good', 'Average', 'Poor']
  },
  // {
  //   question: 'Were safety measures properly followed?',
  //   options: ['Excellent', 'Good', 'Average', 'Poor']
  // },
  // {
  //   question: 'Timeliness of project execution.',
  //   options: ['On Time', 'Slight Delay', 'Major Delay']
  // },
  {
    question: 'Rate the technical expertise of our team.',
    options: ['Excellent', 'Good', 'Average', 'Poor']
  },
  // {
  //   question: 'Speed of issue resolution.',
  //   options: ['Very Fast', 'Fast', 'Normal', 'Slow', 'Very Slow']
  // },
   {
    question: 'Rate our communication & responsiveness.',
    options: ['Excellent', 'Good', 'Average', 'Poor']
  },
  // {
  //   question: 'Rate cost-effectiveness of the service.',
  //   options: ['Excellent', 'Good', 'Average', 'Poor']
  // },
  // {
  //   question: 'Rate the quality of documentation provided.',
  //   options: ['Excellent', 'Good', 'Average', 'Poor']
  // },
  {
    question: 'Overall service quality.',
    options: ['Excellent', 'Good', 'Average', 'Poor']
  },
  // {
  //   question: 'Would you recommend our industrial solutions?',
  //   options: ['Yes', 'Maybe', 'No']
  // },
  //   {
  //     question: 'How satisfied are you with our automation and process optimization solutions?',
  //     options: ['Very Satisfied', 'Satisfied', 'Neutral', 'Dissatisfied', 'Very Dissatisfied']
  //   },
  //   {
  //     question: 'How effective were our IoT and sensor integration implementations?',
  //     options: ['Very Effective', 'Effective', 'Neutral', 'Ineffective', 'Very Ineffective']
  //   },
  //   {
  //     question: 'Did our industrial solutions improve your production efficiency and quality control?',
  //     options: ['Significantly improved', 'Moderately improved', 'No change', 'Slightly decreased', 'Significantly decreased']
  //   },
  //   {
  //     question: 'How reliable were our industrial systems and equipment performance?',
  //     options: ['Very Reliable', 'Reliable', 'Neutral', 'Unreliable', 'Very Unreliable']
  //   }
  ],
  'Digital Marketing': [
  // {
  //   question: 'Which digital marketing service did you receive?',
  //   options: ['SEO', 'Social Media Marketing', 'Google Ads', 'Facebook Ads', 'Content Marketing', 'Email Marketing', 'Website Optimization', 'Branding', 'Other']
  // },
  // {
  //   question: 'What was your primary campaign goal?',
  //   options: ['Brand Awareness', 'Lead Generation', 'Sales', 'Traffic Increase', 'Engagement', 'Other']
  // },
  // {
  //   question: 'How effective was the overall digital marketing strategy?',
  //   options: ['Excellent', 'Good', 'Average', 'Poor']
  // },
  {
    question: 'Rate the quality of content created.',
    options: ['Excellent', 'Good', 'Average', 'Poor']
  },
  {
    question: 'How would you rate the ad performance?',
    options: ['Excellent', 'Good', 'Average', 'Poor', 'Not Applicable']
  },
  {
    question: 'Rate our communication and responsiveness.',
    options: ['Excellent', 'Good', 'Average', 'Poor']
  },
  {
    question: 'Was the service delivered on time?',
    options: ['On Time', 'Slight Delay', 'Major Delay']
  },
  // {
  //   question: 'How satisfied are you with the ROI?',
  //   options: ['Excellent', 'Good', 'Average', 'Poor']
  // },
  {
    question: 'Rate the overall service quality.',
    options: ['Excellent', 'Good', 'Average', 'Poor']
  },
  // {
  //   question: 'Would you recommend our digital marketing services?',
  //   options: ['Yes', 'Maybe', 'No']
  // },
  //   {
  //     question: 'How satisfied are you with our digital marketing strategy and campaign planning?',
  //     options: ['Very Satisfied', 'Satisfied', 'Neutral', 'Dissatisfied', 'Very Dissatisfied']
  //   },
  //   {
  //     question: 'How effective were our SEO and content marketing efforts?',
  //     options: ['Very Effective', 'Effective', 'Neutral', 'Ineffective', 'Very Ineffective']
  //   },
  //   {
  //     question: 'Did our social media and advertising campaigns achieve your ROI goals?',
  //     options: ['Exceeded goals', 'Met goals', 'Below goals', 'Significantly below', 'No ROI achieved']
  //   },
  //   {
  //     question: 'How would you rate our analytics reporting and campaign optimization?',
  //     options: ['Excellent', 'Good', 'Average', 'Poor', 'Very Poor']
  //   }
  ],
  'Event Management': [
  //   {
  //   question: 'What type of event did we organize for you?',
  //   options: ['Corporate Event', 'Wedding', 'Birthday Party', 'Conference', 'Product Launch', 'College Event', 'Cultural Event', 'Other']
  // },
  // {
  //   question: 'Rate the event planning quality.',
  //   options: ['Excellent', 'Good', 'Average', 'Poor']
  // },
  // {
  //   question: 'How was the decoration and theme setup?',
  //   options: ['Excellent', 'Good', 'Average', 'Poor']
  // },
  // {
  //   question: 'Rate the sound and lighting quality.',
  //   options: ['Excellent', 'Good', 'Average', 'Poor']
  // },
  {
    question: 'How timely was event execution?',
    options: ['On Time', 'Slight Delay', 'Major Delay']
  },
  // {
  //   question: 'Rate team coordination and professionalism.',
  //   options: ['Excellent', 'Good', 'Average', 'Poor']
  // },
  // {
  //   question: 'Rate vendor management quality.',
  //   options: ['Excellent', 'Good', 'Average', 'Poor']
  // },
  {
    question: 'How well were guests handled?',
    options: ['Excellent', 'Good', 'Average', 'Poor']
  },
  // {
  //   question: 'Rate the food and catering service.',
  //   options: ['Excellent', 'Good', 'Average', 'Poor', 'Not Applicable']
  // },
  {
    question: 'How cost-effective was the event service?',
    options: ['Excellent', 'Good', 'Average', 'Poor']
  },
  {
    question: 'Rate communication & responsiveness.',
    options: ['Excellent', 'Good', 'Average', 'Poor']
  },
  {
    question: 'How was your overall event experience?',
    options: ['Excellent', 'Good', 'Average', 'Poor']
  },
  // {
  //   question: 'Would you recommend our event management service?',
  //   options: ['Yes', 'Maybe', 'No']
  // },
  //   {
  //     question: 'How satisfied are you with our event planning and coordination process?',
  //     options: ['Very Satisfied', 'Satisfied', 'Neutral', 'Dissatisfied', 'Very Dissatisfied']
  //   },
  //   {
  //     question: 'How effective was our vendor management and logistics coordination?',
  //     options: ['Very Effective', 'Effective', 'Neutral', 'Ineffective', 'Very Ineffective']
  //   },
  //   {
  //     question: 'Did our event execution meet your attendance and engagement goals?',
  //     options: ['Exceeded goals', 'Met goals', 'Below goals', 'Significantly below', 'Completely failed']
  //   },
  //   {
  //     question: 'How would you rate our post-event follow-up and analytics reporting?',
  //     options: ['Excellent', 'Good', 'Average', 'Poor', 'Very Poor']
  //   }
  ],
};

const FeedbackScreen = () => {
  const [selectedDomain, setSelectedDomain] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [answers, setAnswers] = useState<{ [key: string]: number }>({});
  const [representativeName, setRepresentativeName] = useState('');
  const [suggestions, setSuggestions] = useState('');
  const auth = useAuth();
  const user = auth?.user;
  const router = useRouter();

  // Calculate overall rating as average of all question ratings
  const calculateOverallRating = () => {
    if (!selectedDomain) return 0;

    const questions = questionsByService[selectedDomain as keyof typeof questionsByService];
    const ratings = questions.map((_, index) => answers[`${selectedDomain}_${index}`] || 0);

    // Only calculate if all questions are rated
    if (ratings.length === 0 || ratings.some(r => r === 0)) return 0;

    const sum = ratings.reduce((acc, rating) => acc + rating, 0);
    return Math.round(sum / ratings.length); // Round to nearest integer
  };

  const overallRating = calculateOverallRating();



  const handleSelect = (item: string) => {
    setSelectedDomain(item);
    setShowDropdown(false);
  };

  const handleStarSelect = (questionIndex: number, stars: number) => {
    setAnswers((prev: { [key: string]: number }) => ({
      ...prev,
      [`${selectedDomain}_${questionIndex}`]: stars
    }));
  };

  const getStarRatingText = (stars: number): string => {
    const ratingMap: { [key: number]: string } = {
      1: 'Very Poor',
      2: 'Poor',
      3: 'Average',
      4: 'Good',
      5: 'Excellent'
    };
    return ratingMap[stars] || '';
  };

  const handleSubmit = async () => {
    if (!user) {
      Alert.alert('Error', 'User not authenticated.');
      return;
    }

    if (!selectedDomain) {
      Alert.alert('Error', 'Please select a service domain.');
      return;
    }

    if (!representativeName.trim()) {
      Alert.alert('Error', 'Please enter representative name.');
      return;
    }

    const questions = questionsByService[selectedDomain as keyof typeof questionsByService];
    const responses = questions.map((q, i) => ({
      question: q.question,
      answer: answers[`${selectedDomain}_${i}`] || 0
    }));

    if (responses.some(r => r.answer === 0)) {
      Alert.alert('Error', 'Please rate all questions.');
      return;
    }

    if (overallRating === 0) {
      Alert.alert('Error', 'Unable to calculate overall rating. Please ensure all questions are rated.');
      return;
    }

    try {
      await axios.post('https://feedback.vienstereoptic.com/api/feedback/submit/', {
        client_id: user.id,
        domain: selectedDomain,
        responses: responses,
        suggestions: suggestions.trim(),
        representative_name: representativeName.trim(),
        rating: overallRating,
        star_rating: getStarRatingText(overallRating),
      });
      Alert.alert('Success', 'Feedback submitted successfully!');
      setSelectedDomain('');
      setAnswers({});
      setRepresentativeName('');
      setSuggestions('');
      router.push('/');
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Failed to submit feedback.');
    }
  };

  return (
    <LinearGradient colors={['#ec407a', '#641b9a']} style={styles.container}>
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Feedback Form</Text>

        {/* Services Dropdown Button */}
        <Pressable style={styles.dropdownButton} onPress={() => setShowDropdown(true)}>
          <Text style={styles.dropdownButtonText}>
            {selectedDomain ? selectedDomain : 'Select Services'}
          </Text>
          <Feather name="chevron-down" size={20} color="#1f2937" />
        </Pressable>

        {/* Questions Section */}
        {selectedDomain && (
          <View style={styles.questionsContainer}>
            <Text style={styles.questionsTitle}>Questions for {selectedDomain}</Text>

            {/* Representative Name Input */}
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Representative Name *</Text>
              <TextInput
                style={styles.textInput}
                placeholder="Enter representative name"
                value={representativeName}
                onChangeText={setRepresentativeName}
              />
            </View>

            {/* Suggestions Input */}
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Suggestions</Text>
              <TextInput
                style={styles.textArea}
                placeholder="Your suggestions for improvement..."
                value={suggestions}
                onChangeText={setSuggestions}
                multiline
                numberOfLines={3}
              />
            </View>

            <ScrollView style={styles.questionsScroll} showsVerticalScrollIndicator={false}>
              {questionsByService[selectedDomain as keyof typeof questionsByService].map((questionData, index) => {
                const currentRating = answers[`${selectedDomain}_${index}`] || 0;
                return (
                  <View key={index} style={styles.questionItem}>
                    <Text style={styles.questionText}>{questionData.question}</Text>
                    <View style={styles.starContainer}>
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Pressable
                          key={star}
                          onPress={() => handleStarSelect(index, star)}
                          style={styles.starButton}
                        >
                          <Text style={[styles.star, currentRating >= star && styles.starSelected]}>
                            ★
                          </Text>
                        </Pressable>
                      ))}
                    </View>
                    <Text style={styles.ratingText}>
                      {currentRating > 0 ? getStarRatingText(currentRating) : 'Please select a rating'}
                    </Text>
                  </View>
                );
              })}
            </ScrollView>

            {/* Overall Rating (Auto-calculated) */}
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Overall Rating</Text>
              <View style={styles.starContainer}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <Text
                    key={star}
                    style={[styles.star, overallRating >= star && styles.starSelected]}
                  >
                    ★
                  </Text>
                ))}
              </View>
              <Text style={styles.ratingText}>
                {overallRating > 0 ? getStarRatingText(overallRating) : 'Rate all questions to see overall rating'}
              </Text>
            </View>

            {/* Submit Button */}
            <Pressable style={styles.submitButton} onPress={handleSubmit}>
              <Text style={styles.submitButtonText}>Submit Feedback</Text>
            </Pressable>
          </View>
        )}

        {/* Dropdown Modal */}
        <Modal
          visible={showDropdown}
          transparent
          animationType="fade"
          onRequestClose={() => setShowDropdown(false)}
        >
          <Pressable style={styles.modalOverlay} onPress={() => setShowDropdown(false)}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Select Services</Text>

              <FlatList
                data={domainOptions}
                keyExtractor={(item: string) => item}
                renderItem={({ item }: { item: string }) => (
                  <Pressable
                    style={styles.modalOption}
                    onPress={() => handleSelect(item)}
                  >
                    <Text style={styles.modalOptionText}>{item}</Text>
                  </Pressable>
                )}
              />
            </View>
          </Pressable>
        </Modal>
      </ScrollView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 12,
  },
  content: {
    paddingHorizontal: 10,
    flex: 1,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 16,
    marginTop: 8,
    textAlign: 'center',
    color: '#fff',
  },
  inputContainer: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#fff',
    marginBottom: 8,
  },
  textInput: {
    height: 50,
    borderColor: '#fff',
    borderWidth: 1,
    borderRadius: 8,
    marginBottom: 12,
    paddingHorizontal: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    fontSize: 16,
  },
  textArea: {
    height: 80,
    borderColor: '#fff',
    borderWidth: 1,
    borderRadius: 8,
    marginBottom: 12,
    paddingHorizontal: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    fontSize: 16,
    textAlignVertical: 'top',
  },
  dropdownButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    height: 56,
    paddingHorizontal: 20,
    borderWidth: 2,
    borderColor: '#fff',
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    marginBottom: 20,
  },
  dropdownButtonText: {
    fontSize: 18,
    color: '#fff',
    fontWeight: '500',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  modalContent: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 10,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 20,
    textAlign: 'center',
  },
  modalOption: {
    paddingVertical: 16,
    paddingHorizontal: 16,
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#f3f4f6',
  },
  modalOptionText: {
    fontSize: 16,
    color: '#111827',
    fontWeight: '500',
  },
  questionsContainer: {
    marginTop: 30,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 16,
    padding: 20,
    borderWidth: 2,
    borderColor: '#fff',
  },
  questionsTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 20,
    textAlign: 'center',
  },
  questionsScroll: {
    flexGrow: 1,
  },
  questionItem: {
    marginBottom: 20,
  },
  questionText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#fff',
    marginBottom: 10,
    lineHeight: 22,
  },
  answerInput: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#f9fafb',
    fontSize: 16,
    color: '#111827',
    minHeight: 80,
    textAlignVertical: 'top',
  },
  optionsContainer: {
    marginTop: 8,
  },
  optionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginBottom: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#fff',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  optionButtonSelected: {
    backgroundColor: 'rgba(255, 255, 255, 0.4)',
    borderColor: '#fff',
  },
  optionText: {
    fontSize: 16,
    color: '#fff',
    marginLeft: 12,
    flex: 1,
  },
  optionTextSelected: {
    color: '#fff',
  },
  submitButton: {
    marginTop: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  starContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 8,
  },
  starButton: {
    padding: 5,
  },
  star: {
    fontSize: 32,
    color: '#ddd',
  },
  starSelected: {
    color: '#ffd700',
  },
  ratingText: {
    fontSize: 14,
    color: '#fff',
    textAlign: 'center',
    fontWeight: '500',
  },
});

export default FeedbackScreen;
