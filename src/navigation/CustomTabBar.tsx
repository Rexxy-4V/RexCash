import React from 'react';
import { View, Text, StyleSheet, Pressable, Platform } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  interpolate,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Home, Wallet, Plus, Receipt, User } from 'lucide-react-native';
import { colors, borders, typography, radii } from '../theme/brutalist';
import { playClickSound } from '../utils/sound';
import { useAppTheme } from '../context/AppContext';

export type TabKey = 'beranda' | 'kantong' | 'riwayat' | 'akun';

export interface CustomTabBarProps {
  activeTab: TabKey;
  onTabPress: (tab: TabKey) => void;
  onAddPress: () => void;
}

export const CustomTabBar: React.FC<CustomTabBarProps> = ({
  activeTab,
  onTabPress,
  onAddPress,
}) => {
  const insets = useSafeAreaInsets();
  const { colors: themeColors } = useAppTheme();
  const bottomInset = Math.max(insets.bottom, Platform.OS === 'android' ? 12 : 16);

  // Center button spring press physics
  const centerPressed = useSharedValue(0);

  const handleCenterIn = () => {
    centerPressed.value = withSpring(1, { damping: 15, stiffness: 350 });
  };

  const handleCenterOut = () => {
    centerPressed.value = withSpring(0, { damping: 12, stiffness: 300 });
  };

  const handleTabPress = (tab: TabKey) => {
    playClickSound();
    onTabPress(tab);
  };

  const handleCenterPress = () => {
    playClickSound();
    onAddPress();
  };

  const centerAnimatedStyle = useAnimatedStyle(() => {
    const translate = interpolate(centerPressed.value, [0, 1], [0, 2.5]);
    const scale = interpolate(centerPressed.value, [0, 1], [1, 0.96]);
    return {
      transform: [
        { translateX: translate },
        { translateY: translate },
        { scale },
      ],
    };
  });

  return (
    <View
      style={[
        styles.tabBarContainer,
        {
          paddingBottom: bottomInset,
          backgroundColor: themeColors.background,
          borderTopColor: themeColors.border,
          shadowColor: themeColors.shadow,
        },
      ]}
    >
      <View style={styles.tabBarInner}>
        {/* Tab 1: Beranda */}
        <Pressable
          style={styles.tabItem}
          onPress={() => handleTabPress('beranda')}
        >
          <Home
            size={24}
            color={activeTab === 'beranda' ? themeColors.primary : themeColors.inkMuted}
            strokeWidth={activeTab === 'beranda' ? 2.5 : 2}
          />
          <Text
            style={[
              styles.tabLabel,
              { color: themeColors.inkMuted },
              activeTab === 'beranda' && [styles.tabLabelActive, { color: themeColors.primary }],
            ]}
          >
            Beranda
          </Text>
        </Pressable>

        {/* Tab 2: Kantong */}
        <Pressable
          style={styles.tabItem}
          onPress={() => handleTabPress('kantong')}
        >
          <Wallet
            size={24}
            color={activeTab === 'kantong' ? themeColors.primary : themeColors.inkMuted}
            strokeWidth={activeTab === 'kantong' ? 2.5 : 2}
          />
          <Text
            style={[
              styles.tabLabel,
              { color: themeColors.inkMuted },
              activeTab === 'kantong' && [styles.tabLabelActive, { color: themeColors.primary }],
            ]}
          >
            Kantong
          </Text>
        </Pressable>

        {/* Center Button: Tambah Transaksi with Reanimated Spring Physics & Sound */}
        <View style={styles.centerButtonWrapper}>
          <Pressable
            onPress={handleCenterPress}
            onPressIn={handleCenterIn}
            onPressOut={handleCenterOut}
            accessibilityLabel="Tambah Transaksi"
          >
            <Animated.View
              style={[
                styles.centerCircleButton,
                {
                  backgroundColor: themeColors.primary,
                  borderColor: themeColors.border,
                  shadowColor: themeColors.shadow,
                },
                centerAnimatedStyle,
              ]}
            >
              <Plus size={30} color={themeColors.primaryText} strokeWidth={3} />
            </Animated.View>
          </Pressable>
          <Text style={[styles.centerButtonLabel, { color: themeColors.primary }]}>TAMBAH</Text>
        </View>

        {/* Tab 3: Riwayat */}
        <Pressable
          style={styles.tabItem}
          onPress={() => handleTabPress('riwayat')}
        >
          <Receipt
            size={24}
            color={activeTab === 'riwayat' ? themeColors.primary : themeColors.inkMuted}
            strokeWidth={activeTab === 'riwayat' ? 2.5 : 2}
          />
          <Text
            style={[
              styles.tabLabel,
              { color: themeColors.inkMuted },
              activeTab === 'riwayat' && [styles.tabLabelActive, { color: themeColors.primary }],
            ]}
          >
            Riwayat
          </Text>
        </Pressable>

        {/* Tab 4: Akun */}
        <Pressable
          style={styles.tabItem}
          onPress={() => handleTabPress('akun')}
        >
          <User
            size={24}
            color={activeTab === 'akun' ? themeColors.primary : themeColors.inkMuted}
            strokeWidth={activeTab === 'akun' ? 2.5 : 2}
          />
          <Text
            style={[
              styles.tabLabel,
              { color: themeColors.inkMuted },
              activeTab === 'akun' && [styles.tabLabelActive, { color: themeColors.primary }],
            ]}
          >
            Akun
          </Text>
        </Pressable>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  tabBarContainer: {
    backgroundColor: 'rgba(252, 249, 239, 0.98)',
    borderTopWidth: borders.keyline,
    borderTopColor: colors.borderBlack,
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 90,
    shadowColor: colors.inkBlack,
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 8,
  },
  tabBarInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    height: 60,
    paddingHorizontal: 8,
    position: 'relative',
  },
  tabItem: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 60,
    height: 52,
    gap: 3,
  },
  tabLabel: {
    ...typography.labelCaption,
    color: colors.onSurfaceVariant,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    fontSize: 10,
    fontWeight: '700',
  },
  tabLabelActive: {
    color: colors.primary,
    fontWeight: '900',
  },
  centerButtonWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    top: -16,
    width: 68,
  },
  centerCircleButton: {
    width: 56,
    height: 56,
    borderRadius: radii.full,
    backgroundColor: colors.primary,
    borderWidth: borders.keyline,
    borderColor: colors.borderBlack,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.inkBlack,
    shadowOffset: { width: 3, height: 3 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 6,
  },
  centerButtonLabel: {
    ...typography.labelBadge,
    fontSize: 9,
    color: colors.primary,
    textTransform: 'uppercase',
    marginTop: 3,
    letterSpacing: 0.8,
    fontWeight: '900',
  },
});

export default CustomTabBar;
