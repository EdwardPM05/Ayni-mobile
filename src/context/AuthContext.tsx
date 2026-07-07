import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  User as FirebaseUser,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { doc, getDoc, setDoc, Timestamp, updateDoc } from 'firebase/firestore';
import { auth, db } from '../config/firebase';
import { User } from '../types';

interface AuthContextType {
  user: User | null;
  firebaseUser: FirebaseUser | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, name: string) => Promise<void>;
  signOutUser: () => Promise<void>;
  updateUserMode: (mode: 'client' | 'professional') => Promise<void>;
  isProfessional: boolean;
  kycStatus: 'pending' | 'verified' | 'rejected' | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [isProfessional, setIsProfessional] = useState(false);
  const [kycStatus, setKycStatus] = useState<'pending' | 'verified' | 'rejected' | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setFirebaseUser(firebaseUser || null);
      
      if (firebaseUser) {
        const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
        if (userDoc.exists()) {
          const userData = userDoc.data() as User;
          setUser(userData);
          setIsProfessional(userData.roles.professional);
          if (userData.roles.professional) {
            const profDoc = await getDoc(doc(db, 'professionalProfiles', firebaseUser.uid));
            if (profDoc.exists()) {
              setKycStatus(profDoc.data().kycStatus);
            }
          }
        }
      } else {
        setUser(null);
        setIsProfessional(false);
        setKycStatus(null);
      }
      
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const signIn = async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email, password);
  };

  const signUp = async (email: string, password: string, name: string) => {
    const credential = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(credential.user, { displayName: name });
    
    const newUser: User = {
      uid: credential.user.uid,
      name,
      email,
      phone: '',
      photoURL: '',
      roles: {
        client: true,
        professional: false,
      },
      activeMode: 'client',
      createdAt: Timestamp.now(),
    };
    
    await setDoc(doc(db, 'users', credential.user.uid), newUser);
  };

  const signOutUser = async () => {
    await signOut(auth);
  };

  const updateUserMode = async (mode: 'client' | 'professional') => {
    if (!firebaseUser) return;
    
    await updateDoc(doc(db, 'users', firebaseUser.uid), {
      activeMode: mode,
    });
    
    setUser(prev => prev ? { ...prev, activeMode: mode } : null);
  };

  return (
    <AuthContext.Provider value={{
      user,
      firebaseUser,
      loading,
      signIn,
      signUp,
      signOutUser,
      updateUserMode,
      isProfessional,
      kycStatus,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}