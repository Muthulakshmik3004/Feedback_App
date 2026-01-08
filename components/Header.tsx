import React from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { usePathname } from 'expo-router';

const HeaderComponent = () => {
  const pathname = usePathname();

  let title = 'Feedback App';

  switch (pathname) {
    case '/':
      title = 'Home';
      break;
    case '/explore':
      title = 'Explore';
      break;
    case '/feedbackform':
      title = 'Feedback Form';
      break;
    case '/admin-login':
      title = 'Admin Login';
      break;
    case '/login':
      title = 'Login';
      break;
    case '/signup':
      title = 'Sign Up';
      break;
    default:
      title = 'Feedback App';
      break;
  }

  if (Platform.OS === 'web') {
    return (
      <div className="header">
        <h1 style={{ color: 'white', margin: 0, fontSize: '24px', fontWeight: 'bold' }}>
          {title}
        </h1>
      </div>
    );
  } else {
    return (
      <View style={styles.header}>
        <Text style={styles.title}>{title}</Text>
      </View>
    );
  }
};

const styles = StyleSheet.create({
  header: {
    backgroundColor: '#FF69B4', // approximate for RN, since gradient may require library
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 5,
    padding: 10,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    color: 'white',
    fontSize: 24,
    fontWeight: 'bold',
  },
});

export default HeaderComponent;
