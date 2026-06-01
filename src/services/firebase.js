import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getFirestore, enableMultiTabIndexedDbPersistence,
  collection, doc, setDoc, deleteDoc, getDocs, onSnapshot,
} from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

const STORAGE_KEY = '@sixer_firebase_config';
let app = null;
let db = null;
let unsubscribeHandlers = [];

export async function getFirebaseConfig() {
  try {
    const saved = await AsyncStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
}

export async function initFirebase() {
  const config = await getFirebaseConfig();
  if (!config || !config.projectId) {
    console.log('[Firebase] No configuration found. Skipping initialization.');
    return null;
  }

  try {
    const firebaseConfig = {
      projectId: config.projectId,
      apiKey: config.apiKey,
      databaseURL: config.dbUrl,
      storageBucket: config.storageBucket,
    };

    app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
    db = getFirestore(app);

    // Enable offline persistence (web only in v9+)
    if (Platform.OS === 'web') {
      try {
        await enableMultiTabIndexedDbPersistence(db);
      } catch (err) {
        if (err.code === 'failed-precondition') {
          console.log('[Firebase] Persistence already enabled');
        } else if (err.code === 'unimplemented') {
          console.log('[Firebase] Persistence not supported');
        }
      }
    } else {
      // On native, Firestore has built-in offline support in the SDK
      console.log('[Firebase] Native offline persistence is automatic');
    }

    console.log('[Firebase] Initialized successfully');
    return db;
  } catch (err) {
    console.error('[Firebase] Init failed:', err);
    return null;
  }
}

export function getDb() {
  return db;
}

export function isFirebaseReady() {
  return db !== null;
}

// Collection references
const COLLECTIONS = {
  teams: 'teams',
  players: 'players',
  matches: 'matches',
  innings: 'innings',
  battingInnings: 'battingInnings',
  bowlingInnings: 'bowlingInnings',
};

// Push local data to Firestore
export async function pushToFirestore(entityType, data) {
  if (!db || !data?.id) return;
  try {
    const colRef = collection(db, COLLECTIONS[entityType] || entityType);
    await setDoc(doc(colRef, data.id), {
      ...data,
      updatedAt: new Date().toISOString(),
    });
  } catch (err) {
    console.error(`[Firebase] Error pushing ${entityType}:`, err);
  }
}

// Delete document from Firestore
export async function deleteFromFirestore(entityType, id) {
  if (!db || !id) return;
  try {
    const colRef = collection(db, COLLECTIONS[entityType] || entityType);
    await deleteDoc(doc(colRef, id));
  } catch (err) {
    console.error(`[Firebase] Error deleting ${entityType}:`, err);
  }
}

// Pull all data from Firestore
export async function pullAllFromFirestore() {
  if (!db) return null;
  const result = {};
  try {
    for (const [key, colName] of Object.entries(COLLECTIONS)) {
      const colRef = collection(db, colName);
      const snapshot = await getDocs(colRef);
      result[key] = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    }
    return result;
  } catch (err) {
    console.error('[Firebase] Error pulling data:', err);
    return null;
  }
}

// Subscribe to real-time updates
export function subscribeToUpdates(entityType, callback) {
  if (!db) return null;
  const colRef = collection(db, COLLECTIONS[entityType] || entityType);
  const unsub = onSnapshot(colRef, (snapshot) => {
    const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    callback(entityType, data);
  }, (err) => {
    console.error(`[Firebase] Snapshot error for ${entityType}:`, err);
  });
  unsubscribeHandlers.push(unsub);
  return unsub;
}

// Subscribe to all collections
export function subscribeToAll(callback) {
  const unsubs = [];
  for (const key of Object.keys(COLLECTIONS)) {
    const unsub = subscribeToUpdates(key, callback);
    if (unsub) unsubs.push(unsub);
  }
  return unsubs;
}

// Cleanup all subscriptions
export function unsubscribeAll() {
  unsubscribeHandlers.forEach(unsub => unsub());
  unsubscribeHandlers = [];
}

export { COLLECTIONS };
