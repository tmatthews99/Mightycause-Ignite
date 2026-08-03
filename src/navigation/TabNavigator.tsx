// ============================================================
// Bottom Tab Navigator — 5 tabs + haptic feedback
// ============================================================
import React from 'react';
import { StyleSheet, useColorScheme, Platform, View, Text } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import HomeScreen from '../screens/HomeScreen';
import MoneyScreen from '../screens/MoneyScreen';
import ImpactScreen from '../screens/ImpactScreen';
import SupportersScreen from '../screens/SupportersScreen';
import GrowScreen from '../screens/GrowScreen';
import FloatingMic from '../components/FloatingMic';
import { useDonationStore } from '../stores/donationStore';
import type { RootTabParamList } from '../types';
import { COLORS, FONT_SIZES } from '../constants/theme';

const Tab = createBottomTabNavigator<RootTabParamList>();

const TAB_ICONS: Record<
  keyof RootTabParamList,
  { focused: keyof typeof Ionicons.glyphMap; default: keyof typeof Ionicons.glyphMap }
> = {
  Home: { focused: 'chatbubbles', default: 'chatbubbles-outline' },
  Money: { focused: 'cash', default: 'cash-outline' },
  Impact: { focused: 'flame', default: 'flame-outline' },
  Supporters: { focused: 'people', default: 'people-outline' },
  Grow: { focused: 'rocket', default: 'rocket-outline' },
};

function MoneyTabIcon({ focused, color, size }: { focused: boolean; color: string; size: number }) {
  const donationCount = useDonationStore((s) => s.donations.length);
  const iconName = focused ? TAB_ICONS.Money.focused : TAB_ICONS.Money.default;

  return (
    <View>
      <Ionicons name={iconName} size={size} color={color} />
      {donationCount > 0 && (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>
            {donationCount > 99 ? '99+' : donationCount}
          </Text>
        </View>
      )}
    </View>
  );
}

export default function TabNavigator() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  return (
    <View style={styles.container}>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarIcon: ({ focused, color, size }) => {
            if (route.name === 'Money') {
              return <MoneyTabIcon focused={focused} color={color} size={size} />;
            }
            const icons = TAB_ICONS[route.name];
            const iconName = focused ? icons.focused : icons.default;
            return <Ionicons name={iconName} size={size} color={color} />;
          },
          tabBarActiveTintColor: COLORS.primary[500],
          tabBarInactiveTintColor: COLORS.text.muted,
          tabBarStyle: {
            backgroundColor: isDark ? COLORS.surface.dark : COLORS.white,
            borderTopColor: isDark
              ? 'rgba(148,163,184,0.1)'
              : 'rgba(15,23,42,0.06)',
            height: Platform.OS === 'ios' ? 88 : 64,
            paddingBottom: Platform.OS === 'ios' ? 28 : 8,
            paddingTop: 8,
          },
          tabBarLabelStyle: {
            fontSize: 11,
            fontWeight: '600',
          },
        })}
        screenListeners={{
          tabPress: () => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          },
        }}
      >
        <Tab.Screen name="Home" component={HomeScreen} />
        <Tab.Screen name="Money" component={MoneyScreen} />
        <Tab.Screen name="Impact" component={ImpactScreen} />
        <Tab.Screen name="Supporters" component={SupportersScreen} />
        <Tab.Screen name="Grow" component={GrowScreen} />
      </Tab.Navigator>

      <FloatingMic />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -10,
    backgroundColor: '#ef4444',
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    color: COLORS.white,
    fontSize: FONT_SIZES.xs - 2,
    fontWeight: '700',
  },
});
