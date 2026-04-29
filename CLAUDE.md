# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

YH Map is a game map tile viewer built with React, TypeScript, and Leaflet. It displays a 4x4 grid of game map tiles with pan and zoom functionality.

## Common Commands

```bash
# Development
npm run dev          # Start Vite dev server at http://localhost:5173

# Build
npm run build        # Type-check with tsc and create production build in dist/

# Linting
npm run lint         # Run ESLint on all files

# Preview
npm run preview      # Preview the production build locally

# Download map tiles
bun run src/scripts/download-map.ts
```

Note: This project uses Bun as the package manager (bun.lock present), but npm commands work as well.

## Architecture

```
src/
├── main.tsx              # React entry point - mounts App to #root
├── App.tsx               # Root component - renders title and LeafletMap
├── index.css             # Tailwind + CSS variables for dark/light themes
├── components/
│   ├── LeafletMap.tsx    # Main map component using Leaflet.js
│   └── Map.tsx           # Legacy CSS Grid-based map (not used)
└── assets/               # Static images
```

**Data Flow:**
- `TILE_CONFIG` in `LeafletMap.tsx` defines tile URLs: `/tiles/{x}_{y}.webp`
- Leaflet uses `L.CRS.Simple` (flat image coordinates) with a modified transformation where origin is top-left
- Canvas renderer used for performance

## Key Implementation Details

**Tile Configuration (LeafletMap.tsx:8-12):**
```typescript
const TILE_CONFIG = {
  baseUrl: '/tiles',
  xRange: [508, 509, 510, 511],
  yRange: [508, 509, 510, 511],
  tileSize: 256,
}
```
To display different tiles, modify these ranges and the corresponding image filenames in `/public/tiles/`.

**Leaflet Coordinate System:**
- `L.CRS.Simple` for flat image coordinates (not geographic)
- Transformation: `L.Transformation(1, 0, 1, 0)` sets origin at top-left
- Canvas renderer: `L.canvas({ padding: 0 })`

**Theme System:**
- CSS custom properties in `index.css` for colors
- Dark mode via `@media (prefers-color-scheme: dark)`
- Variables: `--text`, `--bg`, `--accent`, `--border`

## Tech Stack

- React 19 + TypeScript 6
- Vite 8 (build tool)
- TailwindCSS 4 (via @tailwindcss/vite plugin)
- Leaflet 1.9 + react-leaflet 5
- ESLint with typescript-eslint and react-hooks plugin

## Notes

- No test framework is configured
- No routing or state management library - purely client-side
- Map tiles are pre-downloaded WebP images in `/public/tiles/`