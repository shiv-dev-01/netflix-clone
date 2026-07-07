// src/services/imdbApi.js

import apiClient from './apiClient';
import { getCachedResponse, setCachedResponse } from './cache';
import { CACHE_TTL } from '../constants/config';
import { transformMovieData, transformMovieList } from '../utils/transformMovieData';

// Safe checking for default dummy values. If API key is not valid, we bypass the network call
// and immediately return the mock data to prevent HTTP 400 (Bad Request) or 401 errors.
const isDummyKey = (key) => {
  return !key || key === 'YOUR_API_KEY' || key.includes('FakeKey') || key.length < 10;
};

const buildMockIMDbShows = () => {
  const titles = [
    { id: 'tt0944947', title: 'Game of Thrones', type: 'Scripted', rating: '9.2', genres: ['Action', 'Adventure', 'Drama'], year: '2011', poster: 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=400&q=80' },
    { id: 'tt0903747', title: 'Breaking Bad', type: 'Scripted', rating: '9.5', genres: ['Crime', 'Drama', 'Thriller'], year: '2008', poster: 'https://images.unsplash.com/photo-1574375927938-d5a98e8edd86?auto=format&fit=crop&w=400&q=80' },
    { id: 'tt1475582', title: 'Sherlock', type: 'Scripted', rating: '9.1', genres: ['Crime', 'Drama', 'Mystery'], year: '2010', poster: 'https://images.unsplash.com/photo-1616469829581-73993eb86b02?auto=format&fit=crop&w=400&q=80' },
    { id: 'tt0185906', title: 'Band of Brothers', type: 'Scripted', rating: '9.4', genres: ['Drama', 'History', 'War'], year: '2001', poster: 'https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&w=400&q=80' },
    { id: 'tt2582846', title: 'Stranger Things', type: 'Scripted', rating: '8.7', genres: ['Drama', 'Fantasy', 'Horror'], year: '2016', poster: 'https://images.unsplash.com/photo-1509347528160-9a9e33742cdb?auto=format&fit=crop&w=400&q=80' }
  ];
  return titles.map(t => transformMovieData({
    ...t,
    description: 'This is a high quality IMDb show index details mock record for Netflix styles.',
    episodes: [
      { id: 'ep-1', name: 'Winter Is Coming', summary: 'Lord Stark receives an offer from the King.', rating: '9.0' },
      { id: 'ep-2', name: 'The Kingsroad', summary: 'The Starks head south to Kings Landing.', rating: '8.8' }
    ]
  }));
};

const handleApiFetch = async (cacheKey, endpoint, ttl, transformFn) => {
  // 1. Try cache lookup first
  const cached = await getCachedResponse(cacheKey);
  if (cached) return cached;

  // Check if API key is valid to prevent 400 Bad Request / 401 Unauthorized / CORS exceptions
  const activeKey = import.meta.env.VITE_IMDB_API_KEY;
  if (isDummyKey(activeKey)) {
    console.log(`Using mock data fallback for cacheKey: ${cacheKey} (No valid IMDb API Key set)`);
    const mockDb = buildMockIMDbShows();
    if (cacheKey.includes('trending') || cacheKey.includes('popular') || cacheKey.includes('toprated') || cacheKey.includes('tv_shows_list')) {
      return mockDb;
    }
    if (cacheKey.includes('details:')) {
      const id = cacheKey.split(':')[1];
      const match = mockDb.find(m => m.id === id);
      if (match) return match;
    }
    return mockDb;
  }

  // 2. Fetch Network
  try {
    const response = await apiClient.get(endpoint);
    const transformed = transformFn(response.data);
    
    // Save cache
    await setCachedResponse(cacheKey, transformed, ttl);
    return transformed;
  } catch (error) {
    console.warn(`IMDb API request failed for ${endpoint}. Fallback to mock checks.`, error);
    
    const mockDb = buildMockIMDbShows();
    if (cacheKey.includes('trending') || cacheKey.includes('popular') || cacheKey.includes('toprated') || cacheKey.includes('tv_shows_list')) {
      return mockDb;
    }
    if (cacheKey.includes('details:')) {
      const id = cacheKey.split(':')[1];
      const match = mockDb.find(m => m.id === id);
      if (match) return match;
    }
    throw error;
  }
};

export const getTrending = (signal) => {
  return handleApiFetch(
    'trending_shows',
    '/movies/trending',
    CACHE_TTL.TRENDING,
    transformMovieList
  );
};

export const getPopularMovies = (signal) => {
  return handleApiFetch(
    'popular_movies',
    '/movies/popular',
    CACHE_TTL.TRENDING,
    transformMovieList
  );
};

export const getTopRated = (signal) => {
  return handleApiFetch(
    'top_rated_movies',
    '/movies/toprated',
    CACHE_TTL.TRENDING,
    transformMovieList
  );
};

export const getTVShows = (signal) => {
  return handleApiFetch(
    'tv_shows_list',
    '/shows/all',
    CACHE_TTL.TRENDING,
    transformMovieList
  );
};

export const getMovieDetails = (id, signal) => {
  return handleApiFetch(
    `details:${id}`,
    `/movies/${id}`,
    CACHE_TTL.DETAILS,
    transformMovieData
  );
};

export const searchMovies = async (query, signal) => {
  if (!query) return [];
  
  const cacheKey = `search:${query.toLowerCase().trim()}`;
  const cached = await getCachedResponse(cacheKey);
  if (cached) return cached;

  const activeKey = import.meta.env.VITE_IMDB_API_KEY;
  if (isDummyKey(activeKey)) {
    return buildMockIMDbShows().filter(m => m.title.toLowerCase().includes(query.toLowerCase()));
  }

  try {
    const response = await apiClient.get(`/search?q=${query}`, { signal });
    const transformed = transformMovieList(response.data.results || response.data);
    await setCachedResponse(cacheKey, transformed, CACHE_TTL.SEARCH);
    return transformed;
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    return buildMockIMDbShows().filter(m => m.title.toLowerCase().includes(query.toLowerCase()));
  }
};

export const getEpisodes = async (seriesId, signal) => {
  const details = await getMovieDetails(seriesId, signal);
  return details?.episodes || [];
};
