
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
    
    // Get custom claims from the ID token.
    const tokenResult = await getIdTokenResult(firebaseUser);
    const isAdmin = tokenResult.claims.is_admin === true;

    // We can still fetch the user document for other profile info if needed
    const userRef = doc(db, "users", firebaseUser.uid);
    const userDoc = await getDoc(userRef);
    const docData = userDoc.exists() ? userDoc.data() : {};

    return { 
      ...firebaseUser, 
      ...docData,
      is_admin: isAdmin // The source of truth for admin status is now the claim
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
      // Force refresh the token to get latest claims
      await auth.currentUser.getIdToken(true); 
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
