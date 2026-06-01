import { Platform, Alert, Linking } from 'react-native';
import * as FileSystem from 'expo-file-system';
import * as IntentLauncher from 'expo-intent-launcher';
import Constants from 'expo-constants';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@sixer_github_repo';
const DOWNLOAD_DIR = FileSystem.cacheDirectory + 'updates/';

// Simple semver comparison (returns 1 if a > b, -1 if a < b, 0 if equal)
export function compareVersions(a, b) {
  const pa = a.replace(/^v/, '').split('.').map(Number);
  const pb = b.replace(/^v/, '').split('.').map(Number);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const na = pa[i] || 0;
    const nb = pb[i] || 0;
    if (na > nb) return 1;
    if (na < nb) return -1;
  }
  return 0;
}

// Get saved GitHub repo
export async function getGithubRepo() {
  try {
    return await AsyncStorage.getItem(STORAGE_KEY) || 'solstxce/sixer';
  } catch {
    return 'solstxce/sixer';
  }
}

// Check latest release from GitHub
export async function checkLatestRelease(repo) {
  const response = await fetch(
    `https://api.github.com/repos/${repo}/releases/latest`,
    { headers: { Accept: 'application/vnd.github.v3+json' } }
  );

  if (!response.ok) {
    if (response.status === 404) throw new Error('No releases found');
    if (response.status === 403) throw new Error('GitHub API rate limit reached');
    throw new Error(`GitHub API error: ${response.status}`);
  }

  return await response.json();
}

// Check if update is available
export async function isUpdateAvailable(repo) {
  const release = await checkLatestRelease(repo);
  const latestTag = release.tag_name.replace(/^v/, '');
  const currentVersion = Constants.expoConfig?.version || '1.0.0';
  const isNewer = compareVersions(latestTag, currentVersion) > 0;

  return {
    isAvailable: isNewer,
    latestVersion: latestTag,
    currentVersion,
    release,
  };
}

// Download APK from release asset
export async function downloadApk(release, onProgress) {
  const apkAsset = release.assets.find(a =>
    a.name.endsWith('.apk') || a.content_type === 'application/vnd.android.package-archive'
  );

  if (!apkAsset) {
    throw new Error('No APK found in this release');
  }

  // Ensure download directory exists
  const dirInfo = await FileSystem.getInfoAsync(DOWNLOAD_DIR);
  if (!dirInfo.exists) {
    await FileSystem.makeDirectoryAsync(DOWNLOAD_DIR, { intermediates: true });
  }

  const filePath = DOWNLOAD_DIR + apkAsset.name;
  const downloadResumable = FileSystem.createDownloadResumable(
    apkAsset.browser_download_url,
    filePath,
    {},
    (downloadProgress) => {
      const progress = downloadProgress.totalBytesWritten / downloadProgress.totalBytesExpectedToWrite;
      if (onProgress) onProgress(Math.round(progress * 100));
    }
  );

  const result = await downloadResumable.downloadAsync();
  if (!result || !result.uri) {
    throw new Error('Download failed — no file URI returned');
  }

  return result.uri;
}

// Install the downloaded APK
export async function installApk(apkUri) {
  if (Platform.OS !== 'android') {
    throw new Error('Auto-update is only available on Android');
  }

  try {
    // For Android 10+ (API 29+), we use IntentLauncher with content:// URI
    // The FileProvider must be configured in AndroidManifest.xml
    await IntentLauncher.startActivityAsync(
      IntentLauncher.ActivityAction.VIEW,
      {
        data: apkUri,
        type: 'application/vnd.android.package-archive',
        flags: 1, // FLAG_GRANT_READ_URI_PERMISSION
      }
    );
  } catch (err) {
    // Fallback: try using Linking to open the installer
    try {
      await Linking.openSettings(); // Just a fallback
      throw new Error(`Could not launch installer: ${err.message}`);
    } catch {
      throw new Error(`Could not launch installer: ${err.message}`);
    }
  }
}

// Perform full update check + download flow
export async function performUpdate(repo, onProgress) {
  const { isAvailable, latestVersion, currentVersion, release } = await isUpdateAvailable(repo);

  if (!isAvailable) {
    return { installed: false, message: `Already up to date (v${currentVersion})` };
  }

  const apkUri = await downloadApk(release, onProgress);
  await installApk(apkUri);

  return { installed: true, version: latestVersion };
}

// Clean up old downloaded APKs
export async function cleanupDownloads() {
  try {
    const dirInfo = await FileSystem.getInfoAsync(DOWNLOAD_DIR);
    if (dirInfo.exists) {
      await FileSystem.deleteAsync(DOWNLOAD_DIR, { idempotent: true });
    }
  } catch {
    // Ignore cleanup errors
  }
}
