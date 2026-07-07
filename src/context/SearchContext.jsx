// src/context/SearchContext.jsx

import React, { createContext, useContext, useMemo } from 'react';
import { useSearch as useSearchHook } from '../hooks/useSearch';

const SearchContext = createContext(null);

export const SearchProvider = ({ children }) => {
  const searchState = useSearchHook();

  const value = useMemo(() => searchState, [searchState]);

  return (
    <SearchContext.Provider value={value}>
      {children}
    </SearchContext.Provider>
  );
};

export const useSearch = () => useContext(SearchContext);
