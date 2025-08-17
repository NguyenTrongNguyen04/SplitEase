import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { User, onAuthStateChanged, signOut } from 'firebase/auth';
// import { doc, getDoc } from 'firebase/firestore';
// import { auth, db } from '../config/firebase';
import { auth } from '../config/firebase';

interface UserProfile {
  uid: string;
  email: string | null;
  fullName: string;
  phoneNumber: string;
  bankAccount: string;
  avatar: string;
  createdAt: string;
}

interface AuthContextType {
  currentUser: User | null;
  userProfile: UserProfile | null;
  loading: boolean;
  signOutUser: () => Promise<void>;
  refreshUserProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchUserProfile = async (user: User) => {
    try {
      // Create mock profile from Firebase Auth user
      const mockProfile: UserProfile = {
        uid: user.uid,
        email: user.email,
        fullName: user.displayName || 'User',
        phoneNumber: '',
        bankAccount: '',
        avatar: '',
        createdAt: new Date().toISOString()
      };
      setUserProfile(mockProfile);
    } catch (error) {
      console.error('Error creating user profile:', error);
      // Fallback: create basic profile even if there's an error
      if (user) {
        const fallbackProfile: UserProfile = {
          uid: user.uid,
          email: user.email,
          fullName: user.displayName || 'User',
          phoneNumber: '',
          bankAccount: '',
          avatar: '',
          createdAt: new Date().toISOString()
        };
        setUserProfile(fallbackProfile);
      }
    }
  };

  const refreshUserProfile = async () => {
    if (currentUser) {
      await fetchUserProfile(currentUser);
    }
  };

  const signOutUser = async () => {
    try {
      await signOut(auth);
      setUserProfile(null);
      setCurrentUser(null);
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      console.log('Auth state changed:', user ? 'User logged in' : 'No user');
      
      if (user) {
        setCurrentUser(user);
        await fetchUserProfile(user);
      } else {
        setCurrentUser(null);
        setUserProfile(null);
      }
      
      setLoading(false);
    });

    return unsubscribe;
  }, []); // Remove currentUser dependency to prevent infinite loop

  const value: AuthContextType = {
    currentUser,
    userProfile,
    loading,
    signOutUser,
    refreshUserProfile
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
} 