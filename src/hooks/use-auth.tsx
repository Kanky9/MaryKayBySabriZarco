
"use client";

import { useState, useEffect, createContext, useContext, ReactNode, useCallback } from 'react';
import { auth, db } from '@/lib/firebase';
import type { User } from 'firebase/auth';
import { onAuthStateChanged } from 'firebase/auth';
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

  const fetchUserDoc = useCallback(async (firebaseUser: User | null): Promise<AppUser | null> => {
    if (firebaseUser) {
      const userRef = doc(db, "users", firebaseUser.uid);
      const userDoc = await getDoc(userRef);
      if (userDoc.exists()) {
        return { ...firebaseUser, ...userDoc.data() } as AppUser;
      }
      return firebaseUser as AppUser; // Return user without doc data if not found
    }
    return null;
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      const appUser = await fetchUserDoc(firebaseUser);
      setUser(appUser);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [fetchUserDoc]);
  
  const forceReload = useCallback(async (): Promise<AppUser | null> => {
    if (auth.currentUser) {
      // It's not enough to reload the auth token, we need to re-fetch the firestore doc
      const appUser = await fetchUserDoc(auth.currentUser);
      setUser(appUser);
      return appUser;
    }
    return null;
  }, [fetchUserDoc]);


  return (
    <AuthContext.Provider value={{ user, loading, forceReload }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
