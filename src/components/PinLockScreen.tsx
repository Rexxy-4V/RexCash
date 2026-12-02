import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { Lock, Delete } from 'lucide-react-native';
import { colors, radii, spacing, typography } from '../theme/brutalist';
import { HalftoneDotPattern } from './brutalist/HalftonePattern';
import { ForgotPinModal } from './ForgotPinModal';
import { PinModal } from './PinModal';
import { useAppContext } from '../context/AppContext';

export interface PinLockScreenProps {
  onVerifyPin: (pin: string) => Promise<boolean>;
  onUnlock: () => void;
}

export const PinLockScreen: React.FC<PinLockScreenProps> = ({
  onVerifyPin,
  onUnlock,
}) => {
  const insets = useSafeAreaInsets();
  const { savePin, updateSettings, showAlert } = useAppContext();
  const [digits, setDigits] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [forgotModalOpen, setForgotModalOpen] = useState(false);
  const [setupNewPinOpen, setSetupNewPinOpen] = useState(false);

  const handleDigitComplete = async (pin: string) => {
    const valid = await onVerifyPin(pin);
    if (valid) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      setDigits('');
      setErrorMsg(null);
      onUnlock();
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
      setErrorMsg('PIN salah! Coba lagi.');
      setDigits('');
    }
  };

  const handleKeyPress = (num: string) => {
    if (digits.length >= 4) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    setErrorMsg(null);
    const next = digits + num;
    setDigits(next);
    if (next.length === 4) {
      setTimeout(() => {
        handleDigitComplete(next);
      }, 120);
    }
  };

  const handleBackspace = () => {
    if (digits.length === 0) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    setDigits((prev) => prev.slice(0, -1));
  };

  const keypadRows = [
    ['1', '2', '3'],
    ['4', '5', '6'],
    ['7', '8', '9'],
    ['', '0', 'back'],
  ];

  return (
    <View
      style={[
        styles.container,
        {
          paddingTop: Math.max(insets.top, 24),
          paddingBottom: Math.max(insets.bottom, 24),
        },
      ]}
    >
      <HalftoneDotPattern opacity={0.08} dotSize={1.4} gap={10} />

      <View style={styles.content}>
        <View style={styles.lockBadge}>
          <Lock size={28} color={colors.onPrimary} strokeWidth={2.8} />
        </View>

        <Text style={styles.brand}>
          REX<Text style={styles.brandAccent}>CASH</Text> TERKUNCI
        </Text>
        <Text style={styles.subtitle}>
          Masukkan 4 digit PIN keamanan untuk melanjutkan.
        </Text>

        <View style={styles.dotsRow}>
          {[0, 1, 2, 3].map((idx) => {
            const filled = idx < digits.length;
            return (
              <View
                key={idx}
                style={[
                  styles.digitBox,
                  filled && styles.digitBoxFilled,
                  Boolean(errorMsg) && styles.digitBoxError,
                ]}
              >
                {filled && <View style={styles.digitDot} />}
              </View>
            );
          })}
        </View>

        <View style={styles.errorSlot}>
          {Boolean(errorMsg) && <Text style={styles.errorText}>{errorMsg}</Text>}
        </View>

        <View style={styles.keypad}>
          {keypadRows.map((row, rIdx) => (
            <View key={rIdx} style={styles.keypadRow}>
              {row.map((key, cIdx) => {
                if (key === '') {
                  return <View key={`empty-${cIdx}`} style={styles.keyEmpty} />;
                }
                if (key === 'back') {
                  return (
                    <Pressable
                      key="back"
                      onPress={handleBackspace}
                      style={({ pressed }) => [
                        styles.keyBtn,
                        styles.keyBtnSecondary,
                        pressed && styles.keyPressed,
                      ]}
                    >
                      <Delete size={24} color={colors.inkBlack} strokeWidth={2.5} />
                    </Pressable>
                  );
                }
                return (
                  <Pressable
                    key={key}
                    onPress={() => handleKeyPress(key)}
                    style={({ pressed }) => [
                      styles.keyBtn,
                      pressed && styles.keyPressed,
                    ]}
                  >
                    <Text style={styles.keyText}>{key}</Text>
                  </Pressable>
                );
              })}
            </View>
          ))}
        </View>

        <Pressable
          onPress={() => setForgotModalOpen(true)}
          style={styles.forgotBtn}
        >
          <Text style={styles.forgotBtnText}>Lupa PIN?</Text>
        </Pressable>
      </View>

      <ForgotPinModal
        visible={forgotModalOpen}
        onClose={() => setForgotModalOpen(false)}
        onVerifiedReset={() => {
          setSetupNewPinOpen(true);
        }}
      />

      <PinModal
        visible={setupNewPinOpen}
        mode="setup"
        onClose={() => {
          setSetupNewPinOpen(false);
        }}
        onPinSaved={async (newPin) => {
          await savePin(newPin);
          await updateSettings({ pinLockEnabled: true });
          onUnlock();
          showAlert({
            title: 'PIN Baru Aktif! 🔒',
            message: 'PIN 4 digit baru berhasil dibuat dan aplikasi telah dibuka.',
          });
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: colors.canvas,
    zIndex: 999,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
  },
  content: {
    width: '100%',
    maxWidth: 340,
    alignItems: 'center',
  },
  lockBadge: {
    width: 68,
    height: 68,
    borderRadius: radii.xl,
    backgroundColor: colors.primaryImpact,
    borderWidth: 3,
    borderColor: colors.inkBlack,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
    shadowColor: colors.inkBlack,
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 5,
  },
  brand: {
    ...typography.headlineLg,
    fontWeight: '900',
    color: colors.inkBlack,
    letterSpacing: -0.5,
    marginBottom: 6,
  },
  brandAccent: {
    color: colors.primaryImpact,
  },
  subtitle: {
    ...typography.bodyMd,
    color: colors.onSurfaceVariant,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  dotsRow: {
    flexDirection: 'row',
    gap: 14,
  },
  digitBox: {
    width: 54,
    height: 60,
    borderRadius: radii.md,
    borderWidth: 3,
    borderColor: colors.inkBlack,
    backgroundColor: colors.surfaceContainerLowest,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.inkBlack,
    shadowOffset: { width: 3, height: 3 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 3,
  },
  digitBoxFilled: {
    backgroundColor: colors.primaryFixed,
  },
  digitBoxError: {
    borderColor: colors.primaryImpact,
  },
  digitDot: {
    width: 16,
    height: 16,
    borderRadius: radii.full,
    backgroundColor: colors.inkBlack,
  },
  errorSlot: {
    height: 28,
    justifyContent: 'center',
    marginTop: 8,
    marginBottom: 8,
  },
  errorText: {
    ...typography.labelBadge,
    color: colors.primaryImpact,
    fontWeight: '900',
  },
  keypad: {
    width: '100%',
    gap: 12,
  },
  keypadRow: {
    flexDirection: 'row',
    gap: 12,
  },
  keyEmpty: {
    flex: 1,
    height: 58,
  },
  keyBtn: {
    flex: 1,
    height: 58,
    backgroundColor: colors.surfaceContainerLowest,
    borderWidth: 3,
    borderColor: colors.inkBlack,
    borderRadius: radii.lg,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.inkBlack,
    shadowOffset: { width: 3, height: 3 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
  },
  keyBtnSecondary: {
    backgroundColor: colors.surfaceContainerHigh,
  },
  keyPressed: {
    transform: [{ translateX: 2 }, { translateY: 2 }],
    backgroundColor: colors.primaryFixed,
  },
  keyText: {
    ...typography.headlineLg,
    fontWeight: '900',
    color: colors.inkBlack,
  },
  forgotBtn: {
    marginTop: 18,
    paddingVertical: 6,
    paddingHorizontal: 14,
  },
  forgotBtnText: {
    ...typography.labelBadge,
    fontSize: 13,
    color: colors.primaryImpact,
    fontWeight: '900',
    textDecorationLine: 'underline',
  },
});
