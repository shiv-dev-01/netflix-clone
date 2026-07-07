// src/services/cache.js

import { initDB } from '../utils/db';

const STORE_NAME = 'shows_cache';

export const getCachedResponse = async (key) => {
  try {
    const db = await initDB();
    const transaction = db.transaction(STORE_NAME, 'readonly');
    const store = transaction.objectStore(STORE_NAME);
    
    return new Promise((resolve) => {
      const request = store.get(key);
      request.onsuccess = () => {
        const record = request.result;
        if (!record) {
          resolve(null);
          return;
        }

        // Check if cache has expired
        const now = Date.now();
        if (now - record.timestamp > record.ttl) {
          console.log(`Cache expired for key: ${key}`);
          resolve(null);
          return;
        }
        resolve(record.data);
      };
      request.onerror = () => resolve(null);
    });
  } catch (e) {
    console.warn('Cache lookup failed', e);
    return null;
  }
};

export const setCachedResponse = async (key, data, ttl) => {
  try {
    const db = await initDB();
    const transaction = db.transaction(STORE_NAME, 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    
    const record = {
      id: key,
      data,
      timestamp: Date.now(),
      ttl
    };

    return new Promise((resolve) => {
      const request = store.put(record);
      request.onsuccess = () => resolve(true);
      request.onerror = () => resolve(false);
    });
  } catch (e) {
    console.warn('Cache write failed', e);
    return false;
  }
};
