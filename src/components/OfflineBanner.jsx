// src/components/OfflineBanner.jsx

import React from 'react';
import { useNetwork } from '../context/NetworkContext';
import { Wifi, WifiOff } from 'lucide-react';
import '../styles/offlineBanner.css';

export const OfflineBanner = () => {
  const { isOnline, showBanner } = useNetwork();

  if (!showBanner && isOnline) return null;

  return (
    <div className={`offline-banner ${isOnline ? 'online' : 'offline'}`}>
      <div className="banner-content">
        {isOnline ? (
          <>
            <Wifi className="banner-icon animate-pulse" size={16} />
            <span>Connection restored! Syncing offline operations...</span>
          </>
        ) : (
          <>
            <WifiOff className="banner-icon" size={16} />
            <span>You are currently offline. Browsing cached items.</span>
          </>
        )}
      </div>
    </div>
  );
};
