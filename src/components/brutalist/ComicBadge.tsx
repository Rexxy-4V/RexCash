import React from 'react';
import { View, Text, StyleSheet, StyleProp, ViewStyle, TextStyle } from 'react-native';
import { colors, borders, typography, radii } from '../../theme/brutalist';

export type ComicBadgeVariant =
  | 'primary'
  | 'light'
  | 'dark'
  | 'warning'
  | 'muted'
  | 'accent'
  | 'bright';

export interface ComicBadgeProps {
  text?: string;
  children?: React.ReactNode;
  variant?: ComicBadgeVariant;
  rotation?: number; // e.g. -6, -2, 2, 6
  showTail?: boolean;
  tailPosition?: 'bottom-right' | 'bottom-left' | 'top-center' | 'bottom-center';
  shadowOffset?: number;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  size?: 'xs' | 'sm' | 'md';
}

export const ComicBadge: React.FC<ComicBadgeProps> = ({
  text,
  children,
  variant = 'primary',
  rotation = 0,
  showTail = false,
  tailPosition = 'bottom-right',
  shadowOffset = 2,
  style,
  textStyle,
  size = 'sm',
}) => {
  const getColors = () => {
    switch (variant) {
      case 'light':
        return { bg: colors.surfaceContainerLowest, text: colors.onSurface, border: colors.borderBlack };
      case 'dark':
        return { bg: colors.inkBlack, text: colors.surface, border: colors.borderBlack };
      case 'warning':
        return { bg: colors.error, text: colors.onError, border: colors.borderBlack };
      case 'muted':
        return { bg: colors.surfaceVariant, text: colors.onSurfaceVariant, border: colors.borderBlack };
      case 'accent':
        return { bg: colors.primaryFixed, text: colors.onPrimaryFixed, border: colors.borderBlack };
      case 'bright':
        return { bg: colors.surfaceBright, text: colors.onSurface, border: colors.borderBlack };
      case 'primary':
      default:
        return { bg: colors.primary, text: colors.onPrimary, border: colors.borderBlack };
    }
  };

  const c = getColors();

  const getPadding = () => {
    switch (size) {
      case 'xs':
        return { paddingVertical: 2, paddingHorizontal: 6 };
      case 'md':
        return { paddingVertical: 6, paddingHorizontal: 12 };
      case 'sm':
      default:
        return { paddingVertical: 3, paddingHorizontal: 8 };
    }
  };

  return (
    <View
      style={[
        styles.outerContainer,
        {
          transform: [{ rotate: `${rotation}deg` }],
          paddingRight: shadowOffset,
          paddingBottom: shadowOffset,
        },
        style,
      ]}
    >
      {/* Black Shadow Plate */}
      <View
        style={[
          styles.shadowPlate,
          {
            backgroundColor: colors.inkBlack,
            top: shadowOffset,
            left: shadowOffset,
          },
        ]}
      />

      {/* Main Badge Body */}
      <View
        style={[
          styles.badgeBody,
          {
            backgroundColor: c.bg,
            borderColor: c.border,
          },
          getPadding(),
        ]}
      >
        {children ? (
          children
        ) : (
          <Text
            style={[
              styles.text,
              { color: c.text },
              size === 'xs' && { fontSize: 9, lineHeight: 12 },
              textStyle,
            ]}
          >
            {text}
          </Text>
        )}
      </View>

      {/* Optional Speech Bubble Tail */}
      {showTail && (
        <View
          style={[
            styles.tail,
            tailPosition === 'bottom-right' && styles.tailBottomRight,
            tailPosition === 'bottom-left' && styles.tailBottomLeft,
            tailPosition === 'bottom-center' && styles.tailBottomCenter,
            tailPosition === 'top-center' && styles.tailTopCenter,
            {
              borderTopColor: tailPosition.startsWith('bottom') ? c.bg : 'transparent',
              borderBottomColor: tailPosition.startsWith('top') ? c.bg : 'transparent',
            },
          ]}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  outerContainer: {
    position: 'relative',
    alignSelf: 'flex-start',
  },
  shadowPlate: {
    ...StyleSheet.absoluteFill,
    borderRadius: radii.default,
  },
  badgeBody: {
    position: 'relative',
    zIndex: 1,
    borderWidth: borders.medium,
    borderRadius: radii.default,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    ...typography.labelBadge,
    textTransform: 'uppercase',
  },
  tail: {
    position: 'absolute',
    width: 0,
    height: 0,
    zIndex: 2,
    borderLeftWidth: 5,
    borderLeftColor: 'transparent',
    borderRightWidth: 5,
    borderRightColor: 'transparent',
  },
  tailBottomRight: {
    bottom: -6,
    right: 10,
    borderTopWidth: 6,
  },
  tailBottomLeft: {
    bottom: -6,
    left: 10,
    borderTopWidth: 6,
  },
  tailBottomCenter: {
    bottom: -6,
    left: '50%',
    marginLeft: -5,
    borderTopWidth: 6,
  },
  tailTopCenter: {
    top: -6,
    left: '50%',
    marginLeft: -5,
    borderBottomWidth: 6,
  },
});

export default ComicBadge;
