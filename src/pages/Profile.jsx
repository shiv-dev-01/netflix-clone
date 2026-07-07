// src/pages/Profile.jsx

import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useProfile } from '../context/ProfileContext';
import { useWatchlist } from '../context/WatchlistContext';
import { MovieCard } from '../components/MovieCard';
import { MovieModal } from '../components/MovieModal';
import { Trash2, Film, Clock, Heart, Award } from 'lucide-react';
import { motion } from 'framer-motion';
import '../styles/profile.css';

export const Profile = () => {
  const { user, logout } = useAuth();
  const { history, favorites, removeHistory, toggleFavorite } = useProfile();
  const { watchlist } = useWatchlist();
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [activeTab, setActiveTab] = useState('watchlist');

  if (!user) return null;

  return (
    <div className="profile-page">
      {/* Profile Header */}
      <div className="profile-header-card glass">
        <div className="profile-hero-info">
          <img 
            src={user.photoURL || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80'} 
            alt="User Avatar" 
            className="profile-big-avatar"
          />
          <div className="profile-user-meta">
            <h2>{user.displayName || 'Netflix Viewer'}</h2>
            <p className="profile-email">{user.email}</p>
            <div className="profile-stats">
              <span><Film size={14} /> {watchlist.length} Watchlist</span>
              <span><Clock size={14} /> {history.length} Recently Watched</span>
              <span><Heart size={14} /> {favorites.length} Favorites</span>
            </div>
          </div>
        </div>

        <button className="profile-logout-btn" onClick={logout}>
          Log Out
        </button>
      </div>

      {/* Tabs */}
      <div className="profile-tabs">
        <button 
          className={`tab-btn ${activeTab === 'watchlist' ? 'active' : ''}`}
          onClick={() => setActiveTab('watchlist')}
        >
          My Watchlist
        </button>
        <button 
          className={`tab-btn ${activeTab === 'history' ? 'active' : ''}`}
          onClick={() => setActiveTab('history')}
        >
          Watch History
        </button>
        <button 
          className={`tab-btn ${activeTab === 'favorites' ? 'active' : ''}`}
          onClick={() => setActiveTab('favorites')}
        >
          Favorites
        </button>
      </div>

      {/* Tab Panels */}
      <div className="tab-panels-content">
        {activeTab === 'watchlist' && (
          <div className="tab-pane">
            <div className="panel-title-row">
              <h3>Watch Later Directory</h3>
            </div>
            {watchlist.length === 0 ? (
              <div className="empty-state">
                <Film size={40} className="empty-icon" />
                <p>Your watchlist is currently empty. Start adding movies from the home catalog!</p>
              </div>
            ) : (
              <div className="profile-cards-grid">
                {watchlist.map(movie => (
                  <MovieCard 
                    key={`watchlist-${movie.id}`} 
                    movie={movie} 
                    onSelect={setSelectedMovie} 
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'history' && (
          <div className="tab-pane">
            <div className="panel-title-row">
              <h3>Recently Streamed Shows</h3>
              {history.length > 0 && (
                <button className="clear-history-btn" onClick={removeHistory}>
                  <Trash2 size={14} /> Clear History
                </button>
              )}
            </div>
            {history.length === 0 ? (
              <div className="empty-state">
                <Clock size={40} className="empty-icon" />
                <p>No watch history found. Start playing some episodes!</p>
              </div>
            ) : (
              <div className="profile-cards-grid">
                {history.map(movie => (
                  <MovieCard 
                    key={`history-page-${movie.id}`} 
                    movie={movie} 
                    onSelect={setSelectedMovie} 
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'favorites' && (
          <div className="tab-pane">
            <div className="panel-title-row">
              <h3>My Top Favorites</h3>
            </div>
            {favorites.length === 0 ? (
              <div className="empty-state">
                <Heart size={40} className="empty-icon" />
                <p>No favorites starred yet. Open show details to add items to your favorites list.</p>
              </div>
            ) : (
              <div className="profile-cards-grid">
                {favorites.map(movie => (
                  <MovieCard 
                    key={`favs-page-${movie.id}`} 
                    movie={movie} 
                    onSelect={setSelectedMovie} 
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>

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
export default Profile;
