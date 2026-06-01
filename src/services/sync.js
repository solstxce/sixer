import {
  getFirebaseConfig, initFirebase, isFirebaseReady,
  pushToFirestore, deleteFromFirestore, pullAllFromFirestore,
  subscribeToAll, unsubscribeAll,
} from './firebase';

let syncInitialized = false;
let unsubscribers = [];
let currentLoadState = null;

export async function initializeSync(loadStateFn) {
  currentLoadState = loadStateFn;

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
      currentLoadState(remoteData);
    }
  }

  // Subscribe to real-time updates and merge into local state
  unsubscribers = subscribeToAll((entityType, data) => {
    console.log(`[Sync] Received update for ${entityType}: ${data.length} items`);
    if (currentLoadState) {
      // Build a partial state update with only the changed collection
      const update = { [entityType]: data };
      currentLoadState(update);
    }
  });

  syncInitialized = true;
  return true;
}

export function pushUpdate(entityType, data) {
  if (!syncInitialized || !isFirebaseReady()) return;
  if (Array.isArray(data)) {
    // Push entire collection
    data.forEach(item => pushToFirestore(entityType, item));
  } else if (data?.id) {
    pushToFirestore(entityType, data);
  }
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
