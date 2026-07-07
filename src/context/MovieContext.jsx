// src/context/MovieContext.jsx

import React, { createContext, useContext, useMemo } from 'react';
import { useMovies as useMoviesHook } from '../hooks/useMovies';

const MovieContext = createContext(null);

export const MovieProvider = ({ children }) => {
  const moviesState = useMoviesHook();

  return (
    <MovieContext.Provider value={moviesState}>
      {children}
    </MovieContext.Provider>
  );
};

export const useMovies = () => useContext(MovieContext);
