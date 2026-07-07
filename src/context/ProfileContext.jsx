// src/context/ProfileContext.jsx

import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import { getHistory, addToHistory, clearHistory } from '../utils/db';
import { useAuth } from './AuthContext';

const ProfileContext = createContext(null);

export const ProfileProvider = ({ children }) => {
  const { user } = useAuth();
  const [history, setHistory] = useState([]);
  const [favorites, setFavorites] = useState([]);

  const loadHistory = useCallback(async () => {
    if (!user) {
      setHistory([]);
      return;
    }
    try {
      const items = await getHistory();
      setHistory(items);
    } catch (e) {
      console.error('Failed to load history', e);
    }
  }, [user]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const addMovieToHistory = useCallback(async (movie) => {
    if (!user) return;
    try {
      await addToHistory(movie);
      // Reload history to ensure proper sorted timestamping
      loadHistory();
    } catch (e) {
      console.error('Failed to update watch history', e);
    }
  }, [user, loadHistory]);

  const removeHistory = useCallback(async () => {
    if (!user) return;
    try {
      await clearHistory();
      setHistory([]);
    } catch (e) {
      console.error('Failed to clear watch history', e);
    }
  }, [user]);

  const toggleFavorite = useCallback((movie) => {
    setFavorites(prev => {
      const exists = prev.some(f => f.id === movie.id);
      let updated;
      if (exists) {
        updated = prev.filter(f => f.id !== movie.id);
      } else {
        updated = [...prev, movie];
      }
      localStorage.setItem(`favs_${user?.uid || 'guest'}`, JSON.stringify(updated));
      return updated;
    });
  }, [user]);

  // Load favorites
  useEffect(() => {
    if (user) {
      const stored = localStorage.getItem(`favs_${user.uid}`);
      if (stored) {
        setFavorites(JSON.parse(stored));
      } else {
        setFavorites([]);
      }
    }
  }, [user]);

  const value = useMemo(() => ({
    history,
    favorites,
    addMovieToHistory,
    removeHistory,
    toggleFavorite
  }), [history, favorites, addMovieToHistory, removeHistory, toggleFavorite]);

  return (
    <ProfileContext.Provider value={value}>
      {children}
    </ProfileContext.Provider>
  );
};

export const useProfile = () => useContext(ProfileContext);
