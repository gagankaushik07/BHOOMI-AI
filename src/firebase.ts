import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged, User } from 'firebase/auth';
import { getFirestore, doc, getDoc, setDoc, updateDoc, collection, addDoc, serverTimestamp, query, where, getDocs, onSnapshot, getDocFromServer, initializeFirestore } from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

// Initialize Firestore with long polling to improve connectivity in restricted environments
console.log("Initializing Firebase for project:", firebaseConfig.projectId);

// Use a more robust initialization pattern
const firestoreSettings = {
  experimentalForceLongPolling: true,
  useFetchStreams: false, // Sometimes helps with "unavailable" errors
};

const databaseId = firebaseConfig.firestoreDatabaseId && firebaseConfig.firestoreDatabaseId !== '(default)' 
  ? firebaseConfig.firestoreDatabaseId 
  : undefined;

const db = initializeFirestore(app, firestoreSettings, databaseId);

console.log("Firestore initialized with long polling. Database ID:", databaseId || 'default');

export { db };
export const googleProvider = new GoogleAuthProvider();

export { signInWithPopup, signOut, onAuthStateChanged, doc, getDoc, setDoc, updateDoc, collection, addDoc, serverTimestamp, query, where, getDocs, onSnapshot };
export type { User };

// --- Error Handling ---
export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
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
  }
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData.map(provider => ({
        providerId: provider.providerId,
        displayName: provider.displayName,
        email: provider.email,
        photoUrl: provider.photoURL
      })) || []
    },
    operationType,
    path
  }
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// --- Connection Test ---
// Removed the automated connection test as it can be misleading if security rules are not set for the test path.
// Connectivity is handled by the SDK and reported via specific operation errors.

// --- Firestore Helpers ---
export async function getUserProfile(uid: string) {
  const userRef = doc(db, 'users', uid);
  try {
    const userSnap = await getDoc(userRef);
    return userSnap.exists() ? userSnap.data() : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `users/${uid}`);
  }
}

export async function createUserProfile(user: User) {
  const userRef = doc(db, 'users', user.uid);
  const profile = {
    uid: user.uid,
    email: user.email,
    displayName: user.displayName,
    photoURL: user.photoURL,
    createdAt: serverTimestamp(),
    preferences: {
      theme: 'organic',
      language: 'English',
      notifications: true
    },
    videoUsage: {
      count: 0,
      lastReset: serverTimestamp()
    }
  };
  try {
    await setDoc(userRef, profile, { merge: true });
    return profile;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${user.uid}`);
  }
}

export async function updateUserPreferences(uid: string, preferences: any) {
  const userRef = doc(db, 'users', uid);
  try {
    await updateDoc(userRef, { preferences });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${uid}`);
  }
}

export async function updateUserProfile(uid: string, data: { displayName?: string }) {
  const userRef = doc(db, 'users', uid);
  try {
    await updateDoc(userRef, data);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${uid}`);
  }
}

export async function submitFeedback(uid: string, email: string, rating: number, comment: string, type: 'feedback' | 'complaint') {
  const path = 'feedback';
  try {
    await addDoc(collection(db, path), {
      uid,
      userEmail: email,
      rating,
      comment,
      type,
      createdAt: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function saveDiagnosis(uid: string, analysis: any, imageUrl: string | null) {
  const path = 'diagnoses';
  try {
    await addDoc(collection(db, path), {
      uid,
      ...analysis,
      imageUrl,
      createdAt: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function getDiagnoses(uid: string, callback: (diagnoses: any[]) => void) {
  const path = 'diagnoses';
  const q = query(
    collection(db, path),
    where('uid', '==', uid)
  );
  
  return onSnapshot(q, (snapshot) => {
    const diagnoses = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })).sort((a: any, b: any) => {
      const timeA = a.createdAt?.seconds || 0;
      const timeB = b.createdAt?.seconds || 0;
      return timeB - timeA;
    });
    callback(diagnoses);
  }, (error) => {
    handleFirestoreError(error, OperationType.GET, path);
  });
}
