// src/context/AuthContext.jsx

import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  auth, 
  googleProvider, 
  signInWithPopup, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut 
} from '../firebase/firebaseConfig';
import { onAuthStateChanged } from 'firebase/auth';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Mock User Fallback for testing/offline bypass
  const loginMockUser = (email) => {
    const mockUser = {
      uid: 'mock-uid-12345',
      email: email || 'user@netflix-clone.com',
      displayName: email ? email.split('@')[0] : 'Guest Streamer',
      photoURL: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80',
    };
    localStorage.setItem('netflix_mock_user', JSON.stringify(mockUser));
    setUser(mockUser);
  };

  useEffect(() => {
    // Check local storage mock session first to allow immediate offline login
    const savedMock = localStorage.getItem('netflix_mock_user');
    if (savedMock) {
      setUser(JSON.parse(savedMock));
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        setUser({
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          displayName: firebaseUser.displayName || firebaseUser.email.split('@')[0],
          photoURL: firebaseUser.photoURL || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80'
        });
      } else {
        setUser(null);
      }
      setLoading(false);
    }, (error) => {
      console.warn('Firebase connection error. Falling back to local offline checks.');
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const signup = async (email, password) => {
    try {
      const result = await createUserWithEmailAndPassword(auth, email, password);
      return result.user;
    } catch (err) {
      // Offline fallback
      if (!navigator.onLine) {
        loginMockUser(email);
        return;
      }
      throw err;
    }
  };

  const login = async (email, password) => {
    try {
      const result = await signInWithEmailAndPassword(auth, email, password);
      return result.user;
    } catch (err) {
      if (!navigator.onLine) {
        loginMockUser(email);
        return;
      }
      throw err;
    }
  };

  const loginWithGoogle = async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      return result.user;
    } catch (err) {
      if (!navigator.onLine) {
        loginMockUser('google.user@netflix-clone.com');
        return;
      }
      throw err;
    }
  };

  const logout = async () => {
    localStorage.removeItem('netflix_mock_user');
    setUser(null);
    try {
      await signOut(auth);
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, signup, login, loginWithGoogle, logout }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
