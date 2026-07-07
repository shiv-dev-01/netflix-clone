// src/App.jsx

import React, { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { MovieProvider } from './context/MovieContext';
import { SearchProvider } from './context/SearchContext';
import { WatchlistProvider } from './context/WatchlistContext';
import { ProfileProvider } from './context/ProfileContext';
import { NetworkProvider } from './context/NetworkContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { OfflineBanner } from './components/OfflineBanner';
import { Navbar } from './layouts/Navbar';

// Lazy loading screens
const Home = lazy(() => import('./pages/Home'));
const Search = lazy(() => import('./pages/Search'));
const Profile = lazy(() => import('./pages/Profile'));
const Signup = lazy(() => import('./pages/Signup'));

// Protected Routes check wrapper
const ProtectedRoute = ({ children }) => {
  const { user } = useAuth();
  if (!user) {
    return <Navigate to="/signup" replace />;
  }
  return children;
};

// Public Routes redirect check (already logged-in user goes straight to home)
const PublicRoute = ({ children }) => {
  const { user } = useAuth();
  if (user) {
    return <Navigate to="/" replace />;
  }
  return children;
};

function App() {
  return (
    <ErrorBoundary>
      <NetworkProvider>
        <AuthProvider>
          <MovieProvider>
            <SearchProvider>
              <WatchlistProvider>
                <ProfileProvider>
                  <Router>
                    <div className="app-container">
                      <OfflineBanner />
                      <Navbar />
                      <main className="main-content">
                        <Suspense fallback={
                          <div className="home-loader-container">
                            <div className="netflix-spinner"></div>
                          </div>
                        }>
                          <Routes>
                            <Route 
                              path="/" 
                              element={
                                <ProtectedRoute>
                                  <Home />
                                </ProtectedRoute>
                              } 
                            />
                            <Route 
                              path="/search" 
                              element={
                                <ProtectedRoute>
                                  <Search />
                                </ProtectedRoute>
                              } 
                            />
                            <Route 
                              path="/profile" 
                              element={
                                <ProtectedRoute>
                                  <Profile />
                                </ProtectedRoute>
                              } 
                            />
                            <Route 
                              path="/signup" 
                              element={
                                <PublicRoute>
                                  <Signup />
                                </PublicRoute>
                              } 
                            />
                            <Route path="*" element={<Navigate to="/" replace />} />
                          </Routes>
                        </Suspense>
                      </main>
                    </div>
                  </Router>
                </ProfileProvider>
              </WatchlistProvider>
            </SearchProvider>
          </MovieProvider>
        </AuthProvider>
      </NetworkProvider>
    </ErrorBoundary>
  );
}

export default App;
