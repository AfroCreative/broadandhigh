# Broad & High Food Truck

Website built with Vite and three.js. Run `npm install`, then `npm run dev`. Vercel deploys every push to `main`.

- `index.html`: all page content, including the menu, address and hours table
- `src/styles.css`: design, with light and dark colors at the top
- `src/truck.js`: the 3D truck in the header
- `src/food.js`: the 3D dishes; `src/food-stage.js` and `src/menu-scroll.js`: how they animate
- `src/hours.js`: open/closed status
- `public/fonts/`: Anybody and Instrument Sans (SIL Open Font License)

If the hours change, update the table and JSON-LD block in `index.html`, and `HOURS` in `src/hours.js`.
Without WebGL the page falls back to a flat truck and a plain menu list. With reduced motion switched on, nothing animates.
