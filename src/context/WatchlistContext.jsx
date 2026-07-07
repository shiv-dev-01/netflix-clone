// src/context/WatchlistContext.jsx

import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import { getWatchlist, addToWatchlist, removeFromWatchlist } from '../utils/db';
import { useAuth } from './AuthContext';

const WatchlistContext = createContext(null);

export const WatchlistProvider = ({ children }) => {
  const { user } = useAuth();
  const [watchlist, setWatchlist] = useState([]);

  // Load user's specific watchlist
  const loadWatchlist = useCallback(async () => {
    if (!user) {
      setWatchlist([]);
      return;
    }
    try {
      const items = await getWatchlist();
      setWatchlist(items);
    } catch (e) {
      console.error('Failed to load watchlist from IndexedDB', e);
    }
  }, [user]);

  useEffect(() => {
    loadWatchlist();
  }, [loadWatchlist]);

  const addMovie = useCallback(async (movie) => {
    if (!user) return;
    try {
      await addToWatchlist(movie);
      setWatchlist(prev => {
        if (prev.some(m => m.id === movie.id)) return prev;
        return [...prev, movie];
      });
    } catch (e) {
      console.error('Failed to add to watchlist', e);
    }
  }, [user]);

  const removeMovie = useCallback(async (id) => {
    if (!user) return;
    try {
      await removeFromWatchlist(id);
      setWatchlist(prev => prev.filter(m => m.id !== id));
    } catch (e) {
      console.error('Failed to remove from watchlist', e);
    }
  }, [user]);

  const inWatchlist = useCallback((id) => {
    return watchlist.some(m => m.id === id);
  }, [watchlist]);

  const value = useMemo(() => ({
    watchlist,
    addMovie,
    removeMovie,
    inWatchlist
  }), [watchlist, addMovie, removeMovie, inWatchlist]);

  return (
    <WatchlistContext.Provider value={value}>
      {children}
    </WatchlistContext.Provider>
  );
};

export const useWatchlist = () => useContext(WatchlistContext);
