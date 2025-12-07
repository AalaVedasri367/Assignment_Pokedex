# Pokedex Lite — Upgraded Static Version

This upgraded static Pokedex Lite improves filtering, pagination, and UX while staying dependency-free (HTML/CSS/JS only).

## Highlights of the upgrade
- Correct handling of Type filters (fetches full list for a type and paginates client-side)
- Search uses exact-match lookup for fast results
- Favorites persist in `localStorage` and are consistently shown
- Pagination resets when filters/search/favorites change
- Caching of Pokémon details to reduce repeated API calls
- Better responsive UI, hover effects, and empty/error states

## How to run locally
1. Unzip the archive.
2. Start a simple static server (recommended):
   - `python -m http.server 8000`
   - Open `http://localhost:8000` in your browser
3. Or open `index.html` directly (some browsers restrict CORS for fetch locally).

## Files
- `index.html`
- `styles.css`
- `app.js`
- `README.md`
- `icons/` — simple icon assets included

## Notes
- PokeAPI rate limits may still apply if you navigate very fast. Caching helps reduce redundant calls.
- If you want a React or Next.js version, or deployment instructions for Vercel, I can create that as well.
