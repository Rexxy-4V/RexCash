import React from 'react';
import { View, StyleSheet, StyleProp, ViewStyle } from 'react-native';
import Svg, { Defs, Pattern, Line, Rect, Circle } from 'react-native-svg';
import { colors, borders, radii } from '../../theme/brutalist';

export type ProgressBarFill = 'primary' | 'black' | 'secondary' | 'hatch' | 'stipple' | 'alert' | 'twoTone';

export interface ComicProgressBarProps {
  progress: number; // 0 to 100
  secondaryProgress?: number; // e.g. for twoTone
  fill?: ProgressBarFill;
  height?: number;
  borderRadius?: number;
  borderWidth?: number;
  style?: StyleProp<ViewStyle>;
  backgroundColor?: string;
}

export const ComicProgressBar: React.FC<ComicProgressBarProps> = ({
  progress,
  secondaryProgress = 0,
  fill = 'black',
  height = 12,
  borderRadius = radii.sm, // 2px
  borderWidth = borders.thin, // 1.5px
  style,
  backgroundColor = colors.surfaceContainer,
}) => {
  const clampedProgress = Math.min(100, Math.max(0, progress));

  const renderTrackContent = () => {
    if (fill === 'hatch') {
      return (
        <View style={[styles.progressTrack, { width: `${clampedProgress}%` }]}>
          <Svg width="100%" height="100%">
            <Defs>
              <Pattern id="crosshatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <Line x1="0" y1="0" x2="0" y2="6" stroke={colors.inkBlack} strokeWidth="2.5" />
              </Pattern>
            </Defs>
            <Rect width="100%" height="100%" fill="url(#crosshatch)" />
          </Svg>
        </View>
      );
    }

    if (fill === 'stipple') {
      return (
        <View style={[styles.progressTrack, { width: `${clampedProgress}%`, backgroundColor: colors.inkBlack }]}>
          <Svg width="100%" height="100%">
            <Defs>
              <Pattern id="stipple" width="4" height="4" patternUnits="userSpaceOnUse">
                <Circle cx="2" cy="2" r="1" fill="#FFFFFF" />
              </Pattern>
            </Defs>
            <Rect width="100%" height="100%" fill="url(#stipple)" />
          </Svg>
        </View>
      );
    }

    if (fill === 'twoTone') {
      return (
        <View style={styles.twoToneRow}>
          {/* Main Primary Segment */}
          <View style={{ width: `${clampedProgress}%`, height: '100%', backgroundColor: colors.primary }} />
          {/* Secondary Hatched Segment */}
          {secondaryProgress > 0 && (
            <View style={{ width: `${secondaryProgress}%`, height: '100%', backgroundColor: colors.inkBlack }}>
              <Svg width="100%" height="100%">
                <Defs>
                  <Pattern id="twotone-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                    <Line x1="0" y1="0" x2="0" y2="6" stroke="#FFFFFF" strokeWidth="2" />
                  </Pattern>
                </Defs>
                <Rect width="100%" height="100%" fill="url(#twotone-hatch)" />
              </Svg>
            </View>
          )}
        </View>
      );
    }

    const getBgColor = () => {
      switch (fill) {
        case 'primary':
        case 'alert':
          return colors.primary;
        case 'secondary':
          return colors.secondary;
        case 'black':
        default:
          return colors.inkBlack;
      }
    };

    return (
      <View
        style={[
          styles.progressTrack,
          {
            width: `${clampedProgress}%`,
            backgroundColor: getBgColor(),
          },
        ]}
      />
    );
  };

  return (
    <View
      style={[
        styles.container,
        {
          height,
          borderRadius,
          borderWidth,
          borderColor: colors.borderBlack,
          backgroundColor,
        },
        style,
      ]}
    >
      {renderTrackContent()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    overflow: 'hidden',
    position: 'relative',
    justifyContent: 'center',
  },
  progressTrack: {
    height: '100%',
    position: 'relative',
  },
  twoToneRow: {
    flexDirection: 'row',
    height: '100%',
    width: '100%',
  },
});

export default ComicProgressBar;
