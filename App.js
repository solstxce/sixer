import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { AppProvider, useApp } from './src/context/AppContext';
import { initializeSync, stopSync } from './src/services/sync';
import AppNavigator from './src/navigation/AppNavigator';

function AppContent() {
  const { loadState, setFirebaseConfigured } = useApp();

  useEffect(() => {
    initializeSync(loadState, null).then((configured) => {
      if (configured) setFirebaseConfigured(true);
    });
    return () => stopSync();
  }, []);

  return (
    <NavigationContainer>
      <StatusBar style="light" />
      <AppNavigator />
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
