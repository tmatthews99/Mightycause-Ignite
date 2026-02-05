// ============================================================
// Bottom Tab Navigator — 5 tabs
// ============================================================
import React from 'react';
import { StyleSheet, useColorScheme, Platform, View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import HomeScreen from '../screens/HomeScreen';
import MoneyScreen from '../screens/MoneyScreen';
import ImpactScreen from '../screens/ImpactScreen';
import SupportersScreen from '../screens/SupportersScreen';
import GrowScreen from '../screens/GrowScreen';
import FloatingMic from '../components/FloatingMic';
import type { RootTabParamList } from '../types';
import { COLORS } from '../constants/theme';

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

export default function TabNavigator() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  return (
    <View style={styles.container}>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarIcon: ({ focused, color, size }) => {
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
      >
        <Tab.Screen name="Home" component={HomeScreen} />
        <Tab.Screen name="Money" component={MoneyScreen} />
        <Tab.Screen name="Impact" component={ImpactScreen} />
        <Tab.Screen name="Supporters" component={SupportersScreen} />
        <Tab.Screen name="Grow" component={GrowScreen} />
      </Tab.Navigator>

      {/* Floating Mic — visible on ALL screens */}
      <FloatingMic />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
