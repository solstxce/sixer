import React, { useState, useEffect } from 'react';
import {
  View, Text, TextInput, Pressable, ScrollView,
  Alert, StyleSheet, ActivityIndicator,
} from 'react-native';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import { useApp } from '../context/AppContext';
import { colors, spacing, borderRadius } from '../theme';

const STORAGE_KEYS = {
  FIREBASE_CONFIG: '@sixer_firebase_config',
  GITHUB_REPO: '@sixer_github_repo',
};

export default function SettingsScreen() {
  const { setFirebaseConfigured, latestVersion, setLatestVersion } = useApp();

  // Firebase config
  const [projectId, setProjectId] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [dbUrl, setDbUrl] = useState('');
  const [storageBucket, setStorageBucket] = useState('');

  // GitHub
  const [githubRepo, setGithubRepo] = useState('solstxce/sixer');
  const [checkingUpdate, setCheckingUpdate] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState(0);

  // Load saved config on mount
  useEffect(() => {
    (async () => {
      try {
        const savedConfig = await AsyncStorage.getItem(STORAGE_KEYS.FIREBASE_CONFIG);
        if (savedConfig) {
          const config = JSON.parse(savedConfig);
          setProjectId(config.projectId || '');
          setApiKey(config.apiKey || '');
          setDbUrl(config.dbUrl || '');
          setStorageBucket(config.storageBucket || '');
          if (config.projectId) setFirebaseConfigured(true);
        }
        const savedRepo = await AsyncStorage.getItem(STORAGE_KEYS.GITHUB_REPO);
        if (savedRepo) setGithubRepo(savedRepo);
      } catch (e) {
        // Ignore read errors
      }
    })();
  }, []);

  const saveFirebaseConfig = async () => {
    const config = { projectId, apiKey, dbUrl, storageBucket };
    await AsyncStorage.setItem(STORAGE_KEYS.FIREBASE_CONFIG, JSON.stringify(config));
    if (projectId) {
      setFirebaseConfigured(true);
      Alert.alert('Saved', 'Firebase configuration saved. Restart app to apply.');
    } else {
      setFirebaseConfigured(false);
      Alert.alert('Cleared', 'Firebase configuration cleared.');
    }
  };

  const saveGithubRepo = async () => {
    await AsyncStorage.setItem(STORAGE_KEYS.GITHUB_REPO, githubRepo);
    Alert.alert('Saved', `GitHub repo set to ${githubRepo}`);
  };

  const checkForUpdates = async () => {
    if (!githubRepo.trim()) {
      Alert.alert('Required', 'Please enter a GitHub repo first.');
      return;
    }
    setCheckingUpdate(true);
    try {
      const response = await fetch(
        `https://api.github.com/repos/${githubRepo.trim()}/releases/latest`,
        { headers: { Accept: 'application/vnd.github.v3+json' } }
      );
      if (!response.ok) {
        if (response.status === 404) {
          Alert.alert('No Releases', 'No releases found for this repo.');
        } else if (response.status === 403) {
          Alert.alert('Rate Limited', 'GitHub API rate limit reached. Try again later.');
        } else {
          Alert.alert('Error', `GitHub API responded with ${response.status}`);
        }
        setCheckingUpdate(false);
        return;
      }
      const release = await response.json();
      const latestTag = release.tag_name.replace(/^v/, '');
      const currentVersion = Constants.expoConfig?.version || '1.0.0';

      setLatestVersion(latestTag);

      if (compareVersions(latestTag, currentVersion) > 0) {
        Alert.alert(
          'Update Available',
          `Version ${latestTag} is available (you have ${currentVersion}).\n\n${release.body ? release.body.slice(0, 200) : ''}\n\nDownload and install?`,
          [
            { text: 'Later', style: 'cancel' },
            { text: 'Download', onPress: () => downloadUpdate(release) },
          ]
        );
      } else {
        Alert.alert('Up to Date', `You're on the latest version (${currentVersion}).`);
      }
    } catch (err) {
      Alert.alert('Error', `Failed to check updates: ${err.message}`);
    }
    setCheckingUpdate(false);
  };

  const compareVersions = (a, b) => {
    const pa = a.split('.').map(Number);
    const pb = b.split('.').map(Number);
    for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
      const na = pa[i] || 0;
      const nb = pb[i] || 0;
      if (na > nb) return 1;
      if (na < nb) return -1;
    }
    return 0;
  };

  const downloadUpdate = async (release) => {
    // Find APK asset
    const apkAsset = release.assets.find(a => a.name.endsWith('.apk'));
    if (!apkAsset) {
      Alert.alert('No APK', 'No APK found in this release. The release may only contain source code.');
      return;
    }
    setDownloading(true);
    setDownloadProgress(0);
    try {
      // Will be implemented fully in Sub-Task 8
      Alert.alert('Coming Soon', 'Full download and install flow will be implemented in the next update.');
    } catch (err) {
      Alert.alert('Download Failed', err.message);
    }
    setDownloading(false);
    setDownloadProgress(0);
  };

  const appVersion = Constants.expoConfig?.version || '1.0.0';

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Firebase Section */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <MaterialCommunityIcons name="firebase" size={20} color={colors.accent} />
          <Text style={styles.sectionTitle}>  Firebase Sync</Text>
        </View>
        <View style={styles.card}>
          <Text style={styles.label}>Project ID</Text>
          <TextInput style={styles.input} value={projectId} onChangeText={setProjectId} placeholder="my-project-id" placeholderTextColor={colors.textMuted} />

          <Text style={styles.label}>API Key</Text>
          <TextInput style={styles.input} value={apiKey} onChangeText={setApiKey} placeholder="AIzaSy..." placeholderTextColor={colors.textMuted} secureTextEntry />

          <Text style={styles.label}>Database URL</Text>
          <TextInput style={styles.input} value={dbUrl} onChangeText={setDbUrl} placeholder="https://my-project.firebaseio.com" placeholderTextColor={colors.textMuted} />

          <Text style={styles.label}>Storage Bucket</Text>
          <TextInput style={styles.input} value={storageBucket} onChangeText={setStorageBucket} placeholder="my-project.appspot.com" placeholderTextColor={colors.textMuted} />

          <Pressable style={styles.saveBtn} onPress={saveFirebaseConfig}>
            <MaterialCommunityIcons name="content-save" size={18} color={colors.background} />
            <Text style={styles.saveBtnText}>  Save Firebase Config</Text>
          </Pressable>
        </View>
      </View>

      {/* GitHub Auto-Update Section */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <MaterialCommunityIcons name="github" size={20} color={colors.accent} />
          <Text style={styles.sectionTitle}>  Auto-Update</Text>
        </View>
        <View style={styles.card}>
          <Text style={styles.label}>GitHub Repo</Text>
          <TextInput
            style={styles.input}
            value={githubRepo}
            onChangeText={setGithubRepo}
            placeholder="owner/repo"
            placeholderTextColor={colors.textMuted}
            autoCapitalize="none"
          />
          <Pressable style={styles.saveBtnSmall} onPress={saveGithubRepo}>
            <Text style={styles.saveBtnSmallText}>Save Repo</Text>
          </Pressable>

          <View style={styles.updateRow}>
            <View style={styles.versionInfo}>
              <Text style={styles.versionLabel}>Current: v{appVersion}</Text>
              {latestVersion && (
                <Text style={styles.versionLabel}>Latest: v{latestVersion}</Text>
              )}
            </View>
            <Pressable
              style={[styles.checkBtn, checkingUpdate && styles.checkBtnDisabled]}
              onPress={checkForUpdates}
              disabled={checkingUpdate}
            >
              {checkingUpdate ? (
                <ActivityIndicator size="small" color={colors.background} />
              ) : (
                <>
                  <Ionicons name="refresh" size={16} color={colors.background} />
                  <Text style={styles.checkBtnText}>  Check</Text>
                </>
              )}
            </Pressable>
          </View>

          {downloading && (
            <View style={styles.progressBar}>
              <View style={[styles.progressFill, { width: `${downloadProgress}%` }]} />
            </View>
          )}
        </View>
      </View>

      {/* About Section */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <MaterialCommunityIcons name="information" size={20} color={colors.accent} />
          <Text style={styles.sectionTitle}>  About</Text>
        </View>
        <View style={styles.aboutCard}>
          <View style={styles.aboutRow}>
            <Text style={styles.aboutLabel}>App</Text>
            <Text style={styles.aboutValue}>Sixer</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.aboutRow}>
            <Text style={styles.aboutLabel}>Version</Text>
            <Text style={styles.aboutValue}>v{appVersion}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.aboutRow}>
            <Text style={styles.aboutLabel}>Build</Text>
            <Text style={styles.aboutValue}>{Constants.expoConfig?.ios?.buildNumber || '1'}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.aboutRow}>
            <Text style={styles.aboutLabel}>SDK</Text>
            <Text style={styles.aboutValue}>Expo {Constants.expoConfig?.sdkVersion || '56'}</Text>
          </View>
        </View>
      </View>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { paddingBottom: spacing.xl },
  section: { margin: spacing.md, marginBottom: 0 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.sm },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: colors.textPrimary },
  card: {
    backgroundColor: colors.surface, borderRadius: borderRadius.md,
    padding: spacing.md, borderWidth: 1, borderColor: colors.border,
  },
  label: {
    fontSize: 12, fontWeight: '600', color: colors.textMuted,
    textTransform: 'uppercase', letterSpacing: 0.5, marginTop: spacing.sm, marginBottom: spacing.xs,
  },
  input: {
    backgroundColor: colors.surfaceLight, borderRadius: borderRadius.sm,
    padding: spacing.sm + 2, fontSize: 14, color: colors.textPrimary,
    borderWidth: 1, borderColor: colors.border, marginBottom: spacing.xs,
  },
  saveBtn: {
    flexDirection: 'row', backgroundColor: colors.accent, borderRadius: borderRadius.sm,
    padding: spacing.sm + 2, alignItems: 'center', justifyContent: 'center',
    marginTop: spacing.md,
  },
  saveBtnText: { fontSize: 14, fontWeight: '700', color: colors.background },
  saveBtnSmall: {
    alignSelf: 'flex-end', paddingVertical: spacing.xs + 2, paddingHorizontal: spacing.sm,
    marginTop: spacing.xs,
  },
  saveBtnSmallText: { fontSize: 13, fontWeight: '600', color: colors.accent },
  updateRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    marginTop: spacing.md, paddingTop: spacing.md,
    borderTopWidth: 1, borderTopColor: colors.border,
  },
  versionInfo: {},
  versionLabel: { fontSize: 13, color: colors.textSecondary, marginBottom: 2 },
  checkBtn: {
    flexDirection: 'row', backgroundColor: colors.accent, borderRadius: borderRadius.sm,
    paddingVertical: spacing.sm, paddingHorizontal: spacing.md, alignItems: 'center',
  },
  checkBtnDisabled: { opacity: 0.6 },
  checkBtnText: { fontSize: 14, fontWeight: '700', color: colors.background },
  progressBar: { height: 4, backgroundColor: colors.surfaceLight, borderRadius: 2, marginTop: spacing.sm, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: colors.accent, borderRadius: 2 },
  aboutCard: {
    backgroundColor: colors.surface, borderRadius: borderRadius.md,
    overflow: 'hidden', borderWidth: 1, borderColor: colors.border,
  },
  aboutRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    paddingVertical: spacing.sm + 2, paddingHorizontal: spacing.md,
  },
  aboutLabel: { fontSize: 14, color: colors.textSecondary },
  aboutValue: { fontSize: 14, fontWeight: '600', color: colors.textPrimary },
  divider: { height: 1, backgroundColor: colors.border, marginHorizontal: spacing.md },
});
