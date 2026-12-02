import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  Pressable,
  Modal,
  TextInput,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import Animated, { FadeInDown } from 'react-native-reanimated';
import Svg, { Defs, Pattern, Line, Rect } from 'react-native-svg';
import {
  ChevronLeft,
  Star,
  PlusCircle,
  Plus,
  ShieldCheck,
  Laptop,
  Plane,
  Calendar,
  Lightbulb,
  User,
  Target,
  X,
  Trash2,
  ImagePlus,
} from 'lucide-react-native';
import { colors, borders, typography, radii, spacing } from '../theme/brutalist';
import { BrutalCard, BrutalButton, HalftoneDotPattern } from '../components/brutalist';
import { useAppContext } from '../context/AppContext';
import { formatIDR } from '../utils/finance';
import type { SavingsGoal } from '../types';

export interface SavingsGoalsScreenProps {
  onBack?: () => void;
  onNavigateToAkun?: () => void;
}

const ICON_OPTIONS: { key: SavingsGoal['iconName']; label: string }[] = [
  { key: 'target', label: 'Umum' },
  { key: 'shield', label: 'Darurat' },
  { key: 'laptop', label: 'Kerja' },
  { key: 'plane', label: 'Liburan' },
];

const QUICK_DEPOSITS = [50_000, 100_000, 250_000, 500_000];

