import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  Pressable,
  Modal,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';
import Svg, { Defs, Pattern, Line, Rect } from 'react-native-svg';
import {
  ChevronLeft,
  ChevronRight,
  Target,
  Award,
  Star,
  Shield,
  Database,
  Download,
  Coffee,
  Trash2,
  AlertTriangle,
  Zap,
  User,
  X,
  Heart,
  Palette,
  Check,
  Sparkles,
} from 'lucide-react-native';
import { colors, borders, typography, radii, spacing } from '../theme/brutalist';
import { BrutalCard, HalftoneDotPattern } from '../components/brutalist';
import { PinModal, type PinModalMode } from '../components/PinModal';
import { ForgotPinModal } from '../components/ForgotPinModal';
import { useAppContext, useAppTheme } from '../context/AppContext';
import { ACHIEVEMENTS_CATALOG } from '../data/achievements';
import { exportReportAsCsv, exportReportAsPdf } from '../utils/reportExporter';

export interface SettingsScreenProps {
  onBack?: () => void;
  onNavigateToSavingsGoals?: () => void;
  onNavigateToAchievements?: () => void;
  onNavigateToAkun?: () => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  onBack,
  onNavigateToSavingsGoals,
  onNavigateToAchievements,
  onNavigateToAkun,
}) => {
  const insets = useSafeAreaInsets();
  const { state, updateSettings, hasPin, savePin, verifyPin, resetAllData, showAlert } = useAppContext();
  const { activeTheme, availableThemes, setActiveTheme, colors: themeColors } = useAppTheme();
  const { userProfile, settings, savingsGoals, unlockedAchievements } = state;

  const [isQrisModalOpen, setIsQrisModalOpen] = useState(false);
  const [isThemeModalOpen, setIsThemeModalOpen] = useState(false);
  const [avatarError, setAvatarError] = useState(false);
  const [pinModalVisible, setPinModalVisible] = useState(false);
  const [pinModalMode, setPinModalMode] = useState<PinModalMode>('setup');
  const [forgotPinVisible, setForgotPinVisible] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const handleTogglePinLock = () => {
    if (!settings.pinLockEnabled) {
      if (!hasPin) {
        setPinModalMode('setup');
        setPinModalVisible(true);
      } else {
        updateSettings({ pinLockEnabled: true });
      }
    } else {
      if (hasPin) {
        setPinModalMode('verify');
        setPinModalVisible(true);
      } else {
        updateSettings({ pinLockEnabled: false });
      }
    }
  };

  const handleChangePin = () => {
    setPinModalMode(hasPin ? 'change' : 'setup');
    setPinModalVisible(true);
  };

  const handleExportFormat = async (format: 'csv' | 'pdf') => {
    if (isExporting) return;
    setIsExporting(true);
    try {
      if (format === 'csv') {
        await exportReportAsCsv(state);
      } else {
        await exportReportAsPdf(state);
      }
    } catch (err: any) {
      showAlert({
        title: 'Gagal Ekspor Laporan',
        message: err?.message || 'Terjadi kesalahan saat membuat file laporan.',
      });
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportReport = () => {
    showAlert({
      title: 'Ekspor Laporan Keuangan',
      message: `Pilih format laporan untuk ${state.transactions.length} transaksi & ${state.kantongList.length} kantong:`,
      actions: [
        {
          text: 'Ekspor CSV (.csv)',
          onPress: () => handleExportFormat('csv'),
        },
        {
          text: 'Ekspor PDF (.pdf)',
          onPress: () => handleExportFormat('pdf'),
        },
        {
          text: 'Batal',
          style: 'cancel',
        },
      ],
    });
  };

  const handleResetAllData = () => {
    showAlert({
      title: 'Peringatan Reset Data!',
      message: 'Hapus semua riwayat transaksi, target impian, & kantong? Tindakan ini tidak bisa dibatalkan!',
      cancelText: 'Batal',
      confirmText: 'Ya, Reset Semua',
      isDestructive: true,
      onConfirm: async () => {
        await resetAllData();
        showAlert({
          title: 'Sukses',
          message: 'Seluruh data berhasil di-reset ke kondisi default!',
        });
      },
    });
  };

  const renderToggle = (active: boolean, onToggle: () => void) => (
    <Pressable
      onPress={onToggle}
      accessibilityRole="switch"
      accessibilityState={{ checked: active }}
      style={[
        styles.toggleTrack,
        active ? styles.toggleTrackActive : styles.toggleTrackInactive,
      ]}
    >
      <View
        style={[
          styles.toggleThumb,
          active && styles.toggleThumbActive,
        ]}
      />
    </Pressable>
  );

  return (
    <View style={[styles.screen, { backgroundColor: themeColors.background }]}>
      {/* Top Header Bar */}
      <View
        style={[
          styles.header,
          { paddingTop: Math.max(insets.top, 12), backgroundColor: themeColors.background },
        ]}
      >
        <View style={styles.headerInner}>
          <View style={styles.headerLeft}>
            <Pressable
              onPress={onBack}
              accessibilityRole="button"
              accessibilityLabel="Kembali"
              style={({ pressed }) => [
                styles.backBtn,
                pressed && styles.btnPressed,
              ]}
            >
              <ChevronLeft size={24} color={colors.onSurface} strokeWidth={2.8} />
            </Pressable>
            <Text style={styles.headerTitle}>PENGATURAN</Text>
          </View>

          <Pressable
            onPress={onNavigateToAkun}
            accessibilityRole="button"
            accessibilityLabel="Buka Akun"
            style={({ pressed }) => [
              styles.headerAvatarCircle,
              pressed && styles.btnPressed,
            ]}
          >
            {userProfile.avatarUri && !avatarError ? (
              <Image
                source={{ uri: userProfile.avatarUri }}
                style={styles.headerAvatarImg}
                resizeMode="cover"
                onError={() => setAvatarError(true)}
              />
            ) : (
              <User size={18} color={colors.onPrimary} strokeWidth={2.5} />
            )}
          </Pressable>
        </View>
      </View>

      <ScrollView
        style={styles.scrollArea}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* TOP PROMINENT NAVIGATION CARDS */}
        <Animated.View
          entering={FadeInDown.duration(350).springify()}
          style={styles.topCardsStack}
        >
          {/* Card 1: Target Impian */}
          <BrutalCard
            onPress={onNavigateToSavingsGoals}
            shadowOffset={4}
            borderRadius={radii.xl}
            contentStyle={styles.navCardContent}
          >
            <View style={styles.navCardRow}>
              <View style={styles.navCardLeft}>
                <View style={styles.targetIconBox}>
                  <Target size={26} color={colors.onPrimaryContainer} strokeWidth={2.5} />
                </View>
                <View style={styles.navCardTextCol}>
                  <View style={styles.navTitleRow}>
                    <Text style={styles.navCardTitle}>TARGET IMPIAN</Text>
                    <View style={styles.activeCountBadge}>
                      <Text style={styles.activeCountBadgeText}>
                        {savingsGoals.length} AKTIF
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.navCardSubtitle} numberOfLines={1}>
                    Kelola impian & progres nabung
                  </Text>
                </View>
              </View>

              <View style={styles.forwardArrowBox}>
                <ChevronRight size={20} color={colors.onSurface} strokeWidth={2.8} />
              </View>
            </View>
          </BrutalCard>

          {/* Card 2: Lencana & Rank */}
          <BrutalCard
            onPress={onNavigateToAchievements}
            shadowOffset={4}
            borderRadius={radii.xl}
            contentStyle={styles.navCardContent}
          >
            <View style={styles.navCardRow}>
              <View style={styles.navCardLeft}>
                <View style={styles.rankIconBox}>
                  <View style={StyleSheet.absoluteFill} pointerEvents="none">
                    <Svg width="100%" height="100%">
                      <Defs>
                        <Pattern
                          id="rank-hatch"
                          width="7"
                          height="7"
                          patternUnits="userSpaceOnUse"
                          patternTransform="rotate(45)"
                        >
                          <Line
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="7"
                            stroke={colors.inkBlack}
                            strokeWidth="2"
                            opacity={0.15}
                          />
                        </Pattern>
                      </Defs>
                      <Rect width="100%" height="100%" fill="url(#rank-hatch)" />
                    </Svg>
                  </View>
                  <Award size={26} color={colors.primary} strokeWidth={2.5} />
                </View>

                <View style={styles.navCardTextCol}>
                  <View style={styles.navTitleRow}>
                    <Text style={styles.navCardTitle}>LENCANA & RANK</Text>
                    <View style={styles.rankCountBadge}>
                      <Star size={11} color={colors.primary} fill={colors.primary} strokeWidth={2} />
                      <Text style={styles.rankCountBadgeText}>
                        {unlockedAchievements.length}/{ACHIEVEMENTS_CATALOG.length} TERBUKA
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.navCardSubtitle} numberOfLines={1}>
                    Koleksi lencana manga & status rank
                  </Text>
                </View>
              </View>

              <View style={styles.forwardArrowBox}>
                <ChevronRight size={20} color={colors.onSurface} strokeWidth={2.8} />
              </View>
            </View>
          </BrutalCard>

          {/* Card 3: Tema & Tampilan */}
          <BrutalCard
            onPress={() => setIsThemeModalOpen(true)}
            shadowOffset={4}
            borderRadius={radii.xl}
            contentStyle={styles.navCardContent}
          >
            <View style={styles.navCardRow}>
              <View style={styles.navCardLeft}>
                <View style={[styles.themeIconBox, { backgroundColor: themeColors.primary }]}>
                  <Palette size={24} color={themeColors.primaryText} strokeWidth={2.5} />
                </View>

                <View style={styles.navCardTextCol}>
                  <View style={styles.navTitleRow}>
                    <Text style={styles.navCardTitle}>TEMA & TAMPILAN</Text>
                    <View style={styles.themeBadge}>
                      <Text style={styles.themeBadgeText} numberOfLines={1}>
                        {activeTheme.name.toUpperCase()}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.navCardSubtitle} numberOfLines={1}>
                    Ganti palet warna & gaya visual aplikasi
                  </Text>
                </View>
              </View>

              <View style={styles.forwardArrowBox}>
                <ChevronRight size={20} color={colors.onSurface} strokeWidth={2.8} />
              </View>
            </View>
          </BrutalCard>
        </Animated.View>

        {/* SECTION 1: KEAMANAN & OTOMATISASI (Persisted to AsyncStorage) */}
        <Animated.View entering={FadeInDown.delay(90).duration(400).springify()}>
          <BrutalCard
            shadowOffset={4}
            borderRadius={radii.xl}
            overflow="hidden"
            contentStyle={styles.sectionCardContent}
          >
            <View style={styles.sectionHeaderBar}>
              <HalftoneDotPattern gap={6} dotSize={1.5} opacity={0.1} dotColor={colors.inkBlack} />
              <View style={styles.sectionHeaderLeft}>
                <Shield size={18} color={colors.primary} strokeWidth={2.5} />
                <Text style={styles.sectionHeaderTitle}>KEAMANAN & OTOMATISASI</Text>
              </View>
              <View style={styles.sectionTagPill}>
                <Text style={styles.sectionTagText}>SISTEM</Text>
              </View>
            </View>

            <View style={styles.sectionRowsBody}>
              {/* Row 1: PIN 4 Digit */}
              <View style={styles.toggleRow}>
                <View style={styles.toggleTextCol}>
                  <Text style={styles.rowTitle}>Kunci Aplikasi (PIN 4 Digit)</Text>
                  <Text style={styles.rowDesc}>
                    {hasPin
                      ? 'Kunci otomatis saat aplikasi dibuka / diminimalkan'
                      : 'Aktifkan untuk membuat PIN keamanan 4 digit'}
                  </Text>
                  {hasPin && (
                    <View style={styles.pinLinksRow}>
                      <Pressable onPress={handleChangePin} style={styles.changePinLink}>
                        <Text style={styles.changePinLinkText}>UBAH PIN 4 DIGIT →</Text>
                      </Pressable>
                      <Pressable onPress={() => setForgotPinVisible(true)} style={styles.changePinLink}>
                        <Text style={styles.forgotPinLinkText}>Lupa PIN?</Text>
                      </Pressable>
                    </View>
                  )}
                </View>
                {renderToggle(settings.pinLockEnabled, handleTogglePinLock)}
              </View>

              <View style={styles.rowDivider} />

              {/* Row 2: Smart Split Otomatis */}
              <View style={styles.toggleRow}>
                <View style={styles.toggleTextCol}>
                  <Text style={styles.rowTitle}>Smart Split Otomatis</Text>
                  <Text style={styles.rowDesc}>
                    Alokasi 50% pemasukan otomatis ke kantong budget
                  </Text>
                </View>
                {renderToggle(settings.smartSplitEnabled, () =>
                  updateSettings({ smartSplitEnabled: !settings.smartSplitEnabled }),
                )}
              </View>

              <View style={styles.rowDivider} />

              {/* Row 3: Alarm Boros Harian */}
              <View style={styles.toggleRow}>
                <View style={styles.toggleTextCol}>
                  <View style={styles.rowTitleBadgeWrap}>
                    <Text style={styles.rowTitle}>Alarm Boros Harian</Text>
                    <View style={styles.awasBadge}>
                      <Text style={styles.awasBadgeText}>AWAS!</Text>
                    </View>
                  </View>
                  <Text style={styles.rowDesc}>
                    Peringatan komik saat transaksi lewati sisa hari ini
                  </Text>
                </View>
                {renderToggle(settings.dailyOverspendAlarm, () =>
                  updateSettings({ dailyOverspendAlarm: !settings.dailyOverspendAlarm }),
                )}
              </View>
            </View>
          </BrutalCard>
        </Animated.View>

        {/* SECTION 2: DATA & DUKUNGAN */}
        <Animated.View entering={FadeInDown.delay(170).duration(400).springify()}>
          <BrutalCard
            shadowOffset={4}
            borderRadius={radii.xl}
            overflow="hidden"
            contentStyle={styles.sectionCardContent}
          >
            <View style={styles.sectionHeaderBar}>
              <View style={styles.sectionHeaderLeft}>
                <Database size={18} color={colors.onSurface} strokeWidth={2.5} />
                <Text style={styles.sectionHeaderTitle}>DATA & DUKUNGAN</Text>
              </View>
              <View style={styles.sectionTagPill}>
                <Text style={styles.sectionTagText}>MANGA OPS</Text>
              </View>
            </View>

            <View>
              <Pressable
                onPress={handleExportReport}
                style={({ pressed }) => [
                  styles.actionRow,
                  styles.actionRowBorder,
                  pressed && styles.actionRowPressed,
                ]}
              >
                <View style={styles.actionRowLeft}>
                  <View style={[styles.actionIconBox, { backgroundColor: colors.surfaceContainer }]}>
                    <Download size={22} color={colors.onSurface} strokeWidth={2.2} />
                  </View>
                  <View style={styles.toggleTextCol}>
                    <Text style={styles.rowTitle}>Ekspor Laporan (PDF / CSV)</Text>
                    <Text style={styles.rowDesc} numberOfLines={1}>
                      Unduh ringkasan transaksi & kantong
                    </Text>
                  </View>
                </View>
                <ChevronRight size={20} color={colors.onSurfaceVariant} strokeWidth={2.5} />
              </Pressable>

              <Pressable
                onPress={() => setIsQrisModalOpen(true)}
                style={({ pressed }) => [
                  styles.actionRow,
                  styles.actionRowBorder,
                  pressed && styles.actionRowPressed,
                ]}
              >
                <View style={styles.actionRowLeft}>
                  <View style={[styles.actionIconBox, { backgroundColor: colors.surfaceContainerHighest }]}>
                    <Coffee size={22} color={colors.onSurface} strokeWidth={2.2} />
                  </View>
                  <View style={styles.toggleTextCol}>
                    <View style={styles.rowTitleBadgeWrap}>
                      <Text style={styles.rowTitle}>Traktir Dev via QRIS</Text>
                      <View style={styles.supportBadge}>
                        <Text style={styles.supportBadgeText}>SUPPORT ☕</Text>
                      </View>
                    </View>
                    <Text style={styles.rowDesc} numberOfLines={1}>
                      Beli kopi agar komik tetap update
                    </Text>
                  </View>
                </View>
                <ChevronRight size={20} color={colors.onSurfaceVariant} strokeWidth={2.5} />
              </Pressable>

              <Pressable
                onPress={handleResetAllData}
                style={({ pressed }) => [
                  styles.actionRow,
                  styles.resetActionRow,
                  pressed && styles.resetActionRowPressed,
                ]}
              >
                <View style={styles.actionRowLeft}>
                  <View style={[styles.actionIconBox, { backgroundColor: colors.primary }]}>
                    <Trash2 size={22} color={colors.onPrimary} strokeWidth={2.2} />
                  </View>
                  <View style={styles.toggleTextCol}>
                    <Text style={styles.resetTitle}>RESET SEMUA DATA</Text>
                    <Text style={styles.rowDesc} numberOfLines={1}>
                      Hapus riwayat & kembalikan ke default
                    </Text>
                  </View>
                </View>
                <AlertTriangle size={20} color={colors.primary} strokeWidth={2.5} />
              </Pressable>
            </View>
          </BrutalCard>
        </Animated.View>

        {/* FOOTER & COMIC SPEECH BUBBLE */}
        <Animated.View
          entering={FadeInDown.delay(240).duration(400).springify()}
          style={styles.footerContainer}
        >
          <View style={styles.speechBubbleWrap}>
            <View style={styles.speechBubble}>
              <HalftoneDotPattern gap={4} dotSize={1} opacity={0.15} dotColor={colors.inkBlack} />
              <Zap size={16} color={colors.primary} fill={colors.primary} strokeWidth={2.5} />
              <Text style={styles.speechBubbleText}>HEMAT ADALAH JALAN NINJA KITA!</Text>
            </View>
            <View style={styles.speechBubbleTail} />
          </View>

          <View style={styles.versionBlock}>
            <Text style={styles.versionText}>REXCASH V1.0 • YUDA PRATAMA</Text>
            <View style={styles.engineStatusRow}>
              <View style={styles.engineDot} />
              <Text style={styles.engineStatusText}>MANGA ENGINE ACTIVE</Text>
              <View style={styles.engineDot} />
            </View>
          </View>
        </Animated.View>
      </ScrollView>

      {/* Interactive Modal: Traktir Dev via QRIS */}
      <Modal
        visible={isQrisModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setIsQrisModalOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.qrisModalCard}>
            <View style={styles.qrisModalHeader}>
              <View style={styles.qrisHeaderLeft}>
                <Coffee size={20} color={colors.primary} strokeWidth={2.5} />
                <Text style={styles.qrisModalTitle}>TRAKTIR DEV VIA QRIS</Text>
              </View>
              <Pressable onPress={() => setIsQrisModalOpen(false)} style={styles.qrisCloseBtn}>
                <X size={20} color={colors.onSurface} strokeWidth={2.5} />
              </Pressable>
            </View>

            <View style={styles.qrisBox}>
              <Image
                source={require('../../assets/qr.jpeg')}
                style={styles.qrisImage}
                resizeMode="contain"
              />
              <View style={styles.qrisLabelPill}>
                <Text style={styles.qrisLabelText}>QRIS REXCASH CREATOR</Text>
              </View>
            </View>

            <View style={styles.qrisThankYouCard}>
              <View style={styles.qrisThankYouBadge}>
                <Heart size={14} color={colors.onPrimary} fill={colors.onPrimary} strokeWidth={2.5} />
                <Text style={styles.qrisThankYouBadgeText}>ARIGATO GOZAIMASU! ★</Text>
              </View>
              <Text style={styles.qrisThankYouText}>
                Terima kasih banyak sudah mendukung developer RexCash! Setiap dukunganmu jadi energi ekstra buat update fitur manga seru berikutnya. Semangat menabung! 🔥
              </Text>
            </View>
          </View>
        </View>
      </Modal>
      {/* Modal PIN 4 Digit */}
      <PinModal
        visible={pinModalVisible}
        mode={pinModalMode}
        title={pinModalMode === 'verify' ? 'MATIKAN KUNCI PIN' : undefined}
        onClose={() => setPinModalVisible(false)}
        onVerifyPin={verifyPin}
        onForgotPin={() => setForgotPinVisible(true)}
        onPinSaved={async (newPin) => {
          await savePin(newPin);
          await updateSettings({ pinLockEnabled: true });
          showAlert({
            title: 'PIN Tersimpan! 🔒',
            message:
              pinModalMode === 'change'
                ? 'PIN 4 digit baru berhasil diperbarui.'
                : 'Kunci aplikasi PIN 4 digit berhasil diaktifkan.',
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

      <ForgotPinModal
        visible={forgotPinVisible}
        onClose={() => setForgotPinVisible(false)}
        onVerifiedReset={() => {
          setPinModalMode('setup');
          setPinModalVisible(true);
        }}
      />

      {/* Modal Pilih Tema Aplikasi */}
      <Modal
        visible={isThemeModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setIsThemeModalOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={[styles.qrisModalCard, { backgroundColor: themeColors.background }]}>
            <View style={styles.qrisModalHeader}>
              <View style={styles.qrisHeaderLeft}>
                <Palette size={20} color={themeColors.primary} strokeWidth={2.5} />
                <Text style={styles.qrisModalTitle}>PILIH TEMA APLIKASI</Text>
              </View>
              <Pressable onPress={() => setIsThemeModalOpen(false)} style={styles.qrisCloseBtn}>
                <X size={20} color={colors.onSurface} strokeWidth={2.5} />
              </Pressable>
            </View>

            <View style={styles.themeListWrap}>
              {availableThemes.map((t) => {
                const isActive = t.id === activeTheme.id;
                return (
                  <Pressable
                    key={t.id}
                    onPress={() => {
                      setActiveTheme(t.id);
                    }}
                    style={[
                      styles.themeOptionCard,
                      {
                        backgroundColor: themeColors.surface,
                        borderColor: isActive ? themeColors.primary : themeColors.border,
                      },
                      isActive && styles.themeOptionCardActive,
                    ]}
                  >
                    <View style={styles.themeOptionTopRow}>
                      <View style={styles.themeSwatchesRow}>
                        {t.previewColors.slice(0, 3).map((hex, idx) => (
                          <View
                            key={`${t.id}-swatch-${idx}`}
                            style={[styles.themeSwatchBox, { backgroundColor: hex }]}
                          />
                        ))}
                      </View>

                      {isActive && (
                        <View
                          style={[
                            styles.themeActivePill,
                            { backgroundColor: themeColors.primary },
                          ]}
                        >
                          <Check size={12} color={themeColors.primaryText} strokeWidth={3} />
                          <Text
                            style={[
                              styles.themeActivePillText,
                              { color: themeColors.primaryText },
                            ]}
                          >
                            AKTIF
                          </Text>
                        </View>
                      )}
                    </View>

                    <Text style={styles.themeOptionName}>{t.name}</Text>
                    <Text style={styles.themeOptionTagline}>{t.tagline}</Text>
                  </Pressable>
                );
              })}
            </View>

            {/* Future Online Theme Store Slot */}
            <Pressable
              onPress={() => {
                showAlert({
                  title: 'Katalog Tema Segera Hadir! 🎨',
                  message:
                    'Paket tema Neo-Manga baru (Cyberpunk, Pastel Shonen, Ink Noir) akan bisa diunduh langsung di update mendatang.',
                });
              }}
              style={styles.themeCatalogSlot}
            >
              <Sparkles size={18} color={themeColors.primary} strokeWidth={2.5} />
              <View style={{ flex: 1 }}>
                <Text style={styles.themeCatalogTitle}>Katalog Tema Baru (Segera Hadir)</Text>
                <Text style={styles.themeCatalogDesc}>
                  Unduh paket tema komik tambahan langsung dari cloud
                </Text>
              </View>
              <ChevronRight size={18} color={colors.onSurfaceVariant} strokeWidth={2.5} />
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  header: {
    backgroundColor: colors.surface,
    borderBottomWidth: borders.medium,
    borderBottomColor: colors.surfaceContainerHigh,
    zIndex: 20,
  },
  headerInner: {
    height: 56,
    paddingHorizontal: spacing.margin,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  backBtn: {
    width: 40,
    height: 40,
    marginLeft: -8,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.default,
  },
  btnPressed: {
    opacity: 0.7,
    transform: [{ translateX: -1 }],
  },
  headerTitle: {
    ...typography.headlineMd,
    color: colors.onSurface,
    textTransform: 'uppercase',
    letterSpacing: -0.3,
  },
  headerAvatarCircle: {
    width: 34,
    height: 34,
    borderRadius: radii.full,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: borders.thin,
    borderColor: colors.borderBlack,
    overflow: 'hidden',
  },
  headerAvatarImg: {
    width: '100%',
    height: '100%',
  },
  scrollArea: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.marginMobile,
    paddingTop: spacing.md,
    paddingBottom: 48,
    gap: spacing.md,
  },
  topCardsStack: {
    gap: spacing.md,
  },
  navCardContent: {
    padding: spacing.md,
  },
  navCardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  navCardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    flex: 1,
    paddingRight: spacing.xs,
  },
  targetIconBox: {
    width: 48,
    height: 48,
    borderRadius: radii.lg,
    backgroundColor: colors.primaryContainer,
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
  rankIconBox: {
    width: 48,
    height: 48,
    borderRadius: radii.lg,
    backgroundColor: colors.surfaceContainer,
    borderWidth: borders.medium,
    borderColor: colors.borderBlack,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    shadowColor: colors.inkBlack,
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 2,
  },
  navCardTextCol: {
    flex: 1,
  },
  navTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  navCardTitle: {
    ...typography.headlineSm,
    color: colors.onSurface,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  activeCountBadge: {
    backgroundColor: colors.primary,
    borderWidth: 1.5,
    borderColor: colors.borderBlack,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: radii.default,
    transform: [{ rotate: '-2deg' }],
    shadowColor: colors.inkBlack,
    shadowOffset: { width: 1.5, height: 1.5 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 2,
  },
  activeCountBadgeText: {
    ...typography.labelBadge,
    fontSize: 10,
    color: colors.onPrimary,
  },
  rankCountBadge: {
    backgroundColor: colors.surfaceContainerHigh,
    borderWidth: 1.5,
    borderColor: colors.borderBlack,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: radii.default,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    transform: [{ rotate: '1deg' }],
    shadowColor: colors.inkBlack,
    shadowOffset: { width: 1.5, height: 1.5 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 2,
  },
  rankCountBadgeText: {
    ...typography.labelBadge,
    fontSize: 10,
    color: colors.onSurface,
  },
  navCardSubtitle: {
    ...typography.bodySm,
    color: colors.onSurfaceVariant,
    marginTop: 2,
  },
  forwardArrowBox: {
    width: 32,
    height: 32,
    borderRadius: radii.default,
    backgroundColor: colors.surfaceContainerHigh,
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
  sectionCardContent: {
    padding: 0,
  },
  sectionHeaderBar: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    backgroundColor: colors.surfaceContainerHigh,
    borderBottomWidth: borders.keyline,
    borderBottomColor: colors.borderBlack,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    position: 'relative',
    overflow: 'hidden',
  },
  sectionHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    zIndex: 10,
  },
  sectionHeaderTitle: {
    ...typography.headlineSm,
    fontSize: 14,
    fontWeight: '800',
    color: colors.onSurface,
    letterSpacing: 0.5,
  },
  sectionTagPill: {
    backgroundColor: colors.surfaceContainer,
    borderWidth: 1,
    borderColor: colors.borderBlack,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: radii.default,
    zIndex: 10,
  },
  sectionTagText: {
    ...typography.labelBadge,
    fontSize: 10,
    color: colors.onSurfaceVariant,
  },
  sectionRowsBody: {
    padding: spacing.md,
    gap: spacing.md,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  toggleTextCol: {
    flex: 1,
    paddingRight: 4,
  },
  rowTitleBadgeWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  rowTitle: {
    ...typography.bodyLg,
    fontSize: 15,
    color: colors.onSurface,
  },
  rowDesc: {
    ...typography.bodySm,
    color: colors.onSurfaceVariant,
    marginTop: 2,
  },
  awasBadge: {
    backgroundColor: colors.primaryContainer,
    borderWidth: 1,
    borderColor: colors.borderBlack,
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: radii.default,
  },
  awasBadgeText: {
    ...typography.labelBadge,
    fontSize: 9,
    color: colors.onPrimaryContainer,
  },
  rowDivider: {
    height: 1,
    backgroundColor: colors.surfaceContainerHigh,
    width: '100%',
  },
  toggleTrack: {
    width: 48,
    height: 28,
    borderRadius: radii.full,
    borderWidth: borders.medium,
    borderColor: colors.borderBlack,
    padding: 2,
    justifyContent: 'center',
    shadowColor: colors.inkBlack,
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 2,
  },
  toggleTrackActive: {
    backgroundColor: colors.primary,
  },
  toggleTrackInactive: {
    backgroundColor: colors.surfaceContainerHigh,
  },
  toggleThumb: {
    width: 20,
    height: 20,
    borderRadius: radii.full,
    backgroundColor: colors.onPrimary,
    borderWidth: 1.5,
    borderColor: colors.borderBlack,
    shadowColor: colors.inkBlack,
    shadowOffset: { width: 1, height: 1 },
    shadowOpacity: 1,
    shadowRadius: 0,
  },
  toggleThumbActive: {
    alignSelf: 'flex-end',
  },
  actionRow: {
    padding: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  actionRowBorder: {
    borderBottomWidth: borders.medium,
    borderBottomColor: colors.borderBlack,
  },
  actionRowPressed: {
    backgroundColor: colors.surfaceContainerLow,
  },
  resetActionRow: {
    backgroundColor: 'rgba(255, 218, 214, 0.45)',
  },
  resetActionRowPressed: {
    backgroundColor: 'rgba(255, 218, 214, 0.8)',
  },
  actionRowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    flex: 1,
    paddingRight: 8,
  },
  actionIconBox: {
    width: 40,
    height: 40,
    borderRadius: radii.lg,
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
  supportBadge: {
    backgroundColor: colors.primary,
    borderWidth: 1,
    borderColor: colors.borderBlack,
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: radii.default,
    shadowColor: colors.inkBlack,
    shadowOffset: { width: 1, height: 1 },
    shadowOpacity: 1,
    shadowRadius: 0,
  },
  supportBadgeText: {
    ...typography.labelBadge,
    fontSize: 9,
    color: colors.onPrimary,
  },
  resetTitle: {
    ...typography.headlineSm,
    fontSize: 15,
    fontWeight: '800',
    color: colors.primary,
    textTransform: 'uppercase',
  },
  footerContainer: {
    paddingTop: spacing.sm,
    alignItems: 'center',
    gap: spacing.md,
  },
  speechBubbleWrap: {
    alignItems: 'center',
  },
  speechBubble: {
    backgroundColor: colors.surfaceContainerLowest,
    borderWidth: borders.medium,
    borderColor: colors.borderBlack,
    borderRadius: radii.xl,
    paddingHorizontal: 16,
    paddingVertical: 9,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    transform: [{ rotate: '-1deg' }],
    shadowColor: colors.inkBlack,
    shadowOffset: { width: 3, height: 3 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 3,
    overflow: 'hidden',
  },
  speechBubbleText: {
    ...typography.labelBadge,
    fontSize: 11,
    color: colors.onSurface,
    letterSpacing: 0.8,
    zIndex: 10,
  },
  speechBubbleTail: {
    width: 12,
    height: 12,
    backgroundColor: colors.surfaceContainerLowest,
    borderRightWidth: borders.medium,
    borderBottomWidth: borders.medium,
    borderColor: colors.borderBlack,
    marginTop: -6,
    transform: [{ rotate: '45deg' }],
    shadowColor: colors.inkBlack,
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
  },
  versionBlock: {
    alignItems: 'center',
    gap: 4,
  },
  versionText: {
    ...typography.headlineSm,
    fontSize: 12,
    color: colors.onSurfaceVariant,
    letterSpacing: 1.5,
  },
  engineStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    opacity: 0.65,
  },
  engineDot: {
    width: 6,
    height: 6,
    borderRadius: radii.full,
    backgroundColor: colors.primary,
  },
  engineStatusText: {
    ...typography.labelCaption,
    fontSize: 10,
    color: colors.onSurfaceVariant,
    letterSpacing: 0.8,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(17, 17, 17, 0.55)',
    justifyContent: 'center',
    padding: spacing.marginMobile,
  },
  qrisModalCard: {
    backgroundColor: colors.surfaceContainerLowest,
    borderWidth: borders.keyline,
    borderColor: colors.borderBlack,
    borderRadius: radii.xl,
    padding: spacing.md,
    shadowColor: colors.inkBlack,
    shadowOffset: { width: 5, height: 5 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 6,
    gap: 12,
  },
  qrisModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 2,
    borderBottomColor: colors.surfaceContainerHigh,
    paddingBottom: 8,
  },
  qrisHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  qrisModalTitle: {
    ...typography.headlineSm,
    fontWeight: '900',
    color: colors.onSurface,
  },
  qrisCloseBtn: {
    padding: 4,
  },
  qrisBox: {
    alignSelf: 'center',
    backgroundColor: colors.surfaceContainerLowest,
    borderWidth: borders.keyline,
    borderColor: colors.inkBlack,
    borderRadius: radii.lg,
    padding: 12,
    alignItems: 'center',
    gap: 10,
    shadowColor: colors.inkBlack,
    shadowOffset: { width: 3, height: 3 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 3,
  },
  qrisImage: {
    width: 220,
    height: 220,
    borderRadius: radii.default,
  },
  qrisLabelPill: {
    backgroundColor: colors.inkBlack,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radii.default,
  },
  qrisLabelText: {
    ...typography.labelBadge,
    fontSize: 10,
    color: colors.surface,
  },
  qrisThankYouCard: {
    backgroundColor: colors.surfaceContainerLow,
    borderWidth: 2,
    borderColor: colors.inkBlack,
    borderRadius: radii.lg,
    padding: spacing.md,
    gap: 8,
    alignItems: 'center',
  },
  qrisThankYouBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.primaryImpact,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radii.default,
    borderWidth: 1.5,
    borderColor: colors.inkBlack,
  },
  qrisThankYouBadgeText: {
    ...typography.labelBadge,
    fontSize: 11,
    color: colors.onPrimary,
    fontWeight: '900',
  },
  pinLinksRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginTop: 4,
  },
  changePinLink: {
    alignSelf: 'flex-start',
  },
  changePinLinkText: {
    ...typography.labelBadge,
    fontSize: 11,
    color: colors.primaryImpact,
    fontWeight: '900',
  },
  forgotPinLinkText: {
    ...typography.labelBadge,
    fontSize: 11,
    color: colors.inkBlack,
    fontWeight: '800',
    textDecorationLine: 'underline',
  },
  themeIconBox: {
    width: 48,
    height: 48,
    borderRadius: radii.lg,
    borderWidth: borders.keyline,
    borderColor: colors.inkBlack,
    alignItems: 'center',
    justifyContent: 'center',
  },
  themeBadge: {
    backgroundColor: '#FFE600',
    borderWidth: 1.5,
    borderColor: colors.inkBlack,
    borderRadius: radii.sm,
    paddingHorizontal: 6,
    paddingVertical: 2,
    maxWidth: 135,
  },
  themeBadgeText: {
    ...typography.labelBadge,
    fontSize: 9,
    color: colors.inkBlack,
    fontWeight: '900',
  },
  themeListWrap: {
    gap: 10,
  },
  themeOptionCard: {
    borderWidth: 2.5,
    borderRadius: radii.lg,
    padding: 12,
    gap: 5,
    shadowColor: colors.inkBlack,
    shadowOffset: { width: 3, height: 3 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 3,
  },
  themeOptionCardActive: {
    borderWidth: 3,
  },
  themeOptionTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  themeSwatchesRow: {
    flexDirection: 'row',
    gap: 6,
  },
  themeSwatchBox: {
    width: 24,
    height: 24,
    borderRadius: radii.sm,
    borderWidth: 2,
    borderColor: colors.inkBlack,
  },
  themeActivePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radii.default,
    borderWidth: 1.5,
    borderColor: colors.inkBlack,
  },
  themeActivePillText: {
    ...typography.labelBadge,
    fontSize: 10,
    fontWeight: '900',
  },
  themeOptionName: {
    ...typography.headlineSm,
    fontWeight: '900',
    color: colors.onSurface,
  },
  themeOptionTagline: {
    ...typography.bodySm,
    color: colors.onSurfaceVariant,
  },
  themeCatalogSlot: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.surfaceContainerLow,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: colors.inkBlack,
    borderRadius: radii.lg,
    padding: 12,
  },
  themeCatalogTitle: {
    ...typography.labelBadge,
    fontSize: 12,
    color: colors.onSurface,
    fontWeight: '900',
  },
  themeCatalogDesc: {
    ...typography.bodySm,
    fontSize: 11,
    color: colors.onSurfaceVariant,
  },
  qrisThankYouText: {
    ...typography.bodySm,
    color: colors.onSurface,
    textAlign: 'center',
    lineHeight: 19,
  },
});

export default SettingsScreen;
