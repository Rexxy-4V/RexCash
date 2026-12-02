import React from 'react';
import {
  View,
  StyleSheet,
  ViewStyle,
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
import { borders, radii, shadows } from '../../theme/brutalist';
import { playClickSound } from '../../utils/sound';
import { useAppTheme } from '../../context/AppContext';

export interface BrutalCardProps {
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  shadowOffset?: number;
  shadowColor?: string;
  borderColor?: string;
  borderWidth?: number;
  borderRadius?: number;
  backgroundColor?: string;
  overflow?: 'hidden' | 'visible';
  onPress?: (event: GestureResponderEvent) => void;
  disabled?: boolean;
  activeTranslateOffset?: number;
  soundFeedback?: boolean;
}

export const BrutalCard: React.FC<BrutalCardProps> = ({
  children,
  style,
  contentStyle,
  shadowOffset = shadows.hardLg.offset, // default 4px
  shadowColor,
  borderColor,
  borderWidth = borders.keyline, // 2.5px
  borderRadius = radii.lg, // 8px
  backgroundColor,
  overflow = 'visible',
  onPress,
  disabled = false,
  activeTranslateOffset = 2.5,
  soundFeedback = true,
}) => {
  const { colors: themeColors } = useAppTheme();
  const resolvedShadowColor = shadowColor ?? themeColors.shadow;
  const resolvedBorderColor = borderColor ?? themeColors.border;
  const resolvedBackgroundColor = backgroundColor ?? themeColors.surface;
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

  const animatedCardStyle = useAnimatedStyle(() => {
    const translate = interpolate(pressed.value, [0, 1], [0, activeTranslateOffset]);
    return {
      transform: [
        { translateX: translate },
        { translateY: translate },
      ],
    };
  });

  if (onPress) {
    return (
      <View style={[styles.outerContainer, { paddingRight: shadowOffset, paddingBottom: shadowOffset }, style]}>
        {/* Shadow Backing Plate */}
        <View
          pointerEvents="none"
          style={[
            styles.shadowPlate,
            {
              backgroundColor: resolvedShadowColor,
              borderRadius,
              top: shadowOffset,
              left: shadowOffset,
            },
          ]}
        />
        {/* Interactive Foreground Surface with Spring Press & Audio */}
        <Pressable
          disabled={disabled}
          onPress={handlePress}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
        >
          <Animated.View
            style={[
              styles.cardSurface,
              {
                backgroundColor: resolvedBackgroundColor,
                borderColor: resolvedBorderColor,
                borderWidth,
                borderRadius,
                overflow,
              },
              contentStyle,
              animatedCardStyle,
            ]}
          >
            {children}
          </Animated.View>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={[styles.outerContainer, { paddingRight: shadowOffset, paddingBottom: shadowOffset }, style]}>
      {/* Static Shadow Backing Plate */}
      <View
        pointerEvents="none"
        style={[
          styles.shadowPlate,
          {
            backgroundColor: resolvedShadowColor,
            borderRadius,
            top: shadowOffset,
            left: shadowOffset,
          },
        ]}
      />
      {/* Static Foreground Surface */}
      <View
        style={[
          styles.cardSurface,
          {
            backgroundColor: resolvedBackgroundColor,
            borderColor: resolvedBorderColor,
            borderWidth,
            borderRadius,
            overflow,
          },
          contentStyle,
        ]}
      >
        {children}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  outerContainer: {
    position: 'relative',
  },
  shadowPlate: {
    ...StyleSheet.absoluteFill,
    right: 0,
    bottom: 0,
  },
  cardSurface: {
    position: 'relative',
    zIndex: 1,
  },
});

export default BrutalCard;
