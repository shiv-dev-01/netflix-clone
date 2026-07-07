# Netflix Clone Desktop Web Application

A desktop-first Netflix Clone web application built using **React 19**, **Vite**, and styled with custom **Vanilla CSS**. It integrates complete offline support, index optimization engines, and Framer Motion.

## Tech Stack Overview

- **Core Framework**: React 19 (Release Candidate) + Vite (ES6+)
- **Routing**: React Router DOM (v6)
- **Database & Sync**: IndexedDB (custom utilities at [db.js](file:///C:/Users/hp/.gemini/antigravity/scratch/netflix-clone/src/utils/db.js))
- **Offline Shell**: Service Worker (caches API calls & static bundle files)
- **State Management**: Split Contexts (Auth, Movie rows, Search indexer, Watchlist, Profile counters, and Network triggers)
- **Search System**: Client-side HashMap (O(1) lookups for prefixes and IDs)
- **Animations**: Framer Motion transitions

---

## Deployment & Setup Guide

### 1. Installation
Navigate to the project workspace directory and verify installation dependencies:
```bash
cd netflix-clone
npm install
```

### 2. Startup Server (Development)
Launch the Vite React compilation server:
```bash
npm run dev
```

### 3. Production Build
Prepare production build static folder:
```bash
npm run build
```

---

## Technical Highlights

### 1. IndexedDB Persistence
Stores watchlist, user watch history with timestamps, and cached catalogs of API records. Supports operations when completely offline.

### 2. Search HashMap
Builds indexes for:
- `id:<show_id>`
- `name:<normalized_name>` (including all prefix variations for instant auto-complete suggestions)
- `year:<premiered_year>`

### 3. Network Status Trigger
Uses the `NetworkContext` to track window online/offline updates, prompting custom color-coded notifications and automatically syncing watchlist data back.
