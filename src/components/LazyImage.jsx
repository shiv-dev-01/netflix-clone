// src/components/LazyImage.jsx

import React, { useState, useEffect, useRef } from 'react';
import '../styles/lazyImage.css';

export const LazyImage = ({ src, alt, className, fallback = 'https://images.unsplash.com/photo-1616469829581-73993eb86b02?auto=format&fit=crop&w=350&q=80' }) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [imageSrc, setImageSrc] = useState('');
  const imgRef = useRef(null);

  useEffect(() => {
    let observer;
    const currentImg = imgRef.current;

    if (currentImg) {
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setImageSrc(src || fallback);
              observer.unobserve(currentImg);
            }
          });
        },
        { rootMargin: '100px' } // Pre-load 100px before reaching viewport
      );
      observer.observe(currentImg);
    }

    return () => {
      if (observer && currentImg) {
        observer.unobserve(currentImg);
      }
    };
  }, [src, fallback]);

  return (
    <div ref={imgRef} className={`lazy-image-container ${className || ''} ${!isLoaded ? 'shimmer' : ''}`}>
      {imageSrc && (
        <img
          src={imageSrc}
          alt={alt}
          className={`lazy-loaded-img ${isLoaded ? 'loaded' : 'loading'}`}
          onLoad={() => setIsLoaded(true)}
          onError={(e) => {
            e.target.src = fallback;
            setIsLoaded(true);
          }}
        />
      )}
    </div>
  );
};
export default LazyImage;
