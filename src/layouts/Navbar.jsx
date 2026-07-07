// src/layouts/Navbar.jsx

import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Search, User, LogOut, Bell } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import '../styles/navbar.css';

export const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 30) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  if (!user) return null;

  return (
    <nav className={`navbar ${scrolled ? 'scrolled glass' : ''}`}>
      <div className="navbar-left">
        <Link to="/" className="navbar-logo">
          NETFLIX
        </Link>
        <div className="navbar-links">
          <Link to="/" className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}>Home</Link>
          <Link to="/search" className={`nav-link ${location.pathname === '/search' ? 'active' : ''}`}>Search</Link>
          <Link to="/profile" className={`nav-link ${location.pathname === '/profile' ? 'active' : ''}`}>My Space</Link>
        </div>
      </div>

      <div className="navbar-right">
        <button className="nav-icon-btn" onClick={() => navigate('/search')} aria-label="Search page">
          <Search size={18} />
        </button>
        <button className="nav-icon-btn" aria-label="Notifications">
          <Bell size={18} />
        </button>
        <div className="nav-profile-menu">
          <Link to="/profile" className="profile-trigger" title="Profile">
            <LazyAvatar src={user.photoURL} alt={user.displayName} />
          </Link>
          <div className="profile-dropdown glass">
            <Link to="/profile" className="dropdown-item"><User size={14} /> Profile & Watchlist</Link>
            <button onClick={logout} className="dropdown-item logout"><LogOut size={14} /> Log Out</button>
          </div>
        </div>
      </div>
    </nav>
  );
};

// Internal mini component for profile avatar with fallback
const LazyAvatar = ({ src, alt }) => {
  const [error, setError] = useState(false);
  return (
    <img 
      src={error || !src ? 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=80&q=80' : src} 
      alt={alt || 'Avatar'} 
      className="nav-avatar"
      onError={() => setError(true)}
    />
  );
};
export default Navbar;
