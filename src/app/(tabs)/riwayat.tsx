import React from 'react';
import { router } from 'expo-router';
import { HistoryScreen } from '../../screens/HistoryScreen';

export default function RiwayatRoute() {
  return (
    <HistoryScreen
      onNavigateToAkun={() => router.push('/(tabs)/akun')}
    />
  );
}
