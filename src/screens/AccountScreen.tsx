import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import Animated, { FadeInDown } from 'react-native-reanimated';
import {
  Zap,
  Shield,
  Edit2,
  Star,
  IdCard,
  Calendar,
  Clock,
  Save,
  CheckCircle2,
  Trash2,
  ArrowLeft,
  LogOut,
  Settings,
  Sliders,
  Lock,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, borders, typography, radii, spacing } from '../theme/brutalist';
import {
  BrutalCard,
  BrutalButton,
  SpeedlinesOverlay,
  HalftoneDotPattern,
} from '../components/brutalist';
import { PinModal, type PinModalMode } from '../components/PinModal';
import { useAppContext } from '../context/AppContext';
import { getRemainingDaysToPayday } from '../utils/finance';
import { supabase } from '../lib/supabase';

export interface AccountScreenProps {
  onBack?: () => void;
  onNavigateToSettings?: () => void;
}

export const AccountScreen: React.FC<AccountScreenProps> = ({
  onBack,
  onNavigateToSettings,
}) => {
  const insets = useSafeAreaInsets();
  const {
    state,
    updateUserProfile,
    resetAllData,
    showAlert,
    hasPin,
    savePin,
    verifyPin,
    updateSettings,
  } = useAppContext();
  const { userProfile, transactions, settings } = state;

  const [fullname, setFullname] = useState(userProfile.name);
  const [paydayDate, setPaydayDate] = useState(String(userProfile.paydayDate));
  const [isSavedFeedback, setIsSavedFeedback] = useState(false);
  const [pinModalVisible, setPinModalVisible] = useState(false);
  const [pinModalMode, setPinModalMode] = useState<PinModalMode>('setup');

  const remainingDays = getRemainingDaysToPayday(userProfile.paydayDate);

  const handleConfirmReset = () => {
    showAlert({
      title: 'Peringatan Reset Data!',
      message: 'Semua riwayat transaksi, saldo, dan pengaturan kantong akan dihapus permanen menjadi Rp 0. Tindakan ini tidak bisa dibatalkan. Lanjutkan?',
      cancelText: 'Batal',
      confirmText: 'Ya, Reset Semua',
      isDestructive: true,
      onConfirm: async () => {
        await resetAllData();
        setFullname('REX');
        setPaydayDate('25');
        showAlert({
          title: 'Sukses',
          message: 'Seluruh data berhasil di-reset ke kondisi awal.',
        });
      },
    });
  };

  const handleLogout = () => {
    showAlert({
      title: 'Konfirmasi Keluar',
      message: 'Apakah Anda yakin ingin keluar dari akun RexCash?',
      cancelText: 'Batal',
      confirmText: 'Ya, Keluar Akun',
      isDestructive: true,
      onConfirm: async () => {
        try {
          await supabase.auth.signOut();
        } catch (err: any) {
          showAlert({
            title: 'Gagal Keluar',
            message: err?.message || 'Terjadi kesalahan saat keluar.',
          });
        }
      },
    });
  };

  const handleSave = () => {
    const paydayNum = parseInt(paydayDate, 10);
    updateUserProfile({
      name: fullname.trim() || 'REX',
      paydayDate: isNaN(paydayNum) || paydayNum < 1 || paydayNum > 31 ? userProfile.paydayDate : paydayNum,
    });
    setIsSavedFeedback(true);
    setTimeout(() => {
      setIsSavedFeedback(false);
    }, 2000);
  };

  const handlePickAvatar = async () => {
    try {
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permissionResult.granted) {
        showAlert({
          title: 'Izin Diperlukan',
          message: 'RexCash membutuhkan izin akses galeri foto untuk mengubah avatar profil.',
          confirmText: 'OK',
        });
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const selectedUri = result.assets[0].uri;
        updateUserProfile({ avatarUri: selectedUri });
      }
    } catch (error) {
      console.log('Error saat memilih foto profil:', error);
    }
  };

  const handleIncrementPayday = () => {
    setPaydayDate((prev) => {
      const n = parseInt(prev, 10);
      if (isNaN(n)) return '1';
      return String(Math.min(31, n + 1));
    });
  };

  const handleDecrementPayday = () => {
    setPaydayDate((prev) => {
      const n = parseInt(prev, 10);
      if (isNaN(n)) return '1';
      return String(Math.max(1, n - 1));
    });
  };

  const displayAvatar = fullname.trim().charAt(0).toUpperCase() || 'R';

  return (
    <View style={styles.screen}>
      <ScrollView
        style={styles.scrollArea}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: Math.max(insets.top + 8, 18) },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Manga Banner / Header Punchline */}
        <Animated.View
          entering={FadeInDown.duration(350).springify()}
        >
          <BrutalCard
            shadowOffset={4}
            borderRadius={radii.default}
            contentStyle={styles.punchlineContent}
            style={styles.cardMargin}
          >
            <HalftoneDotPattern gap={8} dotSize={1.5} opacity={0.12} dotColor={colors.inkBlack} />

            <View style={styles.punchlineInner}>
              <View style={styles.profilSayaHeaderGroup}>
                {onBack && (
                  <Pressable
                    style={({ pressed }) => [styles.accountBackBtn, pressed && styles.btnPressed]}
                    onPress={onBack}
                  >
                    <ArrowLeft size={18} color={colors.onSurface} strokeWidth={2.5} />
                  </Pressable>
                )}
                <View>
                  <View style={styles.expenseTrackerBadge}>
                    <Text style={styles.expenseTrackerText}>PERSONAL EXPENSE TRACKER</Text>
                  </View>
                  <View style={styles.profilSayaRow}>
                    <Text style={styles.profilSayaTitle}>PROFIL SAYA</Text>
                    <Text style={styles.profilSayaStar}>★</Text>
                  </View>
                </View>
              </View>

              {/* Right Header Actions: Status + Settings Gear */}
              <View style={styles.headerRightGroup}>
                <View style={styles.statusCallout}>
                  <Zap size={14} color={colors.primary} strokeWidth={2.5} />
                  <Text style={styles.statusCalloutText}>AKTIF</Text>
                </View>
                <Pressable
                  style={({ pressed }) => [styles.settingsGearBtn, pressed && styles.btnPressed]}
                  onPress={onNavigateToSettings}
                  accessibilityRole="button"
                  accessibilityLabel="Buka Pengaturan"
                >
                  <Settings size={18} color={colors.onSurface} strokeWidth={2.5} />
                </Pressable>
              </View>
            </View>
          </BrutalCard>
        </Animated.View>

        {/* Comic Profile Hero Card */}
        <Animated.View
          entering={FadeInDown.delay(100).duration(450).springify()}
        >
          <BrutalCard
            shadowOffset={4}
            borderRadius={radii.default}
            contentStyle={styles.heroProfileContent}
            style={styles.cardMargin}
          >
            <SpeedlinesOverlay variant="akun" opacity={0.12} />

            {/* Comic Speech Bubble Tag (LEVEL 99 HEMAT!) */}
            <View style={styles.levelBubbleWrapper}>
              <View style={styles.levelBubbleBody}>
                <Shield size={13} color={colors.onPrimary} strokeWidth={2.5} />
                <Text style={styles.levelBubbleText}>LEVEL 99 HEMAT!</Text>
              </View>
              <View style={styles.levelTriangle} />
            </View>

            <View style={styles.profileRow}>
              {/* Comic Initial/Image Avatar with Edit Badge */}
              <Pressable
                style={styles.avatarWrap}
                onPress={handlePickAvatar}
                accessibilityRole="button"
                accessibilityLabel="Ganti foto profil"
              >
                <View style={styles.largeAvatar}>
                  {userProfile.avatarUri ? (
                    <Image
                      source={{ uri: userProfile.avatarUri }}
                      style={styles.largeAvatarImage}
                      resizeMode="cover"
                    />
                  ) : (
                    <Text style={styles.largeAvatarLetter}>{displayAvatar}</Text>
                  )}
                </View>
                <View style={styles.editAvatarBtn}>
                  <Edit2 size={13} color={colors.onPrimary} strokeWidth={2.5} />
                </View>
              </Pressable>

              {/* User Identification */}
              <View style={styles.userIdentifyCol}>
                <Text style={styles.userNameText}>{userProfile.name.toUpperCase()}</Text>
                <View style={styles.heroTierBadge}>
                  <Star size={13} color={colors.primary} strokeWidth={2.5} />
                  <Text style={styles.heroTierText}>KOMIK HERO TIER</Text>
                </View>
                <Text style={styles.userSinceText}>
                  {transactions.length} Panel Catatan
                </Text>
              </View>
            </View>
          </BrutalCard>
        </Animated.View>

        {/* Settings Form Stack */}
        <View style={styles.formStack}>
          {/* Panel 1: Nama Lengkap */}
          <Animated.View
            entering={FadeInDown.delay(180).duration(400)}
          >
            <BrutalCard
              shadowOffset={4}
              borderRadius={radii.default}
              contentStyle={styles.panelContent}
            >
              <View style={styles.panelHeaderRow}>
                <View style={styles.panelTitleLeft}>
                  <View style={styles.squareMarker} />
                  <Text style={styles.panelTitleText}>NAMA LENGKAP</Text>
                </View>
                <Text style={styles.wajibText}>WAJIB DIISI</Text>
              </View>

              <View style={styles.inputWrap}>
                <TextInput
                  style={styles.formInput}
                  value={fullname}
                  onChangeText={setFullname}
                  autoCapitalize="words"
                  returnKeyType="done"
                />
                <View style={styles.inputRightIcon}>
                  <IdCard size={20} color={colors.secondary} strokeWidth={2} />
                </View>
              </View>
            </BrutalCard>
          </Animated.View>

          {/* Panel 2: Tanggal Gajian */}
          <Animated.View
            entering={FadeInDown.delay(260).duration(400)}
          >
            <BrutalCard
              shadowOffset={4}
              borderRadius={radii.default}
              contentStyle={styles.panelContent}
            >
              <View style={styles.panelHeaderRow}>
                <View style={styles.panelTitleLeft}>
                  <View style={styles.squareMarker} />
                  <Text style={styles.panelTitleText}>TANGGAL GAJIAN</Text>
                </View>
                <View style={styles.syncBadge}>
                  <Text style={styles.syncBadgeText}>SYNC: BERANDA</Text>
                </View>
              </View>

              {/* Selector Card with stepper */}
              <View style={styles.paydayCard}>
                <View style={styles.paydayLeft}>
                  <View style={styles.calendarDayBlock}>
                    <Text style={styles.calendarMonthlyTag}>BULANAN</Text>
                    <Text style={styles.calendarDayNum}>{paydayDate}</Text>
                  </View>
                  <View style={styles.paydayTextCol}>
                    <Text style={styles.paydayTitle}>Tanggal {paydayDate} Setiap Bulan</Text>
                    <View style={styles.paydayCountdownRow}>
                      <Clock size={14} color={colors.primary} strokeWidth={2.5} />
                      <Text style={styles.paydayDaysLeft}>
                        {remainingDays} hari lagi menuju gajian!
                      </Text>
                    </View>
                  </View>
                </View>
                <View style={styles.paydayStepperCol}>
                  <Pressable style={styles.stepperBtn} onPress={handleIncrementPayday}>
                    <Text style={styles.stepperBtnText}>+</Text>
                  </Pressable>
                  <Pressable style={styles.stepperBtn} onPress={handleDecrementPayday}>
                    <Text style={styles.stepperBtnText}>−</Text>
                  </Pressable>
                </View>
              </View>

              <Text style={styles.panelCaption}>
                *Mengatur penghitungan widget "Sisa Hari Ini" dan target pacing pengeluaran bulanan.
              </Text>
            </BrutalCard>
          </Animated.View>

          {/* Keamanan PIN 4 Digit Card */}
          <Animated.View entering={FadeInDown.delay(380).duration(450).springify()}>
            <BrutalCard shadowOffset={4} borderRadius={radii.default} contentStyle={styles.panelContent}>
              <View style={styles.panelHeaderRow}>
                <View style={styles.panelTitleLeft}>
                  <Lock size={16} color={colors.primary} strokeWidth={2.5} />
                  <Text style={styles.panelTitleText}>KEAMANAN PIN 4 DIGIT</Text>
                </View>
              </View>

              <View style={styles.pinStatusRow}>
                <Text style={styles.pinStatusText}>
                  Status Kunci:{' '}
                  <Text style={settings.pinLockEnabled && hasPin ? styles.pinActiveText : styles.pinInactiveText}>
                    {settings.pinLockEnabled && hasPin ? 'AKTIF 🔒' : 'NONAKTIF'}
                  </Text>
                </Text>
              </View>

              <View style={styles.pinActionRow}>
                <BrutalButton
                  title={hasPin ? 'UBAH PIN' : 'BUAT PIN 4 DIGIT'}
                  variant="secondary"
                  size="sm"
                  shadowOffset={2}
                  style={styles.pinActionBtn}
                  onPress={() => {
                    setPinModalMode(hasPin ? 'change' : 'setup');
                    setPinModalVisible(true);
                  }}
                />
                {hasPin && (
                  <BrutalButton
                    title={settings.pinLockEnabled ? 'MATIKAN' : 'AKTIFKAN'}
                    variant="primary"
                    size="sm"
                    shadowOffset={2}
                    style={styles.pinActionBtn}
                    onPress={() => {
                      if (settings.pinLockEnabled) {
                        setPinModalMode('verify');
                        setPinModalVisible(true);
                      } else {
                        updateSettings({ pinLockEnabled: true });
                      }
                    }}
                  />
                )}
              </View>
            </BrutalCard>
          </Animated.View>
        </View>

        {/* Bottom CTA Button & Onomatopoeic Comic Bubble */}
        <Animated.View
          entering={FadeInDown.delay(420).duration(450).springify()}
          style={styles.bottomCtaSection}
        >
          <BrutalButton
            title="SIMPAN PERUBAHAN"
            variant="primary"
            size="lg"
            icon={<Save size={22} color={colors.onPrimary} strokeWidth={2.5} />}
            onPress={handleSave}
            shadowOffset={4}
            style={styles.saveBtn}
          />

          {/* Comic Dialogue Shoutout */}
          <View style={[styles.savedBubbleWrap, isSavedFeedback && styles.savedBubbleActive]}>
            <View style={styles.savedBubbleTail} />
            <View style={styles.savedBubbleBody}>
              <CheckCircle2 size={16} color={colors.primary} strokeWidth={2.5} />
              <Text style={styles.savedBubbleText}>DATA TERSIMPAN AMAN!</Text>
            </View>
          </View>
        </Animated.View>

        {/* Danger Zone: Reset Semua Data & Saldo */}
        <View style={styles.resetButtonWrap}>
          <BrutalButton
            title="RESET SEMUA DATA & SALDO"
            variant="primary"
            size="md"
            icon={<Trash2 size={20} color={colors.onPrimary} strokeWidth={2.5} />}
            onPress={handleConfirmReset}
            shadowOffset={3}
            style={styles.resetBtn}
          />
        </View>

        {/* Tombol Logout Akun Supabase */}
        <View style={styles.logoutButtonWrap}>
          <BrutalButton
            title="KELUAR AKUN (LOGOUT)"
            variant="primary"
            size="md"
            icon={<LogOut size={20} color={colors.onPrimary} strokeWidth={2.5} />}
            onPress={handleLogout}
            shadowOffset={3}
            style={styles.logoutBtn}
          />
        </View>

        {/* Footer Copyright Neo-Brutalist */}
        <View style={styles.footerCopyright}>
          <View style={styles.copyrightBadge}>
            <Text style={styles.copyrightText}>RexCash © 2026 Yuda Pratama</Text>
          </View>
          <Text style={styles.copyrightSubtext}>NEO-MANGA COMIC EXPENSE TRACKER • ALL RIGHTS RESERVED</Text>
        </View>
      </ScrollView>

      <PinModal
        visible={pinModalVisible}
        mode={pinModalMode}
        title={pinModalMode === 'verify' ? 'MATIKAN KUNCI PIN' : undefined}
        onClose={() => setPinModalVisible(false)}
        onVerifyPin={verifyPin}
        onPinSaved={async (newPin) => {
          await savePin(newPin);
          await updateSettings({ pinLockEnabled: true });
          showAlert({
            title: 'PIN Tersimpan! 🔒',
            message:
              pinModalMode === 'change'
                ? 'PIN 4 digit baru berhasil diperbarui.'
                : 'PIN 4 digit berhasil dibuat dan diaktifkan.',
          });
        }}
        onVerified={async () => {
          await updateSettings({ pinLockEnabled: false });
          showAlert({
            title: 'Kunci PIN Dimatikan',
            message: 'Kunci aplikasi PIN 4 digit kini nonaktif.',
          });
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.canvas,
  },
  scrollArea: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.marginMobile,
    paddingTop: 12,
    paddingBottom: 135,
  },
  cardMargin: {
    marginBottom: spacing.md,
  },
  punchlineContent: {
    padding: spacing.md,
    overflow: 'hidden',
    position: 'relative',
  },
  punchlineInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    zIndex: 10,
  },
  profilSayaHeaderGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  accountBackBtn: {
    width: 36,
    height: 36,
    borderRadius: radii.full,
    backgroundColor: colors.surfaceContainerLowest,
    borderWidth: borders.medium,
    borderColor: colors.borderBlack,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.inkBlack,
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 2,
  },
  btnPressed: {
    transform: [{ translateX: 1 }, { translateY: 1 }],
  },
  expenseTrackerBadge: {
    backgroundColor: colors.primary,
    borderWidth: 1.5,
    borderColor: colors.borderBlack,
    paddingHorizontal: 8,
    paddingVertical: 2,
    alignSelf: 'flex-start',
    transform: [{ rotate: '-2deg' }],
    shadowColor: colors.inkBlack,
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 2,
  },
  expenseTrackerText: {
    ...typography.labelBadge,
    color: colors.onPrimary,
    letterSpacing: 0.8,
  },
  profilSayaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  profilSayaTitle: {
    ...typography.headlineMd,
    color: colors.onSurface,
  },
  profilSayaStar: {
    ...typography.displayHeroMobile,
    fontSize: 22,
    color: colors.primary,
  },
  headerRightGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  settingsGearBtn: {
    width: 36,
    height: 36,
    borderRadius: radii.full,
    backgroundColor: colors.surfaceContainerLowest,
    borderWidth: borders.medium,
    borderColor: colors.borderBlack,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.inkBlack,
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 2,
  },
  statusCallout: {
    backgroundColor: colors.surfaceBright,
    borderWidth: 2,
    borderColor: colors.borderBlack,
    paddingHorizontal: 10,
    paddingVertical: 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    transform: [{ rotate: '3deg' }],
    shadowColor: colors.inkBlack,
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 2,
  },
  statusCalloutText: {
    ...typography.labelBadge,
    color: colors.onSurface,
    letterSpacing: 1,
  },
  heroProfileContent: {
    padding: spacing.md,
    position: 'relative',
    overflow: 'hidden',
  },
  levelBubbleWrapper: {
    position: 'absolute',
    top: 6,
    right: 12,
    zIndex: 20,
    alignItems: 'flex-end',
  },
  levelBubbleBody: {
    backgroundColor: colors.primary,
    borderWidth: 2,
    borderColor: colors.borderBlack,
    paddingHorizontal: 10,
    paddingVertical: 2,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    transform: [{ rotate: '2deg' }],
    shadowColor: colors.inkBlack,
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 2,
  },
  levelBubbleText: {
    ...typography.labelBadge,
    color: colors.onPrimary,
    letterSpacing: 0.8,
  },
  levelTriangle: {
    width: 0,
    height: 0,
    borderLeftWidth: 4,
    borderLeftColor: 'transparent',
    borderRightWidth: 4,
    borderRightColor: 'transparent',
    borderTopWidth: 6,
    borderTopColor: colors.primary,
    marginRight: 10,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    zIndex: 10,
  },
  avatarWrap: {
    position: 'relative',
  },
  largeAvatar: {
    width: 64,
    height: 64,
    borderRadius: radii.full,
    backgroundColor: colors.onSurface,
    borderWidth: borders.keyline,
    borderColor: colors.borderBlack,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    shadowColor: colors.inkBlack,
    shadowOffset: { width: 3, height: 3 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 3,
  },
  largeAvatarImage: {
    width: '100%',
    height: '100%',
    borderRadius: radii.full,
  },
  largeAvatarLetter: {
    ...typography.displayHeroMobile,
    color: colors.onPrimary,
    fontWeight: '900',
  },
  editAvatarBtn: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 26,
    height: 26,
    borderRadius: radii.full,
    backgroundColor: colors.primary,
    borderWidth: 2,
    borderColor: colors.borderBlack,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.inkBlack,
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 2,
  },
  userIdentifyCol: {
    flex: 1,
  },
  userNameText: {
    ...typography.headlineLg,
    color: colors.onSurface,
    lineHeight: 28,
  },
  heroTierBadge: {
    backgroundColor: colors.surfaceVariant,
    borderWidth: 1.5,
    borderColor: colors.borderBlack,
    paddingHorizontal: 8,
    paddingVertical: 2,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
    marginTop: 4,
  },
  heroTierText: {
    ...typography.labelBadge,
    color: colors.onSurface,
    letterSpacing: 0.8,
  },
  userSinceText: {
    ...typography.bodySm,
    color: colors.secondary,
    marginTop: 4,
  },
  formStack: {
    gap: spacing.md,
  },
  panelContent: {
    padding: spacing.md,
    gap: 10,
  },
  panelHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  panelTitleLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  squareMarker: {
    width: 8,
    height: 8,
    backgroundColor: colors.primary,
  },
  panelTitleText: {
    ...typography.headlineSm,
    color: colors.onSurface,
    textTransform: 'uppercase',
  },
  wajibText: {
    ...typography.labelCaption,
    color: colors.secondary,
    textTransform: 'uppercase',
  },
  inputWrap: {
    position: 'relative',
    flexDirection: 'row',
    alignItems: 'center',
  },
  formInput: {
    width: '100%',
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: colors.borderBlack,
    paddingHorizontal: 14,
    paddingVertical: 10,
    ...typography.bodyLg,
    color: colors.onSurface,
  },
  inputRightIcon: {
    position: 'absolute',
    right: 12,
  },
  syncBadge: {
    backgroundColor: colors.primary,
    borderWidth: 1.5,
    borderColor: colors.borderBlack,
    paddingHorizontal: 8,
    paddingVertical: 2,
    transform: [{ rotate: '1deg' }],
    shadowColor: colors.inkBlack,
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 2,
  },
  syncBadgeText: {
    ...typography.labelBadge,
    color: colors.onPrimary,
  },
  paydayCard: {
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: colors.borderBlack,
    padding: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  paydayLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  calendarDayBlock: {
    width: 48,
    height: 48,
    backgroundColor: colors.surfaceContainerLowest,
    borderWidth: 2,
    borderColor: colors.borderBlack,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.inkBlack,
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 2,
  },
  calendarMonthlyTag: {
    width: '100%',
    textAlign: 'center',
    backgroundColor: colors.primary,
    color: colors.onPrimary,
    fontSize: 8,
    fontWeight: '900',
    paddingVertical: 1,
  },
  calendarDayNum: {
    ...typography.headlineMd,
    color: colors.onSurface,
    lineHeight: 24,
  },
  paydayTextCol: {
    gap: 2,
  },
  paydayTitle: {
    ...typography.headlineSm,
    fontSize: 14,
    color: colors.onSurface,
    textTransform: 'uppercase',
  },
  paydayCountdownRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  paydayDaysLeft: {
    ...typography.bodySm,
    color: colors.primary,
    fontWeight: '700',
  },
  paydayStepperCol: {
    flexDirection: 'column',
    gap: 4,
  },
  stepperBtn: {
    width: 32,
    height: 28,
    backgroundColor: colors.surfaceVariant,
    borderWidth: 1.5,
    borderColor: colors.borderBlack,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.inkBlack,
    shadowOffset: { width: 1, height: 1 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 1,
  },
  stepperBtnText: {
    ...typography.headlineSm,
    color: colors.onSurface,
    fontSize: 16,
    lineHeight: 20,
  },
  panelCaption: {
    ...typography.labelCaption,
    color: colors.secondary,
  },
  resetButtonWrap: {
    marginTop: 22,
    width: '100%',
  },
  resetBtn: {
    width: '100%',
  },
  logoutButtonWrap: {
    marginTop: 12,
    width: '100%',
  },
  logoutBtn: {
    width: '100%',
  },
  footerCopyright: {
    alignItems: 'center',
    marginTop: 24,
    gap: 6,
  },
  copyrightBadge: {
    backgroundColor: colors.surfaceContainerLowest,
    borderWidth: 1.5,
    borderColor: colors.borderBlack,
    paddingHorizontal: 12,
    paddingVertical: 5,
    transform: [{ rotate: '-0.8deg' }],
    shadowColor: colors.inkBlack,
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 2,
  },
  copyrightText: {
    ...typography.labelBadge,
    fontSize: 11,
    fontWeight: '900',
    color: colors.inkBlack,
    letterSpacing: 1,
  },
  copyrightSubtext: {
    ...typography.labelCaption,
    fontSize: 9,
    fontWeight: '800',
    color: colors.secondary,
    letterSpacing: 0.8,
  },
  bottomCtaSection: {
    paddingTop: 10,
    alignItems: 'center',
    gap: 8,
  },
  saveBtn: {
    width: '100%',
  },
  savedBubbleWrap: {
    alignItems: 'center',
    transform: [{ rotate: '-1deg' }],
    marginTop: 2,
    opacity: 0,
  },
  savedBubbleActive: {
    opacity: 1,
    transform: [{ rotate: '2deg' }],
  },
  savedBubbleTail: {
    width: 0,
    height: 0,
    borderLeftWidth: 6,
    borderLeftColor: 'transparent',
    borderRightWidth: 6,
    borderRightColor: 'transparent',
    borderBottomWidth: 8,
    borderBottomColor: colors.borderBlack,
  },
  savedBubbleBody: {
    backgroundColor: colors.surfaceContainerLowest,
    borderWidth: 2,
    borderColor: colors.borderBlack,
    paddingHorizontal: 14,
    paddingVertical: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    shadowColor: colors.inkBlack,
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 2,
  },
  pinStatusRow: {
    marginBottom: 10,
  },
  pinStatusText: {
    ...typography.bodyMd,
    color: colors.onSurface,
  },
  pinActiveText: {
    color: colors.success,
    fontWeight: '900',
  },
  pinInactiveText: {
    color: colors.onSurfaceVariant,
    fontWeight: '800',
  },
  pinActionRow: {
    flexDirection: 'row',
    gap: 10,
  },
  pinActionBtn: {
    flex: 1,
  },
  savedBubbleText: {
    ...typography.headlineSm,
    color: colors.primary,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
});

export default AccountScreen;
