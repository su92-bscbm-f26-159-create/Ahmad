import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
  type User,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from '../lib/firebase';
import { BOOTSTRAPPED_ADMIN_EMAIL, FIELD_LIMITS, type UserProfile, type UserRole } from '../types';

interface AuthContextValue {
  firebaseUser: User | null;
  profile: UserProfile | null;
  authReady: boolean;
  isLoadingAuth: boolean;
  isAdmin: boolean;
  signInWithGoogle: (preferredRole?: Exclude<UserRole, 'admin'>) => Promise<UserProfile | null>;
  updateProfileDetails: (updates: { fullName: string; phone?: string; company?: string }) => Promise<void>;
  refreshProfile: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isLoadingAuth, setIsLoadingAuth] = useState(false);

  const loadOrCreateProfile = useCallback(
    async (user: User, preferredRole: Exclude<UserRole, 'admin'> = 'buyer'): Promise<UserProfile | null> => {
      const userRef = doc(db, 'users', user.uid);
      const isBootstrappedAdmin =
        user.emailVerified && user.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase();

      try {
        const snap = await getDoc(userRef);
        if (snap.exists()) {
          const data = snap.data() as UserProfile;
          const resolved: UserProfile = {
            ...data,
            role: isBootstrappedAdmin ? 'admin' : data.role,
          };
          setProfile(resolved);
          return resolved;
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, `users/${user.uid}`);
      }

      if (!user.emailVerified) {
        return null;
      }

      const assignedRole: UserRole = isBootstrappedAdmin ? 'admin' : preferredRole;
      const safeName = (user.displayName || user.email?.split('@')[0] || 'ESTORA Member')
        .trim()
        .slice(0, FIELD_LIMITS.NAME_MAX);
      const safeEmail = (user.email || '').trim().slice(0, FIELD_LIMITS.EMAIL_MAX);

      const newProfilePayload = {
        uid: user.uid,
        email: safeEmail,
        fullName: safeName,
        role: assignedRole,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      try {
        await setDoc(userRef, newProfilePayload);
        const created: UserProfile = {
          uid: user.uid,
          email: safeEmail,
          fullName: safeName,
          role: assignedRole,
        };
        setProfile(created);
        return created;
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `users/${user.uid}`);
      }
    },
    []
  );

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        try {
          const userRef = doc(db, 'users', user.uid);
          const snap = await getDoc(userRef);
          const isBootstrappedAdmin =
            user.emailVerified && user.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase();
          if (snap.exists()) {
            const data = snap.data() as UserProfile;
            setProfile({
              ...data,
              role: isBootstrappedAdmin ? 'admin' : data.role,
            });
          } else {
            // Do not auto-create on cold load without user role choice unless bootstrapped admin
            setProfile(null);
          }
        } catch (err) {
          console.error('Failed to read user profile:', err);
          setProfile(null);
        }
      } else {
        setProfile(null);
      }
      setAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  const signInWithGoogle = useCallback(
    async (preferredRole: Exclude<UserRole, 'admin'> = 'buyer') => {
      setIsLoadingAuth(true);
      try {
        const result = await signInWithPopup(auth, googleProvider);
        const loaded = await loadOrCreateProfile(result.user, preferredRole);
        return loaded;
      } finally {
        setIsLoadingAuth(false);
      }
    },
    [loadOrCreateProfile]
  );

  const updateProfileDetails = useCallback(
    async (updates: { fullName: string; phone?: string; company?: string }) => {
      if (!firebaseUser) return;
      const userRef = doc(db, 'users', firebaseUser.uid);
      const cleanName = updates.fullName.trim().slice(0, FIELD_LIMITS.NAME_MAX);
      const payload: Record<string, unknown> = {
        fullName: cleanName,
        updatedAt: serverTimestamp(),
      };
      if (updates.phone !== undefined) {
        payload.phone = updates.phone.trim().slice(0, FIELD_LIMITS.PHONE_MAX);
      }
      if (updates.company !== undefined) {
        payload.company = updates.company.trim().slice(0, FIELD_LIMITS.COMPANY_MAX);
      }
      try {
        await updateDoc(userRef, payload);
        setProfile((prev) =>
          prev
            ? {
                ...prev,
                fullName: cleanName,
                phone: updates.phone?.trim() ?? prev.phone,
                company: updates.company?.trim() ?? prev.company,
              }
            : prev
        );
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `users/${firebaseUser.uid}`);
      }
    },
    [firebaseUser]
  );

  const refreshProfile = useCallback(async () => {
    if (!firebaseUser) return;
    await loadOrCreateProfile(firebaseUser);
  }, [firebaseUser, loadOrCreateProfile]);

  const signOut = useCallback(async () => {
    await firebaseSignOut(auth);
    setProfile(null);
  }, []);

  const isAdmin =
    Boolean(firebaseUser?.emailVerified) &&
    (profile?.role === 'admin' ||
      firebaseUser?.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase());

  return (
    <AuthContext.Provider
      value={{
        firebaseUser,
        profile,
        authReady,
        isLoadingAuth,
        isAdmin,
        signInWithGoogle,
        updateProfileDetails,
        refreshProfile,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
