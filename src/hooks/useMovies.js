// src/hooks/useMovies.js

import { useState, useEffect, useCallback, useMemo } from 'react';
import { getPopularMovies, getTVShows, getTopRated, getTrending } from '../services/imdbApi';
import { searchIndexInstance } from '../utils/searchIndex';

export const useMovies = () => {
  const [shows, setShows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);

  const loadInitialData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // Pull and aggregate movies across catalog subsets
      const [trending, popular, topRated, tv] = await Promise.all([
        getTrending(),
        getPopularMovies(),
        getTopRated(),
        getTVShows()
      ]);

      // Deduplicate elements by ID
      const allShows = [...trending, ...popular, ...topRated, ...tv];
      const uniqueShows = Array.from(new Map(allShows.map(item => [item.id, item])).values());
      
      setShows(uniqueShows);
      searchIndexInstance.buildIndex(uniqueShows);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Failed to sync with IMDb catalog databases.');
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  // Infinite Scroll Trigger
  const fetchMoreShows = useCallback(async () => {
    if (loading || !hasMore) return;
    setLoading(true);
    try {
      const nextPage = page + 1;
      const additional = await getPopularMovies(); // Get next segment batch
      if (additional.length === 0) {
        setHasMore(false);
        setLoading(false);
        return;
      }
      setShows(prev => {
        const combined = [...prev, ...additional];
        const unique = Array.from(new Map(combined.map(item => [item.id, item])).values());
        searchIndexInstance.buildIndex(unique);
        return unique;
      });
      setPage(nextPage);
      setLoading(false);
    } catch (err) {
      console.warn('Pagination fetching error', err);
      setLoading(false);
    }
  }, [page, loading, hasMore]);

  const value = useMemo(() => ({
    shows,
    loading,
    error,
    hasMore,
    fetchMoreShows,
    retryInitialLoad: loadInitialData
  }), [shows, loading, error, hasMore, fetchMoreShows, loadInitialData]);

  return value;
};
export default useMovies;
