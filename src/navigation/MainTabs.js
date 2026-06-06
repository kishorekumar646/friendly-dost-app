import React from 'react';
import { Text } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import DiscoverScreen from '../screens/DiscoverScreen';
import ConnectionsScreen from '../screens/ConnectionsScreen';
import ChatsListScreen from '../screens/ChatsListScreen';
import ProfileScreen from '../screens/ProfileScreen';
import { colors } from '../lib/theme';

const Tab = createBottomTabNavigator();

const icon = (glyph) => ({ color }) => (
  <Text style={{ fontSize: 20, color }}>{glyph}</Text>
);

export default function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        headerStyle: { backgroundColor: colors.bg },
        headerTitleStyle: { color: colors.text },
      }}
    >
      <Tab.Screen
        name="Discover"
        component={DiscoverScreen}
        options={{ tabBarIcon: icon('🔥') }}
      />
      <Tab.Screen
        name="Connections"
        component={ConnectionsScreen}
        options={{ tabBarIcon: icon('🤝') }}
      />
      <Tab.Screen
        name="Chats"
        component={ChatsListScreen}
        options={{ tabBarIcon: icon('💬') }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ tabBarIcon: icon('🙂') }}
      />
    </Tab.Navigator>
  );
}
