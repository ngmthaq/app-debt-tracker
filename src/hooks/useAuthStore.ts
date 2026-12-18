import { create } from 'zustand';
import {
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
} from 'firebase/auth';
import { auth } from '../configs/firebase';
import { authErrorMessage } from '../utils/authErrorMessage';

interface AuthUser {
  uid: string;
  email: string | null;
}

interface AuthState {
  user: AuthUser | null;
  isAuthReady: boolean;

  initAuth: () => () => void;
  signIn: (email: string, password: string) => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  signOut: () => Promise<void>;
}

// Turns any Firebase failure into an Error with a plain message for the form.
async function run(action: () => Promise<unknown>): Promise<void> {
  try {
    await action();
  } catch (err) {
    throw new Error(authErrorMessage((err as { code?: string }).code ?? ''));
  }
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthReady: false,

  initAuth: () =>
    onAuthStateChanged(auth, (u) => {
      set({ user: u ? { uid: u.uid, email: u.email } : null, isAuthReady: true });
    }),

  signIn: (email, password) => run(() => signInWithEmailAndPassword(auth, email.trim(), password)),

  resetPassword: (email) => run(() => sendPasswordResetEmail(auth, email.trim())),

  signOut: () => run(() => firebaseSignOut(auth)),
}));
