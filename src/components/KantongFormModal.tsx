import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  Pressable,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import {
  X,
  Utensils,
  Train,
  Coffee,
  Zap,
  Gamepad2,
  ShoppingBag,
  Car,
  IceCream,
  Receipt,
  Wallet,
  Trash2,
  Sparkles,
  Check,
} from 'lucide-react-native';
import { colors, borders, typography, radii, spacing } from '../theme/brutalist';
import { BrutalButton, ComicProgressBar } from './brutalist';
import type { KantongItem } from '../types';
import { formatIDR, formatIDRCompact, getRemainingPercent, getProgressFill } from '../utils/finance';

export interface KantongFormModalProps {
  visible: boolean;
  initialKantong?: KantongItem | null;
  onClose: () => void;
  onSave: (kantong: Omit<KantongItem, 'id' | 'spent'>) => void;
  onUpdate: (id: string, updates: Partial<KantongItem>) => void;
  onDelete?: (id: string) => void;
}

const AVAILABLE_ICONS = [
  { name: 'Utensils', label: 'Makan' },
  { name: 'Train', label: 'Transport' },
  { name: 'Coffee', label: 'Jajan' },
  { name: 'Zap', label: 'Tagihan' },
  { name: 'Gamepad2', label: 'Hiburan' },
  { name: 'ShoppingBag', label: 'Belanja' },
  { name: 'Car', label: 'Kendaraan' },
  { name: 'IceCream', label: 'Snack' },
  { name: 'Receipt', label: 'Cicilan' },
  { name: 'Wallet', label: 'Lainnya' },
];

function renderPocketIcon(iconName: string, color: string, size = 20) {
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
    default: return <Wallet size={size} color={color} strokeWidth={sw} />;
  }
}

const QUICK_BUDGETS = [
  { label: '+100rb', value: 100000 },
  { label: '+250rb', value: 250000 },
  { label: '+500rb', value: 500000 },
  { label: '+1jt', value: 1000000 },
];

