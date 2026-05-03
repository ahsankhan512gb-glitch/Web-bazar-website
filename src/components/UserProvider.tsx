import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth, db } from '../lib/firebase';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';

interface UserContextType {
  user: User | null;
  loading: boolean;
  selectedCity: string;
  setSelectedCity: (city: string) => void;
}

const UserContext = createContext<UserContextType>({ 
  user: null, 
  loading: true, 
  selectedCity: 'Pakistan', 
  setSelectedCity: () => {} 
});

export const UserProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedCity, setSelectedCity] = useState('Pakistan');

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (authUser) => {
      if (authUser) {
        try {
          // Sync user to firestore if needed
          const userDoc = await getDoc(doc(db, 'users', authUser.uid));
          if (!userDoc.exists()) {
            await setDoc(doc(db, 'users', authUser.uid), {
              displayName: authUser.displayName,
              photoURL: authUser.photoURL,
              email: authUser.email,
              createdAt: serverTimestamp(),
            });
          }
        } catch (error) {
          console.error("User sync error:", error);
          // We don't block here because the auth user is valid
        }
        setUser(authUser);
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  return (
    <UserContext.Provider value={{ user, loading, selectedCity, setSelectedCity }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => useContext(UserContext);
