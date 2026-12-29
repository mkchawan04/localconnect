import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  signInWithPopup,
  sendPasswordResetEmail,
  sendEmailVerification as firebaseSendEmailVerification,
  User as FirebaseUser
} from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { auth, googleProvider, db } from '../lib/firebase';
import { UserProfile, UserRole } from '../types';

const LEGACY_ADMIN_UID = 'AGVpmeDn7nOtVyqT8fZi7Ot60YM2';
const INACTIVITY_LIMIT_MS = 30 * 60 * 1000;

interface AuthContextType {
  currentUser: FirebaseUser | null;
  userProfile: UserProfile | null;
  loading: boolean;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  signupWithEmail: (email: string, password: string, name: string, role: UserRole, district: string, phone?: string) => Promise<void>;
  loginWithGoogle: (role?: UserRole, district?: string) => Promise<void>;
  demoLoginAs: (role: UserRole, email?: string) => Promise<void>;
  loginWithTruecaller: (name: string, phone: string, role: UserRole, district: string) => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  resendEmailVerification: () => Promise<void>;
  checkDuplicateAccount: (email: string, phone?: string) => Promise<boolean>;
  logout: () => Promise<void>;
  updateRole: (newRole: UserRole) => Promise<void>;
  updateDistrict: (district: string) => Promise<void>;
  updateShopId: (shopId: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const resetTimer = () => {
      if (timer) clearTimeout(timer);
      if (auth.currentUser) {
        timer = setTimeout(() => {
          void signOut(auth);
        }, INACTIVITY_LIMIT_MS);
      }
    };
    const events: Array<keyof WindowEventMap> = ['pointerdown', 'keydown', 'touchstart'];
    events.forEach(event => window.addEventListener(event, resetTimer, { passive: true }));
    resetTimer();
    return () => {
      if (timer) clearTimeout(timer);
      events.forEach(event => window.removeEventListener(event, resetTimer));
    };
  }, []);

  useEffect(() => {
    let active = true;
    const unsubscribe = onAuthStateChanged(auth, async user => {
      if (!active) return;
      setCurrentUser(user);
      setUserProfile(null);
      try {
        if (user) {
          const userRef = doc(db, 'users', user.uid);
          const snapshot = await getDoc(userRef);
          const now = new Date().toISOString();
          if (snapshot.exists()) {
            const stored = snapshot.data() as UserProfile;
            const profile = { ...stored, emailVerified: user.emailVerified, lastLoginAt: now };
            if (active) setUserProfile(profile);
            await updateDoc(userRef, { lastLoginAt: now });
          } else {
            const isLegacyAdmin = user.uid === LEGACY_ADMIN_UID;
            const profile: UserProfile = {
              uid: user.uid,
              email: user.email || '',
              name: user.displayName || (isLegacyAdmin ? 'District Administrator' : 'Local Connect User'),
              role: isLegacyAdmin ? 'admin' : 'customer',
              district: 'Koppal',
              createdAt: now,
              lastLoginAt: now,
              emailVerified: user.emailVerified,
              ...(user.photoURL ? { photoURL: user.photoURL } : {})
            };
            await setDoc(userRef, profile);
            if (active) setUserProfile(profile);
          }
        }
      } catch (error) {
        console.error('Unable to load the LocalConnect account profile.', error);
      } finally {
        if (active) setLoading(false);
      }
    });
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const loginWithEmail = async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email.trim(), password);
  };

  const signupWithEmail = async (
    email: string, password: string, name: string, _requestedRole: UserRole,
    district: string, phone?: string
  ) => {
    const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
    const now = new Date().toISOString();
    const profile: UserProfile = {
      uid: credential.user.uid,
      email: credential.user.email || email.trim(),
      name: name.trim(),
      // New accounts are customers. Shop-owner access must be approved by a trusted admin.
      role: 'customer',
      district,
      phone: phone || '',
      createdAt: now,
      lastLoginAt: now,
      emailVerified: credential.user.emailVerified
    };
    await setDoc(doc(db, 'users', credential.user.uid), profile);
    setUserProfile(profile);
    await firebaseSendEmailVerification(credential.user);
  };

  const loginWithGoogle = async (_requestedRole: UserRole = 'customer', district = 'Koppal') => {
    const result = await signInWithPopup(auth, googleProvider);
    const user = result.user;
    const userRef = doc(db, 'users', user.uid);
    const snapshot = await getDoc(userRef);
    if (!snapshot.exists()) {
      const now = new Date().toISOString();
      const profile: UserProfile = {
        uid: user.uid,
        email: user.email || '',
        name: user.displayName || 'Google User',
        role: 'customer',
        district,
        createdAt: now,
        lastLoginAt: now,
        emailVerified: user.emailVerified,
        ...(user.photoURL ? { photoURL: user.photoURL } : {})
      };
      await setDoc(userRef, profile);
      setUserProfile(profile);
    } else {
      setUserProfile({ ...(snapshot.data() as UserProfile), emailVerified: user.emailVerified });
    }
  };

  const resetPassword = async (email: string) => {
    await sendPasswordResetEmail(auth, email.trim());
  };

  const resendEmailVerification = async () => {
    if (auth.currentUser) await firebaseSendEmailVerification(auth.currentUser);
  };

  const logout = async () => {
    await signOut(auth);
    setUserProfile(null);
  };

  const checkDuplicateAccount = async (_email: string, _phone?: string) => false;

  const demoLoginAs = async (_role: UserRole, _email?: string) => {
    throw new Error('Demo accounts are disabled. Please use your own account.');
  };

  const loginWithTruecaller = async (_name: string, _phone: string, _role: UserRole, _district: string) => {
    throw new Error('Truecaller sign-in is not configured. Use email or Google sign-in.');
  };

  const updateRole = async (_newRole: UserRole) => {
    throw new Error('Account roles can only be changed by an authorized administrator.');
  };

  const updateDistrict = async (district: string) => {
    if (!currentUser || !userProfile) return;
    await updateDoc(doc(db, 'users', currentUser.uid), { district });
    setUserProfile({ ...userProfile, district });
  };

  const updateShopId = async (_shopId: string) => {
    throw new Error('Shop ownership must be assigned by an authorized administrator.');
  };

  return (
    <AuthContext.Provider value={{
      currentUser, userProfile, loading, loginWithEmail, signupWithEmail,
      loginWithGoogle, demoLoginAs, loginWithTruecaller, resetPassword,
      resendEmailVerification, checkDuplicateAccount, logout, updateRole,
      updateDistrict, updateShopId
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
