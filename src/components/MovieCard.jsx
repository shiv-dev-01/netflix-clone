// src/components/MovieCard.jsx

import React from 'react';
import { motion } from 'framer-motion';
import { Play, Plus, Check, Star } from 'lucide-react';
import { useWatchlist } from '../context/WatchlistContext';
import { useProfile } from '../context/ProfileContext';
import LazyImage from './LazyImage';
import '../styles/movieCard.css';

export const MovieCard = React.memo(({ movie, onSelect }) => {
  const { inWatchlist, addMovie, removeMovie } = useWatchlist();
  const { addMovieToHistory, toggleFavorite, favorites } = useProfile();
  const added = inWatchlist(movie.id);
  const isFav = favorites.some(f => f.id === movie.id);

  const handleWatch = (e) => {
    e.stopPropagation();
    addMovieToHistory(movie);
    onSelect(movie);
  };

  const handleWatchlist = (e) => {
    e.stopPropagation();
    if (added) {
      removeMovie(movie.id);
    } else {
      addMovie(movie);
    }
  };

  const handleFav = (e) => {
    e.stopPropagation();
    toggleFavorite(movie);
  };

  // Normalising fields from transform format definitions
  const year = movie.year || '2024';
  const rating = movie.rating?.average || '7.5';

  return (
    <motion.div
      className="movie-card"
      whileHover={{ 
        scale: 1.15,
        y: -10,
        zIndex: 10
      }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      onClick={() => {
        addMovieToHistory(movie);
        onSelect(movie);
      }}
    >
      <div className="card-media">
        <LazyImage 
          src={movie.poster} 
          alt={movie.title} 
        />
      </div>

      <div className="card-hover-info glass">
        <h4 className="card-title">{movie.title}</h4>
        
        <div className="card-meta">
          <span className="card-rating">
            <Star size={12} fill="currentColor" /> {rating}
          </span>
          <span className="card-year">{year}</span>
          {movie.genres && movie.genres[0] && (
            <span className="card-genre">{movie.genres[0]}</span>
          )}
        </div>

        <div className="card-actions">
          <button className="action-btn play" onClick={handleWatch} title="Play">
            <Play size={16} fill="currentColor" />
          </button>
          
          <button className={`action-btn ${added ? 'added' : ''}`} onClick={handleWatchlist} title="Watchlist">
            {added ? <Check size={16} /> : <Plus size={16} />}
          </button>

          <button className={`action-btn fav ${isFav ? 'active' : ''}`} onClick={handleFav} title="Favorite">
            <Star size={16} fill={isFav ? "currentColor" : "none"} />
          </button>
        </div>
      </div>
    </motion.div>
  );
});

export default MovieCard;
