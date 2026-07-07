// src/utils/searchIndex.js

export class SearchIndex {
  constructor() {
    this.index = new Map();
    this.autocompleteCache = new Map();
  }

  // Pre-processes the show and adds indexes for O(1) lookup where possible
  buildIndex(shows) {
    this.index.clear();
    this.autocompleteCache.clear();

    shows.forEach(show => {
      const { id, name, premiered } = show;
      const year = premiered ? new Date(premiered).getFullYear().toString() : '';

      // Index by ID
      this.index.set(`id:${id}`, show);

      // Index by Movie/Show Name
      if (name) {
        const normalizedName = name.toLowerCase().trim();
        this.index.set(`name:${normalizedName}`, show);

        // Populate autocomplete prefixes
        for (let i = 1; i <= normalizedName.length; i++) {
          const prefix = normalizedName.substring(0, i);
          if (!this.autocompleteCache.has(prefix)) {
            this.autocompleteCache.set(prefix, []);
          }
          const list = this.autocompleteCache.get(prefix);
          if (list.length < 10 && !list.some(s => s.id === show.id)) {
            list.push(show);
          }
        }
      }

      // Index by Release Year
      if (year) {
        if (!this.index.has(`year:${year}`)) {
          this.index.set(`year:${year}`, []);
        }
        this.index.get(`year:${year}`).push(show);
      }
    });
  }

  // Search by exact name, year, or ID
  searchById(id) {
    return this.index.get(`id:${id}`) || null;
  }

  searchByExactName(name) {
    return this.index.get(`name:${name.toLowerCase().trim()}`) || null;
  }

  searchByYear(year) {
    return this.index.get(`year:${year}`) || [];
  }

  // O(1) Autocomplete lookup for search queries
  autocomplete(query) {
    if (!query) return [];
    const normalized = query.toLowerCase().trim();
    return this.autocompleteCache.get(normalized) || [];
  }

  // Fallback match-all search for partial keywords
  search(query, allShows) {
    if (!query) return [];
    const normalized = query.toLowerCase().trim();

    // Check ID
    if (/^\d+$/.test(normalized)) {
      const byId = this.searchById(Number(normalized));
      if (byId) return [byId];
    }

    // Check Year
    if (/^\d{4}$/.test(normalized)) {
      const byYear = this.searchByYear(normalized);
      if (byYear.length > 0) return byYear;
    }

    // Fast autocomplete lookup
    const quickResults = this.autocomplete(normalized);
    if (quickResults.length > 0) return quickResults;

    // Full scan partial fallback
    return allShows.filter(show => {
      const showName = show.name ? show.name.toLowerCase() : '';
      return showName.includes(normalized);
    });
  }
}

export const searchIndexInstance = new SearchIndex();
