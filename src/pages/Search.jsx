// src/pages/Search.jsx

import React, { useState, useEffect, useTransition, useMemo } from 'react';
import { useSearch } from '../context/SearchContext';
import { MovieCard } from '../components/MovieCard';
import { MovieModal } from '../components/MovieModal';
import { Search as SearchIcon, Calendar, Loader, EyeOff } from 'lucide-react';
import '../styles/search.css';

export const Search = () => {
  const { query, results, isSearching, handleSearch } = useSearch();
  const [inputValue, setInputValue] = useState(query);
  const [selectedMovie, setSelectedMovie] = useState(null);

  // Debounced input updates
  useEffect(() => {
    const timer = setTimeout(() => {
      handleSearch(inputValue);
    }, 300); // 300ms debounce
    return () => clearTimeout(timer);
  }, [inputValue, handleSearch]);

  const searchSuggestions = useMemo(() => {
    // Top-rated default queries if input is empty
    return ['Game of Thrones', 'Breaking Bad', 'Sherlock', 'Black Mirror', 'Stranger Things'];
  }, []);

  return (
    <div className="search-page">
      <div className="search-input-wrapper glass">
        <SearchIcon size={20} className="search-field-icon" />
        <input
          type="text"
          placeholder="Search by ID, show title, or release year..."
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          className="search-field-input"
          autoFocus
        />
        {isSearching && <Loader size={20} className="search-spinner animate-spin" />}
      </div>

      {/* Suggested Search Keywords */}
      {!inputValue && (
        <div className="suggestions-section">
          <h3>Popular Search Terms</h3>
          <div className="suggestions-list">
            {searchSuggestions.map((term) => (
              <button
                key={term}
                className="suggestion-tag"
                onClick={() => setInputValue(term)}
              >
                {term}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Search results catalog */}
      {inputValue && (
        <div className="search-results-section">
          <div className="results-meta-header">
            <h3>Search Results</h3>
            <span>Found {results.length} matched titles</span>
          </div>

          {results.length === 0 && !isSearching ? (
            <div className="search-empty-state">
              <EyeOff size={40} className="empty-search-icon" />
              <p>No titles matched your search query. Try another keyword or year.</p>
            </div>
          ) : (
            <div className="search-results-grid">
              {results.map((movie) => (
                <MovieCard
                  key={`search-${movie.id}`}
                  movie={movie}
                  onSelect={setSelectedMovie}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Details Modal */}
      {selectedMovie && (
        <MovieModal
          movie={selectedMovie}
          onClose={() => setSelectedMovie(null)}
        />
      )}
    </div>
  );
};
export default Search;
