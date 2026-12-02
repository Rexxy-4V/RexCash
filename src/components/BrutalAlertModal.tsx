import React from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  Pressable,
} from 'react-native';
import { AlertTriangle, Sparkles } from 'lucide-react-native';
import { colors, radii, spacing, typography } from '../theme/brutalist';
import { BrutalButton } from './brutalist/BrutalButton';
import { HalftoneDotPattern } from './brutalist/HalftonePattern';
import { useAppTheme } from '../context/AppContext';

export interface BrutalAlertAction {
  text: string;
  onPress?: () => void;
  style?: 'default' | 'cancel' | 'destructive';
}

export interface BrutalAlertOptions {
  title: string;
  message?: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm?: () => void;
  onCancel?: () => void;
  isDestructive?: boolean;
  /** Optional custom actions list for multi-button dialogs */
  actions?: BrutalAlertAction[];
}

export interface BrutalAlertModalProps extends BrutalAlertOptions {
  visible: boolean;
  onClose: () => void;
}

export const BrutalAlertModal: React.FC<BrutalAlertModalProps> = ({
  visible,
  title,
  message,
  confirmText = 'OK',
  cancelText,
  onConfirm,
  onCancel,
  isDestructive = false,
  actions,
  onClose,
}) => {
  const { colors: themeColors } = useAppTheme();

  const handleConfirm = () => {
    onClose();
    onConfirm?.();
  };

  const handleCancel = () => {
    onClose();
    onCancel?.();
  };

  const hasCustomActions = Array.isArray(actions) && actions.length > 0;
  const showCancelButton = Boolean(cancelText || onCancel || isDestructive);
  const resolvedCancelText = cancelText || 'Batal';

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={handleCancel}
    >
      <View style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={handleCancel} />

        <View style={styles.cardWrapper}>
          {/* 4px Hard Drop Shadow Plate */}
          <View
            style={[styles.shadowPlate, { backgroundColor: themeColors.shadow }]}
            pointerEvents="none"
          />

          {/* Main Neo-Brutalist Manga Dialog Card */}
          <View
            style={[
              styles.card,
              {
                backgroundColor: themeColors.background,
                borderColor: themeColors.border,
                shadowColor: themeColors.shadow,
              },
            ]}
          >
            <HalftoneDotPattern
              opacity={0.07}
              dotSize={1.2}
              gap={10}
              dotColor={themeColors.halftoneColor}
            />

            {/* Top Manga Header Strip */}
            <View
              style={[
                styles.headerStrip,
                { borderBottomColor: themeColors.border },
                isDestructive
                  ? { backgroundColor: themeColors.primary }
                  : { backgroundColor: themeColors.ink },
              ]}
            >
              {isDestructive ? (
                <AlertTriangle size={18} color={themeColors.primaryText} strokeWidth={2.75} />
              ) : (
                <Sparkles size={18} color={themeColors.primaryText} strokeWidth={2.75} />
              )}
              <Text style={[styles.headerBadgeText, { color: themeColors.primaryText }]}>
                {isDestructive ? 'PERINGATAN!' : 'INFO REXCASH'}
              </Text>
            </View>

            <View style={styles.body}>
              <Text style={[styles.title, { color: themeColors.ink }]}>{title}</Text>
              {Boolean(message) && (
                <Text style={[styles.message, { color: themeColors.inkMuted }]}>{message}</Text>
              )}

              {/* Action Buttons */}
              {hasCustomActions ? (
                <View style={styles.multiActionsContainer}>
                  {actions!.map((action, index) => {
                    const isCancel = action.style === 'cancel';
                    const isPrimary = !isCancel;
                    return (
                      <BrutalButton
                        key={`${action.text}-${index}`}
                        title={action.text}
                        variant={isCancel ? 'secondary' : 'primary'}
                        size="md"
                        shadowOffset={3}
                        style={styles.multiActionBtn}
                        contentStyle={
                          isPrimary
                            ? { backgroundColor: themeColors.primary }
                            : { backgroundColor: themeColors.surface }
                        }
                        onPress={() => {
                          onClose();
                          action.onPress?.();
                        }}
                      />
                    );
                  })}
                </View>
              ) : (
                <View style={styles.actionsRow}>
                  {showCancelButton && (
                    <BrutalButton
                      title={resolvedCancelText}
                      variant="secondary"
                      size="md"
                      shadowOffset={3}
                      style={styles.actionBtnFlex}
                      contentStyle={{ backgroundColor: themeColors.surface }}
                      onPress={handleCancel}
                    />
                  )}
                  <BrutalButton
                    title={confirmText}
                    variant="primary"
                    size="md"
                    shadowOffset={3}
                    style={showCancelButton ? styles.actionBtnFlex : styles.actionBtnFull}
                    contentStyle={{ backgroundColor: themeColors.primary }}
                    onPress={handleConfirm}
                  />
                </View>
              )}
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(17, 17, 17, 0.65)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  cardWrapper: {
    width: '100%',
    maxWidth: 380,
    position: 'relative',
    paddingRight: 4,
    paddingBottom: 4,
  },
  shadowPlate: {
    position: 'absolute',
    top: 4,
    left: 4,
    right: 0,
    bottom: 0,
    backgroundColor: colors.inkBlack,
    borderRadius: radii.xl,
  },
  card: {
    backgroundColor: colors.canvas, // #FCF9EF
    borderWidth: 3,
    borderColor: colors.inkBlack,
    borderRadius: radii.xl,
    overflow: 'hidden',
    shadowColor: colors.inkBlack,
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 6,
  },
  headerStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    borderBottomWidth: 3,
    borderBottomColor: colors.inkBlack,
  },
  headerStripNormal: {
    backgroundColor: colors.inkBlack,
  },
  headerStripDestructive: {
    backgroundColor: colors.primaryImpact, // #E63946
  },
  headerBadgeText: {
    ...typography.labelBadge,
    color: colors.onPrimary,
    fontWeight: '900',
    letterSpacing: 1,
  },
  body: {
    padding: spacing.lg,
  },
  title: {
    ...typography.headlineMd,
    color: colors.inkBlack,
    fontWeight: '900',
    marginBottom: spacing.sm,
  },
  message: {
    ...typography.bodyMd,
    color: colors.onSurfaceVariant,
    lineHeight: 21,
    marginBottom: spacing.lg,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  actionBtnFlex: {
    flex: 1,
  },
  actionBtnFull: {
    width: '100%',
  },
  multiActionsContainer: {
    gap: 10,
  },
  multiActionBtn: {
    width: '100%',
  },
});
