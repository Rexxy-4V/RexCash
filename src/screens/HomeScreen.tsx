import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  Pressable,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import { extractReceiptData } from '../utils/receiptOcr';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  useAnimatedScrollHandler,
  interpolate,
  Extrapolation,
  FadeInDown,
} from 'react-native-reanimated';
import {
  Bell,
  Hourglass,
  Plus,
  QrCode,
  Send,
  History,
  SlidersHorizontal,
  Utensils,
  Train,
  Coffee,
  Zap,
  Award,
  Gamepad2,
  Settings,
  CloudOff,
  CheckCircle2,
  RefreshCw,
} from 'lucide-react-native';
import { colors, borders, typography, radii, spacing } from '../theme/brutalist';
import {
  BrutalCard,
  SpeedlinesOverlay,
  HalftoneDotPattern,
  ComicProgressBar,
} from '../components/brutalist';
import { useAppContext } from '../context/AppContext';
import {
  formatIDR,
  formatIDRCompact,
  getRemainingDaysToPayday,
  getDailySisa,
  getRemainingPercent,
  getProgressFill,
  getStatusWord,
  getPaydayBarProgress,
  formatTodayDate,
} from '../utils/finance';
import { HomeKantongConfigModal, type HomeKantongPref } from '../components/HomeKantongConfigModal';
import type { TransactionType, KantongItem } from '../types';

export interface HomeScreenProps {
  onNavigateToKantong?: () => void;
  onNavigateToTambah?: (type?: TransactionType, amount?: number, note?: string) => void;
  onNavigateToRiwayat?: () => void;
  onNavigateToAkun?: () => void;
  onNavigateToSettings?: () => void;
}

const KANTONG_ICONS: Record<string, React.ReactNode> = {
  Utensils: <Utensils size={20} color={colors.onSurface} strokeWidth={2.5} />,
  Train: <Train size={20} color={colors.onSurface} strokeWidth={2.5} />,
  Coffee: <Coffee size={20} color={colors.onSurface} strokeWidth={2.5} />,
  Zap: <Zap size={20} color={colors.onSurface} strokeWidth={2.5} />,
  Gamepad2: <Gamepad2 size={20} color={colors.onSurface} strokeWidth={2.5} />,
};
const KANTONG_ICONS_ALERT: Record<string, React.ReactNode> = {
  Utensils: <Utensils size={20} color={colors.onPrimary} strokeWidth={2.5} />,
  Train: <Train size={20} color={colors.onPrimary} strokeWidth={2.5} />,
  Coffee: <Coffee size={20} color={colors.onPrimary} strokeWidth={2.5} />,
  Zap: <Zap size={20} color={colors.onPrimary} strokeWidth={2.5} />,
  Gamepad2: <Gamepad2 size={20} color={colors.onPrimary} strokeWidth={2.5} />,
};

