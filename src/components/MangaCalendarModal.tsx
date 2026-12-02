// ============================================================
// RexCash — Neo-Brutalist Manga Comic Custom Calendar Modal
// ============================================================
import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  Pressable,
} from 'react-native';
import {
  ChevronLeft,
  ChevronRight,
  X,
  Calendar as CalendarIcon,
  Check,
  RotateCcw,
} from 'lucide-react-native';
import { colors, borders, typography, radii, spacing } from '../theme/brutalist';
import { BrutalButton } from './brutalist/BrutalButton';

export interface MangaCalendarModalProps {
  visible: boolean;
  mode?: 'single' | 'range';
  initialDate?: string; // 'YYYY-MM-DD'
  initialRange?: { start: string; end: string } | null;
  onSelectDate?: (date: string) => void;
  onSelectRange?: (start: string, end: string) => void;
  onClose: () => void;
  title?: string;
}

const MONTH_NAMES_ID = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

const DAY_NAMES_ID = ['MIN', 'SEN', 'SEL', 'RAB', 'KAM', 'JUM', 'SAB'];

/** Format date string 'YYYY-MM-DD' */
function toDateStr(year: number, month: number, day: number): string {
  const m = String(month + 1).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${year}-${m}-${d}`;
}

/** Format short Indonesian date '24 Nov 2026' */
export function formatShortDateID(dateStr: string): string {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-').map(Number);
  const mNames = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  return `${d} ${mNames[(m || 1) - 1]} ${y}`;
}

export const MangaCalendarModal: React.FC<MangaCalendarModalProps> = ({
  visible,
  mode = 'single',
  initialDate,
  initialRange,
  onSelectDate,
  onSelectRange,
  onClose,
  title,
}) => {
  const today = useMemo(() => new Date(), []);
  const todayStr = useMemo(
    () => toDateStr(today.getFullYear(), today.getMonth(), today.getDate()),
    [today],
  );

  const [currentYear, setCurrentYear] = useState(today.getFullYear());
  const [currentMonth, setCurrentMonth] = useState(today.getMonth());

  // Selected date for 'single' mode
  const [singleDate, setSingleDate] = useState<string>(initialDate || todayStr);

  // Selected range for 'range' mode
  const [rangeStart, setRangeStart] = useState<string | null>(initialRange?.start || null);
  const [rangeEnd, setRangeEnd] = useState<string | null>(initialRange?.end || null);

  // Sync state whenever modal opens
  useEffect(() => {
    if (visible) {
      if (mode === 'single') {
        const target = initialDate || todayStr;
        setSingleDate(target);
        const [y, m] = target.split('-').map(Number);
        if (y && m) {
          setCurrentYear(y);
          setCurrentMonth(m - 1);
        }
      } else {
        const start = initialRange?.start || null;
        const end = initialRange?.end || null;
        setRangeStart(start);
        setRangeEnd(end);
        if (start) {
          const [y, m] = start.split('-').map(Number);
          if (y && m) {
            setCurrentYear(y);
            setCurrentMonth(m - 1);
          }
        }
      }
    }
  }, [visible, mode, initialDate, initialRange, todayStr]);

  // Navigate months
  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear((y) => y - 1);
    } else {
      setCurrentMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear((y) => y + 1);
    } else {
      setCurrentMonth((m) => m + 1);
    }
  };

  // Build matrix of days
  const calendarDays = useMemo(() => {
    const daysInCurrentMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const firstDayOfWeek = new Date(currentYear, currentMonth, 1).getDay(); // 0 = Sunday
    const daysInPrevMonth = new Date(currentYear, currentMonth, 0).getDate();

    const cells: {
      day: number;
      dateStr: string;
      isCurrentMonth: boolean;
      isToday: boolean;
    }[] = [];

    // Leading empty/prev-month days
    for (let i = firstDayOfWeek - 1; i >= 0; i--) {
      const day = daysInPrevMonth - i;
      const prevM = currentMonth === 0 ? 11 : currentMonth - 1;
      const prevY = currentMonth === 0 ? currentYear - 1 : currentYear;
      cells.push({
        day,
        dateStr: toDateStr(prevY, prevM, day),
        isCurrentMonth: false,
        isToday: false,
      });
    }

    // Current month days
    for (let day = 1; day <= daysInCurrentMonth; day++) {
      const dStr = toDateStr(currentYear, currentMonth, day);
      cells.push({
        day,
        dateStr: dStr,
        isCurrentMonth: true,
        isToday: dStr === todayStr,
      });
    }

    // Trailing next-month days to fill grid to multiple of 7
    const remaining = (7 - (cells.length % 7)) % 7;
    for (let day = 1; day <= remaining; day++) {
      const nextM = currentMonth === 11 ? 0 : currentMonth + 1;
      const nextY = currentMonth === 11 ? currentYear + 1 : currentYear;
      cells.push({
        day,
        dateStr: toDateStr(nextY, nextM, day),
        isCurrentMonth: false,
        isToday: false,
      });
    }

    return cells;
  }, [currentYear, currentMonth, todayStr]);

  const handleDateClick = (dateStr: string) => {
    if (mode === 'single') {
      setSingleDate(dateStr);
    } else {
      // Range mode selection logic
      if (!rangeStart || (rangeStart && rangeEnd)) {
        // Start new range selection
        setRangeStart(dateStr);
        setRangeEnd(null);
      } else if (rangeStart && !rangeEnd) {
        if (dateStr < rangeStart) {
          // If clicked date is earlier than start, swap or make it new start
          setRangeStart(dateStr);
          setRangeEnd(rangeStart);
        } else {
          setRangeEnd(dateStr);
        }
      }
    }
  };

  const handleConfirm = () => {
    if (mode === 'single') {
      if (onSelectDate) onSelectDate(singleDate);
      onClose();
    } else {
      if (rangeStart) {
        const finalEnd = rangeEnd || rangeStart;
        if (onSelectRange) onSelectRange(rangeStart, finalEnd);
        onClose();
      }
    }
  };

  const handleResetRange = () => {
    setRangeStart(null);
    setRangeEnd(null);
  };

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.calendarCard}>
          {/* Top Manga Header Bar */}
          <View style={styles.headerBar}>
            <View style={styles.headerLeft}>
              <View style={styles.calendarBadge}>
                <CalendarIcon size={14} color={colors.onPrimary} strokeWidth={2.5} />
                <Text style={styles.calendarBadgeText}>
                  {title || (mode === 'single' ? 'PILIH TANGGAL' : 'RENTANG TANGGAL')}
                </Text>
              </View>
            </View>
            <Pressable
              style={({ pressed }) => [styles.closeBtn, pressed && styles.closeBtnPressed]}
              onPress={onClose}
            >
              <X size={18} color={colors.inkBlack} strokeWidth={2.5} />
            </Pressable>
          </View>

          {/* Month / Year Navigator Row (Red Neo-Brutalist Block) */}
          <View style={styles.monthNavRow}>
            <Pressable
              style={({ pressed }) => [styles.navArrowBtn, pressed && styles.navArrowPressed]}
              onPress={handlePrevMonth}
            >
              <ChevronLeft size={20} color={colors.onPrimary} strokeWidth={3} />
            </Pressable>

            <View style={styles.monthTitleWrapper}>
              <Text style={styles.monthTitleText}>
                {MONTH_NAMES_ID[currentMonth].toUpperCase()} {currentYear}
              </Text>
            </View>

            <Pressable
              style={({ pressed }) => [styles.navArrowBtn, pressed && styles.navArrowPressed]}
              onPress={handleNextMonth}
            >
              <ChevronRight size={20} color={colors.onPrimary} strokeWidth={3} />
            </Pressable>
          </View>

          {/* Days of Week Header (MIN - SAB) */}
          <View style={styles.weekHeaderRow}>
            {DAY_NAMES_ID.map((dayName, idx) => (
              <View key={dayName} style={styles.dayNameCell}>
                <Text
                  style={[
                    styles.dayNameText,
                    idx === 0 && styles.sundayText,
                  ]}
                >
                  {dayName}
                </Text>
              </View>
            ))}
          </View>

          {/* Calendar Days 7-Col Grid */}
          <View style={styles.gridContainer}>
            {calendarDays.map((item, idx) => {
              const isSingleSelected = mode === 'single' && item.dateStr === singleDate;
              const isRangeStart = mode === 'range' && item.dateStr === rangeStart;
              const isRangeEnd = mode === 'range' && item.dateStr === rangeEnd;
              const isInRange =
                mode === 'range' &&
                rangeStart &&
                rangeEnd &&
                item.dateStr > rangeStart &&
                item.dateStr < rangeEnd;

              const isPrimarySelected = isSingleSelected || isRangeStart || isRangeEnd;

              return (
                <Pressable
                  key={idx}
                  style={({ pressed }) => [
                    styles.dayCell,
                    !item.isCurrentMonth && styles.dayCellDimmed,
                    isInRange && styles.dayCellInRange,
                    isPrimarySelected && styles.dayCellSelected,
                    pressed && styles.dayCellPressed,
                  ]}
                  onPress={() => handleDateClick(item.dateStr)}
                >
                  <Text
                    style={[
                      styles.dayText,
                      !item.isCurrentMonth && styles.dayTextDimmed,
                      isInRange && styles.dayTextInRange,
                      isPrimarySelected && styles.dayTextSelected,
                    ]}
                  >
                    {item.day}
                  </Text>

                  {/* Today dot indicator */}
                  {item.isToday && !isPrimarySelected && (
                    <View style={styles.todayIndicatorDot} />
                  )}
                </Pressable>
              );
            })}
          </View>

          {/* Summary Callout Banner */}
          <View style={styles.summaryCallout}>
            {mode === 'single' ? (
              <View style={styles.selectedSummaryRow}>
                <Text style={styles.summaryLabel}>TANGGAL DIPILIH:</Text>
                <Text style={styles.summaryValueText}>{formatShortDateID(singleDate)}</Text>
              </View>
            ) : (
              <View style={styles.selectedSummaryRow}>
                <Text style={styles.summaryLabel}>RENTANG:</Text>
                <Text style={styles.summaryValueText}>
                  {rangeStart ? formatShortDateID(rangeStart) : '...'} s/d{' '}
                  {rangeEnd ? formatShortDateID(rangeEnd) : (rangeStart ? 'Pilih akhir...' : '...')}
                </Text>
              </View>
            )}
          </View>

          {/* Action Row */}
          <View style={styles.actionRow}>
            {mode === 'range' && (
              <Pressable style={styles.resetBtn} onPress={handleResetRange}>
                <RotateCcw size={14} color={colors.inkBlack} strokeWidth={2.5} />
                <Text style={styles.resetBtnText}>RESET</Text>
              </Pressable>
            )}

            <View style={styles.confirmBtnWrap}>
              <BrutalButton
                title={mode === 'single' ? 'PILIH TANGGAL' : 'TERAPKAN RENTANG'}
                variant="primary"
                size="md"
                icon={<Check size={18} color={colors.onPrimary} strokeWidth={2.8} />}
                onPress={handleConfirm}
                shadowOffset={3}
              />
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.md,
  },
  calendarCard: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: colors.surfaceContainerLowest,
    borderWidth: 2.5,
    borderColor: colors.borderBlack,
    borderRadius: radii.md,
    padding: spacing.md,
    shadowColor: colors.inkBlack,
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 6,
  },
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  calendarBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.primary,
    borderWidth: 1.5,
    borderColor: colors.borderBlack,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radii.sm,
    transform: [{ rotate: '-1deg' }],
    shadowColor: colors.inkBlack,
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 2,
  },
  calendarBadgeText: {
    ...typography.labelBadge,
    fontSize: 11,
    fontWeight: '900',
    color: colors.onPrimary,
    letterSpacing: 0.8,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: radii.sm,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.borderBlack,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.inkBlack,
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 2,
  },
  closeBtnPressed: {
    transform: [{ translateX: 1 }, { translateY: 1 }],
    shadowOffset: { width: 1, height: 1 },
  },
  monthNavRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.primary,
    borderWidth: 2,
    borderColor: colors.borderBlack,
    borderRadius: radii.sm,
    paddingVertical: 6,
    paddingHorizontal: 8,
    marginVertical: 6,
    shadowColor: colors.inkBlack,
    shadowOffset: { width: 2.5, height: 2.5 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 3,
  },
  navArrowBtn: {
    width: 32,
    height: 32,
    backgroundColor: colors.inkBlack,
    borderRadius: radii.sm,
    borderWidth: 1.5,
    borderColor: colors.canvas,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navArrowPressed: {
    transform: [{ scale: 0.92 }],
  },
  monthTitleWrapper: {
    alignItems: 'center',
  },
  monthTitleText: {
    ...typography.headlineSm,
    fontSize: 14,
    fontWeight: '900',
    color: colors.onPrimary,
    letterSpacing: 0.5,
  },
  weekHeaderRow: {
    flexDirection: 'row',
    marginTop: 8,
    marginBottom: 4,
    borderBottomWidth: 1.5,
    borderBottomColor: colors.borderBlack,
    paddingBottom: 4,
  },
  dayNameCell: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayNameText: {
    ...typography.labelBadge,
    fontSize: 10,
    fontWeight: '900',
    color: colors.onSurface,
  },
  sundayText: {
    color: colors.primary,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginVertical: 4,
  },
  dayCell: {
    width: '14.28%',
    aspectRatio: 1.05,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 2,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: 'transparent',
    position: 'relative',
  },
  dayCellDimmed: {
    opacity: 0.35,
  },
  dayCellInRange: {
    backgroundColor: '#FFE8EA',
    borderColor: '#E63946',
    borderRadius: 2,
  },
  dayCellSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.borderBlack,
    borderWidth: 1.8,
    borderRadius: radii.sm,
    shadowColor: colors.inkBlack,
    shadowOffset: { width: 1.5, height: 1.5 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 2,
  },
  dayCellPressed: {
    transform: [{ scale: 0.9 }],
  },
  dayText: {
    ...typography.headlineSm,
    fontSize: 13,
    fontWeight: '800',
    color: colors.onSurface,
  },
  dayTextDimmed: {
    color: colors.secondary,
  },
  dayTextInRange: {
    color: colors.primary,
    fontWeight: '900',
  },
  dayTextSelected: {
    color: colors.onPrimary,
    fontWeight: '900',
  },
  todayIndicatorDot: {
    position: 'absolute',
    bottom: 2,
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.primary,
  },
  summaryCallout: {
    backgroundColor: colors.surfaceContainer,
    borderWidth: 1.5,
    borderColor: colors.borderBlack,
    borderRadius: radii.sm,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginTop: 8,
    marginBottom: 10,
  },
  selectedSummaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  summaryLabel: {
    ...typography.labelBadge,
    fontSize: 10,
    fontWeight: '900',
    color: colors.secondary,
  },
  summaryValueText: {
    ...typography.headlineSm,
    fontSize: 12,
    fontWeight: '900',
    color: colors.primary,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  resetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.borderBlack,
    paddingHorizontal: 10,
    paddingVertical: 10,
    borderRadius: radii.sm,
    shadowColor: colors.inkBlack,
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 2,
  },
  resetBtnText: {
    ...typography.labelBadge,
    fontSize: 11,
    fontWeight: '900',
    color: colors.inkBlack,
  },
  confirmBtnWrap: {
    flex: 1,
  },
});

export default MangaCalendarModal;
