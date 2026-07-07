// src/hooks/useDetails.js

import { useState, useEffect } from 'react';
import { getMovieDetails } from '../services/imdbApi';

export const useDetails = (id) => {
  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!id) return;
    let active = true;

    const loadDetails = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await getMovieDetails(id);
        if (active) {
          setDetails(data);
          setLoading(false);
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Failed to load movie details.');
          setLoading(false);
        }
      }
    };
    loadDetails();

    return () => {
      active = false;
    };
  }, [id]);

  return { details, loading, error };
};
export default useDetails;
