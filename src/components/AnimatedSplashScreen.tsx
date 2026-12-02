import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  Dimensions,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withRepeat,
  withSequence,
  withSpring,
  interpolate,
  runOnJS,
  Easing,
} from 'react-native-reanimated';
import Svg, {
  Path,
  Circle,
  Rect,
  Defs,
  Pattern,
  Polygon,
  Line,
} from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radii, typography, spacing } from '../theme/brutalist';
import { triggerHaptic } from '../utils/sound';

export interface AnimatedSplashScreenProps {
  onFinish?: () => void;
  duration?: number; // Total duration in ms, defaults to 2600ms
}

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const PANEL_WIDTH = Math.min(SCREEN_WIDTH - 48, 340);
const STAGE_INNER_WIDTH = PANEL_WIDTH - 32; // accounting for 16px horizontal padding
const TREX_SIZE = 118;
// T-Rex sprints from left edge until its snout reaches the coin on the right
const RUN_DISTANCE = Math.max(110, STAGE_INNER_WIDTH - TREX_SIZE - 26);

/**
 * Shiny Gold Coin SVG with "R" Emblem
 */
const GoldCoinRSvg: React.FC = () => (
  <Svg width="46" height="46" viewBox="0 0 60 60" fill="none">
    <Circle cx="33" cy="33" r="24" fill={colors.inkBlack} />
    <Circle
      cx="30"
      cy="30"
      r="24"
      fill="#FFD166"
      stroke={colors.inkBlack}
      strokeWidth="3"
    />
    <Circle
      cx="30"
      cy="30"
      r="18"
      fill="#FFE082"
      stroke={colors.inkBlack}
      strokeWidth="1.8"
      strokeDasharray="4 2"
    />
    <Circle cx="30" cy="30" r="14" fill="#FFD166" />
    {/* Bold "R" Letter */}
    <Path
      d="M23 20 L23 40 M23 20 L32 20 C36 20 38 22.5 38 26 C38 29.5 36 31.5 32 31.5 L23 31.5 M30.5 31.5 L38 40"
      stroke={colors.inkBlack}
      strokeWidth="3.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M16 26 A 16 16 0 0 1 26 15"
      stroke="#FFFFFF"
      strokeWidth="3"
      strokeLinecap="round"
    />
  </Svg>
);

/**
 * 4-Point Comic Star Sparkle SVG (✦)
 */