export const SavingsGoalsScreen: React.FC<SavingsGoalsScreenProps> = ({
  onBack,
  onNavigateToAkun,
}) => {
  const insets = useSafeAreaInsets();
  const { state, addSavingsGoal, contributeToGoal, deleteSavingsGoal } = useAppContext();
  const { userProfile, savingsGoals } = state;

  const [avatarError, setAvatarError] = useState(false);

  const [sortByHighest, setSortByHighest] = useState(true);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newSubtitle, setNewSubtitle] = useState('');
  const [newTarget, setNewTarget] = useState('');
  const [newDeadline, setNewDeadline] = useState('Des 2027');
  const [newIcon, setNewIcon] = useState<SavingsGoal['iconName']>('target');
  const [newImageUri, setNewImageUri] = useState<string | undefined>(undefined);

  // Deposit Modal State
  const [depositGoal, setDepositGoal] = useState<SavingsGoal | null>(null);
  const [depositAmountText, setDepositAmountText] = useState('100000');

  const { totalSaved, totalTarget, totalPercent } = useMemo(() => {
    const saved = savingsGoals.reduce((acc, g) => acc + g.currentAmount, 0);
    const target = savingsGoals.reduce((acc, g) => acc + g.targetAmount, 0);
    const pct = target > 0 ? Math.min(100, Math.round((saved / target) * 100)) : 0;
    return { totalSaved: saved, totalTarget: target, totalPercent: pct };
  }, [savingsGoals]);

  const sortedGoals = useMemo(() => {
    const copy = [...savingsGoals];
    copy.sort((a, b) => {
      const pA = a.targetAmount > 0 ? a.currentAmount / a.targetAmount : 0;
      const pB = b.targetAmount > 0 ? b.currentAmount / b.targetAmount : 0;
      return sortByHighest ? pB - pA : pA - pB;
    });
    return copy;
  }, [savingsGoals, sortByHighest]);

  const getEstimatedCompletionText = (goal: SavingsGoal) => {
    const remaining = Math.max(0, goal.targetAmount - goal.currentAmount);
    if (remaining === 0) return 'Target Tercapai 100%!';
    // Estimate assuming average saving pace of Rp 500.000 / bulan
    const estMonths = Math.max(1, Math.ceil(remaining / 500_000));
    return `Est. ~${estMonths} bln lagi (Rp 500rb/bln)`;
  };

  const handleOpenDepositModal = (goal: SavingsGoal) => {
    if (goal.currentAmount >= goal.targetAmount) {
      Alert.alert('Selamat! 🎉', `Target "${goal.title}" sudah tercapai 100%!`);
      return;
    }
    setDepositGoal(goal);
    setDepositAmountText('100000');
  };

  const handleConfirmDeposit = async () => {
    if (!depositGoal) return;
    const amount = parseInt(depositAmountText.replace(/\D/g, ''), 10);
    if (!amount || amount <= 0) {
      Alert.alert('Perhatian', 'Masukkan nominal tabungan yang valid!');
      return;
    }

    const res = await contributeToGoal(depositGoal.id, amount);
    if (!res.success) {
      Alert.alert('Gagal Nabung', res.message || 'Terjadi kesalahan.');
      return;
    }

    setDepositGoal(null);
    Alert.alert(
      'Nabung Berhasil! 💪',
      `${formatIDR(amount)} berhasil dipindahkan dari Saldo Utama ke "${depositGoal.title}".`,
    );
  };

  const handleAddGoal = async () => {
    const cleanTitle = newTitle.trim();
    const targetNum = parseInt(newTarget.replace(/\D/g, ''), 10);
    if (!cleanTitle) {
      Alert.alert('Perhatian', 'Nama target impian tidak boleh kosong!');
      return;
    }
    if (!targetNum || targetNum <= 0) {
      Alert.alert('Perhatian', 'Nominal target harus lebih dari Rp 0!');
      return;
    }

    await addSavingsGoal({
      title: cleanTitle,
      subtitle: newSubtitle.trim() || 'Target Impian',
      targetAmount: targetNum,
      deadline: newDeadline.trim() || 'Des 2027',
      iconName: newIcon,
      imageUri: newImageUri,
    });

    setNewTitle('');
    setNewSubtitle('');
    setNewTarget('');
    setNewDeadline('Des 2027');
    setNewIcon('target');
    setNewImageUri(undefined);
    setIsAddModalOpen(false);
  };

  const handlePickGoalImage = async () => {
    try {
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permissionResult.granted) {
        Alert.alert(
          'Izin Diperlukan',
          'RexCash membutuhkan izin akses galeri foto untuk menambahkan gambar impian.',
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [16, 10],
        quality: 0.75,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        setNewImageUri(result.assets[0].uri);
      }
    } catch (_) {
      Alert.alert('Gagal', 'Terjadi kesalahan saat memilih gambar dari galeri.');
    }
  };

  const handleDeleteGoal = (goal: SavingsGoal) => {
    Alert.alert(
      'Hapus Target Impian?',
      `Hapus "${goal.title}" dari daftar target impianmu?`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: () => deleteSavingsGoal(goal.id),
        },
      ],
    );
  };

  const renderGoalIcon = (iconName: SavingsGoal['iconName']) => {
    switch (iconName) {
      case 'shield':
        return (
          <View style={[styles.goalIconCircle, { backgroundColor: colors.primary }]}>
            <ShieldCheck size={22} color={colors.onPrimary} strokeWidth={2.5} />
          </View>
        );
      case 'laptop':
        return (
          <View style={[styles.goalIconCircle, { backgroundColor: colors.surfaceContainerHigh }]}>
            <Laptop size={22} color={colors.onSurface} strokeWidth={2.5} />
          </View>
        );
      case 'plane':
        return (
          <View style={[styles.goalIconCircle, { backgroundColor: colors.surfaceContainerHigh }]}>
            <Plane size={22} color={colors.primary} strokeWidth={2.5} />
          </View>
        );
      default:
        return (
          <View style={[styles.goalIconCircle, { backgroundColor: colors.primaryContainer }]}>
            <Target size={22} color={colors.onPrimary} strokeWidth={2.5} />
          </View>
        );
    }
  };

  const renderHatchProgress = (pct: number, index: number) => {
    const clamped = Math.min(100, Math.max(0, pct));
    const isEven = index % 2 === 0;
    const bgColor = isEven ? colors.inkBlack : colors.primary;
    const stripeColor = isEven ? colors.primary : colors.inkBlack;

    return (
      <View style={styles.goalProgressTrack}>
        <View
          style={[
            styles.goalProgressFill,
            { width: `${clamped}%`, backgroundColor: bgColor },
          ]}
        >
          <Svg width="100%" height="100%">
            <Defs>
              <Pattern
                id={`goal-hatch-${index}`}
                width="7"
                height="7"
                patternUnits="userSpaceOnUse"
                patternTransform={isEven ? 'rotate(45)' : 'rotate(-45)'}
              >
                <Line
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="7"
                  stroke={stripeColor}
                  strokeWidth="2.5"
                />
              </Pattern>
            </Defs>
            <Rect width="100%" height="100%" fill={`url(#goal-hatch-${index})`} />
          </Svg>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.screen}>
      {/* Top Header */}
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 12) }]}>
        <View style={styles.headerInner}>
          <View style={styles.headerLeft}>
            <Pressable
              onPress={onBack}
              accessibilityRole="button"
              accessibilityLabel="Kembali"
              style={({ pressed }) => [styles.backBtn, pressed && styles.btnPressed]}
            >
              <ChevronLeft size={24} color={colors.onSurface} strokeWidth={2.8} />
            </Pressable>
            <Text style={styles.headerTitle}>TARGET IMPIAN</Text>
          </View>

          <Pressable
            onPress={onNavigateToAkun}
            accessibilityRole="button"
            accessibilityLabel="Buka Akun"
            style={({ pressed }) => [styles.headerAvatarCircle, pressed && styles.btnPressed]}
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
        {/* TOP SUMMARY HERO PANEL */}
        <Animated.View entering={FadeInDown.duration(350).springify()}>
          <BrutalCard
            shadowOffset={4}
            borderRadius={radii.lg}
            overflow="hidden"
            contentStyle={styles.heroContent}
          >
            <HalftoneDotPattern gap={8} dotSize={1.5} opacity={0.1} dotColor={colors.onSurface} />
            <Text style={styles.mangaSfxWatermark}>ドドド</Text>

            <View style={styles.heroInner}>
              <View style={styles.heroTopRow}>
                <View style={styles.heroLabelChip}>
                  <Star size={14} color={colors.primary} fill={colors.primary} strokeWidth={2} />
                  <Text style={styles.heroLabelChipText}>TOTAL TABUNGAN IMPIAN</Text>
                </View>

                <View style={styles.activeTargetsPill}>
                  <Text style={styles.activeTargetsText}>{savingsGoals.length} TARGET AKTIF</Text>
                </View>
              </View>

              <View style={styles.heroAmountBlock}>
                <Text style={styles.heroAmountText}>{formatIDR(totalSaved)}</Text>
                <View style={styles.heroSubRow}>
                  <Text style={styles.heroTargetSub}>
                    dari {formatIDR(totalTarget)} • Saldo: {formatIDR(userProfile.totalBalance)}
                  </Text>
                  <View style={styles.percentAchievedBadge}>
                    <Text style={styles.percentAchievedText}>{totalPercent}% TERCAPAI</Text>
                  </View>
                </View>
              </View>

              <View style={styles.heroProgressTrack}>
                <View style={[styles.heroProgressFill, { width: `${totalPercent}%` }]}>
                  <Svg width="100%" height="100%">
                    <Defs>
                      <Pattern
                        id="hero-goal-stripe"
                        width="8"
                        height="8"
                        patternUnits="userSpaceOnUse"
                        patternTransform="rotate(45)"
                      >
                        <Line
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="8"
                          stroke="rgba(28, 28, 22, 0.25)"
                          strokeWidth="3"
                        />
                      </Pattern>
                    </Defs>
                    <Rect width="100%" height="100%" fill="url(#hero-goal-stripe)" />
                  </Svg>
                </View>
              </View>

              <BrutalButton
                title="+ TAMBAH TARGET IMPIAN"
                variant="primary"
                size="md"
                shadowOffset={4}
                borderRadius={radii.default}
                icon={<PlusCircle size={20} color={colors.onPrimary} strokeWidth={2.5} />}
                onPress={() => setIsAddModalOpen(true)}
                style={styles.addGoalBtn}
              />
            </View>
          </BrutalCard>
        </Animated.View>

        {/* SECTION HEADER */}
        <View style={styles.sectionHeaderRow}>
          <View style={styles.sectionTitleLeft}>
            <View style={styles.sectionAccentBar} />
            <Text style={styles.sectionTitleText}>DAFTAR TARGET</Text>
          </View>
          <Pressable
            onPress={() => setSortByHighest((v) => !v)}
            style={styles.sortPill}
          >
            <Text style={styles.sortPillText}>
              URUTKAN: {sortByHighest ? 'PROGRES' : 'TERENDAH'}
            </Text>
          </Pressable>
        </View>

        {/* LIST OF BRUTALIST GOAL CARDS */}
        {sortedGoals.length === 0 ? (
          <BrutalCard shadowOffset={3} borderRadius={radii.lg} contentStyle={styles.emptyCard}>
            <Target size={36} color={colors.primary} strokeWidth={2.2} />
            <Text style={styles.emptyTitle}>BELUM ADA TARGET IMPIAN</Text>
            <Text style={styles.emptyDesc}>
              Ayo buat target pertamamu! Sisihkan saldo utama secara bertahap untuk mewujudkannya.
            </Text>
          </BrutalCard>
        ) : (
          <View style={styles.goalsList}>
            {sortedGoals.map((goal, idx) => {
              const pct =
                goal.targetAmount > 0
                  ? Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100))
                  : 0;
              const remaining = Math.max(0, goal.targetAmount - goal.currentAmount);
              const badgeSuffix = pct >= 100 ? 'LUNAS!' : pct >= 50 ? 'AMAN!' : 'GASKEUN!';

              return (
                <Animated.View
                  key={goal.id}
                  entering={FadeInDown.delay(60 + idx * 50).duration(360).springify()}
                >
                  <BrutalCard
                    shadowOffset={4}
                    borderRadius={radii.lg}
                    contentStyle={styles.goalCardContent}
                  >
                    <View style={styles.goalTopRow}>
                      <View style={styles.goalIdentity}>
                        {renderGoalIcon(goal.iconName)}
                        <View style={styles.goalTitleCol}>
                          <Text style={styles.goalTitle}>{goal.title}</Text>
                          <Text style={styles.goalSubtitle}>{goal.subtitle}</Text>
                        </View>
                      </View>

                      <View style={styles.goalBadgeRightCol}>
                        <View
                          style={[
                            styles.goalSpeechBadge,
                            pct >= 100
                              ? styles.goalBadgeDark
                              : pct >= 50
                              ? styles.goalBadgePink
                              : styles.goalBadgeYellow,
                          ]}
                        >
                          <Text
                            style={[
                              styles.goalSpeechBadgeText,
                              pct >= 100
                                ? { color: colors.surface }
                                : pct >= 50
                                ? { color: colors.onPrimaryFixed }
                                : { color: colors.onSurface },
                            ]}
                          >
                            {pct}% {badgeSuffix}
                          </Text>
                        </View>
                        <Pressable
                          onPress={() => handleDeleteGoal(goal)}
                          style={styles.goalDeleteIconBtn}
                          accessibilityLabel="Hapus Target"
                        >
                          <Trash2 size={14} color={colors.secondary} strokeWidth={2.2} />
                        </Pressable>
                      </View>
                    </View>

                    {Boolean(goal.imageUri) && (
                      <View style={styles.goalThumbnailWrap}>
                        <Image
                          source={{ uri: goal.imageUri }}
                          style={styles.goalThumbnailImg}
                          resizeMode="cover"
                        />
                      </View>
                    )}

                    <View style={styles.goalAmountGrid}>
                      <View>
                        <Text style={styles.goalAmountCaption}>TERKUMPUL</Text>
                        <Text style={styles.goalCurrentAmount}>{formatIDR(goal.currentAmount)}</Text>
                      </View>
                      <View style={styles.goalTargetCol}>
                        <Text style={styles.goalAmountCaption}>TARGET</Text>
                        <Text style={styles.goalTargetAmount}>{formatIDR(goal.targetAmount)}</Text>
                      </View>
                    </View>

                    <View style={styles.goalProgressWrap}>
                      {renderHatchProgress(pct, idx)}
                    </View>

                    <View style={styles.goalFooterRow}>
                      <View style={styles.goalMetaCol}>
                        <View style={styles.goalDeadlineRow}>
                          <Calendar size={13} color={colors.onSurfaceVariant} strokeWidth={2.2} />
                          <Text style={styles.goalDeadlineText}>
                            {goal.deadline} • Sisa {formatIDR(remaining)}
                          </Text>
                        </View>
                        <Text style={styles.goalEstimateText}>{getEstimatedCompletionText(goal)}</Text>
                      </View>

                      <Pressable
                        onPress={() => handleOpenDepositModal(goal)}
                        style={({ pressed }) => [
                          styles.nabungBtn,
                          pct >= 100 && styles.nabungBtnDone,
                          pressed && styles.nabungBtnPressed,
                        ]}
                      >
                        <Plus size={14} color={colors.onPrimary} strokeWidth={3} />
                        <Text style={styles.nabungBtnText}>
                          {pct >= 100 ? 'LUNAS' : 'NABUNG'}
                        </Text>
                      </Pressable>
                    </View>
                  </BrutalCard>
                </Animated.View>
              );
            })}
          </View>
        )}

        {/* MOTIVATIONAL COMIC CALLOUT */}
        <Animated.View
          entering={FadeInDown.delay(250).duration(400).springify()}
          style={styles.calloutWrap}
        >
          <View style={styles.calloutPointerOuter} />
          <View style={styles.calloutPointerInner} />

          <View style={styles.calloutCard}>
            <Lightbulb size={24} color={colors.primary} fill={colors.primary} strokeWidth={2} />
            <View style={styles.calloutTextCol}>
              <View style={styles.calloutHeaderRow}>
                <Text style={styles.calloutTitle}>TIPS IMPIAN SHONEN</Text>
                <View style={styles.calloutBadge}>
                  <Text style={styles.calloutBadgeText}>HEMAT!</Text>
                </View>
              </View>
              <Text style={styles.calloutBody}>
                Sisihkan di awal gajian minimal{' '}
                <Text style={styles.calloutHighlight}>20%</Text>, impian jadi kenyataan lebih cepat tanpa drama akhir bulan!
              </Text>
            </View>
          </View>
        </Animated.View>
      </ScrollView>

      {/* Modal Tambah Target Impian */}
      <Modal
        visible={isAddModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setIsAddModalOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, { maxHeight: '88%' }]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>TARGET IMPIAN BARU</Text>
              <Pressable onPress={() => setIsAddModalOpen(false)} style={styles.modalCloseBtn}>
                <X size={20} color={colors.onSurface} strokeWidth={2.5} />
              </Pressable>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.modalScrollContent}
              keyboardShouldPersistTaps="handled"
            >
              <View style={styles.modalField}>
                <Text style={styles.modalLabel}>NAMA IMPIAN</Text>
                <TextInput
                  style={styles.modalInput}
                  value={newTitle}
                  onChangeText={setNewTitle}
                  placeholder="Contoh: Dana Darurat, Laptop Baru..."
                  placeholderTextColor={colors.secondaryFixedDim}
                  maxLength={50}
                />
              </View>

              <View style={styles.modalField}>
                <Text style={styles.modalLabel}>KATEGORI / MOTIVASI</Text>
                <TextInput
                  style={styles.modalInput}
                  value={newSubtitle}
                  onChangeText={setNewSubtitle}
                  placeholder="Contoh: Prioritas Utama"
                  placeholderTextColor={colors.secondaryFixedDim}
                  maxLength={40}
                />
              </View>

              <View style={styles.modalField}>
                <Text style={styles.modalLabel}>TARGET NOMINAL (RP)</Text>
                <TextInput
                  style={styles.modalInput}
                  value={newTarget}
                  onChangeText={setNewTarget}
                  placeholder="Contoh: 5000000"
                  placeholderTextColor={colors.secondaryFixedDim}
                  keyboardType="numeric"
                  maxLength={12}
                />
              </View>

              <View style={styles.modalField}>
                <Text style={styles.modalLabel}>ESTIMASI DEADLINE</Text>
                <TextInput
                  style={styles.modalInput}
                  value={newDeadline}
                  onChangeText={setNewDeadline}
                  placeholder="Contoh: Des 2027"
                  placeholderTextColor={colors.secondaryFixedDim}
                  maxLength={20}
                />
              </View>

              <View style={styles.modalField}>
                <Text style={styles.modalLabel}>IKON TARGET</Text>
                <View style={styles.iconChoiceRow}>
                  {ICON_OPTIONS.map((opt) => {
                    const selected = newIcon === opt.key;
                    return (
                      <Pressable
                        key={opt.key}
                        onPress={() => setNewIcon(opt.key)}
                        style={[
                          styles.iconChoicePill,
                          selected && styles.iconChoicePillActive,
                        ]}
                      >
                        <Text
                          style={[
                            styles.iconChoiceText,
                            selected && styles.iconChoiceTextActive,
                          ]}
                        >
                          {opt.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              <View style={styles.modalField}>
                <Text style={styles.modalLabel}>FOTO IMPIAN (OPSIONAL)</Text>
                <Pressable
                  onPress={handlePickGoalImage}
                  style={({ pressed }) => [
                    styles.imagePickerBtn,
                    pressed && styles.btnPressed,
                  ]}
                >
                  <ImagePlus size={18} color={colors.inkBlack} strokeWidth={2.3} />
                  <Text style={styles.imagePickerBtnText}>
                    {newImageUri ? 'GANTI FOTO DARI GALERI' : 'PILIH FOTO DARI GALERI'}
                  </Text>
                </Pressable>

                {Boolean(newImageUri) && (
                  <View style={styles.imagePreviewWrap}>
                    <Image
                      source={{ uri: newImageUri }}
                      style={styles.imagePreviewImg}
                      resizeMode="cover"
                    />
                    <Pressable
                      onPress={() => setNewImageUri(undefined)}
                      style={styles.removeImageBtn}
                    >
                      <X size={14} color={colors.onPrimary} strokeWidth={2.8} />
                    </Pressable>
                  </View>
                )}
              </View>

              <BrutalButton
                title="SIMPAN TARGET"
                variant="primary"
                size="md"
                onPress={handleAddGoal}
                shadowOffset={3}
                style={{ marginTop: 6 }}
              />
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Modal Setor Tabungan (+ NABUNG) */}
      <Modal
        visible={Boolean(depositGoal)}
        transparent
        animationType="fade"
        onRequestClose={() => setDepositGoal(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>NABUNG KE IMPIAN</Text>
              <Pressable onPress={() => setDepositGoal(null)} style={styles.modalCloseBtn}>
                <X size={20} color={colors.onSurface} strokeWidth={2.5} />
              </Pressable>
            </View>

            {depositGoal && (
              <>
                <Text style={styles.depositGoalName}>{depositGoal.title}</Text>
                <Text style={styles.depositBalanceHint}>
                  Saldo Utama Tersedia: {formatIDR(userProfile.totalBalance)}
                </Text>

                <View style={styles.quickDepositRow}>
                  {QUICK_DEPOSITS.map((val) => (
                    <Pressable
                      key={val}
                      onPress={() => setDepositAmountText(String(val))}
                      style={[
                        styles.quickDepositPill,
                        depositAmountText === String(val) && styles.quickDepositPillActive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.quickDepositText,
                          depositAmountText === String(val) && styles.quickDepositTextActive,
                        ]}
                      >
                        +{val / 1000}rb
                      </Text>
                    </Pressable>
                  ))}
                </View>

                <View style={styles.modalField}>
                  <Text style={styles.modalLabel}>NOMINAL SETORAN (RP)</Text>
                  <TextInput
                    style={styles.modalInput}
                    value={depositAmountText}
                    onChangeText={setDepositAmountText}
                    keyboardType="numeric"
                    maxLength={12}
                  />
                </View>

                <BrutalButton
                  title="KONFIRMASI NABUNG"
                  variant="primary"
                  size="md"
                  onPress={handleConfirmDeposit}
                  shadowOffset={3}
                />
              </>
            )}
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
  heroContent: {
    padding: spacing.md,
    position: 'relative',
  },
  mangaSfxWatermark: {
    position: 'absolute',
    right: -4,
    top: -4,
    fontSize: 38,
    fontWeight: '900',
    color: colors.primary,
    opacity: 0.14,
    transform: [{ rotate: '12deg' }],
    letterSpacing: 3,
  },
  heroInner: {
    gap: 12,
    zIndex: 10,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  heroLabelChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.surfaceContainerHigh,
    borderWidth: 1.5,
    borderColor: colors.onSurface,
    borderRadius: radii.default,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  heroLabelChipText: {
    ...typography.labelBadge,
    fontSize: 10,
    color: colors.onSurface,
  },
  activeTargetsPill: {
    backgroundColor: '#FFE600',
    borderWidth: 2,
    borderColor: colors.onSurface,
    borderRadius: radii.default,
    paddingHorizontal: 9,
    paddingVertical: 3,
    transform: [{ rotate: '-2deg' }],
    shadowColor: colors.onSurface,
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 2,
  },
  activeTargetsText: {
    ...typography.headlineSm,
    fontSize: 11,
    fontWeight: '900',
    color: colors.onSurface,
  },
  heroAmountBlock: {
    paddingTop: 2,
  },
  heroAmountText: {
    ...typography.displayHeroMobile,
    color: colors.onSurface,
  },
  heroSubRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 4,
  },
  heroTargetSub: {
    ...typography.bodySm,
    color: colors.secondary,
  },
  percentAchievedBadge: {
    backgroundColor: colors.primaryFixed,
    borderWidth: 1.5,
    borderColor: colors.onSurface,
    borderRadius: radii.default,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  percentAchievedText: {
    ...typography.headlineSm,
    fontSize: 11,
    fontWeight: '900',
    color: colors.onPrimaryFixed,
  },
  heroProgressTrack: {
    width: '100%',
    height: 16,
    backgroundColor: colors.surfaceContainer,
    borderWidth: 2,
    borderColor: colors.onSurface,
    borderRadius: radii.default,
    overflow: 'hidden',
  },
  heroProgressFill: {
    height: '100%',
    backgroundColor: colors.primary,
  },
  addGoalBtn: {
    marginTop: 4,
    width: '100%',
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 4,
  },
  sectionTitleLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionAccentBar: {
    width: 10,
    height: 20,
    backgroundColor: colors.primary,
    borderWidth: 1.5,
    borderColor: colors.onSurface,
  },
  sectionTitleText: {
    ...typography.headlineMd,
    color: colors.onSurface,
  },
  sortPill: {
    backgroundColor: colors.surfaceContainer,
    borderWidth: 1.5,
    borderColor: colors.onSurface,
    borderRadius: radii.default,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  sortPillText: {
    ...typography.labelBadge,
    fontSize: 10,
    color: colors.onSurfaceVariant,
  },
  emptyCard: {
    padding: spacing.lg,
    alignItems: 'center',
    gap: 8,
  },
  emptyTitle: {
    ...typography.headlineSm,
    color: colors.onSurface,
    fontWeight: '900',
  },
  emptyDesc: {
    ...typography.bodySm,
    color: colors.secondary,
    textAlign: 'center',
  },
  goalsList: {
    gap: 14,
  },
  goalCardContent: {
    padding: spacing.md,
  },
  goalTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  goalIdentity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  goalIconCircle: {
    width: 44,
    height: 44,
    borderRadius: radii.full,
    borderWidth: 2,
    borderColor: colors.onSurface,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.onSurface,
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 2,
  },
  goalTitleCol: {
    flex: 1,
  },
  goalTitle: {
    ...typography.headlineSm,
    color: colors.onSurface,
    fontWeight: '800',
  },
  goalSubtitle: {
    ...typography.bodySm,
    color: colors.secondary,
    marginTop: 1,
  },
  goalBadgeRightCol: {
    alignItems: 'flex-end',
    gap: 6,
  },
  goalDeleteIconBtn: {
    padding: 4,
  },
  goalSpeechBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radii.default,
  },
  goalBadgeDark: {
    backgroundColor: colors.onSurface,
    transform: [{ rotate: '2deg' }],
    shadowColor: colors.primary,
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 2,
  },
  goalBadgePink: {
    backgroundColor: colors.primaryFixed,
    borderWidth: 1.5,
    borderColor: colors.onSurface,
    transform: [{ rotate: '-3deg' }],
    shadowColor: colors.onSurface,
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 2,
  },
  goalBadgeYellow: {
    backgroundColor: '#FFE600',
    borderWidth: 1.5,
    borderColor: colors.onSurface,
    transform: [{ rotate: '3deg' }],
    shadowColor: colors.onSurface,
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 2,
  },
  goalSpeechBadgeText: {
    ...typography.labelBadge,
    fontSize: 10,
  },
  goalAmountGrid: {
    marginTop: 12,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.surfaceContainerHighest,
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  goalAmountCaption: {
    ...typography.labelCaption,
    color: colors.secondary,
    textTransform: 'uppercase',
  },
  goalCurrentAmount: {
    ...typography.headlineMd,
    color: colors.onSurface,
  },
  goalTargetCol: {
    alignItems: 'flex-end',
  },
  goalTargetAmount: {
    ...typography.bodyMd,
    fontWeight: '700',
    color: colors.onSurfaceVariant,
  },
  goalProgressWrap: {
    marginTop: 12,
  },
  goalProgressTrack: {
    width: '100%',
    height: 14,
    backgroundColor: colors.surfaceContainer,
    borderWidth: 2,
    borderColor: colors.onSurface,
    borderRadius: radii.default,
    overflow: 'hidden',
  },
  goalProgressFill: {
    height: '100%',
  },
  goalFooterRow: {
    marginTop: 12,
    paddingTop: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  goalMetaCol: {
    flex: 1,
    gap: 2,
  },
  goalDeadlineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  goalDeadlineText: {
    ...typography.bodySm,
    fontSize: 11,
    color: colors.onSurfaceVariant,
  },
  goalEstimateText: {
    ...typography.labelCaption,
    fontSize: 10,
    color: colors.primary,
  },
  nabungBtn: {
    backgroundColor: colors.primary,
    borderWidth: 2,
    borderColor: colors.onSurface,
    borderRadius: radii.default,
    paddingHorizontal: 12,
    paddingVertical: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    shadowColor: colors.onSurface,
    shadowOffset: { width: 2.5, height: 2.5 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 2,
  },
  nabungBtnDone: {
    backgroundColor: colors.success,
  },
  nabungBtnPressed: {
    transform: [{ translateX: 1.5 }, { translateY: 1.5 }],
    shadowOffset: { width: 1, height: 1 },
  },
  nabungBtnText: {
    ...typography.headlineSm,
    fontSize: 12,
    fontWeight: '900',
    color: colors.onPrimary,
  },
  calloutWrap: {
    marginTop: 6,
    position: 'relative',
  },
  calloutPointerOuter: {
    position: 'absolute',
    top: -11,
    left: 24,
    width: 0,
    height: 0,
    borderLeftWidth: 8,
    borderLeftColor: 'transparent',
    borderRightWidth: 8,
    borderRightColor: 'transparent',
    borderBottomWidth: 12,
    borderBottomColor: colors.onSurface,
    zIndex: 10,
  },
  calloutPointerInner: {
    position: 'absolute',
    top: -8,
    left: 25,
    width: 0,
    height: 0,
    borderLeftWidth: 7,
    borderLeftColor: 'transparent',
    borderRightWidth: 7,
    borderRightColor: 'transparent',
    borderBottomWidth: 10,
    borderBottomColor: colors.surfaceContainerHigh,
    zIndex: 11,
  },
  calloutCard: {
    backgroundColor: colors.surfaceContainerHigh,
    borderWidth: borders.keyline,
    borderColor: colors.onSurface,
    borderRadius: radii.lg,
    padding: spacing.md,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    shadowColor: colors.onSurface,
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
  },
  calloutTextCol: {
    flex: 1,
  },
  calloutHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  calloutTitle: {
    ...typography.headlineSm,
    fontSize: 13,
    fontWeight: '800',
    color: colors.onSurface,
  },
  calloutBadge: {
    backgroundColor: colors.primary,
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: radii.default,
  },
  calloutBadgeText: {
    ...typography.labelBadge,
    fontSize: 9,
    color: colors.onPrimary,
  },
  calloutBody: {
    ...typography.bodySm,
    color: colors.onSurfaceVariant,
    marginTop: 4,
    lineHeight: 18,
  },
  calloutHighlight: {
    color: colors.primary,
    fontWeight: '800',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(17, 17, 17, 0.55)',
    justifyContent: 'center',
    padding: spacing.marginMobile,
  },
  modalCard: {
    backgroundColor: colors.surfaceContainerLowest,
    borderWidth: borders.keyline,
    borderColor: colors.borderBlack,
    borderRadius: radii.lg,
    padding: spacing.md,
    shadowColor: colors.inkBlack,
    shadowOffset: { width: 5, height: 5 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 6,
    gap: 10,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 2,
    borderBottomColor: colors.surfaceContainerHigh,
    paddingBottom: 8,
  },
  modalTitle: {
    ...typography.headlineSm,
    fontWeight: '900',
    color: colors.onSurface,
  },
  modalCloseBtn: {
    padding: 4,
  },
  modalField: {
    gap: 4,
  },
  modalLabel: {
    ...typography.labelBadge,
    fontSize: 10,
    color: colors.secondary,
  },
  modalInput: {
    borderWidth: 2,
    borderColor: colors.borderBlack,
    borderRadius: radii.default,
    backgroundColor: colors.surface,
    paddingHorizontal: 12,
    paddingVertical: 9,
    ...typography.bodyMd,
    color: colors.onSurface,
  },
  iconChoiceRow: {
    flexDirection: 'row',
    gap: 8,
  },
  iconChoicePill: {
    flex: 1,
    borderWidth: 2,
    borderColor: colors.borderBlack,
    borderRadius: radii.default,
    paddingVertical: 7,
    alignItems: 'center',
    backgroundColor: colors.surface,
  },
  iconChoicePillActive: {
    backgroundColor: colors.primary,
  },
  iconChoiceText: {
    ...typography.labelBadge,
    fontSize: 10,
    color: colors.onSurface,
  },
  iconChoiceTextActive: {
    color: colors.onPrimary,
  },
  depositGoalName: {
    ...typography.headlineSm,
    color: colors.onSurface,
    fontWeight: '900',
  },
  depositBalanceHint: {
    ...typography.bodySm,
    color: colors.secondary,
  },
  quickDepositRow: {
    flexDirection: 'row',
    gap: 8,
    marginVertical: 4,
  },
  quickDepositPill: {
    flex: 1,
    borderWidth: 2,
    borderColor: colors.borderBlack,
    borderRadius: radii.default,
    paddingVertical: 7,
    alignItems: 'center',
    backgroundColor: colors.surfaceContainerLow,
  },
  quickDepositPillActive: {
    backgroundColor: colors.primary,
  },
  quickDepositText: {
    ...typography.labelBadge,
    fontSize: 11,
    color: colors.onSurface,
  },
  quickDepositTextActive: {
    color: colors.onPrimary,
  },
  goalThumbnailWrap: {
    marginTop: 10,
    borderWidth: 2,
    borderColor: colors.inkBlack,
    borderRadius: radii.default,
    overflow: 'hidden',
    backgroundColor: colors.surfaceContainerLow,
  },
  goalThumbnailImg: {
    width: '100%',
    height: 130,
  },
  modalScrollContent: {
    gap: 10,
    paddingBottom: 6,
  },
  imagePickerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.surfaceContainerLow,
    borderWidth: 2,
    borderColor: colors.inkBlack,
    borderRadius: radii.default,
    paddingVertical: 10,
    paddingHorizontal: 12,
    shadowColor: colors.inkBlack,
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 2,
  },
  imagePickerBtnText: {
    ...typography.labelBadge,
    color: colors.inkBlack,
    fontWeight: '800',
  },
  imagePreviewWrap: {
    marginTop: 8,
    position: 'relative',
    borderWidth: 2,
    borderColor: colors.inkBlack,
    borderRadius: radii.default,
    overflow: 'hidden',
  },
  imagePreviewImg: {
    width: '100%',
    height: 120,
  },
  removeImageBtn: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 26,
    height: 26,
    borderRadius: radii.full,
    backgroundColor: colors.primaryImpact,
    borderWidth: 2,
    borderColor: colors.inkBlack,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default SavingsGoalsScreen;
