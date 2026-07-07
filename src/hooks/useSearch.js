// src/hooks/useSearch.js

import { useState, useEffect, useTransition, useCallback } from 'react';
import { searchMovies } from '../services/imdbApi';

export const useSearch = () => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [isPending, startTransition] = useTransition();

  const handleSearch = useCallback((searchQuery) => {
    setQuery(searchQuery);
    startTransition(async () => {
      if (!searchQuery) {
        setResults([]);
        return;
      }
      try {
        const data = await searchMovies(searchQuery);
        setResults(data);
      } catch (err) {
        console.warn('Search query execution error', err);
      }
    });
  }, []);

  return { query, results, isSearching: isPending, handleSearch };
};
export default useSearch;
