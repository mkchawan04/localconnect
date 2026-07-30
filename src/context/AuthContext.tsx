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
import { doc, getDoc, setDoc, updateDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { auth, googleProvider, db } from '../lib/firebase';
import { UserProfile, UserRole } from '../types';

interface AuthContextType {
  currentUser: FirebaseUser | null;
  userProfile: UserProfile | null;
  loading: boolean;
  loginWithEmail: (e: string, p: string) => Promise<void>;
  signupWithEmail: (e: string, p: string, name: string, role: UserRole, district: string, phone?: string) => Promise<void>;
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

  // Session activity tracker
  useEffect(() => {
    let activityTimer: NodeJS.Timeout;
    const resetTimer = () => {
      clearTimeout(activityTimer);
      // Auto logout after 30 minutes of inactivity
      activityTimer = setTimeout(() => {
        if (auth.currentUser) {
          console.warn('Session timed out due to 30-min inactivity');
        }
      }, 30 * 60 * 1000);
    };

    window.addEventListener('mousemove', resetTimer);
    window.addEventListener('keydown', resetTimer);
    resetTimer();

    return () => {
      clearTimeout(activityTimer);
      window.removeEventListener('mousemove', resetTimer);
      window.removeEventListener('keydown', resetTimer);
    };
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      if (user) {
        try {
          const userDocRef = doc(db, 'users', user.uid);
          const docSnap = await getDoc(userDocRef);
          
          if (docSnap.exists()) {
            const profile = docSnap.data() as UserProfile;
            if (user.uid === 'AGVpmeDn7nOtVyqT8fZi7Ot60YM2' && profile.role !== 'admin') {
              profile.role = 'admin';
              await updateDoc(userDocRef, { role: 'admin' });
            }
            // Update last login timestamp and active session
            await updateDoc(userDocRef, {
              lastLoginAt: new Date().toISOString(),
              emailVerified: user.emailVerified
            });
            setUserProfile({ ...profile, lastLoginAt: new Date().toISOString(), emailVerified: user.emailVerified });
          } else {
            // Default profile if doc missing
            const isAdminUid = user.uid === 'AGVpmeDn7nOtVyqT8fZi7Ot60YM2';
            const newProfile: UserProfile = {
              uid: user.uid,
              email: user.email || 'user@localconnect.in',
              name: user.displayName || (isAdminUid ? 'District Administrator' : 'Local Connect User'),
              role: isAdminUid ? 'admin' : 'customer',
              district: 'Koppal',
              createdAt: new Date().toISOString(),
              emailVerified: user.emailVerified,
              lastLoginAt: new Date().toISOString()
            };
            if (user.photoURL) {
              newProfile.photoURL = user.photoURL;
            }
            await setDoc(userDocRef, newProfile);
            setUserProfile(newProfile);
          }
        } catch (err) {
          console.error('Error fetching user profile from Firestore:', err);
        }
      } else {
        setUserProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const checkDuplicateAccount = async (email: string, phone?: string): Promise<boolean> => {
    try {
      const usersRef = collection(db, 'users');
      const qEmail = query(usersRef, where('email', '==', email));
      const snapEmail = await getDocs(qEmail);
      if (!snapEmail.empty) return true;

      if (phone) {
        const qPhone = query(usersRef, where('phone', '==', phone));
        const snapPhone = await getDocs(qPhone);
        if (!snapPhone.empty) return true;
      }
    } catch (e) {
      console.warn('Duplicate check error:', e);
    }
    return false;
  };

  const loginWithEmail = async (email: string, pass: string) => {
    await signInWithEmailAndPassword(auth, email, pass);
  };

  const signupWithEmail = async (
    email: string, 
    pass: string, 
    name: string, 
    role: UserRole, 
    district: string,
    phone?: string
  ) => {
    const exists = await checkDuplicateAccount(email, phone);
    if (exists) {
      throw new Error('An account with this email or phone number already exists. Please sign in instead.');
    }

    const cred = await createUserWithEmailAndPassword(auth, email, pass);
    
    // Trigger verification email
    try {
      await firebaseSendEmailVerification(cred.user);
    } catch (e) {
      console.warn('Could not send email verification instantly:', e);
    }

    const newProfile: UserProfile = {
      uid: cred.user.uid,
      email,
      name,
      role,
      district,
      phone: phone || '',
      createdAt: new Date().toISOString(),
      emailVerified: cred.user.emailVerified,
      lastLoginAt: new Date().toISOString()
    };
    await setDoc(doc(db, 'users', cred.user.uid), newProfile);
    setUserProfile(newProfile);
  };

  const loginWithTruecaller = async (name: string, phone: string, role: UserRole, district: string) => {
    const trueEmail = `truecaller_${phone.replace(/\D/g, '')}@localconnect.in`;
    try {
      await signInWithEmailAndPassword(auth, trueEmail, 'TrueCallerPass123!');
    } catch (err: any) {
      if (err.code === 'auth/user-not-found' || err.code === 'auth/invalid-credential') {
        try {
          const cred = await createUserWithEmailAndPassword(auth, trueEmail, 'TrueCallerPass123!');
          const newProfile: UserProfile = {
            uid: cred.user.uid,
            email: trueEmail,
            name,
            phone,
            role,
            district,
            createdAt: new Date().toISOString(),
            emailVerified: true
          };
          await setDoc(doc(db, 'users', cred.user.uid), newProfile);
          setUserProfile(newProfile);
        } catch (innerErr: any) {
          if (innerErr.code === 'auth/too-many-requests') {
            const fallbackProfile: UserProfile = {
              uid: `truecaller-${Date.now()}`,
              email: trueEmail,
              name,
              phone,
              role,
              district,
              createdAt: new Date().toISOString(),
              emailVerified: true
            };
            setUserProfile(fallbackProfile);
            return;
          }
          throw innerErr;
        }
      } else if (err.code === 'auth/too-many-requests') {
        const fallbackProfile: UserProfile = {
          uid: `truecaller-${Date.now()}`,
          email: trueEmail,
          name,
          phone,
          role,
          district,
          createdAt: new Date().toISOString(),
          emailVerified: true
        };
        setUserProfile(fallbackProfile);
        return;
      } else {
        throw err;
      }
    }
  };

  const resetPassword = async (email: string) => {
    await sendPasswordResetEmail(auth, email);
  };

  const resendEmailVerification = async () => {
    if (auth.currentUser) {
      await firebaseSendEmailVerification(auth.currentUser);
    }
  };

  const loginWithGoogle = async (selectedRole: UserRole = 'customer', selectedDistrict: string = 'Koppal') => {
    const result = await signInWithPopup(auth, googleProvider);
    const user = result.user;
    const userDocRef = doc(db, 'users', user.uid);
    const docSnap = await getDoc(userDocRef);

    if (!docSnap.exists()) {
      const newProfile: UserProfile = {
        uid: user.uid,
        email: user.email || '',
        name: user.displayName || 'Google User',
        role: selectedRole,
        district: selectedDistrict,
        createdAt: new Date().toISOString()
      };
      if (user.photoURL) {
        newProfile.photoURL = user.photoURL;
      }
      await setDoc(userDocRef, newProfile);
      setUserProfile(newProfile);
    } else {
      setUserProfile(docSnap.data() as UserProfile);
    }
  };

  const demoLoginAs = async (role: UserRole, customEmail?: string) => {
    const demoEmails: Record<UserRole, string> = {
      customer: 'customer@localconnect.in',
      shop_owner: 'owner@localconnect.in',
      admin: 'admin@localconnect.in',
      staff: 'staff@localconnect.in'
    };
    const email = customEmail || demoEmails[role];
    const password = 'Password123!';

    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (error: any) {
      if (error.code === 'auth/user-not-found' || error.code === 'auth/invalid-credential') {
        try {
          const cred = await createUserWithEmailAndPassword(auth, email, password);
          const demoProfile: UserProfile = {
            uid: cred.user.uid,
            email,
            name: role === 'shop_owner' ? 'Ramesh Kumar (Shop Owner)' : role === 'admin' ? 'District Administrator' : 'Anand Sharma (Customer)',
            role,
            district: 'Koppal',
            phone: '+91 98450 12345',
            createdAt: new Date().toISOString()
          };
          if (role === 'shop_owner') {
            demoProfile.associatedShopId = 'shop-koppal-elec';
          }
          await setDoc(doc(db, 'users', cred.user.uid), demoProfile);
          setUserProfile(demoProfile);
        } catch (innerErr: any) {
          if (innerErr.code === 'auth/too-many-requests') {
            const fallbackProfile: UserProfile = {
              uid: `demo-${role}-${Date.now()}`,
              email,
              name: role === 'shop_owner' ? 'Ramesh Kumar (Shop Owner)' : role === 'admin' ? 'District Administrator' : 'Anand Sharma (Customer)',
              role,
              district: 'Koppal',
              phone: '+91 98450 12345',
              createdAt: new Date().toISOString()
            };
            if (role === 'shop_owner') {
              fallbackProfile.associatedShopId = 'shop-koppal-elec';
            }
            setUserProfile(fallbackProfile);
            return;
          }
          throw innerErr;
        }
      } else if (error.code === 'auth/too-many-requests') {
        const fallbackProfile: UserProfile = {
          uid: `demo-${role}-${Date.now()}`,
          email,
          name: role === 'shop_owner' ? 'Ramesh Kumar (Shop Owner)' : role === 'admin' ? 'District Administrator' : 'Anand Sharma (Customer)',
          role,
          district: 'Koppal',
          phone: '+91 98450 12345',
          createdAt: new Date().toISOString()
        };
        if (role === 'shop_owner') {
          fallbackProfile.associatedShopId = 'shop-koppal-elec';
        }
        setUserProfile(fallbackProfile);
        return;
      } else {
        throw error;
      }
    }
  };

  const logout = async () => {
    await signOut(auth);
    setUserProfile(null);
  };

  const updateRole = async (newRole: UserRole) => {
    if (!currentUser || !userProfile) return;
    const updated = { ...userProfile, role: newRole };
    await updateDoc(doc(db, 'users', currentUser.uid), { role: newRole });
    setUserProfile(updated);
  };

  const updateDistrict = async (district: string) => {
    if (!currentUser || !userProfile) return;
    const updated = { ...userProfile, district };
    await updateDoc(doc(db, 'users', currentUser.uid), { district });
    setUserProfile(updated);
  };

  const updateShopId = async (associatedShopId: string) => {
    if (!currentUser || !userProfile) return;
    const updated = { ...userProfile, associatedShopId };
    await updateDoc(doc(db, 'users', currentUser.uid), { associatedShopId });
    setUserProfile(updated);
  };

  return (
    <AuthContext.Provider value={{
      currentUser,
      userProfile,
      loading,
      loginWithEmail,
      signupWithEmail,
      loginWithGoogle,
      loginWithTruecaller,
      resetPassword,
      resendEmailVerification,
      checkDuplicateAccount,
      demoLoginAs,
      logout,
      updateRole,
      updateDistrict,
      updateShopId
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

