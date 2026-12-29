# Saltgrass

A hands-on life simulation on one small ocean island that every visitor shares.

- Top-down pixel art. `pixelart.js` draws the sprites in code, `pixel.js` draws the world. The simulation is in `sim.js`, `hands.js` and `tech.js`.
- Static site, no build step. Vercel serves the files as they are.
- `net.js` keeps players in sync through Supabase Realtime and saves the island with two database functions, `saltgrass_load` and `saltgrass_save`.
- The key in `net.js` is Supabase's publishable key. It is meant to be public.
