
"use client";

import { useState, useEffect, createContext, useContext, ReactNode, useCallback } from 'react';
import { auth, db } from '@/lib/firebase';
import type { User } from 'firebase/auth';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';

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
    
    // Fetch the user document from Firestore to check the is_admin flag.
    const userRef = doc(db, 'users', firebaseUser.uid);
    const userDoc = await getDoc(userRef);
    const isAdminFromFirestore = userDoc.exists() && userDoc.data()?.is_admin === true;

    return { 
      ...firebaseUser,
      is_admin: isAdminFromFirestore,
    } as AppUser;
  }, []);

  const handleAuthStateChange = useCallback(async (firebaseUser: User | null) => {
    setLoading(true);
    const appUser = await processUser(firebaseUser);
    setUser(appUser);
    setLoading(false);
  }, [processUser]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, handleAuthStateChange);
    return () => unsubscribe();
  }, [handleAuthStateChange]);
  
  const forceReload = useCallback(async (): Promise<AppUser | null> => {
    const appUser = await processUser(auth.currentUser);
    setUser(appUser);
    return appUser;
  }, [processUser]);

  return (
    <AuthContext.Provider value={{ user, loading, forceReload }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
