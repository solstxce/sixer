import React from 'react';
import { View, Text } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors } from '../theme';

import HomeScreen from '../screens/HomeScreen';
import MatchListScreen from '../screens/MatchListScreen';
import MatchDetailScreen from '../screens/MatchDetailScreen';
import NewMatchScreen from '../screens/NewMatchScreen';
import PlayerListScreen from '../screens/PlayerListScreen';
import PlayerDetailScreen from '../screens/PlayerDetailScreen';
import SettingsScreen from '../screens/SettingsScreen';

const Tab = createBottomTabNavigator();
const MatchesStack = createNativeStackNavigator();
const PlayersStack = createNativeStackNavigator();

function MatchesStackNavigator() {
  return (
    <MatchesStack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.accent,
        headerTitleStyle: { fontWeight: '700' },
      }}
    >
      <MatchesStack.Screen name="MatchList" component={MatchListScreen} options={{ title: 'Matches' }} />
      <MatchesStack.Screen name="MatchDetail" component={MatchDetailScreen} options={{ title: 'Scorecard' }} />
      <MatchesStack.Screen name="NewMatch" component={NewMatchScreen} options={{ title: 'New Match' }} />
    </MatchesStack.Navigator>
  );
}

function PlayersStackNavigator() {
  return (
    <PlayersStack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.accent,
        headerTitleStyle: { fontWeight: '700' },
      }}
    >
      <PlayersStack.Screen name="PlayerList" component={PlayerListScreen} options={{ title: 'Players' }} />
      <PlayersStack.Screen name="PlayerDetail" component={PlayerDetailScreen} options={{ title: 'Player Stats' }} />
    </PlayersStack.Navigator>
  );
}

export default function AppNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.accent,
        headerTitleStyle: { fontWeight: '700' },
        tabBarStyle: {
          backgroundColor: colors.background,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          paddingBottom: 6,
          paddingTop: 6,
          height: 62,
        },
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textMuted,
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarLabel: 'Home',
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="home" size={size} color={color} />
          ),
          headerTitle: () => (
            <View>
              <Text style={{ color: colors.accent, fontSize: 20, fontWeight: '800' }}>Sixer</Text>
              <Text style={{ color: colors.textMuted, fontSize: 11, fontWeight: '500' }}>Cricket Tracker</Text>
            </View>
          ),
          headerTitleStyle: { flexDirection: 'column', alignItems: 'flex-start' },
        }}
      />
      <Tab.Screen
        name="MatchesTab"
        component={MatchesStackNavigator}
        options={{
          tabBarLabel: 'Matches',
          headerShown: false,
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="format-list-bulleted" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="PlayersTab"
        component={PlayersStackNavigator}
        options={{
          tabBarLabel: 'Players',
          headerShown: false,
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="account-group" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          tabBarLabel: 'Settings',
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="cog" size={size} color={color} />
          ),
          headerTitle: 'Settings',
        }}
      />
    </Tab.Navigator>
  );
}
