// import React from 'react';
// import { Stack } from 'expo-router';

// export default function AuthLayout() {
//   return <Stack />;
// }
import React from 'react';
import { Stack } from 'expo-router';

export default function AuthLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,   // Removes the top header for all screens in this folder
      }}
    />
  );
}