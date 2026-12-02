import React from 'react';
import { router } from 'expo-router';
import { HomeScreen } from '../../screens/HomeScreen';

export default function HomeRoute() {
  return (
    <HomeScreen
      onNavigateToKantong={() => router.push('/(tabs)/kantong')}
      onNavigateToTambah={() => router.push('/tambah')}
      onNavigateToRiwayat={() => router.push('/(tabs)/riwayat')}
      onNavigateToAkun={() => router.push('/(tabs)/akun')}
    />
  );
}
