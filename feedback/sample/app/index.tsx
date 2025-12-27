import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Link } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';

export default function Welcome() {
  return (
    <LinearGradient colors={['#ec407a', '#641b9a']} style={styles.container}>
      <View style={styles.welcomeContainer}>
        <Text style={styles.mainTitle}>Welcome</Text>
        <Text style={styles.appTitle}>Review Point</Text>
        {/* <Text style={styles.subtitle}>We Value your Feedback!</Text> */}

        
        <View style={styles.buttonContainer}>
          <Link href="/(auth)/admin-login" asChild>
            <TouchableOpacity style={[styles.button, styles.adminButton]}>
              <Text style={styles.buttonText}>{'🛡️\nAdmin'}</Text>
              <Text style={styles.buttonSubtext}>Manage & View All Feedback</Text>
            </TouchableOpacity>
          </Link>

          <Link href="/(auth)/login" asChild>
            <TouchableOpacity style={[styles.button, styles.userButton]}>
              <Text style={styles.buttonText}>{'👤\nUser'}</Text>
              <Text style={styles.buttonSubtext}>Submit Your Feedback</Text>
            </TouchableOpacity>
          </Link>
        </View>
        <Text style={styles.description}>
          Share your valuable feedback and help us improve our services.
          Choose your module below to get started on your feedback journey.
        </Text>

      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 0,
  },
  welcomeContainer: {
    alignItems: 'center',
    paddingHorizontal: 30,
  },
  mainTitle: {
    fontSize: 34,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginBottom:20,
  },
  appTitle: {
    fontSize: 42,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 24,
    fontWeight: '600',
    color: '#ffebee',
    textAlign: 'center',
    marginBottom: 30,
  },
  description: {
    fontSize: 14,
    color: '#f8bbd9',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 50,
    paddingHorizontal: 20,
  },
  buttonContainer: {
    width: '100%',
    marginTop: 50,
    justifyContent: 'space-around',
    marginBottom: 50,
    alignItems: 'center',
  },
  button: {
    width: '85%',
    borderRadius: 16,
    alignItems: 'center',
    paddingVertical: 250,
    marginVertical: 50,
    borderWidth: 2,
    borderColor: '#fff',
    minHeight: 140,
    justifyContent: 'center',
  },
  adminButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
  },
  userButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  buttonText: {
    color: '#fff',
    fontSize: 25,
    fontWeight: 'bold',
    textAlign: 'center',
    
    lineHeight: 26,
  },
  buttonSubtext: {
    color: '#fce4ec',
    fontSize: 10,
    fontWeight: '500',
    textAlign: 'center',
    marginBottom: 50,
    marginTop: 8,
  },
  // Legacy styles (keeping for compatibility)
  title: {
    fontSize: 36,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#fff',
  },
  quote: {
    fontSize: 18,
    textAlign: 'center',
    marginBottom: 40,
    color: '#f0f0f0',
    fontStyle: 'italic',
  },
});
