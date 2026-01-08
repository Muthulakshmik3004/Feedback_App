import React, { useEffect } from 'react';
import { AuthProvider, useAuth } from '../context/AuthContext';
import { Slot, useRouter, useSegments } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';

const InitialLayout = () => {
  const auth = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (auth?.isLoading) return;

    const inAuthGroup = segments[0] === '(auth)';
    const inRoot = segments.length === 1 && segments[0] === undefined;

    if (!auth?.token) {
      // user is not authenticated
      if (!inAuthGroup && !inRoot) {
        router.replace('/');   // This loads the FIRST page from _layout.tsx

      }
    }
  }, [auth?.token, auth?.isLoading, segments]);

  if (auth?.isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return <Slot />;
};

const RootLayout = () => {
  return (
    <AuthProvider>
      <InitialLayout />
    </AuthProvider>
  );
};

export default RootLayout;
