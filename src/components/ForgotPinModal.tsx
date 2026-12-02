import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  StyleSheet,
  Pressable,
  ActivityIndicator,
} from 'react-native';
import { KeyRound, Eye, EyeOff, X, Mail } from 'lucide-react-native';
import { colors, radii, spacing, typography } from '../theme/brutalist';
import { BrutalButton } from './brutalist/BrutalButton';
import { HalftoneDotPattern } from './brutalist/HalftonePattern';
import { supabase } from '../lib/supabase';
import { useAppContext } from '../context/AppContext';

export interface ForgotPinModalProps {
  visible: boolean;
  onClose: () => void;
  /** Called after Supabase password verification succeeds & old PIN is cleared */
  onVerifiedReset: () => void;
}

export const ForgotPinModal: React.FC<ForgotPinModalProps> = ({
  visible,
  onClose,
  onVerifiedReset,
}) => {
  const { user, removePin } = useAppContext();
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (visible) {
      setPassword('');
      setShowPassword(false);
      setIsVerifying(false);
      setErrorMsg(null);
    }
  }, [visible]);

  const handleVerify = async () => {
    if (isVerifying) return;
    const email = user?.email;
    if (!email) {
      setErrorMsg('Sesi email akun tidak ditemukan. Silakan login ulang.');
      return;
    }
    if (!password || password.length < 6) {
      setErrorMsg('Masukkan password akun minimal 6 karakter.');
      return;
    }

    setIsVerifying(true);
    setErrorMsg(null);

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        setErrorMsg('Password akun salah! Silakan periksa kembali.');
        setIsVerifying(false);
        return;
      }

      await removePin();
      setIsVerifying(false);
      onClose();
      onVerifiedReset();
    } catch (_) {
      setErrorMsg('Gagal memverifikasi password. Cek koneksi internetmu.');
      setIsVerifying(false);
    }
  };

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
                <KeyRound size={17} color={colors.onPrimary} strokeWidth={2.5} />
                <Text style={styles.headerBadgeText}>RESET PIN VIA AKUN</Text>
              </View>
              <Pressable onPress={onClose} hitSlop={10} style={styles.closeBtn}>
                <X size={18} color={colors.onPrimary} strokeWidth={2.8} />
              </Pressable>
            </View>

            <View style={styles.body}>
              <Text style={styles.title}>VERIFIKASI PASSWORD</Text>
              <Text style={styles.subtitle}>
                Masukkan password akun RexCash kamu untuk mereset PIN 4 digit lama.
              </Text>

              {/* Auto-filled Email Badge */}
              <View style={styles.emailBox}>
                <Mail size={16} color={colors.primary} strokeWidth={2.3} />
                <Text style={styles.emailText} numberOfLines={1}>
                  {user?.email || 'Email tidak tersedia'}
                </Text>
              </View>

              {/* Password Field */}
              <View style={styles.inputWrap}>
                <TextInput
                  style={styles.input}
                  value={password}
                  onChangeText={(t) => {
                    setPassword(t);
                    setErrorMsg(null);
                  }}
                  placeholder="Masukkan password akun..."
                  placeholderTextColor={colors.secondaryFixedDim}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  returnKeyType="done"
                  onSubmitEditing={handleVerify}
                />
                <Pressable
                  onPress={() => setShowPassword((v) => !v)}
                  hitSlop={8}
                  style={styles.eyeBtn}
                >
                  {showPassword ? (
                    <EyeOff size={18} color={colors.secondary} strokeWidth={2.2} />
                  ) : (
                    <Eye size={18} color={colors.secondary} strokeWidth={2.2} />
                  )}
                </Pressable>
              </View>

              {Boolean(errorMsg) && <Text style={styles.errorText}>{errorMsg}</Text>}

              <View style={styles.actionsRow}>
                <BrutalButton
                  title="Batal"
                  variant="secondary"
                  size="md"
                  shadowOffset={3}
                  style={styles.actionFlex}
                  disabled={isVerifying}
                  onPress={onClose}
                />
                <BrutalButton
                  title={isVerifying ? 'CEK...' : 'RESET PIN'}
                  variant="primary"
                  size="md"
                  shadowOffset={3}
                  style={styles.actionFlex}
                  contentStyle={{ backgroundColor: colors.primaryImpact }}
                  disabled={isVerifying}
                  icon={
                    isVerifying ? (
                      <ActivityIndicator size="small" color={colors.onPrimary} />
                    ) : undefined
                  }
                  onPress={handleVerify}
                />
              </View>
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
    maxWidth: 380,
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
    backgroundColor: colors.primaryImpact,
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
  },
  title: {
    ...typography.headlineMd,
    color: colors.inkBlack,
    fontWeight: '900',
    marginBottom: 4,
  },
  subtitle: {
    ...typography.bodySm,
    color: colors.onSurfaceVariant,
    lineHeight: 19,
    marginBottom: spacing.md,
  },
  emailBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.surfaceContainerLow,
    borderWidth: 2,
    borderColor: colors.inkBlack,
    borderRadius: radii.md,
    paddingHorizontal: 12,
    paddingVertical: 9,
    marginBottom: 10,
  },
  emailText: {
    ...typography.bodySm,
    fontWeight: '800',
    color: colors.inkBlack,
    flex: 1,
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceContainerLowest,
    borderWidth: 2.5,
    borderColor: colors.inkBlack,
    borderRadius: radii.md,
    paddingHorizontal: 12,
    marginBottom: spacing.sm,
  },
  input: {
    flex: 1,
    ...typography.bodyMd,
    color: colors.inkBlack,
    paddingVertical: 10,
  },
  eyeBtn: {
    padding: 4,
  },
  errorText: {
    ...typography.labelBadge,
    color: colors.primaryImpact,
    marginBottom: spacing.sm,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  actionFlex: {
    flex: 1,
  },
});
