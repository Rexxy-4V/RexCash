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
  Search,
  CheckCheck,
  ArrowUpRight,
  ArrowDownLeft,
  Calendar,
  Trash2,
  Utensils,
  Train,
  Coffee,
  Zap,
  Gamepad2,
  Wallet,
  ArrowDown,
} from 'lucide-react-native';
import { colors, borders, typography, radii, spacing } from '../theme/brutalist';
import {
  BrutalCard,
  SpeedlinesOverlay,
  ComicProgressBar,
} from '../components/brutalist';
import { useAppContext } from '../context/AppContext';
import {
  formatIDR,
  groupTransactionsByDate,
  getMonthlyExpenseTotal,
} from '../utils/finance';
import { MangaCalendarModal, formatShortDateID } from '../components/MangaCalendarModal';
import type { Transaction } from '../types';

export interface HistoryScreenProps {
  onNavigateToAkun?: () => void;
}

type FilterType = 'semua' | 'pengeluaran' | 'pemasukan' | 'bulan_ini';

function getIconForCategory(iconName: string, color: string): React.ReactNode {
  const size = 20;
  const sw = 2.5;
  switch (iconName) {
    case 'Utensils': return <Utensils size={size} color={color} strokeWidth={sw} />;
    case 'Train': return <Train size={size} color={color} strokeWidth={sw} />;
    case 'Coffee': return <Coffee size={size} color={color} strokeWidth={sw} />;
    case 'Zap': return <Zap size={size} color={color} strokeWidth={sw} />;
    case 'Gamepad2': return <Gamepad2 size={size} color={color} strokeWidth={sw} />;
    default: return <Wallet size={size} color={color} strokeWidth={sw} />;
  }
}

