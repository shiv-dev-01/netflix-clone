// src/services/apiClient.js

import axios from 'axios';
import { IMDB_CONFIG } from '../constants/config';

const apiClient = axios.create({
  baseURL: IMDB_CONFIG.BASE_URL,
  timeout: IMDB_CONFIG.TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
    'x-api-key': IMDB_CONFIG.API_KEY
  }
});

// Request Interceptor
apiClient.interceptors.request.use(
  (config) => {
    // Dynamically insert header if API key was updated at runtime
    const key = import.meta.env.VITE_IMDB_API_KEY || IMDB_CONFIG.API_KEY;
    config.headers['x-api-key'] = key;
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response Interceptor with automatic Retries
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const { config, response } = error;
    
    // Check if network is offline or it was a timeout
    if (!navigator.onLine) {
      return Promise.reject(new Error('No Internet Connection'));
    }

    if (!config) return Promise.reject(error);

    // Initialise retry counters
    config.__retryCount = config.__retryCount || 0;

    // Retry only on specific network failures or timeout errors
    const shouldRetry = 
      config.__retryCount < IMDB_CONFIG.RETRY_COUNT && 
      (!response || response.status >= 500 || response.status === 429);

    if (shouldRetry) {
      config.__retryCount += 1;
      console.warn(`API call failed. Retrying attempt ${config.__retryCount}/${IMDB_CONFIG.RETRY_COUNT}...`);
      
      // Delay before next attempt
      await new Promise((resolve) => setTimeout(resolve, IMDB_CONFIG.RETRY_DELAY * config.__retryCount));
      return apiClient(config);
    }

    return Promise.reject(error);
  }
);

export default apiClient;
