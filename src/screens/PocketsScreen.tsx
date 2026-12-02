import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';
import {
  Plus,
  SlidersHorizontal,
  Utensils,
  Train,
  Coffee,
  Zap,
  Gamepad2,
  Lock,
  TrendingUp,
  AlertTriangle,
  ShoppingBag,
  Car,
  IceCream,
  Receipt,
  Wallet,
} from 'lucide-react-native';
import { colors, borders, typography, radii, spacing } from '../theme/brutalist';
import {
  BrutalCard,
  BrutalButton,
  SpeedlinesOverlay,
  ComicProgressBar,
} from '../components/brutalist';
import { useAppContext } from '../context/AppContext';
import {
  formatIDR,
  getRemainingDaysToPayday,
  getRemainingPercent,
  getProgressFill,
  getStatusWord,
} from '../utils/finance';
import type { KantongItem } from '../types';
import { KantongFormModal } from '../components/KantongFormModal';

export interface PocketsScreenProps {
  onNavigateToTambah?: () => void;
  onNavigateToAkun?: () => void;
}

function getPocketIcon(iconName: string, color: string, size = 20) {
  const sw = 2.5;
  switch (iconName) {
    case 'Utensils': return <Utensils size={size} color={color} strokeWidth={sw} />;
    case 'Train': return <Train size={size} color={color} strokeWidth={sw} />;
    case 'Coffee': return <Coffee size={size} color={color} strokeWidth={sw} />;
    case 'Zap': return <Zap size={size} color={color} strokeWidth={sw} />;
    case 'Gamepad2': return <Gamepad2 size={size} color={color} strokeWidth={sw} />;
    case 'ShoppingBag': return <ShoppingBag size={size} color={color} strokeWidth={sw} />;
    case 'Car': return <Car size={size} color={color} strokeWidth={sw} />;
    case 'IceCream': return <IceCream size={size} color={color} strokeWidth={sw} />;
    case 'Receipt': return <Receipt size={size} color={color} strokeWidth={sw} />;
    case 'Lock': return <Lock size={size} color={color} strokeWidth={sw} />;
    default: return <Wallet size={size} color={color} strokeWidth={sw} />;
  }
}

