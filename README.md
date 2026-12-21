# Broad & High Food Truck

Static website: plain HTML, CSS and a small script. There is no build step.

- `index.html`: all page content, including the menu, address and hours table
- `styles.css`: design
- `hours.js`: the open/closed status and the truck's shutter
- `fonts/`: Anybody and Instrument Sans (SIL Open Font License)

Preview locally with `python3 -m http.server`, then open http://localhost:8000.

If the hours change, update them in three places: the table and the JSON-LD block in `index.html`, and `HOURS` in `hours.js`.
