import React, { useState, useEffect, useRef, useCallback } from 'react';
import { AppState } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts } from 'expo-font';
import * as Updates from 'expo-updates';
import { AppProvider, useAppContext } from './src/context/AppContext';
import { RootNavigator } from './src/navigation/RootNavigator';
import { AuthScreen } from './src/screens/AuthScreen';
import { AnimatedSplashScreen } from './src/components/AnimatedSplashScreen';
import { PinLockScreen } from './src/components/PinLockScreen';

/**
 * Main Content Component: Switch between AuthScreen and RootNavigator based on Supabase session
 */
function MainAppContent() {
  const [isSplashDone, setIsSplashDone] = useState(false);
  const { isAuthenticated, state, isLoaded, hasPin, verifyPin, showAlert } = useAppContext();
  const [isLocked, setIsLocked] = useState(false);
  const hasInitializedLockRef = useRef(false);
  const appStateRef = useRef<string>(AppState.currentState || 'active');

  // Lock on initial launch once settings & PIN state are loaded
  useEffect(() => {
    if (isLoaded && !hasInitializedLockRef.current) {
      hasInitializedLockRef.current = true;
      if (state.settings.pinLockEnabled && hasPin) {
        setIsLocked(true);
      }
    }
  }, [isLoaded, state.settings.pinLockEnabled, hasPin]);

  // Lock when returning from background
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextState) => {
      const prevState = appStateRef.current;
      appStateRef.current = nextState;

      if (
        (prevState === 'background' || prevState === 'inactive') &&
        nextState === 'active' &&
        isAuthenticated &&
        state.settings.pinLockEnabled &&
        hasPin
      ) {
        setIsLocked(true);
      }
    });

    return () => subscription.remove();
  }, [isAuthenticated, state.settings.pinLockEnabled, hasPin]);

  // Pengecekan update otomatis menggunakan expo-updates (hanya di mode produksi)
  useEffect(() => {
    async function checkAutoUpdates() {
      if (__DEV__) return;

      try {
        const update = await Updates.checkForUpdateAsync();
        if (update.isAvailable) {
          await Updates.fetchUpdateAsync();
          showAlert({
            title: 'Update Tersedia!',
            message: 'Versi terbaru RexCash sudah siap. Muat ulang sekarang?',
            cancelText: 'Nanti',
            confirmText: 'Muat Ulang',
            onConfirm: async () => {
              try {
                await Updates.reloadAsync();
              } catch (reloadError) {
                console.log('Gagal memuat ulang aplikasi:', reloadError);
              }
            },
          });
        }
      } catch (error) {
        // Tetap berjalan normal meski pengguna offline (tidak ada internet)
        console.log('Pemeriksaan update dilewati (offline/tidak tersedia):', error);
      }
    }

    checkAutoUpdates();
  }, [showAlert]);

  const shouldShowLockScreen =
    isAuthenticated &&
    isSplashDone &&
    isLocked &&
    state.settings.pinLockEnabled &&
    hasPin;

  const handleSplashFinish = useCallback(() => {
    setIsSplashDone(true);
  }, []);

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      {isAuthenticated ? <RootNavigator /> : <AuthScreen />}
      {shouldShowLockScreen && (
        <PinLockScreen
          onVerifyPin={verifyPin}
          onUnlock={() => setIsLocked(false)}
        />
      )}
      {!isSplashDone && (
        <AnimatedSplashScreen onFinish={handleSplashFinish} />
      )}
    </SafeAreaProvider>
  );
}

export default function App() {
  // Load custom fonts via expo-font with graceful fallback
  const [fontsLoaded] = useFonts({});

  return (
    <AppProvider>
      <MainAppContent />
    </AppProvider>
  );
}