export const HistoryScreen: React.FC<HistoryScreenProps> = ({
  onNavigateToAkun,
}) => {
  const insets = useSafeAreaInsets();
  const { state, deleteTransaction, showAlert } = useAppContext();
  const { transactions, kantongList } = state;

  const [activeFilter, setActiveFilter] = useState<FilterType>('semua');
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [dateRange, setDateRange] = useState<{ start: string; end: string } | null>(null);

  const monthlyExpense = useMemo(() => getMonthlyExpenseTotal(transactions), [transactions]);

  const thisMonthTx = useMemo(() => {
    const today = new Date();
    const prefix = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
    return transactions.filter((tx) => tx.date.startsWith(prefix));
  }, [transactions]);

  const filteredTransactions = useMemo(() => {
    let list = transactions;
    if (dateRange) {
      list = list.filter((tx) => {
        const txDate = tx.date.split('T')[0];
        return txDate >= dateRange.start && txDate <= dateRange.end;
      });
    }
    const today = new Date();
    const prefix = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
    switch (activeFilter) {
      case 'pengeluaran':
        return list.filter((tx) => tx.type === 'expense');
      case 'pemasukan':
        return list.filter((tx) => tx.type === 'income');
      case 'bulan_ini':
        return list.filter((tx) => tx.date.startsWith(prefix));
      default:
        return list;
    }
  }, [transactions, activeFilter, dateRange]);

  const heroExpenseTotal = useMemo(() => {
    if (dateRange) {
      return filteredTransactions
        .filter((tx) => tx.type === 'expense')
        .reduce((sum, tx) => sum + tx.amount, 0);
    }
    return monthlyExpense;
  }, [dateRange, filteredTransactions, monthlyExpense]);

  const bannerTitle = dateRange
    ? `TOTAL KELUAR (${formatShortDateID(dateRange.start)} - ${formatShortDateID(dateRange.end)})`
    : 'TOTAL KELUAR BULAN INI';

  const bannerTxCount = dateRange
    ? filteredTransactions.length
    : thisMonthTx.length;

  const grouped = useMemo(() => groupTransactionsByDate(filteredTransactions), [filteredTransactions]);

  const handleDelete = (tx: Transaction) => {
    showAlert({
      title: 'Hapus Transaksi',
      message: `Hapus "${tx.note}"?\nSaldo akan dikembalikan ke kondisi sebelum transaksi.`,
      cancelText: 'Batal',
      confirmText: 'Hapus',
      isDestructive: true,
      onConfirm: () => deleteTransaction(tx.id),
    });
  };

  const kantongIconMap = useMemo(() => {
    const map: Record<string, string> = {};
    kantongList.forEach((k) => { map[k.id] = k.iconName; });
    return map;
  }, [kantongList]);

  const getTxIcon = (tx: Transaction): React.ReactNode => {
    if (tx.type === 'income') {
      return <ArrowDown size={20} color={colors.onSurface} strokeWidth={2.5} />;
    }
    const iconName = kantongIconMap[tx.categoryId] ?? 'Wallet';
    return getIconForCategory(iconName, colors.onSurface);
  };

  const getTxIconBg = (tx: Transaction): string => {
    if (tx.type === 'income') return colors.surfaceVariant;
    if (tx.categoryId === 'makan') return colors.surfaceContainerHigh;
    if (tx.categoryId === 'jajan') return colors.primaryContainer;
    return colors.surfaceContainerHigh;
  };

  const formatTxTime = (isoDate: string): string => {
    const d = new Date(isoDate);
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    return `${hh}:${mm}`;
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
        {/* Title & Manga Sound Effect Row */}
        <Animated.View
          entering={FadeInDown.duration(350).springify()}
          style={styles.titleRow}
        >
          <View style={styles.titleWithBadge}>
            <Text style={styles.titleText}>Riwayat Transaksi</Text>
            <View style={styles.rekapBadge}>
              <Text style={styles.rekapText}>REKAP!</Text>
            </View>
          </View>
          <Pressable
            style={({ pressed }) => [styles.searchBtn, pressed && styles.btnPressed]}
            onPress={() => setIsCalendarOpen(true)}
          >
            <Search size={20} color={colors.onSurface} strokeWidth={2.5} />
          </Pressable>
        </Animated.View>

        {/* Filter Pills Horizontal Bar */}
        <Animated.View
          entering={FadeInDown.delay(80).duration(400)}
        >
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterPillsRow}
          >
            {/* Rentang Tanggal Picker Pill */}
            <Pressable
              style={[
                styles.filterPill,
                dateRange ? styles.filterPillActive : styles.filterPillInactive,
              ]}
              onPress={() => setIsCalendarOpen(true)}
            >
              <Calendar
                size={16}
                color={dateRange ? colors.canvas : colors.primary}
                strokeWidth={2.5}
              />
              <Text
                style={[
                  styles.filterPillText,
                  dateRange
                    ? styles.filterPillTextActive
                    : [styles.filterPillTextInactive, { color: colors.primary }],
                ]}
              >
                {dateRange
                  ? `${formatShortDateID(dateRange.start)} - ${formatShortDateID(dateRange.end)}`
                  : 'Rentang Tanggal'}
              </Text>
            </Pressable>

            <Pressable
              style={[
                styles.filterPill,
                activeFilter === 'semua' ? styles.filterPillActive : styles.filterPillInactive,
              ]}
              onPress={() => setActiveFilter('semua')}
            >
              <CheckCheck
                size={16}
                color={activeFilter === 'semua' ? colors.canvas : colors.onSurface}
                strokeWidth={2.5}
              />
              <Text
                style={[
                  styles.filterPillText,
                  activeFilter === 'semua' ? styles.filterPillTextActive : styles.filterPillTextInactive,
                ]}
              >
                Semua
              </Text>
            </Pressable>

            <Pressable
              style={[
                styles.filterPill,
                activeFilter === 'pengeluaran' ? styles.filterPillActive : styles.filterPillInactive,
              ]}
              onPress={() => setActiveFilter('pengeluaran')}
            >
              <ArrowUpRight
                size={16}
                color={activeFilter === 'pengeluaran' ? colors.canvas : colors.primary}
                strokeWidth={2.5}
              />
              <Text
                style={[
                  styles.filterPillText,
                  activeFilter === 'pengeluaran'
                    ? styles.filterPillTextActive
                    : [styles.filterPillTextInactive, { color: colors.primary }],
                ]}
              >
                Pengeluaran
              </Text>
            </Pressable>

            <Pressable
              style={[
                styles.filterPill,
                activeFilter === 'pemasukan' ? styles.filterPillActive : styles.filterPillInactive,
              ]}
              onPress={() => setActiveFilter('pemasukan')}
            >
              <ArrowDownLeft
                size={16}
                color={activeFilter === 'pemasukan' ? colors.canvas : colors.onSurface}
                strokeWidth={2.5}
              />
              <Text
                style={[
                  styles.filterPillText,
                  activeFilter === 'pemasukan' ? styles.filterPillTextActive : styles.filterPillTextInactive,
                ]}
              >
                Pemasukan
              </Text>
            </Pressable>

            <Pressable
              style={[
                styles.filterPill,
                activeFilter === 'bulan_ini' ? styles.filterPillActive : styles.filterPillInactive,
              ]}
              onPress={() => setActiveFilter('bulan_ini')}
            >
              <Calendar
                size={16}
                color={activeFilter === 'bulan_ini' ? colors.canvas : colors.secondary}
                strokeWidth={2.5}
              />
              <Text
                style={[
                  styles.filterPillText,
                  activeFilter === 'bulan_ini'
                    ? styles.filterPillTextActive
                    : [styles.filterPillTextInactive, { color: colors.secondary }],
                ]}
              >
                Bulan Ini
              </Text>
            </Pressable>
          </ScrollView>
        </Animated.View>

        {/* Active Date Filter Notice & Reset Button */}
        {dateRange && (
          <Animated.View entering={FadeInDown.duration(300)}>
            <View style={styles.activeFilterBanner}>
              <View style={styles.activeFilterLeft}>
                <Calendar size={16} color={colors.primary} strokeWidth={2.5} />
                <Text style={styles.activeFilterText}>
                  Filter: {formatShortDateID(dateRange.start)} — {formatShortDateID(dateRange.end)}
                </Text>
              </View>
              <Pressable
                style={({ pressed }) => [styles.resetFilterBtn, pressed && styles.btnPressed]}
                onPress={() => setDateRange(null)}
              >
                <Text style={styles.resetFilterBtnText}>Reset Filter Tanggal</Text>
              </Pressable>
            </View>
          </Animated.View>
        )}

        {/* Monthly Spending Hero Banner */}
        <Animated.View
          entering={FadeInDown.delay(140).duration(450).springify()}
        >
          <BrutalCard
            shadowOffset={4}
            borderRadius={radii.xl}
            backgroundColor={colors.surfaceContainerLowest}
            style={styles.heroBannerMargin}
            contentStyle={styles.heroBannerContent}
          >
            <SpeedlinesOverlay variant="riwayat" opacity={0.12} />

            <View style={styles.bannerHeaderRow}>
              <Text style={styles.bannerHeaderLabel}>{bannerTitle}</Text>
              <View style={styles.transaksiCountBadge}>
                <Text style={styles.transaksiCountText}>Ada {bannerTxCount} transaksi</Text>
              </View>
            </View>

            <View style={styles.bannerAmountRow}>
              <Text style={styles.bannerAmountText}>{formatIDR(heroExpenseTotal)}</Text>
            </View>

            <View style={styles.bannerProgressSection}>
              <ComicProgressBar progress={62} fill="hatch" height={12} borderRadius={2} borderWidth={1.5} />
              <View style={styles.bannerProgressMetaRow}>
                <Text style={styles.metaLeft}>Tekan hapus untuk batalkan transaksi</Text>
              </View>
            </View>
          </BrutalCard>
        </Animated.View>

        {/* Grouped Transactions — real data with staggered slide-up */}
        {grouped.length === 0 ? (
          <Animated.View entering={FadeInDown.delay(200).duration(400)}>
            <BrutalCard
              shadowOffset={3}
              borderRadius={radii.xl}
              backgroundColor={colors.surfaceContainerHigh}
              contentStyle={styles.emptyContent}
            >
              <Text style={styles.emptyTitle}>BELUM ADA TRANSAKSI</Text>
              <Text style={styles.emptyBody}>
                Tekan tombol + untuk mencatat pengeluaran atau pemasukan pertamamu!
              </Text>
            </BrutalCard>
          </Animated.View>
        ) : (
          <View style={styles.groupsStack}>
            {grouped.map((group, groupIdx) => (
              <Animated.View
                key={group.isoDate}
                entering={FadeInDown.delay(200 + groupIdx * 80).duration(400).springify()}
                style={styles.groupContainer}
              >
                <View style={styles.groupRibbonRow}>
                  <View style={styles.groupRibbonBadge}>
                    <Text style={styles.groupRibbonText}>{group.dateLabel}</Text>
                  </View>
                  <View style={styles.groupDividerLine} />
                  <Text style={styles.groupCountText}>{group.transactions.length} TRANSAKSI</Text>
                </View>

                {group.transactions.map((tx, txIdx) => (
                  <Animated.View
                    key={tx.id}
                    entering={FadeInDown.delay(240 + txIdx * 50).duration(350).springify()}
                  >
                    <BrutalCard
                      shadowOffset={3}
                      borderRadius={radii.xl}
                      contentStyle={styles.txCard}
                    >
                      <View style={styles.txCardLeft}>
                        <View style={[styles.txIconCircle, { backgroundColor: getTxIconBg(tx) }]}>
                          {getTxIcon(tx)}
                        </View>
                        <View style={styles.txTextCol}>
                          <Text style={styles.txTitle} numberOfLines={1}>{tx.note}</Text>
                          <View style={styles.txMetaRow}>
                            <View style={styles.categoryBadge}>
                              <Text style={styles.categoryBadgeText}>
                                {tx.categoryName.toUpperCase()}
                              </Text>
                            </View>
                            <Text style={styles.txSubtext}>{formatTxTime(tx.date)}</Text>
                          </View>
                        </View>
                      </View>
                      <View style={styles.txCardRight}>
                        <Text
                          style={[
                            styles.txAmount,
                            tx.type === 'expense' ? { color: colors.primary } : { color: colors.onSurface },
                          ]}
                        >
                          {tx.type === 'expense' ? '-' : '+'}
                          {formatIDR(tx.amount)}
                        </Text>
                        <Pressable
                          style={({ pressed }) => [styles.deleteBtn, pressed && styles.deleteBtnPressed]}
                          onPress={() => handleDelete(tx)}
                        >
                          <Trash2 size={14} color={colors.secondary} strokeWidth={2.5} />
                        </Pressable>
                      </View>
                    </BrutalCard>
                  </Animated.View>
                ))}
              </Animated.View>
            ))}
          </View>
        )}

        {/* Manga Comic Footer Shoutout */}
        <Animated.View
          entering={FadeInDown.delay(280 + grouped.length * 60).duration(450)}
        >
          <BrutalCard
            shadowOffset={3}
            borderRadius={radii.xl}
            backgroundColor={colors.surfaceContainerHigh}
            style={styles.footerShoutoutMargin}
            contentStyle={styles.footerShoutoutContent}
          >
            <Text style={styles.footerShoutoutTitle}>HEMAT ITU JUARA!</Text>
            <Text style={styles.footerShoutoutBody}>
              Tekan lama atau tombol hapus pada transaksi untuk membatalkannya.
            </Text>
          </BrutalCard>
        </Animated.View>
      </ScrollView>

      {/* Custom Neo-Brutalist Manga Calendar Modal (Mode Rentang Tanggal) */}
      <MangaCalendarModal
        visible={isCalendarOpen}
        mode="range"
        initialRange={dateRange}
        onSelectRange={(start, end) => {
          setDateRange({ start, end });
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
  scrollArea: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.marginMobile,
    paddingTop: 12,
    paddingBottom: 110,
  },
  activeFilterBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surfaceContainerHigh,
    borderWidth: borders.medium,
    borderColor: colors.borderBlack,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radii.default,
    marginBottom: spacing.sm,
    shadowColor: colors.inkBlack,
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 2,
  },
  activeFilterLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  activeFilterText: {
    ...typography.bodySm,
    color: colors.onSurface,
    fontWeight: '800',
    fontSize: 11,
  },
  resetFilterBtn: {
    backgroundColor: colors.primary,
    borderWidth: 1.5,
    borderColor: colors.borderBlack,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radii.sm,
    shadowColor: colors.inkBlack,
    shadowOffset: { width: 1, height: 1 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 1,
  },
  resetFilterBtnText: {
    ...typography.labelBadge,
    color: colors.onPrimary,
    fontWeight: '900',
    fontSize: 11,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  titleWithBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  titleText: {
    ...typography.headlineLg,
    color: colors.onSurface,
    textTransform: 'uppercase',
  },
  rekapBadge: {
    backgroundColor: colors.primary,
    borderWidth: 2,
    borderColor: colors.borderBlack,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radii.sm,
    transform: [{ rotate: '-6deg' }],
    shadowColor: colors.inkBlack,
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 2,
  },
  rekapText: {
    ...typography.headlineSm,
    fontSize: 13,
    color: colors.onPrimary,
    fontWeight: '900',
  },
  searchBtn: {
    width: 40,
    height: 40,
    borderRadius: radii.full,
    backgroundColor: colors.surfaceContainerLowest,
    borderWidth: borders.keyline,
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
  filterPillsRow: {
    flexDirection: 'row',
    gap: 8,
    paddingBottom: spacing.sm,
    marginBottom: spacing.sm,
  },
  filterPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: radii.full,
    borderWidth: borders.medium,
    borderColor: colors.borderBlack,
    shadowColor: colors.inkBlack,
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 2,
  },
  filterPillActive: {
    backgroundColor: colors.inkBlack,
  },
  filterPillInactive: {
    backgroundColor: colors.surfaceContainerLowest,
  },
  filterPillText: {
    ...typography.headlineSm,
    fontSize: 13,
    textTransform: 'uppercase',
  },
  filterPillTextActive: {
    color: colors.canvas,
    fontWeight: '800',
  },
  filterPillTextInactive: {
    color: colors.onSurface,
    fontWeight: '700',
  },
  heroBannerMargin: {
    marginBottom: spacing.lg,
  },
  heroBannerContent: {
    padding: spacing.md,
    gap: 8,
    overflow: 'hidden',
  },
  bannerHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  bannerHeaderLabel: {
    ...typography.labelBadge,
    color: colors.secondary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  transaksiCountBadge: {
    backgroundColor: colors.primaryFixed,
    borderWidth: 1.5,
    borderColor: colors.borderBlack,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radii.sm,
    transform: [{ rotate: '2deg' }],
    shadowColor: colors.inkBlack,
    shadowOffset: { width: 1.5, height: 1.5 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 1,
  },
  transaksiCountText: {
    ...typography.labelBadge,
    color: colors.onPrimaryFixed,
    fontWeight: '800',
  },
  bannerAmountRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  bannerAmountText: {
    ...typography.displayHeroMobile,
    color: colors.onSurface,
    fontWeight: '900',
  },
  bannerProgressSection: {
    marginTop: 4,
    gap: 4,
  },
  bannerProgressMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  metaLeft: {
    ...typography.labelCaption,
    color: colors.secondary,
  },
  emptyContent: {
    padding: spacing.xl,
    alignItems: 'center',
    gap: 8,
  },
  emptyTitle: {
    ...typography.headlineMd,
    color: colors.onSurface,
    textTransform: 'uppercase',
    textAlign: 'center',
  },
  emptyBody: {
    ...typography.bodySm,
    color: colors.secondary,
    textAlign: 'center',
  },
  groupsStack: {
    gap: spacing.lg,
  },
  groupContainer: {
    gap: 10,
  },
  groupRibbonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  groupRibbonBadge: {
    backgroundColor: colors.surfaceContainerHighest,
    borderWidth: borders.medium,
    borderColor: colors.borderBlack,
    paddingHorizontal: 10,
    paddingVertical: 2,
    borderRadius: radii.sm,
    shadowColor: colors.inkBlack,
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 2,
  },
  groupRibbonText: {
    ...typography.headlineSm,
    fontSize: 12,
    color: colors.onSurface,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  groupDividerLine: {
    flex: 1,
    height: 2,
    backgroundColor: colors.surfaceVariant,
  },
  groupCountText: {
    ...typography.labelBadge,
    color: colors.secondary,
    textTransform: 'uppercase',
  },
  txCard: {
    padding: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  txCardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  txIconCircle: {
    width: 44,
    height: 44,
    borderRadius: radii.full,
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
  txTextCol: {
    flex: 1,
  },
  txTitle: {
    ...typography.headlineSm,
    fontSize: 15,
    color: colors.onSurface,
  },
  txMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  categoryBadge: {
    backgroundColor: colors.surfaceContainerHigh,
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: radii.sm,
  },
  categoryBadgeText: {
    ...typography.labelBadge,
    fontSize: 9,
    color: colors.onSurface,
    fontWeight: '800',
  },
  txSubtext: {
    ...typography.bodySm,
    fontSize: 12,
    color: colors.secondary,
  },
  txCardRight: {
    alignItems: 'flex-end',
    gap: 4,
  },
  txAmount: {
    ...typography.headlineSm,
    color: colors.onSurface,
    fontWeight: '900',
  },
  deleteBtn: {
    padding: 4,
    borderRadius: radii.sm,
    backgroundColor: colors.surfaceVariant,
  },
  deleteBtnPressed: {
    transform: [{ scale: 0.9 }],
  },
  footerShoutoutMargin: {
    marginTop: spacing.xl,
    marginBottom: spacing.md,
  },
  footerShoutoutContent: {
    padding: spacing.md,
    alignItems: 'center',
    gap: 6,
  },
  footerShoutoutTitle: {
    ...typography.headlineMd,
    color: colors.onSurface,
    textTransform: 'uppercase',
  },
  footerShoutoutBody: {
    ...typography.bodySm,
    color: colors.onSurfaceVariant,
    textAlign: 'center',
  },
});

export default HistoryScreen;
