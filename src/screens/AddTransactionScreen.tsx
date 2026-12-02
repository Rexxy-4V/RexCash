import React, { useState, useMemo, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import {
  X,
  TrendingDown,
  TrendingUp,
  Utensils,
  Car,
  IceCream,
  Receipt,
  ShoppingBag,
  Gamepad2,
  Wallet,
  Calendar,
  FileEdit,
  Delete,
  CheckCircle,
  Sparkles,
  Train,
  Coffee,
  Zap,
  ScanLine,
} from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, borders, typography, radii, spacing } from '../theme/brutalist';
import {
  BrutalCard,
  BrutalButton,
  HalftoneDotPattern,
  ComicProgressBar,
} from '../components/brutalist';
import { useAppContext } from '../context/AppContext';
import { extractReceiptData } from '../utils/receiptOcr';
import {
  formatIDR,
  formatIDRCompact,
  getRemainingPercent,
  getProgressFill,
  getTodayISO,
  getDateLabel,
} from '../utils/finance';
import { MangaCalendarModal, formatShortDateID } from '../components/MangaCalendarModal';
import type { TransactionType } from '../types';

export interface AddTransactionScreenProps {
  initialType?: TransactionType;
  initialAmount?: number;
  initialNote?: string;
  onBack?: () => void;
  onSuccess?: () => void;
}

/** Map lucide icon name to component */
function getKantongIcon(iconName: string, color: string): React.ReactNode {
  const size = 22;
  const sw = 2.5;
  switch (iconName) {
    case 'Utensils': return <Utensils size={size} color={color} strokeWidth={sw} />;
    case 'Train': return <Train size={size} color={color} strokeWidth={sw} />;
    case 'Coffee': return <Coffee size={size} color={color} strokeWidth={sw} />;
    case 'Zap': return <Zap size={size} color={color} strokeWidth={sw} />;
    case 'Gamepad2': return <Gamepad2 size={size} color={color} strokeWidth={sw} />;
    case 'Car': return <Car size={size} color={color} strokeWidth={sw} />;
    case 'IceCream': return <IceCream size={size} color={color} strokeWidth={sw} />;
    case 'Receipt': return <Receipt size={size} color={color} strokeWidth={sw} />;
    case 'ShoppingBag': return <ShoppingBag size={size} color={color} strokeWidth={sw} />;
    default: return <Wallet size={size} color={color} strokeWidth={sw} />;
  }
}

