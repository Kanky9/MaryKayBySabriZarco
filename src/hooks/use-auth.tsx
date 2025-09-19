
"use client";

import { useState, useEffect, createContext, useContext, ReactNode, useCallback } from 'react';
import { auth, db } from '@/lib/firebase';
import type { User } from 'firebase/auth';
import { onAuthStateChanged, getIdTokenResult } from 'firebase/auth';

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
    
    // Force refresh the token to get the latest custom claims.
    const tokenResult = await getIdTokenResult(firebaseUser, true);
    const isAdminFromClaim = tokenResult.claims.is_admin === true;

    return { 
      ...firebaseUser,
      is_admin: isAdminFromClaim,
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
      setLoading(true);
      const appUser = await processUser(auth.currentUser);
      setUser(appUser);
      setLoading(false);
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
