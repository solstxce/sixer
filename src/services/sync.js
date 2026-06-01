import {
  getFirebaseConfig, initFirebase, isFirebaseReady,
  pushToFirestore, deleteFromFirestore, pullAllFromFirestore,
  subscribeToAll, unsubscribeAll,
} from './firebase';

let syncInitialized = false;
let unsubscribers = [];
let currentLoadState = null;
let currentDispatch = null;

export async function initializeSync(loadStateFn, dispatch) {
  currentLoadState = loadStateFn;
  currentDispatch = dispatch;

  const config = await getFirebaseConfig();
  if (!config?.projectId) {
    console.log('[Sync] Firebase not configured. Running offline.');
    return false;
  }

  await initFirebase();
  if (!isFirebaseReady()) {
    console.log('[Sync] Firebase init failed. Running offline.');
    return false;
  }

  // Pull all data from Firestore on first sync
  const remoteData = await pullAllFromFirestore();
  if (remoteData) {
    const hasData = Object.values(remoteData).some(arr => arr.length > 0);
    if (hasData) {
      // Remote has data — use it
      currentLoadState(remoteData);
    }
    // Else: local seed data stays
  }

  // Subscribe to real-time updates
  unsubscribers = subscribeToAll((entityType, data) => {
    // Handle incoming updates from other devices
    // This is a simple sync — it sets the full collection
    // In production you'd do proper diffing/merging
    console.log(`[Sync] Received update for ${entityType}: ${data.length} items`);
  });

  syncInitialized = true;
  return true;
}

export function pushUpdate(entityType, data) {
  if (!syncInitialized || !isFirebaseReady()) return;
  pushToFirestore(entityType, data);
}

export function pushDelete(entityType, id) {
  if (!syncInitialized || !isFirebaseReady()) return;
  deleteFromFirestore(entityType, id);
}

export function stopSync() {
  unsubscribeAll();
  syncInitialized = false;
}

export function isSyncing() {
  return syncInitialized;
}
