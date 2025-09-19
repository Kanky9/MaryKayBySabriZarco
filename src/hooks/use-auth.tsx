
"use client";

import { useState, useEffect, createContext, useContext, ReactNode, useCallback } from 'react';
import { auth, db } from '@/lib/firebase';
import type { User } from 'firebase/auth';
import { onAuthStateChanged, getIdTokenResult } from 'firebase/auth';
import { doc, getDoc } from "firebase/firestore";

interface AppUser extends User {
  is_admin?: boolean;
}

type AuthContextType = {
  user: AppUser | null;
  loading: boolean;
  forceReload: () => Promise<AppUser | null>;
};

const AuthContext = createContext<AuthContextType>({ 
  user: null, 
  loading: true, 
  forceReload: async () => null 
});

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);

  const processUser = useCallback(async (firebaseUser: User | null): Promise<AppUser | null> => {
    if (!firebaseUser) {
      return null;
    }
    
    // In a real app, custom claims would be set by a backend.
    // For this prototype, we'll check a field in the user's Firestore document
    // to simulate the claim and ensure the UI is consistent.
    const userRef = doc(db, "users", firebaseUser.uid);
    const userDoc = await getDoc(userRef);
    const docData = userDoc.exists() ? userDoc.data() : {};

    const isAdminFromDoc = docData.is_admin === true;
    
    // To make this work without a real backend, we'll also refresh the token
    // in case a real claim *was* set, but prioritize the doc for consistency here.
    const tokenResult = await getIdTokenResult(firebaseUser, true);
    const isAdminFromClaim = tokenResult.claims.is_admin === true;

    return { 
      ...firebaseUser, 
      ...docData,
      is_admin: isAdminFromClaim || isAdminFromDoc, // Use claim if available, otherwise fall back to Firestore doc
    } as AppUser;
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setLoading(true);
      const appUser = await processUser(firebaseUser);
      setUser(appUser);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [processUser]);
  
  const forceReload = useCallback(async (): Promise<AppUser | null> => {
    if (auth.currentUser) {
      const appUser = await processUser(auth.currentUser);
      setUser(appUser);
      return appUser;
    }
    return null;
  }, [processUser]);

  return (
    <AuthContext.Provider value={{ user, loading, forceReload }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
