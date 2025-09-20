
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
  forceReload: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType>({ 
  user: null, 
  loading: true,
  forceReload: async () => {},
});

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchUser = useCallback(async (firebaseUser: User | null) => {
    if (firebaseUser) {
      const userRef = doc(db, 'users', firebaseUser.uid);
      const userDoc = await getDoc(userRef);
      
      const appUser: AppUser = {
          ...firebaseUser,
          // Re-create the object to ensure reactivity
          ...(userDoc.exists() ? userDoc.data() : {})
      };
      
      // The is_admin flag comes from the userDoc data spread above.
      setUser(appUser);

    } else {
      setUser(null);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    setLoading(true);
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
        fetchUser(firebaseUser);
    });
    return () => unsubscribe();
  }, [fetchUser]);

  const forceReload = useCallback(async () => {
    setLoading(true);
    if (auth.currentUser) {
      await fetchUser(auth.currentUser);
    } else {
      setLoading(false);
    }
  }, [fetchUser]);

  return (
    <AuthContext.Provider value={{ user, loading, forceReload }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
