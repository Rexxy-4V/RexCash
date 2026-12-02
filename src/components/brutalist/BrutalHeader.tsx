import React from 'react';
import { View, Text, StyleSheet, Pressable, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Bell, User, ArrowLeft, Coins } from 'lucide-react-native';
import { colors, borders, typography, radii, shadows } from '../../theme/brutalist';

export interface BrutalHeaderProps {
  titleBadge?: string; // e.g. "BERANDA", "KANTONG", "TAMBAH", "RIWAYAT", "AKUN"
  onBack?: () => void;
  onNotificationPress?: () => void;
  onProfilePress?: () => void;
  hasNotification?: boolean;
}

export const BrutalHeader: React.FC<BrutalHeaderProps> = ({
  titleBadge = 'BERANDA',
  onBack,
  onNotificationPress,
  onProfilePress,
  hasNotification = false,
}) => {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.headerContainer,
        {
          paddingTop: Math.max(insets.top, Platform.OS === 'android' ? 12 : 16),
        },
      ]}
    >
      <View style={styles.headerContent}>
        {/* Left Side: Back Button OR Logo + Brand */}
        <View style={styles.leftGroup}>
          {onBack && (
            <Pressable
              onPress={onBack}
              style={({ pressed }) => [
                styles.iconButton,
                pressed && styles.iconButtonPressed,
              ]}
              hitSlop={8}
            >
              <ArrowLeft size={22} color={colors.onSurface} strokeWidth={2.5} />
            </Pressable>
          )}

          {/* RexCash Emblem */}
          <View style={styles.logoEmblem}>
            <Coins size={20} color={colors.onPrimary} strokeWidth={2.5} />
          </View>

          <View style={styles.brandColumn}>
            <Text style={styles.brandTitle}>RexCash</Text>
            <Text style={styles.badgeText}>{titleBadge}</Text>
          </View>
        </View>

        {/* Right Side: Notification + Profile */}
        <View style={styles.rightGroup}>
          <Pressable
            onPress={onNotificationPress}
            style={({ pressed }) => [
              styles.iconButton,
              pressed && styles.iconButtonPressed,
            ]}
            hitSlop={8}
          >
            <Bell size={22} color={colors.onSurface} strokeWidth={2.5} />
            {hasNotification && <View style={styles.notificationDot} />}
          </Pressable>

          <Pressable
            onPress={onProfilePress}
            style={({ pressed }) => [
              styles.profileAvatar,
              pressed && styles.iconButtonPressed,
            ]}
          >
            <User size={16} color={colors.onPrimary} strokeWidth={2.5} />
          </Pressable>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  headerContainer: {
    backgroundColor: 'rgba(252, 249, 239, 0.95)',
    borderBottomWidth: borders.keyline,
    borderBottomColor: colors.borderBlack,
    paddingBottom: 10,
    paddingHorizontal: 16,
    zIndex: 100,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 48,
  },
  leftGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  logoEmblem: {
    width: 32,
    height: 32,
    borderRadius: radii.sm,
    backgroundColor: colors.primary,
    borderWidth: borders.medium,
    borderColor: colors.borderBlack,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
    shadowColor: colors.inkBlack,
    shadowOffset: { width: 1.5, height: 1.5 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 2,
  },
  brandColumn: {
    flexDirection: 'column',
  },
  brandTitle: {
    ...typography.headlineSm,
    textTransform: 'uppercase',
    color: colors.onSurface,
    lineHeight: 18,
    fontWeight: '900',
  },
  badgeText: {
    ...typography.labelBadge,
    color: colors.primary,
    textTransform: 'uppercase',
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  rightGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconButton: {
    width: 38,
    height: 38,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  iconButtonPressed: {
    transform: [{ scale: 0.92 }],
  },
  notificationDot: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 9,
    height: 9,
    borderRadius: radii.full,
    backgroundColor: colors.primary,
    borderWidth: 1.5,
    borderColor: colors.surfaceContainerLowest,
  },
  profileAvatar: {
    width: 32,
    height: 32,
    borderRadius: radii.full,
    backgroundColor: colors.primary,
    borderWidth: borders.thin,
    borderColor: colors.borderBlack,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default BrutalHeader;