export const KantongFormModal: React.FC<KantongFormModalProps> = ({
  visible,
  initialKantong,
  onClose,
  onSave,
  onUpdate,
  onDelete,
}) => {
  const isEdit = Boolean(initialKantong);

  const [name, setName] = useState('');
  const [rawBudget, setRawBudget] = useState('500000');
  const [selectedIcon, setSelectedIcon] = useState('Utensils');

  useEffect(() => {
    if (initialKantong) {
      setName(initialKantong.name);
      setRawBudget(String(initialKantong.budget));
      setSelectedIcon(initialKantong.iconName || 'Utensils');
    } else {
      setName('');
      setRawBudget('500000');
      setSelectedIcon('Utensils');
    }
  }, [initialKantong, visible]);

  const handleBudgetChange = (text: string) => {
    const clean = text.replace(/[^0-9]/g, '');
    setRawBudget(clean);
  };

  const handleQuickAdd = (val: number) => {
    const current = parseInt(rawBudget, 10) || 0;
    setRawBudget(String(current + val));
  };

  const handleSave = () => {
    const trimmedName = name.trim().slice(0, 30);
    if (!trimmedName) {
      Alert.alert('Perhatian', 'Nama kantong tidak boleh kosong!');
      return;
    }

    const budgetNum = parseInt(rawBudget, 10);
    if (isNaN(budgetNum) || budgetNum <= 0) {
      Alert.alert('Perhatian', 'Budget harus lebih dari Rp 0!');
      return;
    }
    if (budgetNum > 100_000_000_000) {
      Alert.alert('Perhatian', 'Budget melebihi batas maksimal (Rp 100 Miliar)!');
      return;
    }

    if (isEdit && initialKantong) {
      onUpdate(initialKantong.id, {
        name: trimmedName,
        budget: budgetNum,
        iconName: selectedIcon,
      });
    } else {
      onSave({
        name: trimmedName,
        budget: budgetNum,
        iconName: selectedIcon,
      });
    }

    onClose();
  };

  const handleDelete = () => {
    if (!initialKantong || !onDelete) return;

    Alert.alert(
      'Hapus Kantong',
      `Apakah kamu yakin ingin menghapus kantong "${initialKantong.name}"?`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: () => {
            onDelete(initialKantong.id);
            onClose();
          },
        },
      ],
    );
  };

  const currentBudget = parseInt(rawBudget, 10) || 0;
  const currentSpent = initialKantong ? initialKantong.spent : 0;
  const remaining = Math.max(0, currentBudget - currentSpent);
  const remainPct = currentBudget > 0 ? getRemainingPercent(currentBudget, currentSpent) : 0;
  const fill = getProgressFill(remainPct);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.modalBackdrop}
      >
        <View style={styles.modalCardShadow}>
          <View style={styles.modalCard}>
            {/* Header */}
            <View style={styles.modalHeaderRow}>
              <View style={styles.titleBadgeContainer}>
                <View style={styles.comicTitleBadge}>
                  <Text style={styles.comicTitleText}>
                    {isEdit ? 'EDIT KANTONG' : 'TAMBAH KANTONG'}
                  </Text>
                </View>
                <View style={styles.shoutBadge}>
                  <Text style={styles.shoutBadgeText}>
                    {isEdit ? 'UBAH!' : 'BARU!'}
                  </Text>
                </View>
              </View>

              <Pressable
                style={({ pressed }) => [styles.closeBtn, pressed && styles.btnPressed]}
                onPress={onClose}
              >
                <X size={20} color={colors.onSurface} strokeWidth={3} />
              </Pressable>
            </View>

            <ScrollView
              style={styles.modalScrollView}
              contentContainerStyle={styles.modalScrollContent}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              {/* If edit mode: show current stats strip */}
              {isEdit && initialKantong && (
                <View style={styles.statsStrip}>
                  <View style={styles.statsHeaderRow}>
                    <Text style={styles.statsLabel}>REAL-TIME TRACKING</Text>
                    <Text style={styles.statsPctText}>{remainPct}% Tersisa</Text>
                  </View>
                  <View style={styles.statsFiguresRow}>
                    <View>
                      <Text style={styles.statsSub}>Terpakai</Text>
                      <Text style={styles.statsAmountSpent}>{formatIDR(currentSpent)}</Text>
                    </View>
                    <View style={styles.statsFigureRight}>
                      <Text style={styles.statsSub}>Sisa Budget</Text>
                      <Text style={styles.statsAmountRemaining}>{formatIDR(remaining)}</Text>
                    </View>
                  </View>
                  <View style={styles.statsProgressWrap}>
                    <ComicProgressBar progress={remainPct} fill={fill} height={10} borderRadius={2} borderWidth={1.5} />
                  </View>
                </View>
              )}

              {/* Field 1: Nama Kantong */}
              <View style={styles.fieldSection}>
                <View style={styles.fieldHeaderRow}>
                  <View style={styles.squareMarker} />
                  <Text style={styles.fieldLabel}>NAMA KANTONG</Text>
                </View>
                <View style={styles.inputWrap}>
                  <TextInput
                    style={styles.textInput}
                    value={name}
                    onChangeText={setName}
                    placeholder="Contoh: Makan Siang, Skincare, Ngopi..."
                    placeholderTextColor={colors.secondaryFixedDim}
                    autoCapitalize="words"
                    returnKeyType="done"
                    maxLength={30}
                  />
                </View>
              </View>

              {/* Field 2: Alokasi Budget */}
              <View style={styles.fieldSection}>
                <View style={styles.fieldHeaderRow}>
                  <View style={styles.squareMarker} />
                  <Text style={styles.fieldLabel}>ALOKASI BUDGET BULANAN</Text>
                </View>
                <View style={styles.inputWrap}>
                  <Text style={styles.rpTag}>Rp</Text>
                  <TextInput
                    style={[styles.textInput, styles.budgetInput]}
                    value={formatIDRCompact(currentBudget)}
                    onChangeText={handleBudgetChange}
                    keyboardType="numeric"
                    returnKeyType="done"
                  />
                </View>

                {/* Quick Add Pill Buttons */}
                <View style={styles.quickBudgetsRow}>
                  {QUICK_BUDGETS.map((qb) => (
                    <Pressable
                      key={qb.label}
                      style={({ pressed }) => [
                        styles.quickBudgetBtn,
                        pressed && styles.btnPressed,
                      ]}
                      onPress={() => handleQuickAdd(qb.value)}
                    >
                      <Text style={styles.quickBudgetText}>{qb.label}</Text>
                    </Pressable>
                  ))}
                </View>
              </View>

              {/* Field 3: Pilih Ikon */}
              <View style={styles.fieldSection}>
                <View style={styles.fieldHeaderRow}>
                  <View style={styles.squareMarker} />
                  <Text style={styles.fieldLabel}>PILIH IKON KANTONG</Text>
                </View>

                <View style={styles.iconsGrid}>
                  {AVAILABLE_ICONS.map((item) => {
                    const isSelected = selectedIcon === item.name;
                    return (
                      <Pressable
                        key={item.name}
                        style={({ pressed }) => [
                          styles.iconChoiceBtn,
                          isSelected && styles.iconChoiceBtnSelected,
                          pressed && styles.btnPressed,
                        ]}
                        onPress={() => setSelectedIcon(item.name)}
                      >
                        {isSelected && (
                          <View style={styles.checkBadge}>
                            <Check size={10} color={colors.primary} strokeWidth={3} />
                          </View>
                        )}
                        {renderPocketIcon(
                          item.name,
                          isSelected ? colors.onPrimary : colors.onSurface,
                          22,
                        )}
                        <Text
                          style={[
                            styles.iconLabel,
                            isSelected && styles.iconLabelSelected,
                          ]}
                          numberOfLines={1}
                        >
                          {item.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              {/* Buttons Stack */}
              <View style={styles.actionsStack}>
                <BrutalButton
                  title={isEdit ? 'UPDATE KANTONG' : 'SIMPAN KANTONG'}
                  soundEffect="ドン!"
                  variant="primary"
                  size="lg"
                  onPress={handleSave}
                  shadowOffset={3}
                  style={styles.saveBtn}
                />

                {isEdit && onDelete && (
                  <Pressable
                    style={({ pressed }) => [
                      styles.deleteBtn,
                      pressed && styles.btnPressed,
                    ]}
                    onPress={handleDelete}
                  >
                    <Trash2 size={16} color={colors.primary} strokeWidth={2.5} />
                    <Text style={styles.deleteBtnText}>HAPUS KANTONG INI</Text>
                  </Pressable>
                )}
              </View>
            </ScrollView>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.md,
  },
  modalCardShadow: {
    width: '100%',
    maxHeight: '90%',
    backgroundColor: colors.inkBlack,
    borderRadius: radii.lg,
  },
  modalCard: {
    backgroundColor: colors.surfaceContainerLowest,
    borderWidth: borders.keyline,
    borderColor: colors.borderBlack,
    borderRadius: radii.lg,
    overflow: 'hidden',
    transform: [{ translateX: -4 }, { translateY: -4 }],
  },
  modalHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
    borderBottomWidth: borders.medium,
    borderBottomColor: colors.borderBlack,
    backgroundColor: colors.surfaceContainer,
  },
  titleBadgeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  comicTitleBadge: {
    backgroundColor: colors.surfaceContainerLowest,
    borderWidth: borders.medium,
    borderColor: colors.borderBlack,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  comicTitleText: {
    ...typography.headlineSm,
    color: colors.onSurface,
    textTransform: 'uppercase',
  },
  shoutBadge: {
    backgroundColor: colors.primary,
    borderWidth: 1.5,
    borderColor: colors.borderBlack,
    paddingHorizontal: 6,
    paddingVertical: 2,
    transform: [{ rotate: '4deg' }],
  },
  shoutBadgeText: {
    ...typography.labelBadge,
    color: colors.onPrimary,
    fontWeight: '900',
  },
  closeBtn: {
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
    transform: [{ translateX: 1.5 }, { translateY: 1.5 }],
  },
  modalScrollView: {
    maxHeight: 520,
  },
  modalScrollContent: {
    padding: spacing.md,
    gap: spacing.md,
  },
  statsStrip: {
    backgroundColor: colors.surfaceContainer,
    borderWidth: borders.medium,
    borderColor: colors.borderBlack,
    padding: spacing.sm + 2,
    gap: 6,
  },
  statsHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statsLabel: {
    ...typography.labelBadge,
    color: colors.secondary,
    letterSpacing: 0.8,
  },
  statsPctText: {
    ...typography.labelBadge,
    color: colors.primary,
    fontWeight: '900',
  },
  statsFiguresRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statsSub: {
    ...typography.labelCaption,
    color: colors.secondary,
  },
  statsAmountSpent: {
    ...typography.bodyMd,
    color: colors.onSurface,
    fontWeight: '800',
  },
  statsFigureRight: {
    alignItems: 'flex-end',
  },
  statsAmountRemaining: {
    ...typography.headlineSm,
    fontSize: 15,
    color: colors.primary,
    fontWeight: '900',
  },
  statsProgressWrap: {
    marginTop: 4,
  },
  fieldSection: {
    gap: 6,
  },
  fieldHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  squareMarker: {
    width: 8,
    height: 8,
    backgroundColor: colors.primary,
  },
  fieldLabel: {
    ...typography.labelBadge,
    color: colors.onSurface,
    letterSpacing: 0.8,
  },
  inputWrap: {
    position: 'relative',
    flexDirection: 'row',
    alignItems: 'center',
  },
  textInput: {
    width: '100%',
    backgroundColor: colors.surface,
    borderWidth: borders.medium,
    borderColor: colors.borderBlack,
    paddingHorizontal: 12,
    paddingVertical: 10,
    ...typography.bodyMd,
    color: colors.onSurface,
    fontWeight: '700',
  },
  budgetInput: {
    paddingLeft: 38,
    ...typography.headlineSm,
    color: colors.onSurface,
  },
  rpTag: {
    position: 'absolute',
    left: 12,
    ...typography.headlineSm,
    color: colors.primary,
    fontWeight: '900',
    zIndex: 10,
  },
  quickBudgetsRow: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 6,
  },
  quickBudgetBtn: {
    flex: 1,
    backgroundColor: colors.surfaceContainer,
    borderWidth: 1.5,
    borderColor: colors.borderBlack,
    paddingVertical: 6,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.inkBlack,
    shadowOffset: { width: 1.5, height: 1.5 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 1,
  },
  quickBudgetText: {
    ...typography.labelBadge,
    fontSize: 10,
    color: colors.onSurface,
    fontWeight: '800',
  },
  iconsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  iconChoiceBtn: {
    width: '18%',
    aspectRatio: 1,
    backgroundColor: colors.surfaceContainerLowest,
    borderWidth: borders.medium,
    borderColor: colors.borderBlack,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    position: 'relative',
    shadowColor: colors.inkBlack,
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 2,
  },
  iconChoiceBtnSelected: {
    backgroundColor: colors.primary,
  },
  checkBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    width: 14,
    height: 14,
    borderRadius: radii.full,
    backgroundColor: colors.surfaceContainerLowest,
    borderWidth: 1.5,
    borderColor: colors.borderBlack,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  iconLabel: {
    fontSize: 8,
    fontWeight: '800',
    color: colors.onSurface,
    textTransform: 'uppercase',
  },
  iconLabelSelected: {
    color: colors.onPrimary,
  },
  actionsStack: {
    gap: 10,
    marginTop: 6,
    paddingBottom: 4,
  },
  saveBtn: {
    width: '100%',
  },
  deleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    backgroundColor: colors.surfaceVariant,
    borderWidth: borders.medium,
    borderColor: colors.borderBlack,
    shadowColor: colors.inkBlack,
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 2,
  },
  deleteBtnText: {
    ...typography.labelBadge,
    color: colors.primary,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
});

export default KantongFormModal;