export const PocketsScreen: React.FC<PocketsScreenProps> = ({
  onNavigateToTambah,
  onNavigateToAkun,
}) => {
  const insets = useSafeAreaInsets();
  const { state, addKantong, updateKantong, deleteKantong } = useAppContext();
  const { kantongList, userProfile } = state;

  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingKantong, setEditingKantong] = useState<KantongItem | null>(null);

  // Totals
  const { totalBudget, totalSpent, totalRemaining, overallSpentPct, overallRemainPct } = useMemo(() => {
    const budget = kantongList.reduce((acc, k) => acc + k.budget, 0);
    const spent = kantongList.reduce((acc, k) => acc + k.spent, 0);
    const remaining = Math.max(0, budget - spent);
    const spentPct = budget > 0 ? Math.min(100, Math.round((spent / budget) * 100)) : 0;
    const remainPct = 100 - spentPct;
    return {
      totalBudget: budget,
      totalSpent: spent,
      totalRemaining: remaining,
      overallSpentPct: spentPct,
      overallRemainPct: remainPct,
    };
  }, [kantongList]);

  const remainingDays = getRemainingDaysToPayday(userProfile.paydayDate);
  const statusWord = getStatusWord(overallRemainPct);

  // Find lowest remaining category for tips highlight
  const lowestPocket = useMemo(() => {
    if (kantongList.length === 0) return null;
    return [...kantongList].sort((a, b) => {
      const pctA = getRemainingPercent(a.budget, a.spent);
      const pctB = getRemainingPercent(b.budget, b.spent);
      return pctA - pctB;
    })[0];
  }, [kantongList]);

  const handleOpenAdd = () => {
    setEditingKantong(null);
    setIsModalVisible(true);
  };

  const handleOpenEdit = (kantong: KantongItem) => {
    setEditingKantong(kantong);
    setIsModalVisible(true);
  };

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
        {/* Dynamic Onomatopoeic Decorative Floating FX Row */}
        <Animated.View
          entering={FadeInDown.duration(350).springify()}
          style={styles.titleRow}
        >
          <View style={styles.titleWithBadge}>
            <Text style={styles.pageTitle}>Kantong Saya</Text>
            <View style={styles.budgetBadge}>
              <Text style={styles.budgetBadgeText}>BUDGET BULANAN</Text>
            </View>
          </View>
          <View style={styles.fxBubble}>
            <Text style={styles.fxBubbleText}>ドン!</Text>
          </View>
        </Animated.View>

        {/* Hero Comic Summary Panel */}
        <Animated.View
          entering={FadeInDown.delay(80).duration(450).springify()}
        >
          <BrutalCard
            shadowOffset={4}
            borderRadius={radii.lg}
            backgroundColor={colors.surfaceContainerLowest}
            style={styles.heroSummaryCard}
            contentStyle={styles.heroSummaryContent}
          >
            <SpeedlinesOverlay variant="kantong" opacity={0.12} />

            <View style={styles.summaryMetaRow}>
              <Text style={styles.summaryLabel}>Total Alokasi Terpakai</Text>
              <View style={styles.statusPill}>
                <Text style={styles.statusPillText}>
                  {overallSpentPct}% {statusWord}
                </Text>
              </View>
            </View>

            <View style={styles.spendingRow}>
              <Text style={styles.spentAmount}>{formatIDR(totalSpent)}</Text>
              <Text style={styles.budgetLimit}>/ {formatIDR(totalBudget)}</Text>
            </View>

            {/* Comic Meter Bar */}
            <View style={styles.meterContainer}>
              <ComicProgressBar
                progress={overallSpentPct}
                fill="primary"
                height={18}
                borderRadius={0}
                borderWidth={2}
              />
              <Text style={styles.meterPercentageText}>{overallSpentPct}%</Text>
            </View>

            <View style={styles.countdownRow}>
              <Text style={styles.remainingText}>
                Tersisa <Text style={styles.remainingHighlight}>{formatIDR(totalRemaining)}</Text>
              </Text>
              <Text style={styles.daysLeftText}>
                {remainingDays > 0 ? `Sisa ${remainingDays} Hari Lagi` : 'Hari Gajian!'}
              </Text>
            </View>
          </BrutalCard>
        </Animated.View>

        {/* Primary Neo-Brutalist Manga Trigger Button */}
        <Animated.View
          entering={FadeInDown.delay(160).duration(400).springify()}
        >
          <BrutalButton
            title="Tambah Kantong Baru"
            variant="primary"
            size="lg"
            icon={
              <View style={styles.buttonCircleIcon}>
                <Plus size={18} color={colors.primary} strokeWidth={3} />
              </View>
            }
            onPress={handleOpenAdd}
            shadowOffset={4}
            style={styles.addPocketBtn}
          />
        </Animated.View>

        {/* Section Title Bar */}
        <Animated.View
          entering={FadeInDown.delay(220).duration(400)}
          style={styles.sectionHeader}
        >
          <View style={styles.sectionTitleLeft}>
            <View style={styles.squareMarker} />
            <Text style={styles.sectionTitleText}>Daftar Kantong</Text>
          </View>
          <Pressable style={styles.sortButton} onPress={handleOpenAdd}>
            <Text style={styles.sortButtonText}>+ Tambah</Text>
            <SlidersHorizontal size={14} color={colors.primary} strokeWidth={2.5} />
          </Pressable>
        </Animated.View>

        {/* Manga Budget Category Cards List */}
        <View style={styles.pocketsList}>
          {kantongList.length === 0 ? (
            <Animated.View entering={FadeInDown.delay(250).duration(400)}>
              <BrutalCard
                shadowOffset={3}
                borderRadius={radii.lg}
                backgroundColor={colors.surfaceContainerHigh}
                contentStyle={styles.emptyCardContent}
              >
                <Text style={styles.emptyTitle}>BELUM ADA KANTONG</Text>
                <Text style={styles.emptyBody}>
                  Tekan tombol "Tambah Kantong Baru" di atas untuk membuat kategori anggaran pertamamu!
                </Text>
              </BrutalCard>
            </Animated.View>
          ) : (
            kantongList.map((kantong, idx) => {
              const remaining = Math.max(0, kantong.budget - kantong.spent);
              const remainPct = getRemainingPercent(kantong.budget, kantong.spent);
              const fill = getProgressFill(remainPct);
              const isCritical = remainPct <= 25;
              const isWarning = remainPct > 25 && remainPct <= 50;
              const isHigh = remainPct >= 80;

              return (
                <Animated.View
                  key={kantong.id}
                  entering={FadeInDown.delay(260 + idx * 70).duration(450).springify()}
                >
                  <BrutalCard
                    shadowOffset={3}
                    borderRadius={radii.lg}
                    onPress={() => handleOpenEdit(kantong)}
                    contentStyle={[
                      styles.pocketCard,
                      isCritical && styles.warningCardBorder,
                    ]}
                  >
                    {/* Corner Exclamation Accent Ribbon for Critical */}
                    {isCritical && (
                      <View style={styles.cornerRibbon}>
                        <AlertTriangle size={12} color={colors.onPrimary} strokeWidth={3} />
                      </View>
                    )}

                    <View style={styles.cardHeaderRow}>
                      <View style={styles.cardHeaderLeft}>
                        <View
                          style={[
                            styles.cardIconCircle,
                            isCritical && { backgroundColor: colors.primaryContainer },
                            idx % 2 === 1 && !isCritical && { backgroundColor: colors.surfaceContainerHighest },
                          ]}
                        >
                          {getPocketIcon(
                            kantong.iconName,
                            isCritical ? colors.onPrimary : colors.onSurface,
                            20,
                          )}
                        </View>
                        <View>
                          <Text style={styles.cardCategoryTitle}>{kantong.name}</Text>
                          <Text style={styles.cardSubLimit}>Sisa dari {formatIDR(kantong.budget)}</Text>
                        </View>
                      </View>
                      <View style={styles.cardHeaderRight}>
                        <Text
                          style={[
                            styles.cardRemainingAmount,
                            isCritical && { color: colors.primary },
                          ]}
                        >
                          {formatIDR(remaining)}
                        </Text>

                        {isCritical ? (
                          <View style={styles.kritisBadge}>
                            <Text style={styles.kritisBadgeText}>KRITIS! ({remainPct}%)</Text>
                          </View>
                        ) : isWarning ? (
                          <View style={[styles.cardPillBadge, { backgroundColor: colors.surfaceContainerHigh }]}>
                            <Text style={[styles.cardPillText, { color: colors.primary, fontWeight: '800' }]}>
                              Awas ({remainPct}%)
                            </Text>
                          </View>
                        ) : isHigh ? (
                          <View style={styles.cardPillBadge}>
                            <Text style={styles.cardPillText}>Lega! ({remainPct}%)</Text>
                          </View>
                        ) : (
                          <View style={styles.cardPillBadge}>
                            <Text style={styles.cardPillText}>Aman! ({remainPct}%)</Text>
                          </View>
                        )}
                      </View>
                    </View>

                    <ComicProgressBar
                      progress={remainPct}
                      fill={fill}
                      height={10}
                      borderRadius={1}
                    />
                  </BrutalCard>
                </Animated.View>
              );
            })
          )}
        </View>

        {/* Comic Visual Comic Bottom Strip / Delight Card */}
        <Animated.View
          entering={FadeInDown.delay(260 + kantongList.length * 70).duration(450).springify()}
        >
          <BrutalCard
            shadowOffset={4}
            borderRadius={radii.lg}
            backgroundColor={colors.surfaceVariant}
            style={styles.tipsCardMargin}
            contentStyle={styles.tipsCardContent}
          >
            <View style={styles.tipsIconCircle}>
              <TrendingUp size={22} color={colors.onPrimary} strokeWidth={2.5} />
            </View>
            <View style={styles.tipsTextCol}>
              <View style={styles.tipsTitleRow}>
                <Text style={styles.tipsTitle}>TIPS KOMIK HARI INI!</Text>
                <Text style={styles.tipsStar}>★</Text>
              </View>
              <Text style={styles.tipsBody}>
                Disiplin adalah jurus terkuat! Jangan biarkan kategori{' '}
                <Text style={styles.tipsCategoryHighlight}>
                  {lowestPocket ? lowestPocket.name.toUpperCase() : 'JAJAN'}
                </Text>{' '}
                menjebol pertahanan saldo bulananmu. Tekan kantong untuk edit target.
              </Text>
            </View>
          </BrutalCard>
        </Animated.View>
      </ScrollView>

      {/* Modal Tambah & Edit Kantong */}
      <KantongFormModal
        visible={isModalVisible}
        initialKantong={editingKantong}
        onClose={() => setIsModalVisible(false)}
        onSave={addKantong}
        onUpdate={updateKantong}
        onDelete={deleteKantong}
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
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
    paddingTop: 4,
  },
  titleWithBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  pageTitle: {
    ...typography.headlineLg,
    color: colors.onSurface,
    textTransform: 'uppercase',
    fontWeight: '900',
  },
  budgetBadge: {
    backgroundColor: colors.primary,
    borderWidth: 2,
    borderColor: colors.borderBlack,
    paddingHorizontal: 8,
    paddingVertical: 2,
    transform: [{ rotate: '-3deg' }],
    shadowColor: colors.inkBlack,
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 2,
  },
  budgetBadgeText: {
    ...typography.labelBadge,
    color: colors.onPrimary,
    fontWeight: '900',
  },
  fxBubble: {
    transform: [{ rotate: '6deg' }],
  },
  fxBubbleText: {
    ...typography.displayHeroMobile,
    fontSize: 26,
    color: colors.primary,
    fontWeight: '900',
    fontStyle: 'italic',
    textShadowColor: colors.inkBlack,
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 0,
  },
  heroSummaryCard: {
    marginBottom: spacing.md,
  },
  heroSummaryContent: {
    padding: spacing.md,
    gap: 6,
    overflow: 'hidden',
  },
  summaryMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  summaryLabel: {
    ...typography.labelCaption,
    color: colors.secondary,
    textTransform: 'uppercase',
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  statusPill: {
    backgroundColor: colors.surfaceContainer,
    borderWidth: 1.5,
    borderColor: colors.borderBlack,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  statusPillText: {
    ...typography.labelBadge,
    color: colors.onSurface,
    fontWeight: '900',
  },
  spendingRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
  },
  spentAmount: {
    ...typography.headlineLg,
    color: colors.onSurface,
    fontWeight: '900',
  },
  budgetLimit: {
    ...typography.bodySm,
    color: colors.secondary,
    fontWeight: '600',
  },
  meterContainer: {
    position: 'relative',
    marginTop: 4,
    justifyContent: 'center',
  },
  meterPercentageText: {
    position: 'absolute',
    right: 8,
    ...typography.labelBadge,
    fontSize: 9,
    color: colors.onPrimary,
    fontWeight: '900',
  },
  countdownRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  remainingText: {
    ...typography.bodySm,
    color: colors.secondary,
  },
  remainingHighlight: {
    color: colors.onSurface,
    fontWeight: '800',
  },
  daysLeftText: {
    ...typography.labelCaption,
    color: colors.primary,
    fontWeight: '800',
  },
  addPocketBtn: {
    marginBottom: spacing.lg,
  },
  buttonCircleIcon: {
    width: 24,
    height: 24,
    borderRadius: radii.full,
    backgroundColor: colors.onPrimary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: colors.borderBlack,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  sectionTitleLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  squareMarker: {
    width: 10,
    height: 10,
    backgroundColor: colors.primary,
    borderWidth: 1.5,
    borderColor: colors.borderBlack,
  },
  sectionTitleText: {
    ...typography.headlineMd,
    color: colors.onSurface,
    textTransform: 'uppercase',
  },
  sortButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  sortButtonText: {
    ...typography.labelBadge,
    color: colors.primary,
    textTransform: 'uppercase',
    fontWeight: '800',
  },
  pocketsList: {
    gap: spacing.md,
  },
  emptyCardContent: {
    padding: spacing.xl,
    alignItems: 'center',
    gap: 8,
  },
  emptyTitle: {
    ...typography.headlineMd,
    color: colors.onSurface,
    textTransform: 'uppercase',
  },
  emptyBody: {
    ...typography.bodySm,
    color: colors.secondary,
    textAlign: 'center',
  },
  pocketCard: {
    padding: spacing.md,
    gap: 10,
    position: 'relative',
    overflow: 'hidden',
  },
  warningCardBorder: {
    borderColor: colors.borderBlack,
  },
  cornerRibbon: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 22,
    height: 22,
    backgroundColor: colors.primary,
    borderWidth: 1.5,
    borderColor: colors.borderBlack,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  cardIconCircle: {
    width: 40,
    height: 40,
    borderRadius: radii.full,
    backgroundColor: colors.surfaceContainerLow,
    borderWidth: 2,
    borderColor: colors.borderBlack,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.inkBlack,
    shadowOffset: { width: 1.5, height: 1.5 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 2,
  },
  cardCategoryTitle: {
    ...typography.headlineSm,
    color: colors.onSurface,
    textTransform: 'uppercase',
  },
  cardSubLimit: {
    ...typography.bodySm,
    color: colors.secondary,
  },
  cardHeaderRight: {
    alignItems: 'flex-end',
  },
  cardRemainingAmount: {
    ...typography.headlineSm,
    color: colors.onSurface,
    fontWeight: '900',
  },
  cardPillBadge: {
    backgroundColor: colors.surfaceVariant,
    borderWidth: 1.5,
    borderColor: colors.borderBlack,
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginTop: 2,
  },
  cardPillText: {
    ...typography.labelBadge,
    color: colors.onSurface,
    textTransform: 'uppercase',
  },
  kritisBadge: {
    backgroundColor: colors.primary,
    borderWidth: 1.5,
    borderColor: colors.borderBlack,
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginTop: 2,
    transform: [{ rotate: '-2deg' }],
  },
  kritisBadgeText: {
    ...typography.labelBadge,
    color: colors.onPrimary,
    textTransform: 'uppercase',
    fontWeight: '900',
  },
  terkumpulBadge: {
    backgroundColor: colors.inkBlack,
    borderWidth: 1.5,
    borderColor: colors.borderBlack,
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginTop: 2,
  },
  terkumpulBadgeText: {
    ...typography.labelBadge,
    color: colors.onPrimary,
    textTransform: 'uppercase',
    fontWeight: '900',
  },
  tipsCardMargin: {
    marginTop: spacing.lg,
  },
  tipsCardContent: {
    padding: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  tipsIconCircle: {
    width: 44,
    height: 44,
    borderRadius: radii.full,
    backgroundColor: colors.primary,
    borderWidth: 2,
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
  tipsTextCol: {
    flex: 1,
  },
  tipsTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  tipsTitle: {
    ...typography.headlineSm,
    color: colors.onSurface,
    textTransform: 'uppercase',
  },
  tipsStar: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '900',
  },
  tipsBody: {
    ...typography.bodySm,
    color: colors.onSurfaceVariant,
    marginTop: 2,
  },
  tipsCategoryHighlight: {
    color: colors.primary,
    fontWeight: '800',
  },
});

export default PocketsScreen;
