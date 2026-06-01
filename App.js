import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { AppProvider, useApp } from './src/context/AppContext';
import { initializeSync, stopSync, pushUpdate } from './src/services/sync';
import { performUpdate, getGithubRepo } from './src/services/updater';
import AppNavigator from './src/navigation/AppNavigator';

function AppContent() {
  const { loadState, setFirebaseConfigured, teams, players, matches, innings, battingInnings, bowlingInnings } = useApp();

  useEffect(() => {
    initializeSync(loadState).then((configured) => {
      if (configured) setFirebaseConfigured(true);
    });
    return () => stopSync();
  }, []);

  // Push state changes to Firebase
  useEffect(() => {
    pushUpdate('teams', teams);
  }, [teams]);
  useEffect(() => {
    pushUpdate('players', players);
  }, [players]);
  useEffect(() => {
    pushUpdate('matches', matches);
  }, [matches]);
  useEffect(() => {
    pushUpdate('innings', innings);
  }, [innings]);
  useEffect(() => {
    pushUpdate('battingInnings', battingInnings);
  }, [battingInnings]);
  useEffect(() => {
    pushUpdate('bowlingInnings', bowlingInnings);
  }, [bowlingInnings]);

  // Silent update check on launch
  useEffect(() => {
    (async () => {
      try {
        const repo = await getGithubRepo();
        const result = await performUpdate(repo);
        if (result.installed) {
          console.log('Update installed:', result.version);
        }
      } catch {
        // Silent fail — user can check manually in Settings
      }
    })();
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
