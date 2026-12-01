import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  getDocFromServer,
  getFirestore,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
  type Unsubscribe,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import type { FontScalePreference, ThemePreference } from '../components/AccessibilityDrawer';

export type ViewMode = 'simple' | 'scholarly';

export interface CloudUserPreferences {
  viewMode: ViewMode;
  savedTextIds: string[];
  theme: ThemePreference;
  fontScale: FontScalePreference;
  defaultShowDevanagari: boolean;
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string | undefined;
    email: string | null | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
    tenantId: string | null | undefined;
    providerInfo: {
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }[];
  };
}

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData.map((provider) => ({
          providerId: provider.providerId,
          displayName: provider.displayName,
          email: provider.email,
          photoUrl: provider.photoURL,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

void testConnection();

export function subscribeAuthState(callback: (user: User | null) => void): Unsubscribe {
  return onAuthStateChanged(auth, callback);
}

export async function signInWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutUser(): Promise<void> {
  await signOut(auth);
}

function sanitizeSavedTextIds(ids: string[]): string[] {
  const seen = new Set<string>();
  const clean: string[] = [];
  for (const id of ids) {
    if (typeof id === 'string' && id.length >= 1 && id.length <= 80 && !seen.has(id)) {
      seen.add(id);
      clean.push(id);
      if (clean.length >= 50) break;
    }
  }
  return clean;
}

export function subscribeUserPreferences(
  userId: string,
  onData: (prefs: CloudUserPreferences | null) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const path = `userPrefs/${userId}`;
  const ref = doc(db, 'userPrefs', userId);
  return onSnapshot(
    ref,
    (snapshot) => {
      if (!snapshot.exists()) {
        onData(null);
        return;
      }
      const data = snapshot.data();
      onData({
        viewMode: data.viewMode === 'scholarly' ? 'scholarly' : 'simple',
        savedTextIds: Array.isArray(data.savedTextIds)
          ? sanitizeSavedTextIds(data.savedTextIds)
          : [],
        theme:
          data.theme === 'dark' || data.theme === 'high-contrast' ? data.theme : 'paper',
        fontScale:
          data.fontScale === 'comfortable' || data.fontScale === 'large'
            ? data.fontScale
            : 'standard',
        defaultShowDevanagari:
          typeof data.defaultShowDevanagari === 'boolean' ? data.defaultShowDevanagari : true,
      });
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, path);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) {
          onError(wrapped);
        }
      }
    }
  );
}

export async function saveUserPreferences(
  userId: string,
  prefs: CloudUserPreferences
): Promise<void> {
  const path = `userPrefs/${userId}`;
  const ref = doc(db, 'userPrefs', userId);
  const sanitizedSaved = sanitizeSavedTextIds(prefs.savedTextIds);

  try {
    const existing = await getDoc(ref);
    if (!existing.exists()) {
      await setDoc(ref, {
        userId,
        viewMode: prefs.viewMode,
        savedTextIds: sanitizedSaved,
        theme: prefs.theme,
        fontScale: prefs.fontScale,
        defaultShowDevanagari: prefs.defaultShowDevanagari,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        viewMode: prefs.viewMode,
        savedTextIds: sanitizedSaved,
        theme: prefs.theme,
        fontScale: prefs.fontScale,
        defaultShowDevanagari: prefs.defaultShowDevanagari,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
