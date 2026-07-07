// src/pages/Home.jsx

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useMovies } from '../context/MovieContext';
import { useProfile } from '../context/ProfileContext';
import { useWatchlist } from '../context/WatchlistContext';
import { MovieCard } from '../components/MovieCard';
import { MovieModal } from '../components/MovieModal';
import LazyImage from '../components/LazyImage';
import { Play, Plus, Info, Check, RefreshCw } from 'lucide-react';
import '../styles/home.css';

export const Home = () => {
  const { shows, loading, error, fetchMoreShows, retryInitialLoad } = useMovies();
  const { addMovieToHistory, history } = useProfile();
  const { inWatchlist, addMovie, removeMovie } = useWatchlist();
  const [selectedMovie, setSelectedMovie] = useState(null);
  const bottomRef = useRef(null);

  // Today's featured show
  const featuredShow = useMemo(() => {
    return shows && shows.length > 0 ? shows[0] : null;
  }, [shows]);

  // Categories from movie list
  const categories = useMemo(() => {
    if (!shows || shows.length === 0) return {};
    return {
      trending: shows.slice(0, 10),
      popular: shows.slice(10, 20),
      topRated: shows.filter(s => parseFloat(s.rating?.average || 0) >= 8.5).slice(0, 10),
      tvShows: shows.filter(s => s.genres?.includes('Drama') || s.type === 'Scripted').slice(0, 10),
      movies: shows.filter(s => !s.genres?.includes('Drama')).slice(0, 10),
      all: shows.slice(20)
    };
  }, [shows]);

  // Infinite scroll
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !loading) {
          fetchMoreShows();
        }
      },
      { threshold: 0.5 }
    );
    const currentBottom = bottomRef.current;
    if (currentBottom) {
      observer.observe(currentBottom);
    }
    return () => {
      if (currentBottom) observer.unobserve(currentBottom);
    };
  }, [fetchMoreShows, loading]);

  const featuredAdded = featuredShow ? inWatchlist(featuredShow.id) : false;

  const handleFeaturedPlay = () => {
    if (featuredShow) {
      addMovieToHistory(featuredShow);
      setSelectedMovie(featuredShow);
    }
  };

  const handleFeaturedWatchlist = () => {
    if (!featuredShow) return;
    if (featuredAdded) {
      removeMovie(featuredShow.id);
    } else {
      addMovie(featuredShow);
    }
  };

  if (loading && shows.length === 0) {
    return (
      <div className="home-loader-container">
        <div className="netflix-spinner"></div>
      </div>
    );
  }

  if (error && shows.length === 0) {
    return (
      <div className="home-error-container">
        <h2 className="error-title">Failed to load content</h2>
        <p className="error-msg">{error}</p>
        <button onClick={retryInitialLoad} className="retry-btn">
          <RefreshCw size={16} /> Retry
        </button>
      </div>
    );
  }

  return (
    <div className="home-screen">
      {featuredShow && (
        <div className="hero-banner">
          <div className="hero-background">
            <LazyImage 
              src={featuredShow.backdrop || featuredShow.poster} 
              alt={featuredShow.title} 
              className="hero-img"
            />
            <div className="hero-vignette"></div>
          </div>
          
          <div className="hero-content">
            <span className="hero-badge">TODAY'S #1 SHOW</span>
            <h1 className="hero-title">{featuredShow.title}</h1>
            <p className="hero-summary">{featuredShow.description}</p>
            <div className="hero-buttons">
              <button className="hero-btn play" onClick={handleFeaturedPlay}>
                <Play size={18} fill="currentColor" /> Play
              </button>
              <button className="hero-btn info" onClick={() => setSelectedMovie(featuredShow)}>
                <Info size={18} /> More Info
              </button>
              <button className={`hero-btn watchlist-hero ${featuredAdded ? 'added' : ''}`} onClick={handleFeaturedWatchlist}>
                {featuredAdded ? <Check size={18} /> : <Plus size={18} />} Watchlist
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="rows-section">
        {/* Continue Watching */}
        {history && history.length > 0 && (
          <div className="movie-row">
            <h3 className="row-title">Continue Watching</h3>
            <div className="row-scroll-container">
              {history.slice(0, 10).map(movie => (
                <MovieCard 
                  key={`history-${movie.id}`} 
                  movie={movie} 
                  onSelect={setSelectedMovie} 
                />
              ))}
            </div>
          </div>
        )}

        {/* Trending */}
        {categories.trending && categories.trending.length > 0 && (
          <div className="movie-row">
            <h3 className="row-title">Trending Now</h3>
            <div className="row-scroll-container">
              {categories.trending.map(movie => (
                <MovieCard 
                  key={`trending-${movie.id}`} 
                  movie={movie} 
                  onSelect={setSelectedMovie} 
                />
              ))}
            </div>
          </div>
        )}

        {/* Popular */}
        {categories.popular && categories.popular.length > 0 && (
          <div className="movie-row">
            <h3 className="row-title">Popular on Netflix</h3>
            <div className="row-scroll-container">
              {categories.popular.map(movie => (
                <MovieCard 
                  key={`popular-${movie.id}`} 
                  movie={movie} 
                  onSelect={setSelectedMovie} 
                />
              ))}
            </div>
          </div>
        )}

        {/* Top Rated Row */}
        {categories.topRated && categories.topRated.length > 0 && (
          <div className="movie-row">
            <h3 className="row-title">Top Rated IMDb Titles</h3>
            <div className="row-scroll-container">
              {categories.topRated.map(movie => (
                <MovieCard 
                  key={`toprated-${movie.id}`} 
                  movie={movie} 
                  onSelect={setSelectedMovie} 
                />
              ))}
            </div>
          </div>
        )}

        {/* TV Shows Row */}
        {categories.tvShows && categories.tvShows.length > 0 && (
          <div className="movie-row">
            <h3 className="row-title">Trending TV Dramas</h3>
            <div className="row-scroll-container">
              {categories.tvShows.map(movie => (
                <MovieCard 
                  key={`tv-${movie.id}`} 
                  movie={movie} 
                  onSelect={setSelectedMovie} 
                />
              ))}
            </div>
          </div>
        )}

        {/* Movies Row */}
        {categories.movies && categories.movies.length > 0 && (
          <div className="movie-row">
            <h3 className="row-title">Blockbuster Action Movies</h3>
            <div className="row-scroll-container">
              {categories.movies.map(movie => (
                <MovieCard 
                  key={`movie-${movie.id}`} 
                  movie={movie} 
                  onSelect={setSelectedMovie} 
                />
              ))}
            </div>
          </div>
        )}

        {/* Catalog segment scroll */}
        {categories.all && categories.all.length > 0 && (
          <div className="movie-row">
            <h3 className="row-title">More Shows To Browse</h3>
            <div className="all-shows-grid">
              {categories.all.map(movie => (
                <MovieCard 
                  key={`all-${movie.id}`} 
                  movie={movie} 
                  onSelect={setSelectedMovie} 
                />
              ))}
            </div>
          </div>
        )}

        <div ref={bottomRef} className="scroll-trigger">
          {loading && (
            <div className="shimmer infinite-shimmer">
              <span>Loading recommendations...</span>
            </div>
          )}
        </div>
      </div>

      {selectedMovie && (
        <MovieModal 
          movie={selectedMovie} 
          onClose={() => setSelectedMovie(null)} 
        />
      )}
    </div>
  );
};
export default Home;
