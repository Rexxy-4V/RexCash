import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  Pressable,
  ScrollView,
} from 'react-native';
import {
  X,
  ChevronUp,
  ChevronDown,
  Check,
  SlidersHorizontal,
  Utensils,
  Train,
  Coffee,
  Zap,
  Gamepad2,
  Car,
  IceCream,
  Receipt,
  ShoppingBag,
  Wallet,
  RotateCcw,
} from 'lucide-react-native';
import { colors, borders, typography, radii, spacing } from '../theme/brutalist';
import { BrutalButton } from './brutalist/BrutalButton';
import type { KantongItem } from '../types';
import { formatIDR } from '../utils/finance';

export interface HomeKantongPref {
  id: string;
  visible: boolean;
}

export interface HomeKantongConfigModalProps {
  visible: boolean;
  onClose: () => void;
  kantongList: KantongItem[];
  configs: HomeKantongPref[];
  onSaveConfigs: (newConfigs: HomeKantongPref[]) => void;
}

/** Map lucide icon name to component */
function getCategoryIcon(iconName: string, color: string): React.ReactNode {
  const size = 18;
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

export const HomeKantongConfigModal: React.FC<HomeKantongConfigModalProps> = ({
  visible,
  onClose,
  kantongList,
  configs,
  onSaveConfigs,
}) => {
  const [localConfigs, setLocalConfigs] = useState<HomeKantongPref[]>([]);

  // Synchronize on modal open
  useEffect(() => {
    if (visible) {
      const existingMap = new Map(configs.map((c) => [c.id, c.visible]));
      const initial: HomeKantongPref[] = [];

      // Add items from existing configs
      for (const conf of configs) {
        if (kantongList.some((k) => k.id === conf.id)) {
          initial.push({ id: conf.id, visible: conf.visible });
        }
      }

      // Add any new kantong not yet in configs
      for (const k of kantongList) {
        if (!existingMap.has(k.id)) {
          initial.push({ id: k.id, visible: true });
        }
      }

      setLocalConfigs(initial);
    }
  }, [visible, configs, kantongList]);

  const kantongMap = new Map(kantongList.map((k) => [k.id, k]));

  const handleToggle = (id: string) => {
    setLocalConfigs((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, visible: !item.visible } : item,
      ),
    );
  };

  const handleMoveUp = (index: number) => {
    if (index <= 0) return;
    setLocalConfigs((prev) => {
      const updated = [...prev];
      const temp = updated[index];
      updated[index] = updated[index - 1];
      updated[index - 1] = temp;
      return updated;
    });
  };

  const handleMoveDown = (index: number) => {
    if (index >= localConfigs.length - 1) return;
    setLocalConfigs((prev) => {
      const updated = [...prev];
      const temp = updated[index];
      updated[index] = updated[index + 1];
      updated[index + 1] = temp;
      return updated;
    });
  };

  const handleSelectAll = () => {
    setLocalConfigs((prev) => prev.map((item) => ({ ...item, visible: true })));
  };

  const handleSave = () => {
    onSaveConfigs(localConfigs);
  };

  const visibleCount = localConfigs.filter((c) => c.visible).length;

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.modalCard}>
          {/* Header */}
          <View style={styles.headerRow}>
            <View style={styles.headerBadgeWrap}>
              <View style={styles.headerBadge}>
                <SlidersHorizontal size={14} color={colors.onPrimary} strokeWidth={2.5} />
                <Text style={styles.headerBadgeText}>ATUR KANTONG BERANDA</Text>
              </View>
            </View>
            <Pressable
              style={({ pressed }) => [styles.closeBtn, pressed && styles.closeBtnPressed]}
              onPress={onClose}
            >
              <X size={18} color={colors.inkBlack} strokeWidth={2.5} />
            </Pressable>
          </View>

          {/* Subtitle / Manga Callout */}
          <View style={styles.instructionBanner}>
            <Text style={styles.instructionText}>
              Centang kantong yang ingin ditampilkan di Beranda, lalu gunakan tombol ▲ / ▼ untuk menentukan urutan posisinya.
            </Text>
            <View style={styles.countBadge}>
              <Text style={styles.countBadgeText}>{visibleCount} / {localConfigs.length} TAMPIL</Text>
            </View>
          </View>

          {/* List of Pockets */}
          <ScrollView style={styles.scrollList} showsVerticalScrollIndicator={false}>
            {localConfigs.map((config, index) => {
              const kantong = kantongMap.get(config.id);
              if (!kantong) return null;
              const isFirst = index === 0;
              const isLast = index === localConfigs.length - 1;

              return (
                <View
                  key={config.id}
                  style={[
                    styles.itemRow,
                    !config.visible && styles.itemRowDisabled,
                  ]}
                >
                  {/* Left: Custom Neo-Brutalist Checkbox */}
                  <Pressable
                    style={styles.checkboxTouch}
                    onPress={() => handleToggle(config.id)}
                  >
                    <View
                      style={[
                        styles.checkboxBox,
                        config.visible && styles.checkboxBoxChecked,
                      ]}
                    >
                      {config.visible && (
                        <Check size={14} color={colors.onPrimary} strokeWidth={3} />
                      )}
                    </View>
                  </Pressable>

                  {/* Middle: Icon & Pocket Meta */}
                  <Pressable
                    style={styles.itemMeta}
                    onPress={() => handleToggle(config.id)}
                  >
                    <View style={[styles.iconWrap, !config.visible && styles.iconWrapDisabled]}>
                      {getCategoryIcon(
                        kantong.iconName,
                        config.visible ? colors.onSurface : colors.secondary,
                      )}
                    </View>
                    <View style={styles.metaCol}>
                      <Text
                        style={[
                          styles.itemName,
                          !config.visible && styles.itemNameDisabled,
                        ]}
                      >
                        {kantong.name}
                      </Text>
                      <Text style={styles.itemBudget}>
                        Budget: {formatIDR(kantong.budget)}
                      </Text>
                    </View>
                  </Pressable>

                  {/* Right: Up / Down Reorder Buttons */}
                  <View style={styles.reorderButtonsCol}>
                    <Pressable
                      style={[
                        styles.reorderBtn,
                        isFirst && styles.reorderBtnDisabled,
                      ]}
                      onPress={() => handleMoveUp(index)}
                      disabled={isFirst}
                    >
                      <ChevronUp
                        size={16}
                        color={isFirst ? '#AAAAAA' : colors.inkBlack}
                        strokeWidth={2.8}
                      />
                    </Pressable>
                    <Pressable
                      style={[
                        styles.reorderBtn,
                        isLast && styles.reorderBtnDisabled,
                      ]}
                      onPress={() => handleMoveDown(index)}
                      disabled={isLast}
                    >
                      <ChevronDown
                        size={16}
                        color={isLast ? '#AAAAAA' : colors.inkBlack}
                        strokeWidth={2.8}
                      />
                    </Pressable>
                  </View>
                </View>
              );
            })}
          </ScrollView>

          {/* Action Row */}
          <View style={styles.actionRow}>
            <Pressable style={styles.selectAllBtn} onPress={handleSelectAll}>
              <RotateCcw size={14} color={colors.inkBlack} strokeWidth={2.2} />
              <Text style={styles.selectAllText}>TAMPILKAN SEMUA</Text>
            </Pressable>

            <View style={styles.saveBtnWrap}>
              <BrutalButton
                title="SIMPAN URUTAN"
                variant="primary"
                size="md"
                onPress={handleSave}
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
  modalCard: {
    width: '100%',
    maxHeight: '80%',
    backgroundColor: colors.surfaceContainerLowest,
    borderWidth: borders.keyline,
    borderColor: colors.borderBlack,
    borderRadius: radii.md,
    padding: spacing.md,
    shadowColor: colors.inkBlack,
    shadowOffset: { width: 5, height: 5 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 8,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  headerBadgeWrap: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerBadge: {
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
  headerBadgeText: {
    ...typography.labelBadge,
    fontSize: 12,
    fontWeight: '900',
    color: colors.onPrimary,
    letterSpacing: 0.6,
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
  instructionBanner: {
    backgroundColor: colors.surfaceContainer,
    borderWidth: 1.5,
    borderColor: colors.borderBlack,
    borderRadius: radii.sm,
    padding: 10,
    marginVertical: 10,
    flexDirection: 'column',
    gap: 6,
  },
  instructionText: {
    ...typography.labelCaption,
    fontSize: 11,
    fontWeight: '700',
    color: colors.onSurface,
    lineHeight: 15,
  },
  countBadge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.secondaryContainer,
    borderWidth: 1,
    borderColor: colors.borderBlack,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: radii.sm,
  },
  countBadgeText: {
    ...typography.labelCaption,
    fontSize: 10,
    fontWeight: '900',
    color: colors.inkBlack,
  },
  scrollList: {
    marginVertical: 6,
    maxHeight: 280,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.borderBlack,
    borderRadius: radii.sm,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginBottom: 8,
    shadowColor: colors.inkBlack,
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 2,
  },
  itemRowDisabled: {
    backgroundColor: '#F0EFEA',
    opacity: 0.75,
  },
  checkboxTouch: {
    padding: 4,
    marginRight: 6,
  },
  checkboxBox: {
    width: 22,
    height: 22,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: colors.borderBlack,
    backgroundColor: colors.surfaceContainerLowest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxBoxChecked: {
    backgroundColor: colors.primary,
  },
  itemMeta: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconWrap: {
    width: 32,
    height: 32,
    borderRadius: radii.sm,
    backgroundColor: colors.surfaceContainerLowest,
    borderWidth: 1.5,
    borderColor: colors.borderBlack,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapDisabled: {
    backgroundColor: '#E5E3DC',
  },
  metaCol: {
    flex: 1,
  },
  itemName: {
    ...typography.headlineSm,
    fontSize: 14,
    fontWeight: '900',
    color: colors.onSurface,
  },
  itemNameDisabled: {
    color: colors.secondary,
    textDecorationLine: 'line-through',
  },
  itemBudget: {
    ...typography.labelCaption,
    fontSize: 10,
    fontWeight: '700',
    color: colors.secondary,
  },
  reorderButtonsCol: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginLeft: 8,
  },
  reorderBtn: {
    width: 28,
    height: 28,
    borderRadius: 4,
    backgroundColor: colors.surfaceContainerLowest,
    borderWidth: 1.5,
    borderColor: colors.borderBlack,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.inkBlack,
    shadowOffset: { width: 1.5, height: 1.5 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 1,
  },
  reorderBtnDisabled: {
    backgroundColor: '#EAE8E2',
    borderColor: '#CCCCCC',
    shadowOpacity: 0,
    elevation: 0,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1.5,
    borderTopColor: colors.borderBlack,
    gap: 10,
  },
  selectAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 8,
  },
  selectAllText: {
    ...typography.labelBadge,
    fontSize: 10,
    fontWeight: '900',
    color: colors.inkBlack,
    letterSpacing: 0.5,
  },
  saveBtnWrap: {
    flex: 1,
  },
});

export default HomeKantongConfigModal;
