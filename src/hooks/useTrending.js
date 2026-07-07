// src/hooks/useTrending.js

import { useState, useEffect } from 'react';
import { getTrending } from '../services/imdbApi';

export const useTrending = () => {
  const [trending, setTrending] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    const fetchTrendingData = async () => {
      try {
        const data = await getTrending();
        if (active) {
          setTrending(data);
          setLoading(false);
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Failed to retrieve trending details.');
          setLoading(false);
        }
      }
    };
    fetchTrendingData();
    return () => {
      active = false;
    };
  }, []);

  return { trending, loading, error };
};
export default useTrending;
