import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  Pressable,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { Shield, Delete, X } from 'lucide-react-native';
import { colors, radii, spacing, typography } from '../theme/brutalist';
import { HalftoneDotPattern } from './brutalist/HalftonePattern';

export type PinModalMode = 'setup' | 'change' | 'verify';

export interface PinModalProps {
  visible: boolean;
  mode: PinModalMode;
  title?: string;
  onClose: () => void;
  /** Called in 'setup' or 'change' mode with the newly confirmed 4-digit PIN */
  onPinSaved?: (newPin: string) => Promise<void> | void;
  /** Used in 'change' or 'verify' mode to validate the existing PIN */
  onVerifyPin?: (pin: string) => Promise<boolean>;
  /** Called in 'verify' mode when verification succeeds */
  onVerified?: () => Promise<void> | void;
  /** Optional handler when user taps "Lupa PIN?" during verify/change */
  onForgotPin?: () => void;
}

type PinStep = 'verify_old' | 'enter_new' | 'confirm_new';

export const PinModal: React.FC<PinModalProps> = ({
  visible,
  mode,
  title,
  onClose,
  onPinSaved,
  onVerifyPin,
  onVerified,
  onForgotPin,
}) => {
  const [step, setStep] = useState<PinStep>('enter_new');
  const [digits, setDigits] = useState('');
  const [pendingNewPin, setPendingNewPin] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (visible) {
      setDigits('');
      setPendingNewPin('');
      setErrorMsg(null);
      setStep(mode === 'setup' ? 'enter_new' : 'verify_old');
    }
  }, [visible, mode]);

  const getStepTitle = (): string => {
    if (title && step === 'verify_old' && mode === 'verify') return title;
    switch (step) {
      case 'verify_old':
        return mode === 'change' ? 'MASUKKAN PIN LAMA' : 'KONFIRMASI PIN 4 DIGIT';
      case 'enter_new':
        return mode === 'change' ? 'BUAT PIN BARU' : 'ATUR PIN 4 DIGIT';
      case 'confirm_new':
        return 'ULANGI PIN BARU';
    }
  };

  const getStepSubtitle = (): string => {
    switch (step) {
      case 'verify_old':
        return mode === 'change'
          ? 'Verifikasi PIN lama sebelum mengganti.'
          : 'Masukkan 4 digit PIN aktif saat ini.';
      case 'enter_new':
        return 'Pilih 4 angka yang mudah kamu ingat.';
      case 'confirm_new':
        return 'Masukkan kembali 4 digit PIN baru untuk konfirmasi.';
    }
  };

  const handleDigitComplete = async (completedPin: string) => {
    if (step === 'verify_old') {
      const ok = onVerifyPin ? await onVerifyPin(completedPin) : true;
      if (!ok) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
        setErrorMsg('PIN salah! Silakan coba lagi.');
        setDigits('');
        return;
      }

      if (mode === 'verify') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
        onClose();
        await onVerified?.();
        return;
      }

      // Move to enter_new in 'change' mode
      setErrorMsg(null);
      setDigits('');
      setStep('enter_new');
      return;
    }

    if (step === 'enter_new') {
      setPendingNewPin(completedPin);
      setErrorMsg(null);
      setDigits('');
      setStep('confirm_new');
      return;
    }

    if (step === 'confirm_new') {
      if (completedPin !== pendingNewPin) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
        setErrorMsg('PIN konfirmasi tidak cocok! Ulangi dari awal.');
        setDigits('');
        setPendingNewPin('');
        setStep('enter_new');
        return;
      }

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      onClose();
      await onPinSaved?.(completedPin);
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
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <View style={styles.cardWrapper}>
          <View style={styles.shadowPlate} pointerEvents="none" />
          <View style={styles.card}>
            <HalftoneDotPattern opacity={0.07} dotSize={1.2} gap={10} />

            {/* Header Strip */}
            <View style={styles.headerStrip}>
              <View style={styles.headerLeft}>
                <Shield size={17} color={colors.onPrimary} strokeWidth={2.5} />
                <Text style={styles.headerBadgeText}>KEAMANAN PIN</Text>
              </View>
              <Pressable onPress={onClose} hitSlop={10} style={styles.closeBtn}>
                <X size={18} color={colors.onPrimary} strokeWidth={2.8} />
              </Pressable>
            </View>

            <View style={styles.body}>
              <Text style={styles.title}>{getStepTitle()}</Text>
              <Text style={styles.subtitle}>{getStepSubtitle()}</Text>

              {/* 4 Digit Boxes */}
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

              {Boolean(errorMsg) && <Text style={styles.errorText}>{errorMsg}</Text>}

              {/* Numeric Keypad */}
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
                            <Delete size={20} color={colors.inkBlack} strokeWidth={2.5} />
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

              {step === 'verify_old' && Boolean(onForgotPin) && (
                <Pressable
                  onPress={() => {
                    onClose();
                    setTimeout(() => {
                      onForgotPin?.();
                    }, 60);
                  }}
                  style={styles.forgotPinBtn}
                >
                  <Text style={styles.forgotPinText}>Lupa PIN?</Text>
                </Pressable>
              )}
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(17, 17, 17, 0.72)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  cardWrapper: {
    width: '100%',
    maxWidth: 360,
    position: 'relative',
    paddingRight: 4,
    paddingBottom: 4,
  },
  shadowPlate: {
    position: 'absolute',
    top: 4,
    left: 4,
    right: 0,
    bottom: 0,
    backgroundColor: colors.inkBlack,
    borderRadius: radii.xl,
  },
  card: {
    backgroundColor: colors.canvas,
    borderWidth: 3,
    borderColor: colors.inkBlack,
    borderRadius: radii.xl,
    overflow: 'hidden',
  },
  headerStrip: {
    backgroundColor: colors.inkBlack,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    borderBottomWidth: 3,
    borderBottomColor: colors.inkBlack,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerBadgeText: {
    ...typography.labelBadge,
    color: colors.onPrimary,
    fontWeight: '900',
    letterSpacing: 1,
  },
  closeBtn: {
    padding: 2,
  },
  body: {
    padding: spacing.lg,
    alignItems: 'center',
  },
  title: {
    ...typography.headlineMd,
    color: colors.inkBlack,
    fontWeight: '900',
    textAlign: 'center',
    marginBottom: 4,
  },
  subtitle: {
    ...typography.bodySm,
    color: colors.onSurfaceVariant,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  dotsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: spacing.sm,
  },
  digitBox: {
    width: 48,
    height: 52,
    borderRadius: radii.md,
    borderWidth: 2.5,
    borderColor: colors.inkBlack,
    backgroundColor: colors.surfaceContainerLowest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  digitBoxFilled: {
    backgroundColor: colors.primaryFixed,
  },
  digitBoxError: {
    borderColor: colors.primaryImpact,
  },
  digitDot: {
    width: 14,
    height: 14,
    borderRadius: radii.full,
    backgroundColor: colors.inkBlack,
  },
  errorText: {
    ...typography.labelBadge,
    color: colors.primaryImpact,
    marginTop: 4,
    marginBottom: 6,
    textAlign: 'center',
  },
  keypad: {
    width: '100%',
    gap: 10,
    marginTop: spacing.sm,
  },
  keypadRow: {
    flexDirection: 'row',
    gap: 10,
  },
  keyEmpty: {
    flex: 1,
    height: 50,
  },
  keyBtn: {
    flex: 1,
    height: 50,
    backgroundColor: colors.surfaceContainerLowest,
    borderWidth: 2.5,
    borderColor: colors.inkBlack,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.inkBlack,
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 2,
  },
  keyBtnSecondary: {
    backgroundColor: colors.surfaceContainerHigh,
  },
  keyPressed: {
    transform: [{ translateX: 1.5 }, { translateY: 1.5 }],
    backgroundColor: colors.primaryFixed,
  },
  keyText: {
    ...typography.headlineMd,
    fontWeight: '900',
    color: colors.inkBlack,
  },
  forgotPinBtn: {
    marginTop: 14,
    paddingVertical: 4,
    paddingHorizontal: 10,
  },
  forgotPinText: {
    ...typography.labelBadge,
    color: colors.primaryImpact,
    fontWeight: '900',
    textDecorationLine: 'underline',
  },
});
