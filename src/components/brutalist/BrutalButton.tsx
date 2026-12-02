import React from 'react';
import {
  Text,
  View,
  StyleSheet,
  ViewStyle,
  TextStyle,
  StyleProp,
  Pressable,
  GestureResponderEvent,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  interpolate,
} from 'react-native-reanimated';
import { colors, borders, radii, typography } from '../../theme/brutalist';
import { playClickSound } from '../../utils/sound';
import { useAppTheme } from '../../context/AppContext';

export type BrutalButtonVariant = 'primary' | 'secondary' | 'dark' | 'variant' | 'outline';
export type BrutalButtonSize = 'sm' | 'md' | 'lg';

export interface BrutalButtonProps {
  title?: string;
  onPress?: (event: GestureResponderEvent) => void;
  variant?: BrutalButtonVariant;
  size?: BrutalButtonSize;
  icon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  soundEffect?: string; // e.g. "ドン!"
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  disabled?: boolean;
  isCircle?: boolean;
  isPill?: boolean;
  shadowOffset?: number;
  borderRadius?: number;
  children?: React.ReactNode;
  soundFeedback?: boolean; // defaults to true
}

export const BrutalButton: React.FC<BrutalButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  icon,
  rightIcon,
  soundEffect,
  style,
  contentStyle,
  textStyle,
  disabled = false,
  isCircle = false,
  isPill = false,
  shadowOffset = 3,
  borderRadius,
  children,
  soundFeedback = true,
}) => {
  const { colors: themeColors } = useAppTheme();
  const pressed = useSharedValue(0);

  const handlePressIn = () => {
    pressed.value = withSpring(1, { damping: 15, stiffness: 350 });
  };

  const handlePressOut = () => {
    pressed.value = withSpring(0, { damping: 12, stiffness: 300 });
  };

  const handlePress = (event: GestureResponderEvent) => {
    if (soundFeedback) {
      playClickSound();
    }
    if (onPress) {
      onPress(event);
    }
  };

  const getVariantStyles = () => {
    switch (variant) {
      case 'secondary':
        return {
          backgroundColor: themeColors.surface,
          textColor: themeColors.ink,
          borderColor: themeColors.border,
        };
      case 'dark':
        return {
          backgroundColor: themeColors.ink,
          textColor: themeColors.background,
          borderColor: themeColors.border,
        };
      case 'variant':
        return {
          backgroundColor: themeColors.surfaceAlt,
          textColor: themeColors.ink,
          borderColor: themeColors.border,
        };
      case 'outline':
        return {
          backgroundColor: 'transparent',
          textColor: themeColors.primary,
          borderColor: themeColors.border,
        };
      case 'primary':
      default:
        return {
          backgroundColor: themeColors.primary,
          textColor: themeColors.primaryText,
          borderColor: themeColors.border,
        };
    }
  };

  const getSizeStyles = () => {
    if (isCircle) {
      switch (size) {
        case 'sm':
          return { width: 36, height: 36, padding: 0 };
        case 'lg':
          return { width: 56, height: 56, padding: 0 };
        case 'md':
        default:
          return { width: 44, height: 44, padding: 0 };
      }
    }
    switch (size) {
      case 'sm':
        return { paddingVertical: 6, paddingHorizontal: 12 };
      case 'lg':
        return { paddingVertical: 14, paddingHorizontal: 20 };
      case 'md':
      default:
        return { paddingVertical: 10, paddingHorizontal: 16 };
    }
  };

  const vConfig = getVariantStyles();
  const sPadding = getSizeStyles();

  const finalRadius =
    borderRadius !== undefined
      ? borderRadius
      : isCircle
      ? radii.full
      : isPill
      ? radii.full
      : radii.lg;

  const animatedBodyStyle = useAnimatedStyle(() => {
    const travel = Math.min(shadowOffset, 3);
    const translate = interpolate(pressed.value, [0, 1], [0, travel]);
    return {
      transform: [
        { translateX: translate },
        { translateY: translate },
      ],
    };
  });

  return (
    <View style={[styles.wrapper, { paddingRight: shadowOffset, paddingBottom: shadowOffset }, style]}>
      {/* Sound Effect Manga Badge */}
      {soundEffect && (
        <View style={styles.soundBadgeContainer} pointerEvents="none">
          <Text style={styles.soundBadgeText}>{soundEffect}</Text>
        </View>
      )}

      {/* Solid Black Shadow Plate */}
      <View
        style={[
          styles.shadowPlate,
          {
            backgroundColor: themeColors.shadow,
            borderRadius: finalRadius,
            top: shadowOffset,
            left: shadowOffset,
          },
        ]}
      />

      {/* Button Body with Spring Press Physics & Sound */}
      <Pressable
        disabled={disabled}
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
      >
        <Animated.View
          style={[
            styles.buttonBody,
            {
              backgroundColor: vConfig.backgroundColor,
              borderColor: vConfig.borderColor,
              borderRadius: finalRadius,
              borderWidth: borders.keyline,
            },
            sPadding,
            contentStyle,
            animatedBodyStyle,
          ]}
        >
          {children ? (
            children
          ) : (
            <View style={styles.innerContent}>
              {icon && <View style={styles.iconMargin}>{icon}</View>}
              {title && (
                <Text
                  style={[
                    styles.titleText,
                    { color: vConfig.textColor },
                    size === 'sm' && typography.labelBadge,
                    size === 'md' && typography.headlineSm,
                    size === 'lg' && typography.headlineMd,
                    textStyle,
                  ]}
                >
                  {title}
                </Text>
              )}
              {rightIcon && <View style={styles.rightIconMargin}>{rightIcon}</View>}
            </View>
          )}
        </Animated.View>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    position: 'relative',
  },
  shadowPlate: {
    ...StyleSheet.absoluteFill,
    right: 0,
    bottom: 0,
  },
  buttonBody: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  innerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconMargin: {
    marginRight: 6,
  },
  rightIconMargin: {
    marginLeft: 6,
  },
  titleText: {
    ...typography.headlineSm,
    textTransform: 'uppercase',
    textAlign: 'center',
  },
  soundBadgeContainer: {
    position: 'absolute',
    top: -12,
    right: -4,
    zIndex: 10,
    transform: [{ rotate: '12deg' }],
  },
  soundBadgeText: {
    ...typography.headlineSm,
    fontSize: 16,
    color: colors.primary,
    fontStyle: 'italic',
    fontWeight: '900',
  },
});

export default BrutalButton;
