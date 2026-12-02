import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  Pressable,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';
import Svg, { Defs, Pattern, Line, Rect } from 'react-native-svg';
import {
  ChevronLeft,
  Award,
  Star,
  Megaphone,
  Banknote,
  Swords,
  Coffee,
  Shield,
  Lock,
  BadgeCheck,
  Clock,
  Sparkles,
  User,
} from 'lucide-react-native';
import { colors, borders, typography, radii, spacing } from '../theme/brutalist';
import { BrutalCard, SpeedlinesOverlay, HalftoneDotPattern } from '../components/brutalist';
import { useAppContext } from '../context/AppContext';
import { ACHIEVEMENTS_CATALOG, calculateRankInfo } from '../data/achievements';
import type { AchievementCategory, AchievementDefinition } from '../types';

export interface AchievementsScreenProps {
  onBack?: () => void;
  onNavigateToAkun?: () => void;
}

type FilterKey = 'Semua' | AchievementCategory;

export const AchievementsScreen: React.FC<AchievementsScreenProps> = ({
  onBack,
  onNavigateToAkun,
}) => {
  const insets = useSafeAreaInsets();
  const { state } = useAppContext();
  const { userProfile, unlockedAchievements } = state;

  const [selectedFilter, setSelectedFilter] = useState<FilterKey>('Semua');
  const [avatarError, setAvatarError] = useState(false);

  const unlockedSet = useMemo(() => new Set(unlockedAchievements), [unlockedAchievements]);
  const rankInfo = useMemo(() => calculateRankInfo(unlockedAchievements), [unlockedAchievements]);

  const unlockedCount = unlockedAchievements.length;
  const totalCount = ACHIEVEMENTS_CATALOG.length;
  const completionPct = totalCount > 0 ? Math.round((unlockedCount / totalCount) * 100) : 0;
  const remainingCount = Math.max(0, totalCount - unlockedCount);

  const filterTabs: { key: FilterKey; label: string }[] = useMemo(() => {
    const hematCount = ACHIEVEMENTS_CATALOG.filter((b) => b.category === 'Hemat').length;
    const borosCount = ACHIEVEMENTS_CATALOG.filter((b) => b.category === 'Boros').length;
    const unikCount = ACHIEVEMENTS_CATALOG.filter((b) => b.category === 'Unik').length;
    return [
      { key: 'Semua', label: `Semua (${totalCount})` },
      { key: 'Hemat', label: `Hemat (${hematCount})` },
      { key: 'Boros', label: `Boros (${borosCount})` },
      { key: 'Unik', label: `Unik (${unikCount})` },
    ];
  }, [totalCount]);

  const filteredBadges = useMemo(() => {
    const base =
      selectedFilter === 'Semua'
        ? ACHIEVEMENTS_CATALOG
        : ACHIEVEMENTS_CATALOG.filter((b) => b.category === selectedFilter);
    // Show unlocked badges first, then locked badges
    return [...base].sort((a, b) => {
      const aUnlocked = unlockedSet.has(a.id) ? 1 : 0;
      const bUnlocked = unlockedSet.has(b.id) ? 1 : 0;
      return bUnlocked - aUnlocked;
    });
  }, [selectedFilter, unlockedSet]);

  const renderBadgeIcon = (icon: AchievementDefinition['icon']) => {
    switch (icon) {
      case 'payments':
        return <Banknote size={21} color={colors.onPrimaryContainer} strokeWidth={2.3} />;
      case 'swords':
        return <Swords size={21} color={colors.onPrimaryContainer} strokeWidth={2.3} />;
      case 'coffee':
        return <Coffee size={21} color={colors.onPrimaryContainer} strokeWidth={2.3} />;
      case 'shield':
      default:
        return <Shield size={21} color={colors.onPrimaryContainer} strokeWidth={2.3} />;
    }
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
            <Text style={styles.headerTitle}>ACHIEVEMENT</Text>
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
        {/* TOP RANK HERO COMIC BANNER */}
        <Animated.View entering={FadeInDown.duration(350).springify()}>
          <BrutalCard
            shadowOffset={4}
            borderRadius={radii.lg}
            overflow="hidden"
            contentStyle={styles.heroBannerContent}
          >
            <SpeedlinesOverlay variant="riwayat" opacity={0.09} />
            <View style={styles.topRightHalftone}>
              <HalftoneDotPattern gap={6} dotSize={2} opacity={0.16} dotColor={colors.inkBlack} />
            </View>

            <View style={styles.heroBannerInner}>
              {/* Rank & Level Header */}
              <View style={styles.rankHeaderRow}>
                <View style={styles.rankPill}>
                  <Award size={16} color={colors.onPrimary} strokeWidth={2.5} />
                  <Text style={styles.rankPillText}>
                    RANK: {rankInfo.rankTitle.toUpperCase()}
                  </Text>
                </View>

                <View style={styles.lvlBadge}>
                  <Text style={styles.lvlBadgeText}>LVL {rankInfo.level}</Text>
                  <Star size={13} color={colors.primary} fill={colors.primary} strokeWidth={2} />
                </View>
              </View>

              {/* Unlocked Count Callout */}
              <View style={styles.collectionRow}>
                <View>
                  <Text style={styles.collectionCaption}>KOLEKSI LENCANA</Text>
                  <View style={styles.collectionNumberRow}>
                    <Text style={styles.collectionCount}>{unlockedCount} </Text>
                    <Text style={styles.collectionTotal}>/ {totalCount}</Text>
                  </View>
                </View>

                <View style={styles.percentCompleteBadge}>
                  <Text style={styles.percentCompleteText}>{completionPct}% SELESAI</Text>
                </View>
              </View>

              {/* XP Bar */}
              <View style={styles.xpBlock}>
                <View style={styles.xpLabelRow}>
                  <Text style={styles.xpTargetText}>
                    XP Menuju "{rankInfo.nextRankTitle}"
                  </Text>
                  <Text style={styles.xpFigureText}>
                    {rankInfo.totalXp.toLocaleString('id-ID')} /{' '}
                    {rankInfo.nextLevelTargetXp.toLocaleString('id-ID')} XP
                  </Text>
                </View>
                <View style={styles.xpTrack}>
                  <View style={[styles.xpFill, { width: `${rankInfo.progressPercent}%` }]}>
                    <Svg width="100%" height="100%">
                      <Defs>
                        <Pattern
                          id="xp-stripe"
                          width="10"
                          height="10"
                          patternUnits="userSpaceOnUse"
                          patternTransform="rotate(45)"
                        >
                          <Line
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="10"
                            stroke={colors.inkBlack}
                            strokeWidth="3"
                          />
                        </Pattern>
                      </Defs>
                      <Rect width="100%" height="100%" fill="url(#xp-stripe)" />
                    </Svg>
                  </View>
                </View>
              </View>

              {/* Comic Dialogue Shout-out Bubble */}
              <View style={styles.quoteWrap}>
                <View style={styles.quotePointer} />
                <View style={styles.quoteCard}>
                  <Megaphone size={20} color={colors.primary} strokeWidth={2.3} />
                  <Text style={styles.quoteText}>
                    “Hemat bukan berarti pelit, ini seni strategi keuangan!{' '}
                    <Text style={styles.quoteSfx}>ドン!</Text>”
                  </Text>
                </View>
              </View>
            </View>
          </BrutalCard>
        </Animated.View>

        {/* CATEGORY FILTER PILLS BAR */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterBarContent}
          style={styles.filterBarScroll}
        >
          {filterTabs.map((tab) => {
            const active = selectedFilter === tab.key;
            return (
              <Pressable
                key={tab.key}
                onPress={() => setSelectedFilter(tab.key)}
                style={({ pressed }) => [
                  styles.filterPill,
                  active ? styles.filterPillActive : styles.filterPillInactive,
                  pressed && styles.filterPillPressed,
                ]}
              >
                <Text
                  style={[
                    styles.filterPillText,
                    active ? styles.filterPillTextActive : styles.filterPillTextInactive,
                  ]}
                >
                  {tab.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* 2-COLUMN GRID OF ALL 50 BRUTALIST COMIC BADGE CARDS */}
        <View style={styles.badgeGrid}>
          {filteredBadges.map((badge) => {
            const isUnlocked = unlockedSet.has(badge.id);
            return (
              <View key={badge.id} style={styles.badgeGridItem}>
                {isUnlocked ? (
                  <BrutalCard
                    shadowOffset={3}
                    borderRadius={radii.lg}
                    borderWidth={borders.keyline}
                    contentStyle={styles.badgeCardInner}
                  >
                    <View style={styles.badgeTopRow}>
                      <View style={styles.unlockedIconCircle}>
                        {renderBadgeIcon(badge.icon)}
                      </View>
                      <View
                        style={[
                          styles.unlockedPill,
                          { transform: [{ rotate: badge.tilt }] },
                        ]}
                      >
                        <Text style={styles.unlockedPillText}>BUKA ★</Text>
                      </View>
                    </View>

                    <View style={styles.badgeBody}>
                      <Text style={styles.unlockedTitle}>{badge.title}</Text>
                      <Text style={styles.unlockedDesc} numberOfLines={3}>
                        {badge.description}
                      </Text>
                    </View>

                    <View style={styles.badgeFooter}>
                      <Text style={styles.unlockedXpText}>
                        +{badge.xp.toLocaleString('id-ID')} XP
                      </Text>
                      <BadgeCheck size={16} color={colors.primary} strokeWidth={2.5} />
                    </View>
                  </BrutalCard>
                ) : (
                  <View style={styles.lockedCard}>
                    <View style={styles.badgeTopRow}>
                      <View style={styles.lockedIconCircle}>
                        <Lock size={19} color={colors.secondary} strokeWidth={2.3} />
                      </View>
                      <View style={styles.lockedPill}>
                        <Text style={styles.lockedPillText}>KUNCI</Text>
                      </View>
                    </View>

                    <View style={styles.badgeBody}>
                      <Text style={styles.lockedTitle}>{badge.title}</Text>
                      <Text style={styles.lockedDesc} numberOfLines={3}>
                        {badge.description}
                      </Text>
                    </View>

                    <View style={styles.badgeFooter}>
                      <Text style={styles.lockedXpText}>
                        Hadiah: +{badge.xp.toLocaleString('id-ID')} XP
                      </Text>
                      <Clock size={15} color={colors.secondary} strokeWidth={2.2} />
                    </View>
                  </View>
                )}
              </View>
            );
          })}
        </View>

        {/* BOTTOM MANGA ACTION CALLOUT PILL */}
        <View style={styles.bottomCalloutWrap}>
          <View style={styles.bottomCalloutPill}>
            <Sparkles size={20} color={colors.primary} strokeWidth={2.5} />
            <Text style={styles.bottomCalloutText}>
              {remainingCount === 0
                ? 'SEMUA 50 LENCANA TELAH TERBUKA!'
                : `${remainingCount} LENCANA LAGI MENUNGGUMU!`}
            </Text>
            <Text style={styles.bottomCalloutSfx}>オラ!</Text>
          </View>
        </View>
      </ScrollView>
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
  heroBannerContent: {
    padding: spacing.md,
    position: 'relative',
  },
  topRightHalftone: {
    position: 'absolute',
    top: -16,
    right: -16,
    width: 96,
    height: 96,
    borderRadius: radii.full,
    overflow: 'hidden',
  },
  heroBannerInner: {
    gap: 12,
    zIndex: 10,
  },
  rankHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  rankPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.primary,
    borderWidth: 2,
    borderColor: colors.inkBlack,
    borderRadius: radii.default,
    paddingHorizontal: 10,
    paddingVertical: 4,
    shadowColor: colors.inkBlack,
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 2,
  },
  rankPillText: {
    ...typography.headlineSm,
    fontSize: 13,
    fontWeight: '900',
    color: colors.onPrimary,
    letterSpacing: 0.6,
  },
  lvlBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: colors.surfaceContainerHigh,
    borderWidth: 1.5,
    borderColor: colors.inkBlack,
    borderRadius: radii.default,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  lvlBadgeText: {
    ...typography.labelBadge,
    color: colors.onSurface,
  },
  collectionRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    paddingTop: 2,
  },
  collectionCaption: {
    ...typography.labelCaption,
    fontWeight: '800',
    color: colors.secondary,
    letterSpacing: 1.2,
  },
  collectionNumberRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginTop: 2,
  },
  collectionCount: {
    ...typography.displayHeroMobile,
    color: colors.onSurface,
  },
  collectionTotal: {
    ...typography.headlineLg,
    color: colors.tertiary,
  },
  percentCompleteBadge: {
    backgroundColor: colors.surfaceContainerHighest,
    borderWidth: 2,
    borderColor: colors.inkBlack,
    borderRadius: radii.default,
    paddingHorizontal: 10,
    paddingVertical: 4,
    transform: [{ rotate: '-3deg' }],
    shadowColor: colors.inkBlack,
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 2,
  },
  percentCompleteText: {
    ...typography.labelBadge,
    fontWeight: '900',
    color: colors.primary,
  },
  xpBlock: {
    gap: 6,
  },
  xpLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  xpTargetText: {
    ...typography.labelCaption,
    fontWeight: '700',
    color: colors.onSurfaceVariant,
  },
  xpFigureText: {
    ...typography.bodySm,
    fontWeight: '700',
    color: colors.onSurface,
  },
  xpTrack: {
    width: '100%',
    height: 16,
    backgroundColor: colors.surfaceContainerHighest,
    borderRadius: radii.full,
    borderWidth: 2,
    borderColor: colors.inkBlack,
    padding: 2,
    overflow: 'hidden',
  },
  xpFill: {
    height: '100%',
    borderRadius: radii.full,
    backgroundColor: colors.primaryContainer,
    borderWidth: 1,
    borderColor: colors.inkBlack,
    overflow: 'hidden',
  },
  quoteWrap: {
    marginTop: 6,
    position: 'relative',
  },
  quotePointer: {
    position: 'absolute',
    top: -6,
    left: 24,
    width: 12,
    height: 12,
    backgroundColor: colors.surfaceContainerLow,
    borderTopWidth: 2,
    borderLeftWidth: 2,
    borderColor: colors.inkBlack,
    transform: [{ rotate: '45deg' }],
    zIndex: 11,
  },
  quoteCard: {
    backgroundColor: colors.surfaceContainerLow,
    borderWidth: 2,
    borderColor: colors.inkBlack,
    borderRadius: radii.default,
    padding: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    shadowColor: colors.inkBlack,
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 2,
    zIndex: 10,
  },
  quoteText: {
    ...typography.bodySm,
    fontStyle: 'italic',
    color: colors.onSurface,
    flex: 1,
    lineHeight: 17,
  },
  quoteSfx: {
    ...typography.headlineSm,
    fontWeight: '900',
    fontStyle: 'normal',
    color: colors.primary,
  },
  filterBarScroll: {
    marginHorizontal: -spacing.marginMobile,
    flexGrow: 0,
  },
  filterBarContent: {
    paddingHorizontal: spacing.marginMobile,
    paddingVertical: 8,
    gap: 8,
    alignItems: 'center',
  },
  filterPill: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    minHeight: 38,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: radii.default,
    borderWidth: 2,
    borderColor: colors.inkBlack,
    shadowColor: colors.inkBlack,
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 2,
  },
  filterPillActive: {
    backgroundColor: colors.primary,
  },
  filterPillInactive: {
    backgroundColor: colors.surfaceContainerLowest,
  },
  filterPillPressed: {
    transform: [{ translateX: 1.5 }, { translateY: 1.5 }],
    shadowOffset: { width: 0, height: 0 },
  },
  filterPillText: {
    ...typography.labelBadge,
    lineHeight: 18,
    includeFontPadding: false,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  filterPillTextActive: {
    color: colors.onPrimary,
  },
  filterPillTextInactive: {
    color: colors.onSurface,
  },
  badgeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 12,
  },
  badgeGridItem: {
    width: '48.3%',
  },
  badgeCardInner: {
    padding: spacing.sm + 2,
    minHeight: 168,
    justifyContent: 'space-between',
  },
  badgeTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  unlockedIconCircle: {
    width: 40,
    height: 40,
    borderRadius: radii.full,
    backgroundColor: colors.primaryContainer,
    borderWidth: 2,
    borderColor: colors.inkBlack,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.inkBlack,
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 2,
  },
  unlockedPill: {
    backgroundColor: colors.surfaceContainer,
    borderWidth: 1.5,
    borderColor: colors.inkBlack,
    borderRadius: radii.default,
    paddingHorizontal: 6,
    paddingVertical: 2,
    shadowColor: colors.inkBlack,
    shadowOffset: { width: 1, height: 1 },
    shadowOpacity: 1,
    shadowRadius: 0,
  },
  unlockedPillText: {
    ...typography.headlineSm,
    fontSize: 10,
    fontWeight: '900',
    color: colors.primary,
  },
  badgeBody: {
    marginTop: 10,
    flex: 1,
  },
  unlockedTitle: {
    ...typography.headlineSm,
    fontSize: 13,
    fontWeight: '900',
    color: colors.onSurface,
    textTransform: 'uppercase',
  },
  unlockedDesc: {
    ...typography.bodySm,
    fontSize: 11,
    color: colors.onSurfaceVariant,
    marginTop: 4,
    lineHeight: 15,
  },
  badgeFooter: {
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: colors.surfaceContainerHigh,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  unlockedXpText: {
    ...typography.labelCaption,
    fontWeight: '800',
    color: colors.secondary,
  },
  lockedCard: {
    backgroundColor: colors.surfaceContainerLow,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: colors.inkBlack,
    borderRadius: radii.lg,
    padding: spacing.sm + 2,
    minHeight: 168,
    justifyContent: 'space-between',
    opacity: 0.85,
    shadowColor: colors.inkBlack,
    shadowOffset: { width: 3, height: 3 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 2,
  },
  lockedIconCircle: {
    width: 40,
    height: 40,
    borderRadius: radii.full,
    backgroundColor: colors.secondaryContainer,
    borderWidth: 2,
    borderColor: colors.inkBlack,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lockedPill: {
    backgroundColor: colors.surfaceContainerHighest,
    borderWidth: 1,
    borderColor: colors.inkBlack,
    borderRadius: radii.default,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  lockedPillText: {
    ...typography.headlineSm,
    fontSize: 10,
    fontWeight: '700',
    color: colors.secondary,
  },
  lockedTitle: {
    ...typography.headlineSm,
    fontSize: 13,
    fontWeight: '900',
    color: colors.secondary,
    textTransform: 'uppercase',
  },
  lockedDesc: {
    ...typography.bodySm,
    fontSize: 11,
    color: colors.onSecondaryContainer,
    marginTop: 4,
    lineHeight: 15,
  },
  lockedXpText: {
    ...typography.labelCaption,
    color: colors.secondary,
  },
  bottomCalloutWrap: {
    paddingTop: 6,
  },
  bottomCalloutPill: {
    backgroundColor: colors.surfaceContainerLowest,
    borderWidth: 2,
    borderColor: colors.inkBlack,
    borderRadius: radii.lg,
    paddingVertical: 12,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowColor: colors.inkBlack,
    shadowOffset: { width: 3, height: 3 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 3,
  },
  bottomCalloutText: {
    ...typography.headlineSm,
    fontSize: 13,
    fontWeight: '800',
    color: colors.onSurface,
    letterSpacing: 0.5,
  },
  bottomCalloutSfx: {
    ...typography.headlineSm,
    fontSize: 15,
    fontWeight: '900',
    color: colors.primary,
  },
});

export default AchievementsScreen;
