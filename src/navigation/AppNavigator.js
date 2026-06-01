import React from 'react';
import { View, Text } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import HomeScreen from '../screens/HomeScreen';
import AddPlayerScreen from '../screens/AddPlayerScreen';

const Tab = createBottomTabNavigator();

export default function AppNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: '#0F1923' },
        headerTintColor: '#FFD700',
        headerTitleStyle: { fontWeight: 'bold' },
        tabBarStyle: { backgroundColor: '#0F1923', borderTopColor: '#1E2A38', borderTopWidth: 1, paddingBottom: 5, paddingTop: 5, height: 60 },
        tabBarActiveTintColor: '#FFD700',
        tabBarInactiveTintColor: '#8892A4',
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarLabel: 'Players',
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="cricket" size={size} color={color} />
          ),
          headerTitle: () => (
            <View>
              <Text style={{ color: '#FFD700', fontSize: 20, fontWeight: '800' }}>IPL Tracker</Text>
              <Text style={{ color: '#8892A4', fontSize: 11, fontWeight: '500' }}>Batsman Statistics</Text>
            </View>
          ),
          headerTitleStyle: { flexDirection: 'column', alignItems: 'flex-start' },
        }}
      />
      <Tab.Screen
        name="AddPlayer"
        component={AddPlayerScreen}
        options={{
          tabBarLabel: 'Add',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="add-circle" size={size} color={color} />
          ),
          headerTitle: 'Add Batsman',
        }}
      />
    </Tab.Navigator>
  );
}
