// src/services/tvmazeService.js

const API_BASE = 'https://api.tvmaze.com';
const CACHE_NAME = 'netflix-api-cache-v1';

export const fetchShows = async (page = 0, signal) => {
  const url = `${API_BASE}/shows?page=${page}`;
  
  // Try network first, fallback to Cache Storage, then throw error
  try {
    const response = await fetch(url, { signal });
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    // Cache the successful response
    if ('caches' in window) {
      const cache = await caches.open(CACHE_NAME);
      cache.put(url, response.clone());
    }

    const data = await response.json();
    return data;
  } catch (error) {
    if (error.name === 'AbortError') {
      throw error;
    }
    
    // Attempt cache retrieval
    if ('caches' in window) {
      const cache = await caches.open(CACHE_NAME);
      const cachedResponse = await cache.match(url);
      if (cachedResponse) {
        console.log('Serving cached API response for url:', url);
        return await cachedResponse.json();
      }
    }

    throw error;
  }
};

export const fetchShowEpisodes = async (showId, signal) => {
  const url = `${API_BASE}/shows/${showId}/episodes`;
  try {
    const response = await fetch(url, { signal });
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    
    if ('caches' in window) {
      const cache = await caches.open(CACHE_NAME);
      cache.put(url, response.clone());
    }
    return await response.json();
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    if ('caches' in window) {
      const cache = await caches.open(CACHE_NAME);
      const cachedResponse = await cache.match(url);
      if (cachedResponse) return await cachedResponse.json();
    }
    throw error;
  }
};
