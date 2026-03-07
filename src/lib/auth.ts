import { auth } from './firebase';
import { 
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from 'firebase/auth';

export interface AuthUser {
  uid: string;
  email: string;
  displayName?: string;
  role: 'client' | 'gp';
}

interface MockStoredUser extends AuthUser {
  password: string;
}

const MOCK_USERS_KEY = 'gp_express_mock_users';
const CURRENT_USER_KEY = 'gp_express_current_user';

const isBrowser = () => typeof window !== 'undefined';
const canHashInBrowser = () => isBrowser() && !!window.crypto?.subtle;

const readMockUsers = (): MockStoredUser[] => {
  if (!isBrowser()) return [];
  try {
    const raw = window.localStorage.getItem(MOCK_USERS_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as MockStoredUser[];
  } catch {
    return [];
  }
};

const writeMockUsers = (users: MockStoredUser[]) => {
  if (!isBrowser()) return;
  window.localStorage.setItem(MOCK_USERS_KEY, JSON.stringify(users));
};

const setCurrentUser = (user: AuthUser | null) => {
  if (!isBrowser()) return;
  if (!user) {
    window.localStorage.removeItem(CURRENT_USER_KEY);
    return;
  }
  window.localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
};

const readCurrentUser = (): AuthUser | null => {
  if (!isBrowser()) return null;
  try {
    const raw = window.localStorage.getItem(CURRENT_USER_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
};

const normalizeEmail = (email: string) => email.trim().toLowerCase();
const hashPassword = async (password: string) => {
  if (!canHashInBrowser()) {
    return password;
  }
  const encoded = new TextEncoder().encode(password);
  const digest = await window.crypto.subtle.digest('SHA-256', encoded);
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
};

export const signUp = async (email: string, password: string, role: 'client' | 'gp') => {
  try {
    const normalizedEmail = normalizeEmail(email);
    const hashedPassword = await hashPassword(password);

    if (auth) {
      const userCredential = await createUserWithEmailAndPassword(auth, normalizedEmail, password);
      // TODO: Save user role in Firestore
      setCurrentUser({
        uid: userCredential.user.uid,
        email: userCredential.user.email || normalizedEmail,
        role,
        displayName: userCredential.user.displayName || undefined,
      });
      return { success: true, user: userCredential.user };
    }

    const users = readMockUsers();
    const exists = users.some((u) => u.email === normalizedEmail);
    if (exists) {
      return { success: false, error: new Error('Un compte existe déjà avec cet email') };
    }

    const mockUser: MockStoredUser = {
      uid: `mock_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      email: normalizedEmail,
      password: hashedPassword,
      role,
    };

    users.push(mockUser);
    writeMockUsers(users);
    setCurrentUser({
      uid: mockUser.uid,
      email: mockUser.email,
      role: mockUser.role,
      displayName: mockUser.displayName,
    });

    return { success: true, user: mockUser };
  } catch (error) {
    return { success: false, error: error as Error };
  }
};

export const signIn = async (email: string, password: string) => {
  try {
    const normalizedEmail = normalizeEmail(email);
    const hashedPassword = await hashPassword(password);

    if (auth) {
      const userCredential = await signInWithEmailAndPassword(auth, normalizedEmail, password);
      const existingSession = readCurrentUser();
      setCurrentUser({
        uid: userCredential.user.uid,
        email: userCredential.user.email || normalizedEmail,
        role: existingSession?.role || 'client',
        displayName: userCredential.user.displayName || undefined,
      });
      return { success: true, user: userCredential.user };
    }

    const users = readMockUsers();
    const matchedUser = users.find(
      (u) => u.email === normalizedEmail && (u.password === hashedPassword || u.password === password)
    );

    if (!matchedUser) {
      return { success: false, error: new Error('Email ou mot de passe incorrect') };
    }

    setCurrentUser({
      uid: matchedUser.uid,
      email: matchedUser.email,
      role: matchedUser.role,
      displayName: matchedUser.displayName,
    });

    return { success: true, user: matchedUser };
  } catch (error) {
    return { success: false, error: error as Error };
  }
};

export const logOut = async () => {
  try {
    if (auth) {
      await signOut(auth);
    }

    setCurrentUser(null);
    return { success: true };
  } catch (error) {
    return { success: false, error: error as Error };
  }
};

export const onAuthChange = (callback: (user: any) => void) => {
  if (!auth) {
    callback(readCurrentUser());
    return () => {};
  }
  return onAuthStateChanged(auth, callback);
};

export const getCurrentUser = (): any => {
  if (auth?.currentUser) {
    const session = readCurrentUser();
    return {
      uid: auth.currentUser.uid,
      email: auth.currentUser.email,
      displayName: auth.currentUser.displayName,
      role: session?.role || 'client',
    };
  }

  return readCurrentUser();
};

export const getCurrentUserRole = (): 'client' | 'gp' | null => {
  const user = getCurrentUser() as AuthUser | null;
  return user?.role || null;
};
