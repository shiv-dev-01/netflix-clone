// src/utils/transformMovieData.js

/**
 * Normalizes movie and show records fetched from the IMDb API source
 * to match our components specifications and avoid UI breaks.
 */
export const transformMovieData = (raw) => {
  if (!raw) return null;

  // TVmaze format fallback support if fields are structured differently
  const id = raw.id || raw.imdbId || raw.imdbID || String(Math.random());
  const title = raw.title || raw.name || 'Untitled Show';
  const description = raw.description || raw.plot || raw.summary || 'No overview description available.';
  
  // Normalize Poster and Backdrop paths
  const poster = raw.poster || raw.image?.medium || raw.image?.original || 'https://images.unsplash.com/photo-1616469829581-73993eb86b02?auto=format&fit=crop&w=350&q=80';
  const backdrop = raw.backdrop || raw.image?.original || raw.poster || 'https://images.unsplash.com/photo-1574375927938-d5a98e8edd86?auto=format&fit=crop&w=1600&q=80';
  
  // Normalize meta metrics
  const rating = raw.rating?.average || raw.rating || raw.imdbRating || '7.8';
  const genres = raw.genres || (raw.genre ? raw.genre.split(', ') : []) || ['Drama'];
  const runtime = raw.runtime || raw.duration || '45';
  const year = raw.year || (raw.premiered ? new Date(raw.premiered).getFullYear() : '2024');

  // Extended Detail fields
  const cast = raw.cast || raw.stars || [];
  const directors = raw.directors || raw.director || [];
  const writers = raw.writers || raw.writer || [];
  const language = raw.language || 'English';
  const country = raw.country || 'USA';
  const production = raw.production || 'Netflix Originals';
  const awards = raw.awards || '';
  const trailer = raw.trailer || '';
  const gallery = raw.gallery || [];
  
  // Nested episodes array
  const episodes = Array.isArray(raw.episodes) 
    ? raw.episodes.map(ep => ({
        id: ep.id || String(Math.random()),
        name: ep.name || ep.title || `Episode ${ep.number || ''}`,
        summary: ep.summary || ep.plot || 'No description available.',
        runtime: ep.runtime || ep.duration || '45',
        image: ep.image || ep.poster || null,
        rating: ep.rating || ep.imdbRating || '8.0'
      }))
    : [];

  return {
    id,
    title,
    name: title, // Backward compatibility with home rows mapping
    description,
    summary: description,
    poster,
    image: { medium: poster, original: backdrop }, // Compatibility layer
    backdrop,
    rating: { average: rating },
    genres,
    runtime,
    year,
    premiered: year,
    cast,
    directors,
    writers,
    language,
    country,
    production,
    awards,
    trailer,
    gallery,
    episodes,
    recommendations: raw.recommendations || []
  };
};

export const transformMovieList = (list) => {
  if (!Array.isArray(list)) return [];
  return list.map(transformMovieData).filter(Boolean);
};
