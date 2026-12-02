import React from 'react';
import { Tabs, router } from 'expo-router';
import { CustomTabBar, TabKey } from '../../navigation/CustomTabBar';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
      }}
      tabBar={(props) => {
        const routeName = props.state.routes[props.state.index]?.name || 'index';
        const activeTab: TabKey =
          routeName === 'kantong'
            ? 'kantong'
            : routeName === 'riwayat'
            ? 'riwayat'
            : routeName === 'akun'
            ? 'akun'
            : 'beranda';

        return (
          <CustomTabBar
            activeTab={activeTab}
            onTabPress={(tab) => {
              if (tab === 'beranda') {
                router.replace('/(tabs)');
              } else {
                router.replace(`/(tabs)/${tab}` as any);
              }
            }}
            onAddPress={() => router.push('/tambah')}
          />
        );
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Beranda' }} />
      <Tabs.Screen name="kantong" options={{ title: 'Kantong' }} />
      <Tabs.Screen name="riwayat" options={{ title: 'Riwayat' }} />
      <Tabs.Screen name="akun" options={{ title: 'Akun' }} />
    </Tabs>
  );
}
