import React from 'react';
import { router } from 'expo-router';
import { AccountScreen } from '../../screens/AccountScreen';

export default function AkunRoute() {
  return (
    <AccountScreen
      onBack={() => router.replace('/(tabs)')}
    />
  );
}
