// ============================================================
// RexCash — Neo-Brutalist Manga Comic Auth Screen (Login & Register)
// ============================================================
import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';
import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  LogIn,
  UserPlus,
  Sparkles,
} from 'lucide-react-native';
import { colors, borders, typography, radii, spacing } from '../theme/brutalist';
import {
  BrutalCard,
  BrutalButton,
  HalftoneDotPattern,
} from '../components/brutalist';
import { useAppContext } from '../context/AppContext';
import { supabase } from '../lib/supabase';

type AuthMode = 'login' | 'register';
type FocusedField = 'nama' | 'email' | 'password' | null;

export const AuthScreen: React.FC = () => {
  const insets = useSafeAreaInsets();
  const { showAlert } = useAppContext();

  const [mode, setMode] = useState<AuthMode>('login');
  const [nama, setNama] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [focusedField, setFocusedField] = useState<FocusedField>(null);
  const [isLoading, setIsLoading] = useState(false);

  const namaInputRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const emailInputRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const passwordInputRef = useRef<React.ComponentRef<typeof TextInput>>(null);

  const handleAuth = async () => {
    // Cegah spam klik tombol saat proses sedang berlangsung
    if (isLoading) return;

    const trimmedEmail = email.trim().toLowerCase();
    const trimmedPassword = password.trim();
    const trimmedNama = nama.trim();

    // 1. Validasi Input Dasar
    if (!trimmedEmail) {
      showAlert({ title: 'Perhatian', message: 'Silakan masukkan alamat email Anda.' });
      return;
    }

    // Validasi format email RFC 5322
    const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!EMAIL_REGEX.test(trimmedEmail) || trimmedEmail.length > 100) {
      showAlert({ title: 'Perhatian', message: 'Format alamat email tidak valid.' });
      return;
    }

    if (!trimmedPassword || trimmedPassword.length < 6) {
      showAlert({ title: 'Perhatian', message: 'Kata sandi minimal terdiri dari 6 karakter.' });
      return;
    }

    if (trimmedPassword.length > 72) {
      showAlert({ title: 'Perhatian', message: 'Kata sandi maksimal 72 karakter.' });
      return;
    }

    if (mode === 'register') {
      if (!trimmedNama || trimmedNama.length < 2) {
        showAlert({
          title: 'Perhatian',
          message: 'Silakan masukkan nama lengkap (minimal 2 karakter).',
        });
        return;
      }
      if (trimmedNama.length > 50) {
        showAlert({ title: 'Perhatian', message: 'Nama lengkap maksimal 50 karakter.' });
        return;
      }
    }

    setIsLoading(true);

    try {
      if (mode === 'login') {
        const { error } = await supabase.auth.signInWithPassword({
          email: trimmedEmail,
          password: trimmedPassword,
        });

        if (error) {
          // Menyamarkan pesan error untuk mencegah User Enumeration attack
          showAlert({
            title: 'Gagal Masuk',
            message: 'Email atau kata sandi salah. Silakan periksa kembali data Anda.',
          });
        }
      } else {
        // Mode Register
        const { error, data } = await supabase.auth.signUp({
          email: trimmedEmail,
          password: trimmedPassword,
          options: {
            data: {
              nama: trimmedNama,
              name: trimmedNama,
            },
          },
        });

        if (error) {
          let msg = error.message;
          if (msg.includes('already registered')) {
            msg = 'Email ini sudah terdaftar. Silakan pilih tab MASUK.';
          } else {
            msg = 'Pendaftaran gagal diproses. Pastikan format email dan sandi sudah benar.';
          }
          showAlert({ title: 'Pendaftaran Gagal', message: msg });
        } else {
          // Sukses mendaftar
          if (data.session) {
            showAlert({
              title: 'Selamat Datang!',
              message: `Akun berhasil dibuat. Selamat datang di RexCash, ${trimmedNama}!`,
            });
          } else {
            showAlert({
              title: 'Pendaftaran Berhasil!',
              message:
                'Silakan periksa kotak masuk email Anda untuk verifikasi atau Anda bisa langsung mencoba masuk jika verifikasi email dimatikan di Supabase.',
              confirmText: 'OK',
              onConfirm: () => setMode('login'),
            });
          }
        }
      }
    } catch (_) {
      showAlert({
        title: 'Terjadi Kesalahan',
        message: 'Gagal menghubungi server. Periksa koneksi internet Anda.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.screen}>
      <HalftoneDotPattern gap={14} dotSize={1.3} opacity={0.12} dotColor={colors.inkBlack} />

      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          style={styles.scrollArea}
          contentContainerStyle={[
            styles.scrollContent,
            {
              paddingTop: Math.max(insets.top + 28, 42),
              paddingBottom: Math.max(insets.bottom + 20, 28),
            },
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Main Centered Column */}
          <View style={styles.mainColumn}>
            {/* Header Brand Typography Hero (No T-Rex Circle) */}
            <Animated.View
              entering={FadeInDown.duration(380).springify()}
              style={styles.heroWrap}
            >
              <View style={styles.topEyebrowPill}>
                <Text style={styles.topEyebrowText}>NEO-MANGA FINANCE</Text>
              </View>

              <View style={styles.logoBadgeContainer}>
                <View style={styles.logoBadge}>
                  <Text style={styles.logoBadgeText}>REXCASH</Text>
                </View>
                <View style={styles.sparkleIcon}>
                  <Sparkles size={20} color={colors.primaryImpact} strokeWidth={2.5} />
                </View>
              </View>

              <Text style={styles.heroSubtext}>
                {mode === 'login'
                  ? 'CATAT & KENDALIKAN UANGMU DENGAN GAYA KOMIK!'
                  : 'BERGABUNG BERSAMA REX & MULAI KELOLA GAJI!'}
              </Text>
            </Animated.View>

            {/* Neo-Brutalist Auth Form Card with Integrated Mode Switcher */}
            <Animated.View entering={FadeInDown.delay(110).duration(420).springify()}>
              <BrutalCard
                shadowOffset={4}
                borderRadius={radii.xl}
                borderWidth={3}
                backgroundColor={colors.surfaceContainerLowest}
                overflow="hidden"
                style={styles.formCard}
                contentStyle={styles.formCardContent}
              >
                <HalftoneDotPattern gap={12} dotSize={1.3} opacity={0.06} dotColor={colors.inkBlack} />

                {/* Integrated Top Switcher Panel */}
                <View style={styles.switcherTrack}>
                  <Pressable
                    style={[
                      styles.switcherTab,
                      mode === 'login' ? styles.switcherTabActive : styles.switcherTabInactive,
                    ]}
                    onPress={() => setMode('login')}
                  >
                    <LogIn
                      size={16}
                      color={mode === 'login' ? colors.onPrimary : colors.inkBlack}
                      strokeWidth={2.6}
                    />
                    <Text
                      style={[
                        styles.switcherText,
                        mode === 'login' ? styles.switcherTextActive : styles.switcherTextInactive,
                      ]}
                    >
                      MASUK
                    </Text>
                  </Pressable>

                  <Pressable
                    style={[
                      styles.switcherTab,
                      mode === 'register' ? styles.switcherTabActive : styles.switcherTabInactive,
                    ]}
                    onPress={() => setMode('register')}
                  >
                    <UserPlus
                      size={16}
                      color={mode === 'register' ? colors.onPrimary : colors.inkBlack}
                      strokeWidth={2.6}
                    />
                    <Text
                      style={[
                        styles.switcherText,
                        mode === 'register' ? styles.switcherTextActive : styles.switcherTextInactive,
                      ]}
                    >
                      DAFTAR BARU
                    </Text>
                  </Pressable>
                </View>

                <View style={styles.formBody}>
                  <View style={styles.formTitleRow}>
                    <Text style={styles.formTitle}>
                      {mode === 'login' ? 'MASUK KE AKUN' : 'BUAT AKUN BARU'}
                    </Text>
                    <View style={styles.comicFxBubble}>
                      <Text style={styles.comicFxText}>GO!</Text>
                    </View>
                  </View>

                  {/* Input Nama (Khusus Daftar Baru) */}
                  {mode === 'register' && (
                    <View style={styles.inputGroup}>
                      <Text style={styles.inputLabel}>NAMA LENGKAP</Text>
                      <Pressable
                        onPress={() => namaInputRef.current?.focus()}
                        style={[
                          styles.inputBox,
                          focusedField === 'nama' && styles.inputBoxFocused,
                        ]}
                      >
                        <User
                          size={18}
                          color={focusedField === 'nama' ? colors.primaryImpact : colors.secondary}
                          strokeWidth={2.5}
                        />
                        <TextInput
                          ref={namaInputRef}
                          style={styles.textInput}
                          placeholder="e.g. Rex Pratama"
                          placeholderTextColor={colors.secondaryFixedDim}
                          value={nama}
                          onChangeText={setNama}
                          onFocus={() => setFocusedField('nama')}
                          onBlur={() => setFocusedField(null)}
                          autoCapitalize="words"
                          maxLength={50}
                          editable={!isLoading}
                        />
                      </Pressable>
                    </View>
                  )}

                  {/* Input Email */}
                  <View style={styles.inputGroup}>
                    <Text style={styles.inputLabel}>ALAMAT EMAIL</Text>
                    <Pressable
                      onPress={() => emailInputRef.current?.focus()}
                      style={[
                        styles.inputBox,
                        focusedField === 'email' && styles.inputBoxFocused,
                      ]}
                    >
                      <Mail
                        size={18}
                        color={focusedField === 'email' ? colors.primaryImpact : colors.secondary}
                        strokeWidth={2.5}
                      />
                      <TextInput
                        ref={emailInputRef}
                        style={styles.textInput}
                        placeholder="nama@email.com"
                        placeholderTextColor={colors.secondaryFixedDim}
                        value={email}
                        onChangeText={setEmail}
                        onFocus={() => setFocusedField('email')}
                        onBlur={() => setFocusedField(null)}
                        keyboardType="email-address"
                        autoCapitalize="none"
                        autoCorrect={false}
                        maxLength={100}
                        editable={!isLoading}
                      />
                    </Pressable>
                  </View>

                  {/* Input Password */}
                  <View style={styles.inputGroup}>
                    <Text style={styles.inputLabel}>KATA SANDI</Text>
                    <Pressable
                      onPress={() => passwordInputRef.current?.focus()}
                      style={[
                        styles.inputBox,
                        focusedField === 'password' && styles.inputBoxFocused,
                      ]}
                    >
                      <Lock
                        size={18}
                        color={focusedField === 'password' ? colors.primaryImpact : colors.secondary}
                        strokeWidth={2.5}
                      />
                      <TextInput
                        ref={passwordInputRef}
                        style={styles.textInput}
                        placeholder="Minimal 6 karakter"
                        placeholderTextColor={colors.secondaryFixedDim}
                        value={password}
                        onChangeText={setPassword}
                        onFocus={() => setFocusedField('password')}
                        onBlur={() => setFocusedField(null)}
                        secureTextEntry={!showPassword}
                        autoCapitalize="none"
                        maxLength={72}
                        editable={!isLoading}
                      />
                      <Pressable
                        onPress={() => setShowPassword(!showPassword)}
                        hitSlop={8}
                        style={styles.eyeBtn}
                      >
                        {showPassword ? (
                          <EyeOff size={18} color={colors.secondary} strokeWidth={2.2} />
                        ) : (
                          <Eye size={18} color={colors.secondary} strokeWidth={2.2} />
                        )}
                      </Pressable>
                    </Pressable>
                  </View>

                  {/* CTA Submit Button */}
                  <View style={styles.ctaWrapper}>
                    {isLoading ? (
                      <View style={styles.loadingContainer}>
                        <ActivityIndicator size="small" color={colors.primaryImpact} />
                        <Text style={styles.loadingText}>Menghubungkan ke Supabase...</Text>
                      </View>
                    ) : (
                      <BrutalButton
                        title={mode === 'login' ? 'MASUK SEKARANG' : 'DAFTAR SEKARANG'}
                        variant="primary"
                        size="lg"
                        contentStyle={{ backgroundColor: colors.primaryImpact }}
                        icon={
                          mode === 'login' ? (
                            <LogIn size={20} color={colors.onPrimary} strokeWidth={2.6} />
                          ) : (
                            <UserPlus size={20} color={colors.onPrimary} strokeWidth={2.6} />
                          )
                        }
                        onPress={handleAuth}
                        shadowOffset={4}
                      />
                    )}
                  </View>

                  {/* Switch Mode Prompt */}
                  <Pressable
                    onPress={() => setMode(mode === 'login' ? 'register' : 'login')}
                    style={styles.switchModeWrap}
                    hitSlop={8}
                  >
                    <Text style={styles.switchModeText}>
                      {mode === 'login' ? 'Belum punya akun? ' : 'Sudah punya akun? '}
                      <Text style={styles.switchModeHighlight}>
                        {mode === 'login' ? 'Daftar di sini!' : 'Masuk di sini!'}
                      </Text>
                    </Text>
                  </Pressable>
                </View>
              </BrutalCard>
            </Animated.View>
          </View>

          {/* Proportional Bottom Copyright Footer */}
          <View style={styles.footerWrap}>
            <View style={styles.copyrightBadge}>
              <Text style={styles.copyrightText}>RexCash © 2026 Yuda Pratama</Text>
            </View>
            <Text style={styles.copyrightSub}>TERENKRIPSI & SINKRONISASI SUPABASE CLOUD</Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.canvas,
  },
  keyboardView: {
    flex: 1,
  },
  scrollArea: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'space-between',
    paddingHorizontal: spacing.marginMobile,
    gap: spacing.lg,
  },
  mainColumn: {
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
    gap: spacing.lg,
  },
  heroWrap: {
    alignItems: 'center',
    gap: 10,
  },
  topEyebrowPill: {
    backgroundColor: colors.inkBlack,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: radii.full,
  },
  topEyebrowText: {
    ...typography.labelBadge,
    fontSize: 10,
    color: colors.canvas,
    fontWeight: '900',
    letterSpacing: 1.2,
  },
  logoBadgeContainer: {
    position: 'relative',
    marginTop: 2,
  },
  logoBadge: {
    backgroundColor: colors.primaryImpact,
    borderWidth: 3,
    borderColor: colors.borderBlack,
    borderRadius: radii.default,
    paddingHorizontal: 22,
    paddingVertical: 6,
    transform: [{ rotate: '-1.5deg' }],
    shadowColor: colors.inkBlack,
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
  },
  logoBadgeText: {
    fontSize: 32,
    lineHeight: 36,
    color: colors.onPrimary,
    fontWeight: '900',
    letterSpacing: 1.8,
  },
  sparkleIcon: {
    position: 'absolute',
    top: -10,
    right: -12,
  },
  heroSubtext: {
    ...typography.bodySm,
    color: colors.onSurfaceVariant,
    fontWeight: '800',
    textAlign: 'center',
    fontSize: 12,
    letterSpacing: 0.4,
    paddingHorizontal: 12,
    lineHeight: 18,
  },
  formCard: {
    width: '100%',
  },
  formCardContent: {
    padding: 0,
  },
  switcherTrack: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceContainer,
    padding: 6,
    gap: 6,
    borderBottomWidth: 3,
    borderBottomColor: colors.inkBlack,
  },
  switcherTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingVertical: 11,
    borderRadius: radii.md,
    borderWidth: 2,
  },
  switcherTabActive: {
    backgroundColor: colors.inkBlack,
    borderColor: colors.inkBlack,
    shadowColor: colors.inkBlack,
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 2,
  },
  switcherTabInactive: {
    backgroundColor: colors.surfaceContainerLowest,
    borderColor: 'transparent',
  },
  switcherText: {
    ...typography.labelBadge,
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 0.6,
  },
  switcherTextActive: {
    color: colors.onPrimary,
  },
  switcherTextInactive: {
    color: colors.inkBlack,
  },
  formBody: {
    padding: spacing.lg,
    gap: 16,
  },
  formTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  formTitle: {
    ...typography.headlineMd,
    color: colors.inkBlack,
    fontWeight: '900',
    letterSpacing: -0.2,
  },
  comicFxBubble: {
    backgroundColor: '#FFE600',
    borderWidth: 2,
    borderColor: colors.borderBlack,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: radii.default,
    transform: [{ rotate: '4deg' }],
  },
  comicFxText: {
    ...typography.labelBadge,
    color: colors.inkBlack,
    fontWeight: '900',
  },
  inputGroup: {
    gap: 6,
  },
  inputLabel: {
    ...typography.labelBadge,
    fontSize: 11,
    color: colors.onSurfaceVariant,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.surfaceContainerLow,
    borderWidth: borders.medium,
    borderColor: colors.borderBlack,
    borderRadius: radii.md,
    paddingHorizontal: 14,
    paddingVertical: Platform.OS === 'ios' ? 12 : 10,
  },
  inputBoxFocused: {
    backgroundColor: colors.surfaceContainerLowest,
    borderWidth: 2.5,
    borderColor: colors.primaryImpact,
    shadowColor: colors.inkBlack,
    shadowOffset: { width: 3, height: 3 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 3,
  },
  textInput: {
    flex: 1,
    minHeight: 24,
    ...typography.bodyMd,
    color: colors.inkBlack,
    fontWeight: '600',
    paddingVertical: 0,
    paddingHorizontal: 0,
  },
  eyeBtn: {
    padding: 4,
  },
  ctaWrapper: {
    marginTop: 4,
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 15,
    backgroundColor: colors.surfaceContainerHigh,
    borderWidth: 2.5,
    borderColor: colors.borderBlack,
    borderRadius: radii.lg,
  },
  loadingText: {
    ...typography.bodySm,
    color: colors.inkBlack,
    fontWeight: '800',
  },
  switchModeWrap: {
    alignItems: 'center',
    paddingVertical: 4,
  },
  switchModeText: {
    ...typography.bodySm,
    color: colors.secondary,
    fontWeight: '600',
  },
  switchModeHighlight: {
    color: colors.primaryImpact,
    fontWeight: '900',
    textDecorationLine: 'underline',
  },
  footerWrap: {
    alignItems: 'center',
    gap: 6,
    paddingTop: 8,
  },
  copyrightBadge: {
    backgroundColor: colors.surfaceContainerLowest,
    borderWidth: 2,
    borderColor: colors.borderBlack,
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: radii.default,
    shadowColor: colors.inkBlack,
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 2,
  },
  copyrightText: {
    ...typography.labelBadge,
    fontSize: 11,
    color: colors.inkBlack,
    fontWeight: '900',
  },
  copyrightSub: {
    ...typography.labelCaption,
    color: colors.secondary,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
});

export default AuthScreen;
