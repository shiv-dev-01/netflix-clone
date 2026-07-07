// src/hooks/useEpisodes.js

import { useState, useEffect } from 'react';
import { getEpisodes } from '../services/imdbApi';

export const useEpisodes = (seriesId) => {
  const [episodes, setEpisodes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!seriesId) return;
    let active = true;

    const loadEpisodes = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await getEpisodes(seriesId);
        if (active) {
          setEpisodes(data);
          setLoading(false);
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Failed to load show episodes.');
          setLoading(false);
        }
      }
    };
    loadEpisodes();

    return () => {
      active = false;
    };
  }, [seriesId]);

  return { episodes, loading, error };
};
export default useEpisodes;