const ComicSparkleSvg: React.FC<{ size?: number; color?: string }> = ({
  size = 18,
  color = '#FFD166',
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M12 0 L14.5 9.5 L24 12 L14.5 14.5 L12 24 L9.5 14.5 L0 12 L9.5 9.5 Z"
      fill={color}
      stroke={colors.inkBlack}
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
  </Svg>
);

/**
 * Subtle Manga Sunburst Rays SVG for the Panel Background
 */
const SunburstRaysSvg: React.FC = () => (
  <Svg width="100%" height="100%" viewBox="0 0 320 200" preserveAspectRatio="none">
    <Polygon points="160,115 0,0 38,0" fill={colors.primaryFixed} opacity={0.45} />
    <Polygon points="160,115 85,0 130,0" fill={colors.primaryFixed} opacity={0.35} />
    <Polygon points="160,115 190,0 235,0" fill={colors.primaryFixed} opacity={0.35} />
    <Polygon points="160,115 282,0 320,0" fill={colors.primaryFixed} opacity={0.45} />
    <Polygon points="160,115 320,55 320,105" fill={colors.primaryFixed} opacity={0.3} />
    <Polygon points="160,115 0,55 0,105" fill={colors.primaryFixed} opacity={0.3} />
  </Svg>
);

function getStatusMessage(percent: number): string {
  if (percent < 35) return 'Menyiapkan kantong...';
  if (percent < 70) return 'Sinkronisasi saldo...';
  if (percent < 92) return 'Mengejar koin target...';
  return 'CHOMP! Siap beraksi!';
}

export const AnimatedSplashScreen: React.FC<AnimatedSplashScreenProps> = ({
  onFinish,
  duration = 2600,
}) => {
  const insets = useSafeAreaInsets();
  const [percent, setPercent] = useState(0);
  const [isExiting, setIsExiting] = useState(false);
  const onFinishRef = useRef(onFinish);
  onFinishRef.current = onFinish;
  const hasFinishedRef = useRef(false);

  const triggerFinish = () => {
    if (hasFinishedRef.current) return;
    hasFinishedRef.current = true;
    onFinishRef.current?.();
  };

  const progress = useSharedValue(0);
  const coinBounce = useSharedValue(0);
  const coinWobble = useSharedValue(0);
  const dustAnim = useSharedValue(0);
  const groundDash = useSharedValue(0);
  const chompBurst = useSharedValue(0);
  const splashOpacity = useSharedValue(1);
  const splashTranslateY = useSharedValue(0);

  useEffect(() => {
    // 1. Coin floating bounce & subtle playful spin/wobble
    coinBounce.value = withRepeat(
      withSequence(
        withTiming(-10, { duration: 380, easing: Easing.inOut(Easing.quad) }),
        withTiming(0, { duration: 380, easing: Easing.inOut(Easing.quad) }),
      ),
      -1,
      true,
    );

    coinWobble.value = withRepeat(
      withSequence(
        withTiming(-10, { duration: 450, easing: Easing.inOut(Easing.quad) }),
        withTiming(10, { duration: 450, easing: Easing.inOut(Easing.quad) }),
      ),
      -1,
      true,
    );

    // 2. Comic dust puffs & wind speed lines behind T-Rex
    dustAnim.value = withRepeat(
      withTiming(1, { duration: 240, easing: Easing.linear }),
      -1,
      false,
    );

    // 3. Dashed road track scrolling backward
    groundDash.value = withRepeat(
      withTiming(1, { duration: 300, easing: Easing.linear }),
      -1,
      false,
    );

    // 4. Main sprint & loading progress
    const runDuration = Math.max(900, duration - 480);
    progress.value = withTiming(
      1,
      {
        duration: runDuration,
        easing: Easing.bezier(0.22, 0.78, 0.36, 1),
      },
      (isDone) => {
        if (isDone) {
          chompBurst.value = withSpring(1, { damping: 9, stiffness: 280 });
          runOnJS(setIsExiting)(true);
          runOnJS(triggerHaptic)();

          // Brief pause to show CHOMP! burst, then smoothly exit
          splashOpacity.value = withTiming(0, {
            duration: 380,
            easing: Easing.inOut(Easing.quad),
          });
          splashTranslateY.value = withTiming(
            -30,
            {
              duration: 380,
              easing: Easing.inOut(Easing.quad),
            },
            (fadeDone) => {
              if (fadeDone) {
                runOnJS(triggerFinish)();
              }
            },
          );
        }
      },
    );

    const safetyTimer = setTimeout(() => {
      triggerFinish();
    }, duration + 250);

    const intervalTime = Math.max(18, Math.floor(runDuration / 100));
    let cur = 0;
    const interval = setInterval(() => {
      cur += 1;
      if (cur <= 100) {
        setPercent(cur);
      } else {
        clearInterval(interval);
      }
    }, intervalTime);

    return () => {
      clearInterval(interval);
      clearTimeout(safetyTimer);
    };
  }, [duration]);

  // T-Rex horizontal chase across the manga panel
  const tRexChaseStyle = useAnimatedStyle(() => {
    const translateX = interpolate(progress.value, [0, 0.94, 1], [0, RUN_DISTANCE, RUN_DISTANCE]);
    return {
      transform: [{ translateX }],
    };
  });

  // Dust & wind speed lines streaming behind T-Rex
  const dustAnimatedStyle = useAnimatedStyle(() => {
    const d = dustAnim.value;
    const translateX = interpolate(d, [0, 1], [4, -24]);
    const scale = interpolate(d, [0, 0.5, 1], [0.75, 1.15, 0.85]);
    const opacity = interpolate(d, [0, 0.2, 0.8, 1], [0.25, 0.95, 0.75, 0]);
    return {
      transform: [{ translateX }, { scale }],
      opacity,
    };
  });

  // Coin waits, bounces, rotates subtly, then scale-bursts out at 90%-100%
  const coinAnimatedStyle = useAnimatedStyle(() => {
    const scale = interpolate(progress.value, [0, 0.88, 0.94, 1], [1, 1, 1.38, 0]);
    const opacity = interpolate(progress.value, [0, 0.92, 1], [1, 1, 0]);
    return {
      transform: [
        { translateY: coinBounce.value },
        { rotate: `${coinWobble.value}deg` },
        { scale },
      ],
      opacity,
    };
  });

  // Star sparkles burst outward when coin is caught (90%-100%)
  const sparkleBurstStyle = useAnimatedStyle(() => {
    const burst = interpolate(progress.value, [0.88, 0.95, 1], [0, 1.25, 1]);
    const opacity = interpolate(progress.value, [0.86, 0.92, 1], [0, 1, 0.9]);
    return {
      transform: [{ scale: Math.max(burst, chompBurst.value) }],
      opacity,
    };
  });

  // CHOMP! +COIN! comic popup balloon
  const chompPopupStyle = useAnimatedStyle(() => {
    const pop = interpolate(progress.value, [0.89, 0.95, 1], [0, 1.1, 1]);
    const s = Math.max(pop, chompBurst.value);
    return {
      transform: [
        { scale: s },
        { translateY: interpolate(s, [0, 1], [10, -4]) },
        { rotate: '-6deg' },
      ],
      opacity: interpolate(progress.value, [0.88, 0.93, 1], [0, 1, 1]),
    };
  });

  const groundDashAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: interpolate(groundDash.value, [0, 1], [0, -28]) }],
  }));

  const progressFillAnimatedStyle = useAnimatedStyle(() => ({
    width: `${interpolate(progress.value, [0, 1], [0, 100])}%`,
  }));

  const splashScreenAnimatedStyle = useAnimatedStyle(() => ({
    opacity: splashOpacity.value,
    transform: [{ translateY: splashTranslateY.value }],
  }));

  return (
    <Animated.View
      pointerEvents={isExiting ? 'none' : 'auto'}
      style={[
        styles.container,
        {
          paddingTop: Math.max(insets.top + 12, 28),
          paddingBottom: Math.max(insets.bottom + 12, 24),
        },
        splashScreenAnimatedStyle,
      ]}
    >
      {/* Subtle Halftone Background */}
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <Svg width="100%" height="100%">
          <Defs>
            <Pattern id="splash-halftone" width="14" height="14" patternUnits="userSpaceOnUse">
              <Circle cx="7" cy="7" r="1.4" fill={colors.surfaceDim} opacity={0.55} />
            </Pattern>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#splash-halftone)" />
        </Svg>
      </View>

      {/* Top Manga Pill Badge */}
      <View style={styles.topHeaderWrap}>
        <View style={styles.topPill}>
          <Text style={styles.topPillText}>NEO-MANGA EXPENSE TRACKER</Text>
        </View>
      </View>

      {/* Vertically Centered Hero Stage + Brand */}
      <View style={styles.centerContent}>
        {/* Modern Manga Panel Frame */}
        <View style={styles.panelWrapper}>
          <View style={styles.panelShadow} pointerEvents="none" />
          <View style={styles.panelCard}>
            <View style={StyleSheet.absoluteFill} pointerEvents="none">
              <SunburstRaysSvg />
            </View>

            {/* Manga SFX Stamp */}
            <View style={styles.sfxBadge}>
              <Text style={styles.sfxText}>ダダダッ!</Text>
            </View>

            {/* Chase Stage */}
            <View style={styles.chaseStage}>
              {/* T-Rex GIF + Dust/Wind Speed Lines */}
              <Animated.View style={[styles.tRexActor, tRexChaseStyle]}>
                <Animated.View style={[styles.dustBehind, dustAnimatedStyle]} pointerEvents="none">
                  <Svg width="44" height="28" viewBox="0 0 44 28" fill="none">
                    <Line x1="40" y1="8" x2="10" y2="8" stroke={colors.inkBlack} strokeWidth="2.2" strokeLinecap="round" />
                    <Line x1="42" y1="15" x2="4" y2="15" stroke={colors.inkBlack} strokeWidth="2.8" strokeLinecap="round" />
                    <Line x1="36" y1="22" x2="14" y2="22" stroke={colors.inkBlack} strokeWidth="1.8" strokeLinecap="round" />
                    <Circle cx="16" cy="15" r="5.5" fill="#FFFBEA" stroke={colors.inkBlack} strokeWidth="1.8" />
                    <Circle cx="24" cy="19" r="4" fill="#FFFFFF" stroke={colors.inkBlack} strokeWidth="1.6" />
                  </Svg>
                </Animated.View>

                <Image
                  source={require('../../assets/images/trex-run.gif')}
                  style={styles.tRexGif}
                  resizeMode="contain"
                />
              </Animated.View>

              {/* Gold Coin "R" Waiting on the Right */}
              <View style={styles.coinSlot}>
                <Animated.View style={coinAnimatedStyle}>
                  <GoldCoinRSvg />
                </Animated.View>

                {/* Star Sparkles Burst */}
                <Animated.View style={[styles.sparkleTopRight, sparkleBurstStyle]} pointerEvents="none">
                  <ComicSparkleSvg size={18} color="#FFD166" />
                </Animated.View>
                <Animated.View style={[styles.sparkleBottomLeft, sparkleBurstStyle]} pointerEvents="none">
                  <ComicSparkleSvg size={15} color="#FFFFFF" />
                </Animated.View>
                <Animated.View style={[styles.sparkleTopLeft, sparkleBurstStyle]} pointerEvents="none">
                  <ComicSparkleSvg size={13} color={colors.primaryImpact} />
                </Animated.View>
              </View>

              {/* CHOMP! / +COIN! Comic Popup */}
              <Animated.View style={[styles.chompPopup, chompPopupStyle]} pointerEvents="none">
                <View style={styles.chompBalloon}>
                  <Text style={styles.chompText}>CHOMP! +COIN!</Text>
                </View>
              </Animated.View>
            </View>

            {/* Minimalist Running Track Line */}
            <View style={styles.trackWrap}>
              <View style={styles.trackSolidLine} />
              <View style={styles.trackDashMask}>
                <Animated.View style={[styles.trackDashRow, groundDashAnimatedStyle]}>
                  <Svg width={PANEL_WIDTH + 56} height="6" viewBox={`0 0 ${PANEL_WIDTH + 56} 6`}>
                    {Array.from({ length: Math.ceil(PANEL_WIDTH / 22) + 4 }).map((_, i) => (
                      <Line
                        key={i}
                        x1={i * 22}
                        y1="3"
                        x2={i * 22 + 12}
                        y2="3"
                        stroke={colors.inkBlack}
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                    ))}
                  </Svg>
                </Animated.View>
              </View>
            </View>
          </View>
        </View>

        {/* Bold Modern Brand Title + Tagline */}
        <View style={styles.brandBlock}>
          <Text style={styles.brandTitle}>
            REX<Text style={styles.brandTitleAccent}>CASH!</Text>
          </Text>
          <View style={styles.taglineBadge}>
            <Text style={styles.taglineText}>CATAT CEPAT • DOMPET SELAMAT</Text>
          </View>
        </View>

        {/* Sleek Modern Rounded Progress Bar */}
        <View style={styles.progressSection}>
          <View style={styles.progressMetaRow}>
            <Text style={styles.statusText}>{getStatusMessage(percent)}</Text>
            <Text style={styles.percentText}>{percent}%</Text>
          </View>

          <View style={styles.progressTrack}>
            <Animated.View style={[styles.progressFill, progressFillAnimatedStyle]} />
          </View>
        </View>
      </View>

      {/* Bottom Copyright Badge */}
      <View style={styles.footerWrap}>
        <View style={styles.copyrightBadge}>
          <Text style={styles.copyrightText}>RexCash © 2026 Yuda Pratama</Text>
        </View>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: colors.canvas,
    zIndex: 9999,
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
  },
  topHeaderWrap: {
    alignItems: 'center',
  },
  topPill: {
    backgroundColor: colors.inkBlack,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: radii.full,
    borderWidth: 2,
    borderColor: colors.inkBlack,
  },
  topPillText: {
    ...typography.labelBadge,
    fontSize: 10,
    color: colors.canvas,
    fontWeight: '900',
    letterSpacing: 1.2,
  },
  centerContent: {
    width: '100%',
    alignItems: 'center',
    gap: 24,
  },
  panelWrapper: {
    width: PANEL_WIDTH,
    position: 'relative',
    paddingRight: 5,
    paddingBottom: 5,
  },
  panelShadow: {
    position: 'absolute',
    top: 5,
    left: 5,
    right: 0,
    bottom: 0,
    backgroundColor: colors.inkBlack,
    borderRadius: radii.xl,
  },
  panelCard: {
    width: '100%',
    backgroundColor: colors.canvas,
    borderWidth: 3,
    borderColor: colors.inkBlack,
    borderRadius: radii.xl,
    paddingTop: 22,
    paddingBottom: 14,
    paddingHorizontal: 16,
    overflow: 'hidden',
  },
  sfxBadge: {
    position: 'absolute',
    top: 10,
    left: 12,
    backgroundColor: '#FFE600',
    borderWidth: 2,
    borderColor: colors.inkBlack,
    borderRadius: radii.default,
    paddingHorizontal: 8,
    paddingVertical: 2,
    transform: [{ rotate: '-4deg' }],
    zIndex: 5,
  },
  sfxText: {
    ...typography.labelBadge,
    fontSize: 10,
    fontWeight: '900',
    color: colors.inkBlack,
  },
  chaseStage: {
    width: '100%',
    height: 132,
    position: 'relative',
    justifyContent: 'flex-end',
  },
  tRexActor: {
    position: 'absolute',
    left: 0,
    bottom: -4,
    flexDirection: 'row',
    alignItems: 'flex-end',
    zIndex: 4,
  },
  dustBehind: {
    position: 'absolute',
    left: -30,
    bottom: 14,
    zIndex: 2,
  },
  tRexGif: {
    width: TREX_SIZE,
    height: TREX_SIZE,
    backgroundColor: 'transparent',
  },
  coinSlot: {
    position: 'absolute',
    right: 8,
    bottom: 22,
    width: 52,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 3,
  },
  sparkleTopRight: {
    position: 'absolute',
    top: -10,
    right: -6,
  },
  sparkleBottomLeft: {
    position: 'absolute',
    bottom: -6,
    left: -10,
  },
  sparkleTopLeft: {
    position: 'absolute',
    top: -8,
    left: -6,
  },
  chompPopup: {
    position: 'absolute',
    right: 4,
    top: 6,
    zIndex: 10,
  },
  chompBalloon: {
    backgroundColor: colors.primaryImpact,
    borderWidth: 2.5,
    borderColor: colors.inkBlack,
    borderRadius: radii.default,
    paddingHorizontal: 10,
    paddingVertical: 4,
    shadowColor: colors.inkBlack,
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 3,
  },
  chompText: {
    ...typography.labelBadge,
    fontSize: 11,
    fontWeight: '900',
    color: colors.onPrimary,
  },
  trackWrap: {
    width: '100%',
    marginTop: 2,
    gap: 5,
  },
  trackSolidLine: {
    width: '100%',
    height: 3,
    backgroundColor: colors.inkBlack,
    borderRadius: radii.full,
  },
  trackDashMask: {
    width: '100%',
    height: 6,
    overflow: 'hidden',
  },
  trackDashRow: {
    flexDirection: 'row',
  },
  brandBlock: {
    alignItems: 'center',
    gap: 8,
  },
  brandTitle: {
    fontSize: 40,
    lineHeight: 44,
    fontWeight: '900',
    letterSpacing: -1.2,
    color: colors.inkBlack,
  },
  brandTitleAccent: {
    color: colors.primaryImpact,
  },
  taglineBadge: {
    backgroundColor: colors.surfaceContainerLowest,
    borderWidth: 2,
    borderColor: colors.inkBlack,
    borderRadius: radii.full,
    paddingHorizontal: 14,
    paddingVertical: 5,
    shadowColor: colors.inkBlack,
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 2,
  },
  taglineText: {
    ...typography.labelBadge,
    fontSize: 11,
    fontWeight: '900',
    color: colors.inkBlack,
    letterSpacing: 0.8,
  },
  progressSection: {
    width: PANEL_WIDTH,
    gap: 8,
  },
  progressMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 2,
  },
  statusText: {
    ...typography.bodySm,
    fontWeight: '700',
    color: colors.onSurfaceVariant,
  },
  percentText: {
    ...typography.labelBadge,
    fontSize: 12,
    fontWeight: '900',
    color: colors.primaryImpact,
  },
  progressTrack: {
    width: '100%',
    height: 12,
    backgroundColor: colors.surfaceContainerLowest,
    borderWidth: 2.5,
    borderColor: colors.inkBlack,
    borderRadius: radii.full,
    overflow: 'hidden',
    padding: 1.5,
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.primaryImpact,
    borderRadius: radii.full,
  },
  footerWrap: {
    alignItems: 'center',
  },
  copyrightBadge: {
    backgroundColor: colors.surfaceContainerLowest,
    borderWidth: 2,
    borderColor: colors.inkBlack,
    borderRadius: radii.default,
    paddingHorizontal: 12,
    paddingVertical: 5,
    shadowColor: colors.inkBlack,
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 2,
  },
  copyrightText: {
    ...typography.labelBadge,
    fontSize: 11,
    fontWeight: '900',
    color: colors.inkBlack,
    letterSpacing: 0.5,
  },
});

export default AnimatedSplashScreen;
