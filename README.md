# L105 Pumps (web)

The Ladder 105 pump chart as a web app, mainly for iPhones: open it in Safari, tap **Share → Add to Home Screen**, and it runs like an app, offline included. It has the same five tabs as the Android app: Lines (crosslays first), High-rise, Blitzfire, Supply and Calcs.

It's plain HTML, CSS and JavaScript with no build step and no frameworks. `sw.js` caches everything so it opens instantly and works with no signal.

## Updating the numbers

`data.js` is **generated** from the chart's hydraulics script; don't edit it by hand.

1. Change the hydraulics script.
2. Run the export. It rewrites the Android app's data and this folder's `data.js`.
3. Bump `VERSION` in `sw.js` so phones pick up the new numbers.
4. Commit and push. GitHub Pages redeploys on its own.
