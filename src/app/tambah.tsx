import React from 'react';
import { router } from 'expo-router';
import { AddTransactionScreen } from '../screens/AddTransactionScreen';

export default function TambahRoute() {
  return (
    <AddTransactionScreen
      onBack={() => router.back()}
      onSuccess={() => router.back()}
    />
  );
}
