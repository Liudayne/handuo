import { FirebaseApp, getApps, initializeApp } from 'firebase/app';
import {
  Auth,
  createUserWithEmailAndPassword,
  getAuth,
  getRedirectResult,
  GoogleAuthProvider,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  updateProfile,
  User
} from 'firebase/auth';
import { doc, Firestore, getDoc, getFirestore, setDoc } from 'firebase/firestore';
import { UserProfile } from '../types';

export interface FirebaseWebConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket?: string;
  messagingSenderId?: string;
  appId: string;
}

export interface FirebaseClientHandle {
  configured: boolean;
  app: FirebaseApp | null;
  auth: Auth | null;
  db: Firestore | null;
}

let cachedHandle: FirebaseClientHandle | null = null;
let initPromise: Promise<FirebaseClientHandle> | null = null;

function readBuildTimeConfig(): FirebaseWebConfig | null {
  const apiKey = import.meta.env.VITE_FIREBASE_API_KEY;
  const authDomain = import.meta.env.VITE_FIREBASE_AUTH_DOMAIN;
  const projectId = import.meta.env.VITE_FIREBASE_PROJECT_ID;
  const appId = import.meta.env.VITE_FIREBASE_APP_ID;
  if (apiKey && authDomain && projectId && appId) {
    return {
      apiKey,
      authDomain,
      projectId,
      storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
      messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
      appId
    };
  }
  return null;
}

async function fetchRuntimeConfig(): Promise<FirebaseWebConfig | null> {
  const fromVite = readBuildTimeConfig();
  if (fromVite) return fromVite;
  try {
    const res = await fetch('/api/public-config');
    if (!res.ok) return null;
    const data = await res.json();
    if (data?.firebaseConfigured && data?.firebase?.apiKey && data?.firebase?.projectId) {
      return data.firebase as FirebaseWebConfig;
    }
  } catch {
    // Offline or not configured
  }
  return null;
}

export async function initFirebaseClient(): Promise<FirebaseClientHandle> {
  if (cachedHandle) return cachedHandle;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    const cfg = await fetchRuntimeConfig();
    if (!cfg) {
      cachedHandle = { configured: false, app: null, auth: null, db: null };
      return cachedHandle;
    }

    const app = getApps().length > 0 ? getApps()[0] : initializeApp(cfg);
    const auth = getAuth(app);
    const db = getFirestore(app);

    // Complete pending redirect sign-in on mobile Safari if returning from Google OAuth
    getRedirectResult(auth).catch(() => {});

    cachedHandle = { configured: true, app, auth, db };
    return cachedHandle;
  })();

  return initPromise;
}

export function subscribeAuth(
  auth: Auth,
  cb: (user: User | null) => void
): () => void {
  return onAuthStateChanged(auth, cb);
}

export async function loginWithGoogle(auth: Auth): Promise<User | null> {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  try {
    const cred = await signInWithPopup(auth, provider);
    return cred.user;
  } catch (err) {
    const code = (err as { code?: string })?.code || '';
    if (code === 'auth/popup-blocked' || code === 'auth/operation-not-supported-in-this-environment') {
      await signInWithRedirect(auth, provider);
      return null;
    }
    throw err;
  }
}

export async function registerWithEmail(
  auth: Auth,
  email: string,
  password: string,
  displayName: string
): Promise<User> {
  const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
  if (displayName.trim()) {
    await updateProfile(cred.user, { displayName: displayName.trim().slice(0, 28) }).catch(() => {});
  }
  return cred.user;
}

export async function loginWithEmail(auth: Auth, email: string, password: string): Promise<User> {
  const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
  return cred.user;
}

export async function sendResetEmail(auth: Auth, email: string): Promise<void> {
  await sendPasswordResetEmail(auth, email.trim());
}

export async function logoutAccount(auth: Auth): Promise<void> {
  await signOut(auth);
}

export async function loadCloudProfile(db: Firestore, uid: string): Promise<Partial<UserProfile> | null> {
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    return snap.data() as Partial<UserProfile>;
  } catch {
    return null;
  }
}

export async function saveCloudProfile(db: Firestore, uid: string, profile: UserProfile): Promise<boolean> {
  try {
    await setDoc(
      doc(db, 'users', uid),
      {
        ...profile,
        updatedAt: Date.now()
      },
      { merge: true }
    );
    return true;
  } catch {
    return false;
  }
}

export function mapFirebaseAuthError(err: unknown): string {
  const code = (err as { code?: string })?.code || '';
  switch (code) {
    case 'auth/invalid-email':
      return 'Email không đúng định dạng.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Email hoặc mật khẩu chưa đúng.';
    case 'auth/email-already-in-use':
      return 'Email này đã được đăng ký rồi — bạn chuyển sang tab Đăng nhập nhé!';
    case 'auth/weak-password':
      return 'Mật khẩu cần ít nhất 6 ký tự.';
    case 'auth/popup-closed-by-user':
      return 'Bạn vừa đóng cửa sổ đăng nhập Google.';
    case 'auth/unauthorized-domain':
      return 'Tên miền web chưa được thêm vào Firebase → Authentication → Settings → Authorized domains.';
    case 'auth/operation-not-allowed':
      return 'Phương thức đăng nhập này chưa được bật trong Firebase Console (Sign-in method).';
    case 'auth/too-many-requests':
      return 'Thử quá nhiều lần, bạn đợi 1 phút rồi đăng nhập lại nhé.';
    default:
      return err instanceof Error ? err.message : 'Có lỗi khi đăng nhập, bạn thử lại nhé.';
  }
}
