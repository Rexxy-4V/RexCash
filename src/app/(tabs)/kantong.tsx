import React from 'react';
import { router } from 'expo-router';
import { PocketsScreen } from '../../screens/PocketsScreen';

export default function KantongRoute() {
  return (
    <PocketsScreen
      onNavigateToTambah={() => router.push('/tambah')}
      onNavigateToAkun={() => router.push('/(tabs)/akun')}
    />
  );
}