export const AddTransactionScreen: React.FC<AddTransactionScreenProps> = ({
  initialType = 'expense',
  initialAmount,
  initialNote,
  onBack,
  onSuccess,
}) => {
  const insets = useSafeAreaInsets();
  const { state, addTransaction, showAlert } = useAppContext();
  const { kantongList } = state;

  const [txType, setTxType] = useState<TransactionType>(initialType);
  const [rawAmount, setRawAmount] = useState(
    initialAmount && initialAmount > 0 ? String(initialAmount) : '0'
  );
  const [selectedCategoryId, setSelectedCategoryId] = useState(kantongList[0]?.id ?? '');
  const [note, setNote] = useState(initialNote ?? '');
  const [selectedDate, setSelectedDate] = useState<string>(getTodayISO());
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    setTxType(initialType);
    setRawAmount(initialAmount && initialAmount > 0 ? String(initialAmount) : '0');
    setNote(initialNote ?? '');
    setSelectedDate(getTodayISO());
  }, [initialType, initialAmount, initialNote]);

  const applyReceiptImage = async (uri: string) => {
    const { amount, merchantNote, isNativeUnavailable } = await extractReceiptData(uri);
    setTxType('expense');
    if (amount && amount > 0) {
      setRawAmount(String(amount));
    }
    if (merchantNote) {
      setNote(merchantNote);
    }
    if (!amount && !merchantNote) {
      showAlert({
        title: 'Pindai Nota Belanja',
        message: isNativeUnavailable
          ? 'Fitur pindai teks otomatis aktif di versi instalasi APK. Silakan isi nominal secara manual.'
          : 'Nominal pada nota tidak terbaca jelas. Silakan isi nominal secara manual.',
      });
    }
  };

  const handleScanReceipt = () => {
    showAlert({
      title: 'Scan Nota (OCR)',
      message: 'Ambil foto nota belanja untuk mengisi nominal & catatan otomatis:',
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
              const res = await ImagePicker.launchCameraAsync({
                quality: 0.8,
                allowsEditing: false,
              });
              if (!res.canceled && res.assets?.length) {
                await applyReceiptImage(res.assets[0].uri);
              }
            } catch (_) {
              showAlert({ title: 'Gagal', message: 'Terjadi kesalahan saat membuka kamera.' });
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
                  message: 'RexCash membutuhkan izin galeri untuk memilih foto nota.',
                });
                return;
              }
              const res = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ['images'],
                quality: 0.8,
                allowsEditing: false,
              });
              if (!res.canceled && res.assets?.length) {
                await applyReceiptImage(res.assets[0].uri);
              }
            } catch (_) {
              showAlert({ title: 'Gagal', message: 'Terjadi kesalahan saat membuka galeri.' });
            }
          },
        },
        {
          text: 'Batal',
          style: 'cancel',
        },
      ],
    });
  };

  const selectedKantong = useMemo(
    () => kantongList.find((k) => k.id === selectedCategoryId),
    [kantongList, selectedCategoryId],
  );

  const remaining = selectedKantong
    ? selectedKantong.budget - selectedKantong.spent
    : 0;
  const remainPct = selectedKantong
    ? getRemainingPercent(selectedKantong.budget, selectedKantong.spent)
    : 100;
  const fill = getProgressFill(remainPct);

  const handleKeyPress = (val: string) => {
    setRawAmount((prev) => {
      if (prev === '0') return val === '000' ? '0' : val;
      if (prev.length < 10) return prev + val;
      return prev;
    });
  };

  const handleBackspace = () => {
    setRawAmount((prev) => (prev.length > 1 ? prev.slice(0, -1) : '0'));
  };

  const handleSave = () => {
    const amount = parseInt(rawAmount, 10);
    if (!amount || amount <= 0 || !Number.isFinite(amount) || !selectedCategoryId) return;
    if (amount > 100_000_000_000) {
      showAlert({
        title: 'Nominal Terlalu Besar',
        message: 'Batas maksimal transaksi adalah Rp 100 Miliar.',
      });
      return;
    }

    addTransaction({
      type: txType,
      amount,
      categoryId: txType === 'expense' ? selectedCategoryId : 'income',
      categoryName: txType === 'expense' ? (selectedKantong?.name ?? selectedCategoryId) : 'Pemasukan',
      note: note.trim().slice(0, 100) || (txType === 'expense' ? 'Pengeluaran' : 'Pemasukan'),
      date: new Date(selectedDate + 'T12:00:00').toISOString(),
    });

    setIsSaved(true);
    setTimeout(() => {
      if (onSuccess) onSuccess();
      else if (onBack) onBack();
    }, 700);
  };

  const dateLabel = getDateLabel(selectedDate);
  const formattedSelectedDate = formatShortDateID(selectedDate);
  const dateDisplay = `${dateLabel}, ${formattedSelectedDate}`;

  return (
    <View style={styles.screen}>
      {/* STICKY TOP SECTION: Header + Segmented Toggle + Nominal Display */}
      <View
        style={[
          styles.stickyTopSection,
          { paddingTop: Math.max(insets.top + 8, 16) },
        ]}
      >
        {/* Comic Header Bar */}
        <Animated.View
          entering={FadeInDown.duration(350).springify()}
          style={styles.headerBar}
        >
          <View style={styles.titleBadgeContainer}>
            <View style={styles.catatBadge}>
              <Text style={styles.catatTitle}>
                CATAT TRANSAKSI <Text style={styles.exclamationMark}>!</Text>
              </Text>
            </View>
            <View style={styles.sparklePosition}>
              <Sparkles size={16} color={colors.primary} />
            </View>
          </View>

          <View style={styles.headerRightActions}>
            <Pressable
              style={({ pressed }) => [styles.scanNotaBtn, pressed && styles.btnPressed]}
              onPress={handleScanReceipt}
              accessibilityLabel="Scan Nota OCR"
            >
              <ScanLine size={15} color={colors.onPrimary} strokeWidth={2.5} />
              <Text style={styles.scanNotaText}>SCAN</Text>
            </Pressable>

            {/* Close Button */}
            <Pressable
              style={({ pressed }) => [styles.closeBtn, pressed && styles.btnPressed]}
              onPress={onBack}
            >
              <X size={20} color={colors.onSurface} strokeWidth={3} />
            </Pressable>
          </View>
        </Animated.View>

        {/* Neo-Brutalist Manga Segmented Toggle */}
        <Animated.View
          entering={FadeInDown.delay(80).duration(400).springify()}
          style={styles.toggleContainer}
        >
          <Pressable
            style={[
              styles.toggleBtn,
              txType === 'expense' && styles.toggleBtnActive,
            ]}
            onPress={() => setTxType('expense')}
          >
            <TrendingDown
              size={16}
              color={txType === 'expense' ? colors.onPrimary : colors.onSurface}
              strokeWidth={2.5}
            />
            <Text
              style={[
                styles.toggleText,
                txType === 'expense' && styles.toggleTextActive,
              ]}
            >
              Pengeluaran
            </Text>
          </Pressable>

          <Pressable
            style={[
              styles.toggleBtn,
              txType === 'income' && styles.toggleBtnActive,
            ]}
            onPress={() => setTxType('income')}
          >
            <TrendingUp
              size={16}
              color={txType === 'income' ? colors.onPrimary : colors.onSurface}
              strokeWidth={2.5}
            />
            <Text
              style={[
                styles.toggleText,
                txType === 'income' && styles.toggleTextActive,
              ]}
            >
              Pemasukan
            </Text>
          </Pressable>
        </Animated.View>

        {/* Sticky Giant Manga Hero Balance Display Card */}
        <Animated.View entering={FadeInDown.delay(140).duration(450).springify()}>
          <BrutalCard
            shadowOffset={4}
            borderRadius={radii.default}
            backgroundColor={colors.surfaceContainerLowest}
            style={styles.amountCardMargin}
            contentStyle={styles.amountCardContent}
          >
            <HalftoneDotPattern gap={8} dotSize={1.5} opacity={0.15} dotColor={colors.inkBlack} />

            <View style={styles.amountHeaderRow}>
              <View>
                <Text style={styles.nominalLabel}>NOMINAL TRANSAKSI</Text>
                <View style={styles.amountNumberRow}>
                  <Text style={styles.amountCurrency}>Rp</Text>
                  <Text style={styles.amountValueText}>{formatIDRCompact(parseInt(rawAmount, 10) || 0)}</Text>
                  <View style={styles.blinkingCursor} />
                </View>
              </View>

              {/* Comic Dialogue Shoutout / Speech Bubble */}
              <View style={styles.borosBubbleWrap}>
                <View style={styles.borosBubbleBody}>
                  <Text style={styles.borosBubbleText}>
                    {txType === 'expense' ? 'JANGAN BOROS!' : 'NABUNG YUK!'}
                  </Text>
                </View>
                <View style={styles.borosTriangle} />
              </View>
            </View>

            {/* Comic Accent Bottom Divider Bar */}
            <View style={styles.accentDividerContainer}>
              <View style={styles.accentDividerFill} />
            </View>
          </BrutalCard>
        </Animated.View>
      </View>

      {/* COMPACT SCROLLABLE MIDDLE SECTION: Kantong, Snapshot, Note & Date */}
      <ScrollView
        style={styles.scrollArea}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Category Selector Section — only shown for expense */}
        {txType === 'expense' && (
          <Animated.View
            entering={FadeInDown.delay(200).duration(400)}
            style={styles.categorySection}
          >
            <View style={styles.categoryHeaderRow}>
              <View style={styles.categoryTitleLeft}>
                <View style={styles.categorySquareMarker} />
                <Text style={styles.categoryTitleText}>PILIH KANTONG</Text>
              </View>
              <View style={styles.wajibPill}>
                <Text style={styles.wajibText}>WAJIB DIISI</Text>
              </View>
            </View>

            {/* Category Chip Grid */}
            <View style={styles.categoryGrid}>
              {kantongList.map((kantong) => {
                const isActive = selectedCategoryId === kantong.id;
                return (
                  <Pressable
                    key={kantong.id}
                    style={({ pressed }) => [
                      styles.categoryChip,
                      isActive && styles.categoryChipActive,
                      pressed && styles.btnPressed,
                    ]}
                    onPress={() => setSelectedCategoryId(kantong.id)}
                  >
                    {getKantongIcon(kantong.iconName, isActive ? colors.onPrimary : colors.onSurface)}
                    <Text
                      style={[
                        styles.categoryChipLabel,
                        isActive && styles.categoryChipLabelActive,
                      ]}
                    >
                      {kantong.name}
                    </Text>
                    {isActive && (
                      <View style={styles.activeCheckBadge}>
                        <Text style={styles.activeCheckText}>✓</Text>
                      </View>
                    )}
                  </Pressable>
                );
              })}
            </View>
          </Animated.View>
        )}

        {/* Budget Snapshot Mini Panel — only for expense */}
        {txType === 'expense' && selectedKantong && (
          <Animated.View entering={FadeInDown.delay(260).duration(400)}>
            <BrutalCard
              shadowOffset={3}
              borderRadius={radii.default}
              backgroundColor={colors.surfaceContainerLow}
              style={styles.snapshotCard}
              contentStyle={styles.snapshotContent}
            >
              <View style={styles.snapshotLeft}>
                <View style={styles.snapshotWalletIcon}>
                  <Wallet size={18} color={colors.onPrimary} strokeWidth={2.5} />
                </View>
                <View>
                  <Text style={styles.snapshotSubLabel}>Sisa Kantong {selectedKantong.name}</Text>
                  <Text style={styles.snapshotBalance}>{formatIDR(remaining)}</Text>
                </View>
              </View>
              <View style={styles.snapshotRight}>
                <Text style={styles.snapshotRemainingTag}>{remainPct}% TERSISA</Text>
                <View style={styles.snapshotProgressWrap}>
                  <ComicProgressBar progress={remainPct} fill={fill} height={8} borderRadius={1} borderWidth={1} />
                </View>
              </View>
            </BrutalCard>
          </Animated.View>
        )}

        {/* Note and Date Inputs */}
        <Animated.View
          entering={FadeInDown.delay(300).duration(400)}
          style={styles.inputsStack}
        >
          {/* Note Field */}
          <BrutalCard
            shadowOffset={3}
            borderRadius={radii.default}
            contentStyle={styles.inputCardContent}
          >
            <FileEdit size={18} color={colors.secondary} strokeWidth={2} />
            <TextInput
              style={styles.textInput}
              value={note}
              onChangeText={setNote}
              placeholder="Tulis catatan transaksi..."
              placeholderTextColor={colors.secondaryFixedDim}
              maxLength={100}
            />
          </BrutalCard>

          {/* Date Picker Pill Bar */}
          <Pressable onPress={() => setIsCalendarOpen(true)}>
            <BrutalCard
              shadowOffset={3}
              borderRadius={radii.default}
              contentStyle={styles.dateCardContent}
            >
              <View style={styles.dateLeftRow}>
                <Calendar size={18} color={colors.primary} strokeWidth={2.5} />
                <Text style={styles.dateText}>{dateDisplay}</Text>
              </View>
              <View style={styles.ubahBtn}>
                <Text style={styles.ubahBtnText}>UBAH</Text>
              </View>
            </BrutalCard>
          </Pressable>
        </Animated.View>
      </ScrollView>

      {/* STICKY BOTTOM SECTION: Numeric Keypad + Save Button */}
      <View
        style={[
          styles.stickyBottomSection,
          { paddingBottom: Math.max(insets.bottom, 12) },
        ]}
      >
        <BrutalCard
          shadowOffset={4}
          borderRadius={radii.default}
          backgroundColor={colors.surfaceContainerHigh}
          style={styles.keypadMargin}
          contentStyle={styles.keypadContent}
        >
          <View style={styles.keypadGrid}>
            {['1', '2', '3', '4', '5', '6', '7', '8', '9', '000', '0'].map((k) => (
              <Pressable
                key={k}
                style={({ pressed }) => [
                  styles.keypadBtn,
                  pressed && styles.btnPressed,
                ]}
                onPress={() => handleKeyPress(k)}
              >
                <Text style={styles.keypadNumText}>{k}</Text>
              </Pressable>
            ))}

            {/* Backspace Button */}
            <Pressable
              style={({ pressed }) => [
                styles.keypadBtn,
                styles.backspaceBtn,
                pressed && styles.btnPressed,
              ]}
              onPress={handleBackspace}
            >
              <Delete size={20} color={colors.primary} strokeWidth={2.5} />
            </Pressable>
          </View>
        </BrutalCard>

        <BrutalButton
          title={isSaved ? 'TERCATAT!' : 'SIMPAN TRANSAKSI'}
          soundEffect="ドン!"
          variant="primary"
          size="md"
          icon={<CheckCircle size={20} color={colors.onPrimary} strokeWidth={2.5} />}
          onPress={handleSave}
          shadowOffset={4}
          style={styles.saveBtn}
        />
      </View>

      {/* Custom Neo-Brutalist Manga Calendar Modal */}
      <MangaCalendarModal
        visible={isCalendarOpen}
        mode="single"
        initialDate={selectedDate}
        onSelectDate={(date) => {
          setSelectedDate(date);
          setIsCalendarOpen(false);
        }}
        onClose={() => setIsCalendarOpen(false)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.canvas,
  },
  stickyTopSection: {
    paddingHorizontal: spacing.marginMobile,
    backgroundColor: colors.canvas,
    borderBottomWidth: 2,
    borderBottomColor: colors.surfaceContainerHigh,
    paddingBottom: spacing.sm,
  },
  scrollArea: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.marginMobile,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
  },
  stickyBottomSection: {
    paddingHorizontal: spacing.marginMobile,
    paddingTop: spacing.sm,
    backgroundColor: colors.canvas,
    borderTopWidth: 2,
    borderTopColor: colors.surfaceContainerHigh,
  },
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  titleBadgeContainer: {
    position: 'relative',
  },
  catatBadge: {
    backgroundColor: colors.surfaceContainerLowest,
    borderWidth: borders.keyline,
    borderColor: colors.borderBlack,
    paddingHorizontal: 12,
    paddingVertical: 6,
    transform: [{ rotate: '-1.5deg' }],
    shadowColor: colors.inkBlack,
    shadowOffset: { width: 3, height: 3 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 3,
  },
  catatTitle: {
    ...typography.headlineMd,
    color: colors.onSurface,
    textTransform: 'uppercase',
  },
  exclamationMark: {
    color: colors.primary,
    fontWeight: '900',
  },
  sparklePosition: {
    position: 'absolute',
    top: -8,
    right: -8,
  },
  headerRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  scanNotaBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.primaryImpact,
    borderWidth: borders.keyline,
    borderColor: colors.borderBlack,
    borderRadius: radii.default,
    paddingHorizontal: 10,
    paddingVertical: 7,
    shadowColor: colors.inkBlack,
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 2,
  },
  scanNotaText: {
    ...typography.labelBadge,
    fontSize: 11,
    color: colors.onPrimary,
    fontWeight: '900',
  },
  closeBtn: {
    width: 40,
    height: 40,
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
  btnPressed: {
    transform: [{ translateX: 1.5 }, { translateY: 1.5 }],
  },
  toggleContainer: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceContainerLowest,
    borderWidth: borders.keyline,
    borderColor: colors.borderBlack,
    padding: 3,
    marginBottom: spacing.sm,
    shadowColor: colors.inkBlack,
    shadowOffset: { width: 3, height: 3 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 3,
  },
  toggleBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 7,
  },
  toggleBtnActive: {
    backgroundColor: colors.primary,
    borderWidth: borders.medium,
    borderColor: colors.borderBlack,
    shadowColor: colors.inkBlack,
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 2,
  },
  toggleText: {
    ...typography.headlineSm,
    fontSize: 14,
    color: colors.onSurface,
    textTransform: 'uppercase',
  },
  toggleTextActive: {
    color: colors.onPrimary,
    fontWeight: '900',
  },
  amountCardMargin: {
    marginBottom: 4,
  },
  amountCardContent: {
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    position: 'relative',
    overflow: 'hidden',
  },
  amountHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  nominalLabel: {
    ...typography.labelBadge,
    color: colors.secondary,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  amountNumberRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
    marginTop: 4,
  },
  amountCurrency: {
    ...typography.headlineLg,
    color: colors.primary,
    fontStyle: 'italic',
    fontWeight: '900',
  },
  amountValueText: {
    ...typography.displayHeroMobile,
    color: colors.onSurface,
    fontWeight: '900',
  },
  blinkingCursor: {
    width: 3,
    height: 32,
    backgroundColor: colors.primary,
    marginLeft: 2,
  },
  borosBubbleWrap: {
    alignItems: 'flex-end',
    transform: [{ rotate: '-3deg' }],
  },
  borosBubbleBody: {
    backgroundColor: colors.primary,
    borderWidth: borders.medium,
    borderColor: colors.borderBlack,
    paddingHorizontal: 10,
    paddingVertical: 4,
    shadowColor: colors.inkBlack,
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 2,
  },
  borosBubbleText: {
    ...typography.labelBadge,
    color: colors.onPrimary,
    fontWeight: '900',
  },
  borosTriangle: {
    width: 0,
    height: 0,
    borderLeftWidth: 6,
    borderLeftColor: 'transparent',
    borderRightWidth: 6,
    borderRightColor: 'transparent',
    borderTopWidth: 6,
    borderTopColor: colors.primary,
    marginRight: 10,
  },
  accentDividerContainer: {
    height: 6,
    backgroundColor: colors.surfaceContainer,
    marginTop: 12,
    overflow: 'hidden',
  },
  accentDividerFill: {
    height: '100%',
    width: '66%',
    backgroundColor: colors.primary,
  },
  categorySection: {
    marginBottom: spacing.md,
  },
  categoryHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  categoryTitleLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  categorySquareMarker: {
    width: 8,
    height: 8,
    backgroundColor: colors.primary,
    borderWidth: 1.5,
    borderColor: colors.borderBlack,
  },
  categoryTitleText: {
    ...typography.headlineSm,
    color: colors.onSurface,
    textTransform: 'uppercase',
  },
  wajibPill: {
    backgroundColor: colors.surfaceContainer,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  wajibText: {
    ...typography.labelCaption,
    color: colors.secondary,
    textTransform: 'uppercase',
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryChip: {
    width: '31%',
    backgroundColor: colors.surfaceContainerLowest,
    borderWidth: borders.medium,
    borderColor: colors.borderBlack,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    gap: 4,
    position: 'relative',
    shadowColor: colors.inkBlack,
    shadowOffset: { width: 3, height: 3 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 3,
  },
  categoryChipActive: {
    backgroundColor: colors.primary,
  },
  categoryChipLabel: {
    ...typography.labelBadge,
    color: colors.onSurface,
    textTransform: 'uppercase',
  },
  categoryChipLabelActive: {
    color: colors.onPrimary,
  },
  activeCheckBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    width: 18,
    height: 18,
    borderRadius: radii.full,
    backgroundColor: colors.surfaceContainerLowest,
    borderWidth: 1.5,
    borderColor: colors.borderBlack,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeCheckText: {
    fontSize: 10,
    color: colors.primary,
    fontWeight: '900',
  },
  snapshotCard: {
    marginBottom: spacing.md,
  },
  snapshotContent: {
    padding: spacing.sm + 4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  snapshotLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  snapshotWalletIcon: {
    width: 34,
    height: 34,
    borderRadius: radii.full,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  snapshotSubLabel: {
    ...typography.labelCaption,
    color: colors.secondary,
  },
  snapshotBalance: {
    ...typography.headlineSm,
    color: colors.onSurface,
  },
  snapshotRight: {
    alignItems: 'flex-end',
    width: 110,
  },
  snapshotRemainingTag: {
    ...typography.labelBadge,
    color: colors.primary,
  },
  snapshotProgressWrap: {
    width: '100%',
    marginTop: 4,
  },
  inputsStack: {
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  inputCardContent: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  textInput: {
    flex: 1,
    ...typography.bodyMd,
    color: colors.onSurface,
    padding: 0,
  },
  dateCardContent: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dateLeftRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dateText: {
    ...typography.bodyMd,
    color: colors.onSurface,
    fontWeight: '700',
  },
  ubahBtn: {
    backgroundColor: colors.surfaceContainer,
    borderWidth: 1,
    borderColor: colors.borderBlack,
    paddingHorizontal: 8,
    paddingVertical: 2,
    shadowColor: colors.inkBlack,
    shadowOffset: { width: 1, height: 1 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 1,
  },
  ubahBtnText: {
    ...typography.labelBadge,
    color: colors.secondary,
    textTransform: 'uppercase',
  },
  keypadMargin: {
    marginBottom: spacing.sm,
  },
  keypadContent: {
    padding: spacing.sm,
    gap: 6,
  },
  keypadHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
  },
  keypadHeaderLabel: {
    ...typography.labelBadge,
    color: colors.secondary,
    textTransform: 'uppercase',
  },
  keypadHeaderRight: {
    ...typography.labelBadge,
    color: colors.primary,
    fontWeight: '900',
  },
  keypadGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    justifyContent: 'space-between',
  },
  keypadBtn: {
    width: '31.5%',
    height: 40,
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
  keypadNumText: {
    ...typography.headlineSm,
    fontWeight: '900',
    color: colors.onSurface,
  },
  backspaceBtn: {
    backgroundColor: colors.surfaceVariant,
  },
  saveBtn: {
    marginTop: 2,
    marginBottom: 0,
  },
});

export default AddTransactionScreen;
