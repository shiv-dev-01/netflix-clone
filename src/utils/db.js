// src/utils/db.js

const DB_NAME = 'netflix-clone-db';
const DB_VERSION = 1;
const STORE_WATCHLIST = 'watchlist';
const STORE_HISTORY = 'history';
const STORE_SHOWS = 'shows_cache';

export const initDB = () => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = (event) => {
      console.error('Database error:', event.target.error);
      reject(event.target.error);
    };

    request.onsuccess = (event) => {
      resolve(event.target.result);
    };

    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      
      // Create watchlist store
      if (!db.objectStoreNames.contains(STORE_WATCHLIST)) {
        db.createObjectStore(STORE_WATCHLIST, { keyPath: 'id' });
      }

      // Create history store
      if (!db.objectStoreNames.contains(STORE_HISTORY)) {
        db.createObjectStore(STORE_HISTORY, { keyPath: 'id' });
      }

      // Create shows cache store
      if (!db.objectStoreNames.contains(STORE_SHOWS)) {
        db.createObjectStore(STORE_SHOWS, { keyPath: 'id' });
      }
    };
  });
};

const getStore = async (storeName, mode = 'readonly') => {
  const db = await initDB();
  const transaction = db.transaction(storeName, mode);
  return transaction.objectStore(storeName);
};

export const getWatchlist = async () => {
  const store = await getStore(STORE_WATCHLIST, 'readonly');
  return new Promise((resolve, reject) => {
    const request = store.getAll();
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
};

export const addToWatchlist = async (show) => {
  const store = await getStore(STORE_WATCHLIST, 'readwrite');
  return new Promise((resolve, reject) => {
    const request = store.put(show);
    request.onsuccess = () => resolve(true);
    request.onerror = () => reject(request.error);
  });
};

export const removeFromWatchlist = async (id) => {
  const store = await getStore(STORE_WATCHLIST, 'readwrite');
  return new Promise((resolve, reject) => {
    const request = store.delete(id);
    request.onsuccess = () => resolve(true);
    request.onerror = () => reject(request.error);
  });
};

export const getHistory = async () => {
  const store = await getStore(STORE_HISTORY, 'readonly');
  return new Promise((resolve, reject) => {
    const request = store.getAll();
    request.onsuccess = () => {
      const sorted = request.result.sort((a, b) => b.timestamp - a.timestamp);
      resolve(sorted);
    };
    request.onerror = () => reject(request.error);
  });
};

export const addToHistory = async (show) => {
  const store = await getStore(STORE_HISTORY, 'readwrite');
  const entry = {
    id: show.id,
    name: show.name,
    image: show.image,
    summary: show.summary,
    rating: show.rating,
    premiered: show.premiered,
    timestamp: Date.now()
  };
  return new Promise((resolve, reject) => {
    const request = store.put(entry);
    request.onsuccess = () => resolve(true);
    request.onerror = () => reject(request.error);
  });
};

export const clearHistory = async () => {
  const store = await getStore(STORE_HISTORY, 'readwrite');
  return new Promise((resolve, reject) => {
    const request = store.clear();
    request.onsuccess = () => resolve(true);
    request.onerror = () => reject(request.error);
  });
};

export const cacheShows = async (shows) => {
  const store = await getStore(STORE_SHOWS, 'readwrite');
  return new Promise((resolve, reject) => {
    shows.forEach(show => {
      store.put(show);
    });
    resolve(true);
  });
};

export const getCachedShows = async () => {
  const store = await getStore(STORE_SHOWS, 'readonly');
  return new Promise((resolve, reject) => {
    const request = store.getAll();
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
};
