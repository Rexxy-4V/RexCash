import React, { useState, useEffect, useCallback } from 'react';
import { View, StyleSheet, Modal, BackHandler } from 'react-native';
import Animated, { SlideInRight, SlideOutRight } from 'react-native-reanimated';
import { CustomTabBar, TabKey } from './CustomTabBar';
import {
  HomeScreen,
  PocketsScreen,
  AddTransactionScreen,
  HistoryScreen,
  AccountScreen,
  SettingsScreen,
  SavingsGoalsScreen,
  AchievementsScreen,
} from '../screens';
import { colors } from '../theme/brutalist';
import { useAppTheme } from '../context/AppContext';
import type { TransactionType } from '../types';

export type RootStackScreen = 'MainTabs' | 'Settings' | 'SavingsGoals' | 'Achievements';

export const RootNavigator: React.FC = () => {
  const { colors: themeColors } = useAppTheme();
  const [activeTab, setActiveTab] = useState<TabKey>('beranda');
  const [stack, setStack] = useState<RootStackScreen[]>(['MainTabs']);
  const [isAddModalVisible, setIsAddModalVisible] = useState(false);
  const [addModalType, setAddModalType] = useState<TransactionType>('expense');
  const [addModalAmount, setAddModalAmount] = useState<number | undefined>(undefined);
  const [addModalNote, setAddModalNote] = useState<string | undefined>(undefined);

  const currentStackScreen = stack[stack.length - 1];

  const pushScreen = useCallback((screen: RootStackScreen) => {
    setStack((prev) => {
      if (prev[prev.length - 1] === screen) return prev;
      return [...prev, screen];
    });
  }, []);

  const popScreen = useCallback(() => {
    setStack((prev) => {
      if (prev.length <= 1) return prev;
      return prev.slice(0, -1);
    });
  }, []);

  // Support Android hardware back button for full-screen Stack navigation
  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (isAddModalVisible) {
        setIsAddModalVisible(false);
        return true;
      }
      if (stack.length > 1) {
        popScreen();
        return true;
      }
      return false;
    });

    return () => subscription.remove();
  }, [stack.length, isAddModalVisible, popScreen]);

  const openAddModal = (type: TransactionType = 'expense', amount?: number, note?: string) => {
    setAddModalType(type);
    setAddModalAmount(amount);
    setAddModalNote(note);
    setIsAddModalVisible(true);
  };

  const closeAddModal = () => {
    setIsAddModalVisible(false);
    setAddModalAmount(undefined);
    setAddModalNote(undefined);
  };

  const renderActiveTabScreen = () => {
    switch (activeTab) {
      case 'kantong':
        return (
          <PocketsScreen
            onNavigateToTambah={() => openAddModal('expense')}
            onNavigateToAkun={() => setActiveTab('akun')}
          />
        );
      case 'riwayat':
        return (
          <HistoryScreen
            onNavigateToAkun={() => setActiveTab('akun')}
          />
        );
      case 'akun':
        return (
          <AccountScreen
            onBack={() => setActiveTab('beranda')}
            onNavigateToSettings={() => pushScreen('Settings')}
          />
        );
      case 'beranda':
      default:
        return (
          <HomeScreen
            onNavigateToKantong={() => setActiveTab('kantong')}
            onNavigateToTambah={(type, amount, note) => openAddModal(type ?? 'expense', amount, note)}
            onNavigateToRiwayat={() => setActiveTab('riwayat')}
            onNavigateToAkun={() => setActiveTab('akun')}
            onNavigateToSettings={() => pushScreen('Settings')}
          />
        );
    }
  };

  const navigateToAkunFromStack = useCallback(() => {
    setStack(['MainTabs']);
    setActiveTab('akun');
  }, []);

  const renderFullScreenStackOverlay = () => {
    if (currentStackScreen === 'MainTabs') return null;

    return (
      <Animated.View
        key={currentStackScreen}
        entering={SlideInRight.duration(220)}
        exiting={SlideOutRight.duration(180)}
        style={[styles.stackOverlay, { backgroundColor: themeColors.background }]}
      >
        {currentStackScreen === 'Settings' && (
          <SettingsScreen
            onBack={popScreen}
            onNavigateToSavingsGoals={() => pushScreen('SavingsGoals')}
            onNavigateToAchievements={() => pushScreen('Achievements')}
            onNavigateToAkun={navigateToAkunFromStack}
          />
        )}
        {currentStackScreen === 'SavingsGoals' && (
          <SavingsGoalsScreen
            onBack={popScreen}
            onNavigateToAkun={navigateToAkunFromStack}
          />
        )}
        {currentStackScreen === 'Achievements' && (
          <AchievementsScreen
            onBack={popScreen}
            onNavigateToAkun={navigateToAkunFromStack}
          />
        )}
      </Animated.View>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: themeColors.background }]}>
      {/* Base Layer: Bottom Tab Navigator */}
      <View style={styles.tabNavigatorRoot}>
        <View style={styles.screenWrapper}>
          {renderActiveTabScreen()}
        </View>

        {currentStackScreen === 'MainTabs' && (
          <CustomTabBar
            activeTab={activeTab}
            onTabPress={(tab) => setActiveTab(tab)}
            onAddPress={() => openAddModal('expense')}
          />
        )}
      </View>

      {/* Top Layer: Full-Screen Stack Screens (Settings, SavingsGoals, Achievements) */}
      {renderFullScreenStackOverlay()}

      {/* Tambah Transaksi Modal */}
      <Modal
        visible={isAddModalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={closeAddModal}
      >
        <AddTransactionScreen
          initialType={addModalType}
          initialAmount={addModalAmount}
          initialNote={addModalNote}
          onBack={closeAddModal}
          onSuccess={closeAddModal}
        />
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.canvas,
  },
  tabNavigatorRoot: {
    flex: 1,
  },
  screenWrapper: {
    flex: 1,
  },
  stackOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: colors.canvas,
    zIndex: 50,
  },
});

export default RootNavigator;