export const HomeScreen: React.FC<HomeScreenProps> = ({
  onNavigateToKantong,
  onNavigateToTambah,
  onNavigateToRiwayat,
  onNavigateToAkun,
  onNavigateToSettings,
}) => {
  const insets = useSafeAreaInsets();
  const {
    state,
    updatePocketsOrder,
    showAlert,
    isOnline,
    isSyncing,
    pendingSyncCount,
    flushSyncQueue,
  } = useAppContext();
  const { userProfile, kantongList } = state;

  const remainingDays = getRemainingDaysToPayday(userProfile.paydayDate);
  const dailySisa = getDailySisa(userProfile.totalBalance, remainingDays);
  const paydayBarProgress = getPaydayBarProgress(userProfile.paydayDate);
  const todayLabel = formatTodayDate();

  // Storage key for custom pocket display order & visibility on HomeScreen
  const STORAGE_KEY_HOMESCREEN_KANTONG = 'rexcash_homescreen_kantong_prefs';
  const [homeConfigs, setHomeConfigs] = useState<HomeKantongPref[]>([]);
  const [isConfigModalOpen, setIsConfigModalOpen] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY_HOMESCREEN_KANTONG);
        if (raw) {
          const parsed = JSON.parse(raw) as HomeKantongPref[];
          setHomeConfigs(parsed);
        } else {
          setHomeConfigs(kantongList.map((k) => ({ id: k.id, visible: true })));
        }
      } catch (_) {
        setHomeConfigs(kantongList.map((k) => ({ id: k.id, visible: true })));
      }
    })();
  }, [kantongList]);

  // Merge loaded preferences with current kantongList
  const activeConfigs = useMemo(() => {
    const existingIds = new Set(homeConfigs.map((c) => c.id));
    const merged = [...homeConfigs.filter((c) => kantongList.some((k) => k.id === c.id))];
    for (const k of kantongList) {
      if (!existingIds.has(k.id)) {
        merged.push({ id: k.id, visible: true });
      }
    }
    return merged;
  }, [homeConfigs, kantongList]);

  const handleSaveConfigs = async (newConfigs: HomeKantongPref[]) => {
    setHomeConfigs(newConfigs);
    try {
      await AsyncStorage.setItem(STORAGE_KEY_HOMESCREEN_KANTONG, JSON.stringify(newConfigs));
      await updatePocketsOrder(newConfigs);
    } catch (_) {}
    setIsConfigModalOpen(false);
  };

  const processReceipt = async (uri: string) => {
    try {
      const { amount, merchantNote, isNativeUnavailable } = await extractReceiptData(uri);
      if ((amount && amount > 0) || merchantNote) {
        onNavigateToTambah?.('expense', amount ?? undefined, merchantNote ?? undefined);
      } else {
        showAlert({
          title: 'Pindai Nota Belanja',
          message: isNativeUnavailable
            ? 'Fitur pindai teks otomatis aktif di versi instalasi APK. Silakan isi nominal secara manual.'
            : 'Nominal pada nota tidak terbaca jelas. Silakan isi nominal secara manual.',
          confirmText: 'OK',
          onConfirm: () => onNavigateToTambah?.('expense'),
        });
      }
    } catch (_) {
      onNavigateToTambah?.('expense');
    }
  };

  const handleScanReceipt = () => {
    showAlert({
      title: 'Pindai Nota Belanja',
      message: 'Pilih metode untuk mengambil foto nota belanja:',
      actions: [
        {
          text: 'Buka Kamera',
          onPress: async () => {
            try {
              const perm = await ImagePicker.requestCameraPermissionsAsync();
              if (!perm.granted) {
                showAlert({
                  title: 'Izin Diperlukan',
                  message: 'RexCash membutuhkan izin kamera untuk memindai nota belanja.',
                });
                return;
              }
              const result = await ImagePicker.launchCameraAsync({
                quality: 0.8,
                allowsEditing: false,
              });
              if (!result.canceled && result.assets && result.assets.length > 0) {
                processReceipt(result.assets[0].uri);
              }
            } catch (e) {
              showAlert({
                title: 'Gagal',
                message: 'Terjadi kesalahan saat membuka kamera.',
              });
            }
          },
        },
        {
          text: 'Pilih dari Galeri',
          onPress: async () => {
            try {
              const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
              if (!perm.granted) {
                showAlert({
                  title: 'Izin Diperlukan',
                  message: 'RexCash membutuhkan izin galeri untuk memilih foto nota belanja.',
                });
                return;
              }
              const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ['images'],
                quality: 0.8,
                allowsEditing: false,
              });
              if (!result.canceled && result.assets && result.assets.length > 0) {
                processReceipt(result.assets[0].uri);
              }
            } catch (e) {
              showAlert({
                title: 'Gagal',
                message: 'Terjadi kesalahan saat membuka galeri foto.',
              });
            }
          },
        },
        {
          text: 'Catat Manual',
          onPress: () => onNavigateToTambah?.('expense'),
        },
        {
          text: 'Batal',
          style: 'cancel',
        },
      ],
    });
  };

  // Filter & order kantong to display on HomeScreen
  const displayKantong = useMemo(() => {
    const kantongMap = new Map(kantongList.map((k) => [k.id, k]));
    if (activeConfigs.length === 0) {
      return kantongList;
    }
    const result: KantongItem[] = [];
    for (const conf of activeConfigs) {
      if (conf.visible) {
        const item = kantongMap.get(conf.id);
        if (item) result.push(item);
      }
    }
    return result;
  }, [kantongList, activeConfigs]);

  // Reanimated scroll physics
  const scrollY = useSharedValue(0);

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollY.value = event.contentOffset.y;
    },
  });

  // Hero Card scroll response (parallax scale + translation)
  const heroAnimatedStyle = useAnimatedStyle(() => {
    const scale = interpolate(
      scrollY.value,
      [-80, 0, 160],
      [1.05, 1, 0.96],
      Extrapolation.CLAMP,
    );
    const translateY = interpolate(
      scrollY.value,
      [0, 160],
      [0, -8],
      Extrapolation.CLAMP,
    );
    return {
      transform: [{ scale }, { translateY }],
    };
  });

  return (
    <View style={styles.screen}>
      <Animated.ScrollView
        style={styles.scrollArea}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: Math.max(insets.top + 8, 18) },
        ]}
        showsVerticalScrollIndicator={false}
        onScroll={scrollHandler}
        scrollEventThrottle={16}
      >
        {/* Comic User Header Bar - Direct Greeting */}
        <Animated.View
          entering={FadeInDown.duration(400).springify()}
          style={styles.userHeaderBar}
        >
          <Pressable
            style={styles.userInfoRow}
            onPress={onNavigateToAkun}
            accessibilityRole="button"
            accessibilityLabel="Buka Profil Akun"
          >
            <View style={styles.avatarCircle}>
              {userProfile.avatarUri ? (
                <Image
                  source={{ uri: userProfile.avatarUri }}
                  style={styles.avatarImage}
                  resizeMode="cover"
                />
              ) : (
                <Text style={styles.avatarLetter}>{userProfile.avatar}</Text>
              )}
            </View>
            <View style={styles.userTextCol}>
              <Text style={styles.dateLabel}>{todayLabel}</Text>
              <Text style={styles.greetingText}>HALO, {userProfile.name.toUpperCase()}!</Text>
              <Pressable
                onPress={() => {
                  if (isOnline && pendingSyncCount > 0) {
                    flushSyncQueue();
                  }
                }}
                style={[
                  styles.syncStatusPill,
                  !isOnline
                    ? styles.syncPillOffline
                    : isSyncing
                    ? styles.syncPillSyncing
                    : styles.syncPillOnline,
                ]}
              >
                {!isOnline ? (
                  <CloudOff size={11} color={colors.primaryImpact} strokeWidth={2.5} />
                ) : isSyncing ? (
                  <RefreshCw size={11} color={colors.inkBlack} strokeWidth={2.5} />
                ) : (
                  <CheckCircle2 size={11} color={colors.success} strokeWidth={2.5} />
                )}
                <Text
                  style={[
                    styles.syncStatusText,
                    !isOnline
                      ? { color: colors.primaryImpact }
                      : isSyncing
                      ? { color: colors.inkBlack }
                      : { color: colors.success },
                  ]}
                >
                  {!isOnline
                    ? 'Offline • Tersimpan Lokal'
                    : isSyncing
                    ? 'Menyinkronkan...'
                    : pendingSyncCount > 0
                    ? `Ketuk Sync (${pendingSyncCount})`
                    : 'Tersinkronisasi'}
                </Text>
              </Pressable>
            </View>
          </Pressable>

          <View style={styles.headerRightActions}>
            <Pressable
              style={({ pressed }) => [
                styles.headerNotifBtn,
                pressed && styles.headerNotifBtnPressed,
              ]}
              onPress={onNavigateToAkun}
              accessibilityRole="button"
              accessibilityLabel="Notifikasi"
            >
              <Bell size={20} color={colors.onSurface} strokeWidth={2.5} />
              <View style={styles.notifDot} />
            </Pressable>

            <Pressable
              style={({ pressed }) => [
                styles.headerNotifBtn,
                pressed && styles.headerNotifBtnPressed,
              ]}
              onPress={onNavigateToSettings}
              accessibilityRole="button"
              accessibilityLabel="Buka Pengaturan"
            >
              <Settings size={20} color={colors.onSurface} strokeWidth={2.5} />
            </Pressable>
          </View>
        </Animated.View>

        {/* Main Comic Hero Card (SISA HARI INI) with Animated Scroll & Staggered Entrance */}
        <Animated.View
          entering={FadeInDown.delay(100).duration(500).springify()}
          style={heroAnimatedStyle}
        >
          <BrutalCard
            shadowOffset={4}
            borderRadius={radii.lg}
            backgroundColor={colors.surfaceContainerLowest}
            style={styles.heroCardMargin}
            contentStyle={styles.heroCardContent}
          >
            {/* Halftone Dot & Speedlines */}
            <HalftoneDotPattern gap={8} dotSize={1.2} opacity={0.3} dotColor={colors.surfaceDim} />
            <SpeedlinesOverlay variant="beranda" opacity={0.18} />

            {/* Comic Shout Speech Bubble (HEMAT!) */}
            <View style={styles.shoutBubbleWrapper}>
              <View style={styles.shoutBubbleBody}>
                <Text style={styles.shoutBubbleText}>HEMAT!</Text>
              </View>
              <View style={styles.shoutTriangle} />
            </View>

            {/* Sisa Hari Ini Content */}
            <View style={styles.heroZContent}>
              <View style={styles.badgePulseRow}>
                <View style={styles.pulseDot} />
                <Text style={styles.sisaHariBadge}>SISA HARI INI</Text>
              </View>

              {/* 3D Comic Layered Amount */}
              <View style={styles.amountRow}>
                <Text style={styles.amountCurrency}>Rp</Text>
                <Text style={styles.amountFigure}>{formatIDRCompact(dailySisa)}</Text>
              </View>

              {/* Payday Countdown Meter */}
              <View style={styles.paydayMeterBox}>
                <View style={styles.paydayMetaRow}>
                  <View style={styles.hourglassLabelRow}>
                    <Hourglass size={14} color={colors.primary} strokeWidth={2.5} />
                    <Text style={styles.paydayText}>
                      {remainingDays > 0 ? `${remainingDays} hari lagi gajian` : 'Hari gajian!'}
                    </Text>
                  </View>
                  <View style={styles.datePill}>
                    <Text style={styles.datePillText}>TGL {userProfile.paydayDate}</Text>
                  </View>
                </View>

                {/* 2-Tone Comic Progress Bar */}
                <ComicProgressBar
                  progress={paydayBarProgress}
                  secondaryProgress={14}
                  fill="twoTone"
                  height={14}
                  borderWidth={1.5}
                  borderRadius={2}
                />
              </View>

              {/* Total Saldo Badge Strip */}
              <View style={styles.savingsStrip}>
                <Text style={styles.savingsLabel}>Total Tabungan</Text>
                <View style={styles.savingsValueRow}>
                  <Text style={styles.savingsSaldoTag}>SALDO</Text>
                  <Text style={styles.savingsAmount}>{formatIDR(userProfile.totalBalance)}</Text>
                </View>
              </View>
            </View>
          </BrutalCard>
        </Animated.View>

        {/* Quick Action Hub Row (4 Circular Buttons) with Staggered Entrance */}
        <Animated.View
          entering={FadeInDown.delay(180).duration(450).springify()}
          style={styles.actionHubGrid}
        >
          {/* Top Up -> Langsung mode Pemasukan */}
          <Pressable
            style={({ pressed }) => [styles.actionHubItem, pressed && styles.actionItemPressed]}
            onPress={() => onNavigateToTambah?.('income')}
          >
            <View style={styles.actionCircleButton}>
              <Plus size={26} color={colors.onSurface} strokeWidth={3} />
            </View>
            <Text style={styles.actionHubLabel}>Top Up</Text>
          </Pressable>

          {/* Bayar (Hero Action - Crimson Red) -> Pindai Nota / Mode Pengeluaran */}
          <Pressable
            style={({ pressed }) => [styles.actionHubItem, pressed && styles.actionItemPressed]}
            onPress={handleScanReceipt}
          >
            <View style={[styles.actionCircleButton, styles.heroBayarButton]}>
              <QrCode size={26} color={colors.onPrimary} strokeWidth={2.5} />
            </View>
            <Text style={[styles.actionHubLabel, styles.heroBayarLabel]}>Bayar</Text>
          </Pressable>

          {/* Kirim -> Langsung mode Pengeluaran */}
          <Pressable
            style={({ pressed }) => [styles.actionHubItem, pressed && styles.actionItemPressed]}
            onPress={() => onNavigateToTambah?.('expense')}
          >
            <View style={styles.actionCircleButton}>
              <Send size={24} color={colors.onSurface} strokeWidth={2.5} />
            </View>
            <Text style={styles.actionHubLabel}>Kirim</Text>
          </Pressable>

          {/* Riwayat (with Japanese Onomatopoeia Accent ドン!) */}
          <Pressable
            style={({ pressed }) => [styles.actionHubItem, pressed && styles.actionItemPressed]}
            onPress={onNavigateToRiwayat}
          >
            <View style={styles.soundEffectPosition}>
              <Text style={styles.soundEffectText}>ドン!</Text>
            </View>
            <View style={styles.actionCircleButton}>
              <History size={24} color={colors.onSurface} strokeWidth={2.5} />
            </View>
            <Text style={styles.actionHubLabel}>Riwayat</Text>
          </Pressable>
        </Animated.View>

        {/* Budget Categories Section (KANTONG) */}
        <Animated.View
          entering={FadeInDown.delay(260).duration(400)}
          style={styles.kantongSectionHeader}
        >
          <View style={styles.kantongHeaderLeft}>
            <Text style={styles.kantongTitle}>KANTONG</Text>
            <View style={styles.activeBadge}>
              <Text style={styles.activeBadgeText}>{kantongList.length} AKTIF</Text>
            </View>
          </View>
          <Pressable
            style={styles.aturButton}
            onPress={() => setIsConfigModalOpen(true)}
          >
            <Text style={styles.aturButtonText}>Atur</Text>
            <SlidersHorizontal size={15} color={colors.primary} strokeWidth={2.5} />
          </Pressable>
        </Animated.View>

        {/* Pocket Cards List with Staggered Slide-Up */}
        <View style={styles.pocketCardsStack}>
          {displayKantong.length === 0 ? (
            <Pressable
              style={styles.emptyPocketsCard}
              onPress={() => setIsConfigModalOpen(true)}
            >
              <Text style={styles.emptyPocketsTitle}>SEMUA KANTONG DISEMBUNYIKAN</Text>
              <Text style={styles.emptyPocketsSub}>
                Ketuk di sini atau tombol 'Atur' di atas untuk memilih kantong yang ingin kamu tampilkan di Beranda.
              </Text>
            </Pressable>
          ) : (
            displayKantong.map((kantong, idx) => {
            const remaining = kantong.budget - kantong.spent;
            const remainPct = getRemainingPercent(kantong.budget, kantong.spent);
            const fill = getProgressFill(remainPct);
            const statusWord = getStatusWord(remainPct);
            const isAlert = remainPct <= 50;
            const isCritical = remainPct <= 25;
            const icon = isAlert
              ? (KANTONG_ICONS_ALERT[kantong.iconName] ?? <Utensils size={20} color={colors.onPrimary} strokeWidth={2.5} />)
              : (KANTONG_ICONS[kantong.iconName] ?? <Utensils size={20} color={colors.onSurface} strokeWidth={2.5} />);

            return (
              <Animated.View
                key={kantong.id}
                entering={FadeInDown.delay(320 + idx * 70).duration(450).springify()}
              >
                <BrutalCard
                  shadowOffset={3}
                  onPress={onNavigateToKantong}
                  style={styles.pocketCardMargin}
                  contentStyle={styles.pocketCardBody}
                >
                  <View style={styles.pocketTopRow}>
                    <View style={styles.pocketLeftInfo}>
                      <View style={[
                        styles.pocketIconWrap,
                        idx % 2 === 1 && !isAlert && styles.stippledIconBg,
                        isAlert && styles.alertIconBg,
                      ]}>
                        {icon}
                      </View>
                      <View>
                        {isAlert ? (
                          <View style={styles.awasNameRow}>
                            <Text style={styles.pocketName}>{kantong.name}</Text>
                            <View style={styles.awasBadge}>
                              <Text style={styles.awasBadgeText}>{statusWord}</Text>
                            </View>
                          </View>
                        ) : (
                          <Text style={styles.pocketName}>{kantong.name}</Text>
                        )}
                        <Text style={styles.pocketSubtext}>sisa dari {formatIDR(kantong.budget)}</Text>
                      </View>
                    </View>
                    <View style={styles.pocketRightInfo}>
                      <Text style={[styles.pocketBalance, isCritical && { color: colors.primary }]}>
                        {formatIDR(remaining)}
                      </Text>
                      <Text style={isCritical ? [styles.pocketRemainingPrimary, { fontWeight: '900' as const }] : styles.pocketRemainingSecondary}>
                        {remainPct}% tersisa
                      </Text>
                    </View>
                  </View>
                  <ComicProgressBar progress={remainPct} fill={fill} height={10} borderRadius={2} />
                </BrutalCard>
              </Animated.View>
            );
          })
        )}
        </View>

        {/* Comic Motivation Footer Strip */}
        <Animated.View
          entering={FadeInDown.delay(320 + displayKantong.length * 70).duration(450).springify()}
        >
          <BrutalCard
            shadowOffset={3}
            backgroundColor={colors.surfaceContainer}
            borderRadius={radii.lg}
            style={styles.motivationCardMargin}
            contentStyle={styles.motivationCardBody}
          >
            <View style={styles.motivationMedal}>
              <Award size={24} color={colors.onPrimary} strokeWidth={2.5} />
            </View>
            <View style={styles.motivationTextCol}>
              <Text style={styles.motivationTitle}>MISI HEMAT PEKAN INI</Text>
              <Text style={styles.motivationSubtext} numberOfLines={2}>
                Simpan Rp 50.000 lagi untuk lencana "Samurai Hemat"!
              </Text>
            </View>
          </BrutalCard>
        </Animated.View>
      </Animated.ScrollView>

      {/* Modal Pengaturan Urutan & Tampilan Kantong Beranda */}
      <HomeKantongConfigModal
        visible={isConfigModalOpen}
        onClose={() => setIsConfigModalOpen(false)}
        kantongList={kantongList}
        configs={homeConfigs}
        onSaveConfigs={handleSaveConfigs}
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
    paddingBottom: 110,
  },
  userHeaderBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  userInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  avatarCircle: {
    width: 40,
    height: 40,
    borderRadius: radii.full,
    backgroundColor: colors.inkBlack,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: borders.medium,
    borderColor: colors.borderBlack,
    overflow: 'hidden',
    shadowColor: colors.inkBlack,
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 2,
  },
  avatarImage: {
    width: '100%',
    height: '100%',
    borderRadius: radii.full,
  },
  avatarLetter: {
    ...typography.headlineSm,
    color: colors.canvas,
    fontWeight: '900',
  },
  userTextCol: {
    flexDirection: 'column',
  },
  dateLabel: {
    ...typography.labelCaption,
    color: colors.secondary,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  greetingText: {
    ...typography.headlineMd,
    textTransform: 'uppercase',
    color: colors.onSurface,
  },
  headerRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  headerNotifBtn: {
    width: 40,
    height: 40,
    borderRadius: radii.full,
    backgroundColor: colors.surfaceContainerLowest,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: borders.medium,
    borderColor: colors.borderBlack,
    shadowColor: colors.inkBlack,
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 2,
    position: 'relative',
  },
  headerNotifBtnPressed: {
    transform: [{ translateX: 1 }, { translateY: 1 }],
  },
  notifDot: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 9,
    height: 9,
    borderRadius: radii.full,
    backgroundColor: colors.primary,
    borderWidth: 1.5,
    borderColor: colors.surfaceContainerLowest,
  },
  heroCardMargin: {
    marginBottom: spacing.md,
  },
  heroCardContent: {
    padding: spacing.md,
    overflow: 'hidden',
    position: 'relative',
  },
  heroZContent: {
    position: 'relative',
    zIndex: 10,
  },
  shoutBubbleWrapper: {
    position: 'absolute',
    top: 10,
    right: 12,
    zIndex: 20,
    alignItems: 'flex-end',
  },
  shoutBubbleBody: {
    backgroundColor: colors.surfaceContainerLowest,
    borderWidth: borders.medium,
    borderColor: colors.borderBlack,
    borderRadius: radii.xl,
    paddingHorizontal: 10,
    paddingVertical: 3,
    transform: [{ rotate: '6deg' }],
    shadowColor: colors.inkBlack,
    shadowOffset: { width: 3, height: 3 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 3,
  },
  shoutBubbleText: {
    ...typography.headlineSm,
    fontSize: 13,
    color: colors.onSurface,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  shoutTriangle: {
    width: 0,
    height: 0,
    borderLeftWidth: 6,
    borderLeftColor: 'transparent',
    borderRightWidth: 6,
    borderRightColor: 'transparent',
    borderTopWidth: 8,
    borderTopColor: colors.borderBlack,
    marginRight: 14,
    marginTop: -2,
  },
  badgePulseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  pulseDot: {
    width: 8,
    height: 8,
    borderRadius: radii.full,
    backgroundColor: colors.primary,
  },
  sisaHariBadge: {
    ...typography.labelBadge,
    color: colors.secondary,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  amountRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
    marginTop: 4,
  },
  amountCurrency: {
    ...typography.headlineMd,
    color: colors.primary,
    fontWeight: '900',
    fontStyle: 'italic',
  },
  amountFigure: {
    ...typography.displayHeroMobile,
    color: colors.onSurface,
    fontWeight: '900',
    fontStyle: 'italic',
    textShadowColor: colors.primaryContainer,
    textShadowOffset: { width: 2.5, height: 2.5 },
    textShadowRadius: 0,
  },
  paydayMeterBox: {
    marginTop: spacing.md,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    padding: spacing.xs + 2,
    borderRadius: radii.default,
  },
  paydayMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  hourglassLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  paydayText: {
    ...typography.bodySm,
    color: colors.secondary,
    fontWeight: '700',
  },
  datePill: {
    backgroundColor: colors.surfaceVariant,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: radii.sm,
  },
  datePillText: {
    ...typography.labelCaption,
    fontSize: 10,
    fontWeight: '800',
    color: colors.onSurfaceVariant,
    textTransform: 'uppercase',
  },
  savingsStrip: {
    marginTop: spacing.sm,
    paddingTop: spacing.xs,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  savingsLabel: {
    ...typography.labelCaption,
    color: colors.onSurfaceVariant,
    textTransform: 'uppercase',
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  savingsValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  savingsSaldoTag: {
    ...typography.labelBadge,
    color: colors.secondary,
    textTransform: 'uppercase',
  },
  savingsAmount: {
    ...typography.headlineSm,
    color: colors.onSurface,
    fontWeight: '900',
  },
  actionHubGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginVertical: spacing.xs,
  },
  actionHubItem: {
    flex: 1,
    alignItems: 'center',
    position: 'relative',
  },
  actionItemPressed: {
    transform: [{ scale: 0.95 }],
  },
  actionCircleButton: {
    width: 54,
    height: 54,
    borderRadius: radii.full,
    backgroundColor: colors.surfaceContainerLowest,
    borderWidth: borders.keyline,
    borderColor: colors.borderBlack,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.inkBlack,
    shadowOffset: { width: 3, height: 3 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 3,
  },
  heroBayarButton: {
    backgroundColor: colors.primary,
  },
  actionHubLabel: {
    ...typography.labelBadge,
    color: colors.onSurface,
    marginTop: 6,
    textTransform: 'uppercase',
  },
  heroBayarLabel: {
    color: colors.primary,
    fontWeight: '900',
  },
  syncStatusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 4,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: radii.default,
    borderWidth: 1.5,
    borderColor: colors.inkBlack,
    marginTop: 3,
  },
  syncPillOffline: {
    backgroundColor: '#FFDAD8',
  },
  syncPillSyncing: {
    backgroundColor: '#FFE600',
  },
  syncPillOnline: {
    backgroundColor: '#DCFCE7',
  },
  syncStatusText: {
    ...typography.labelCaption,
    fontSize: 9,
    fontWeight: '900',
  },
  soundEffectPosition: {
    position: 'absolute',
    top: -12,
    right: 4,
    zIndex: 10,
    transform: [{ rotate: '12deg' }],
  },
  soundEffectText: {
    ...typography.headlineSm,
    fontSize: 16,
    color: colors.primary,
    fontStyle: 'italic',
    fontWeight: '900',
    textShadowColor: colors.inkBlack,
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 0,
  },
  kantongSectionHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginTop: spacing.md,
    marginBottom: spacing.sm,
    paddingHorizontal: 2,
  },
  kantongHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  kantongTitle: {
    ...typography.headlineLg,
    color: colors.onSurface,
    fontStyle: 'italic',
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  activeBadge: {
    backgroundColor: colors.surfaceVariant,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: radii.sm,
  },
  activeBadgeText: {
    ...typography.labelBadge,
    color: colors.onSurfaceVariant,
    fontWeight: '900',
  },
  aturButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  aturButtonText: {
    ...typography.headlineSm,
    color: colors.primary,
    textTransform: 'uppercase',
  },
  pocketCardsStack: {
    gap: spacing.sm + 2,
  },
  emptyPocketsCard: {
    backgroundColor: colors.surfaceContainerLowest,
    borderWidth: borders.keyline,
    borderColor: colors.borderBlack,
    borderRadius: radii.md,
    padding: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginVertical: spacing.sm,
    shadowColor: colors.inkBlack,
    shadowOffset: { width: 3, height: 3 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 3,
  },
  emptyPocketsTitle: {
    ...typography.headlineSm,
    fontSize: 13,
    fontWeight: '900',
    color: colors.primary,
    letterSpacing: 0.5,
  },
  emptyPocketsSub: {
    ...typography.labelCaption,
    fontSize: 11,
    fontWeight: '700',
    color: colors.secondary,
    textAlign: 'center',
    lineHeight: 15,
  },
  pocketCardMargin: {
    marginBottom: 0,
  },
  pocketCardBody: {
    padding: spacing.md,
    gap: 10,
  },
  pocketTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pocketLeftInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  pocketIconWrap: {
    width: 42,
    height: 42,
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
  stippledIconBg: {
    backgroundColor: colors.surfaceContainer,
  },
  alertIconBg: {
    backgroundColor: colors.primary,
  },
  pocketName: {
    ...typography.headlineSm,
    color: colors.onSurface,
    textTransform: 'uppercase',
  },
  pocketSubtext: {
    ...typography.bodySm,
    color: colors.secondary,
  },
  pocketRightInfo: {
    alignItems: 'flex-end',
  },
  pocketBalance: {
    ...typography.headlineSm,
    color: colors.onSurface,
    fontWeight: '900',
  },
  pocketRemainingPrimary: {
    ...typography.labelCaption,
    color: colors.primary,
    fontWeight: '700',
  },
  pocketRemainingSecondary: {
    ...typography.labelCaption,
    color: colors.secondary,
    fontWeight: '700',
  },
  awasNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  awasBadge: {
    backgroundColor: colors.primary,
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: radii.sm,
  },
  awasBadgeText: {
    ...typography.labelBadge,
    fontSize: 9,
    color: colors.onPrimary,
    fontWeight: '900',
  },
  motivationCardMargin: {
    marginTop: spacing.md,
  },
  motivationCardBody: {
    padding: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  motivationMedal: {
    width: 44,
    height: 44,
    borderRadius: radii.full,
    backgroundColor: colors.primary,
    borderWidth: borders.medium,
    borderColor: colors.borderBlack,
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ rotate: '-6deg' }],
    shadowColor: colors.inkBlack,
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 2,
  },
  motivationTextCol: {
    flex: 1,
  },
  motivationTitle: {
    ...typography.headlineSm,
    color: colors.onSurface,
    textTransform: 'uppercase',
    fontWeight: '900',
  },
  motivationSubtext: {
    ...typography.bodySm,
    color: colors.secondary,
    marginTop: 2,
  },
});

export default HomeScreen;
