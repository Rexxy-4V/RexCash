import React from 'react';
import { View, StyleSheet, StyleProp, ViewStyle } from 'react-native';
import Svg, { Polygon, Line, Path, Defs, Pattern, Circle, Rect } from 'react-native-svg';
import { colors } from '../../theme/brutalist';

export interface SpeedlinesOverlayProps {
  variant?: 'beranda' | 'riwayat' | 'kantong' | 'akun';
  opacity?: number;
  style?: StyleProp<ViewStyle>;
}

export const SpeedlinesOverlay: React.FC<SpeedlinesOverlayProps> = ({
  variant = 'beranda',
  opacity = 0.15,
  style,
}) => {
  if (variant === 'riwayat') {
    return (
      <View style={[StyleSheet.absoluteFill, { opacity }, style]} pointerEvents="none">
        <Svg
          width="100%"
          height="100%"
          viewBox="0 0 400 150"
          preserveAspectRatio="none"
        >
          <Path
            d="M0,0 L200,75 L40,0 Z M80,0 L200,75 L120,0 Z M160,0 L200,75 L200,0 Z M240,0 L200,75 L280,0 Z M320,0 L200,75 L360,0 Z M400,0 L200,75 L400,40 Z M400,80 L200,75 L400,120 Z M400,150 L200,75 L360,150 Z M320,150 L200,75 L280,150 Z M240,150 L200,75 L200,150 Z M160,150 L200,75 L120,150 Z M80,150 L200,75 L40,150 Z M0,150 L200,75 L0,110 Z M0,70 L200,75 L0,30 Z"
            fill={colors.inkBlack}
          />
        </Svg>
      </View>
    );
  }

  if (variant === 'kantong') {
    return (
      <View style={[StyleSheet.absoluteFill, { opacity }, style]} pointerEvents="none">
        <Svg width="100%" height="100%">
          <Defs>
            <Pattern id="manga-dots" width="8" height="8" patternUnits="userSpaceOnUse">
              <Circle cx="2" cy="2" r="1.5" fill={colors.inkBlack} />
            </Pattern>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#manga-dots)" />
          <Line x1="0" y1="0" x2="300" y2="150" stroke={colors.inkBlack} strokeWidth="1.5" strokeDasharray="8 4" />
          <Line x1="320" y1="0" x2="100" y2="150" stroke={colors.inkBlack} strokeWidth="1.5" strokeDasharray="6 3" />
        </Svg>
      </View>
    );
  }

  if (variant === 'akun') {
    return (
      <View style={[StyleSheet.absoluteFill, { opacity }, style]} pointerEvents="none">
        <Svg width="100%" height="100%" viewBox="0 0 400 200" preserveAspectRatio="none">
          <Line x1="0" y1="0" x2="200" y2="100" stroke={colors.inkBlack} strokeWidth="2" />
          <Line x1="400" y1="0" x2="200" y2="100" stroke={colors.inkBlack} strokeWidth="2" />
          <Line x1="0" y1="200" x2="200" y2="100" stroke={colors.inkBlack} strokeWidth="2" />
          <Line x1="400" y1="200" x2="200" y2="100" stroke={colors.inkBlack} strokeWidth="2" />
          <Line x1="200" y1="0" x2="200" y2="100" stroke={colors.inkBlack} strokeWidth="2" />
        </Svg>
      </View>
    );
  }

  // Beranda variant (exact polygons from code.html)
  return (
    <View style={[StyleSheet.absoluteFill, { opacity }, style]} pointerEvents="none">
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 400 240"
        preserveAspectRatio="none"
      >
        <Polygon points="200,120 0,0 20,0" fill={colors.inkBlack} />
        <Polygon points="200,120 70,0 100,0" fill={colors.inkBlack} />
        <Polygon points="200,120 180,0 210,0" fill={colors.inkBlack} />
        <Polygon points="200,120 290,0 320,0" fill={colors.inkBlack} />
        <Polygon points="200,120 380,0 400,0" fill={colors.inkBlack} />
        <Polygon points="200,120 400,60 400,80" fill={colors.inkBlack} />
        <Polygon points="200,120 400,160 400,190" fill={colors.inkBlack} />
        <Polygon points="200,120 0,70 0,90" fill={colors.inkBlack} />
        <Polygon points="200,120 0,160 0,180" fill={colors.inkBlack} />
        <Polygon points="200,120 20,240 50,240" fill={colors.inkBlack} />
        <Polygon points="200,120 130,240 160,240" fill={colors.inkBlack} />
        <Polygon points="200,120 240,240 270,240" fill={colors.inkBlack} />
        <Polygon points="200,120 350,240 380,240" fill={colors.inkBlack} />
      </Svg>
    </View>
  );
};

export interface HalftoneDotPatternProps {
  dotSize?: number;
  gap?: number;
  dotColor?: string;
  opacity?: number;
  style?: StyleProp<ViewStyle>;
}

export const HalftoneDotPattern: React.FC<HalftoneDotPatternProps> = ({
  dotSize = 1.5,
  gap = 8,
  dotColor = colors.surfaceDim,
  opacity = 0.5,
  style,
}) => {
  return (
    <View style={[StyleSheet.absoluteFill, { opacity }, style]} pointerEvents="none">
      <Svg width="100%" height="100%" pointerEvents="none">
        <Defs>
          <Pattern id="halftone-pattern" width={gap} height={gap} patternUnits="userSpaceOnUse">
            <Circle cx={gap / 2} cy={gap / 2} r={dotSize} fill={dotColor} />
          </Pattern>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#halftone-pattern)" />
      </Svg>
    </View>
  );
};

export default {
  SpeedlinesOverlay,
  HalftoneDotPattern,
};
