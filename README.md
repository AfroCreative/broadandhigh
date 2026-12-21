# Broad & High Food Truck

Website built with Vite. Run `npm install`, then `npm run dev`. Vercel deploys every push to `main`.

- `index.html`: all page content, including the menu, catering form, address and hours table
- `src/styles.css`: design, with light and dark colors at the top
- `src/catering.js`: checks the catering form and writes it as a text message to the truck's number. Nothing is stored.
- `src/hours.js`: open/closed status
- `public/img/`: food photos cropped from the catering flyers
- `public/fonts/`: Bodoni Moda and Instrument Sans (SIL Open Font License)

If the hours change, update the table and JSON-LD block in `index.html`, and `HOURS` in `src/hours.js`.
