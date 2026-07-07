// src/components/MovieModal.jsx

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Play, Plus, Check, Star, RefreshCw } from 'lucide-react';
import { useWatchlist } from '../context/WatchlistContext';
import { useDetails } from '../hooks/useDetails';
import LazyImage from './LazyImage';
import '../styles/movieModal.css';

export const MovieModal = ({ movie, onClose }) => {
  const { inWatchlist, addMovie, removeMovie } = useWatchlist();
  const { details, loading, error } = useDetails(movie?.id);
  const added = inWatchlist(movie?.id);

  if (!movie) return null;

  const activeMovie = details || movie;
  const year = activeMovie.year || '2024';
  const rating = activeMovie.rating?.average || '7.5';
  
  return (
    <AnimatePresence>
      <div className="modal-overlay" onClick={onClose}>
        <motion.div
          className="modal-content glass"
          onClick={(e) => e.stopPropagation()}
          initial={{ scale: 0.8, opacity: 0, y: 50 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.8, opacity: 0, y: 50 }}
          transition={{ type: 'spring', duration: 0.5 }}
        >
          <button className="modal-close-btn" onClick={onClose} aria-label="Close details">
            <X size={20} />
          </button>

          <div className="modal-hero">
            <LazyImage 
              src={activeMovie.backdrop || activeMovie.poster} 
              alt={activeMovie.title} 
              className="modal-banner-img"
            />
            <div className="modal-hero-overlay"></div>
            
            <div className="modal-hero-details">
              <h2>{activeMovie.title}</h2>
              <div className="modal-actions">
                <button className="modal-btn play">
                  <Play size={18} fill="currentColor" /> Play Episode 1
                </button>
                <button 
                  className={`modal-btn watchlist ${added ? 'added' : ''}`}
                  onClick={() => added ? removeMovie(activeMovie.id) : addMovie(activeMovie)}
                >
                  {added ? <Check size={18} /> : <Plus size={18} />} Watchlist
                </button>
              </div>
            </div>
          </div>

          <div className="modal-body">
            <div className="modal-info-columns">
              <div className="info-main">
                <div className="info-meta">
                  <span className="rating-tag"><Star size={14} fill="currentColor" /> {rating}</span>
                  <span className="year-tag">{year}</span>
                  {activeMovie.runtime && <span className="runtime-tag">{activeMovie.runtime} mins</span>}
                  {activeMovie.production && <span className="network-tag">{activeMovie.production}</span>}
                </div>
                <p className="modal-summary">{activeMovie.description}</p>
              </div>

              <div className="info-sidebar">
                <div className="sidebar-group">
                  <span className="label">Genres:</span>
                  <span className="val">{activeMovie.genres?.join(', ') || 'Drama'}</span>
                </div>
                <div className="sidebar-group">
                  <span className="label">Language:</span>
                  <span className="val">{activeMovie.language || 'English'}</span>
                </div>
                {activeMovie.directors && activeMovie.directors.length > 0 && (
                  <div className="sidebar-group">
                    <span className="label">Director:</span>
                    <span className="val">{activeMovie.directors.join(', ')}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Episodes List Section */}
            {activeMovie.episodes && activeMovie.episodes.length > 0 && (
              <div className="modal-episodes-section">
                <h3>Popular Episodes</h3>
                <div className="episodes-list">
                  {activeMovie.episodes.map((ep, idx) => (
                    <div key={ep.id || idx} className="episode-row">
                      <span className="ep-num">{idx + 1}</span>
                      {ep.image && (
                        <div className="ep-thumb">
                          <LazyImage src={ep.image} alt={ep.name} />
                        </div>
                      )}
                      <div className="ep-details">
                        <h5>{ep.name}</h5>
                        <p>{ep.summary}</p>
                      </div>
                      <span className="ep-duration">{ep.runtime ? `${ep.runtime}m` : '45m'}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
export default MovieModal;
