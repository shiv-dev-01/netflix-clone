// src/constants/config.js

export const IMDB_CONFIG = {
  BASE_URL: import.meta.env.VITE_IMDB_BASE_URL || 'https://api.imdbapi.dev',
  API_KEY: import.meta.env.VITE_IMDB_API_KEY || 'YOUR_API_KEY',
  TIMEOUT: 10000, // 10 seconds timeout
  RETRY_COUNT: 3,
  RETRY_DELAY: 1000,
};

export const CACHE_TTL = {
  TRENDING: 30 * 60 * 1000,      // 30 mins
  SEARCH: 10 * 60 * 1000,        // 10 mins
  DETAILS: 24 * 60 * 60 * 1000,  // 24 hours
  IMAGES: 7 * 24 * 60 * 60 * 1000, // 7 days
  RECOMMENDATIONS: 24 * 60 * 60 * 1000 // 24 hours
};
