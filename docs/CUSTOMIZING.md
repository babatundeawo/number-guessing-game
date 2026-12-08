# Changing things

Edit, commit and push. The site updates by itself.

| To change | Open | Look for |
| --- | --- | --- |
| Colours | `src/css/styles.css` | "Design tokens" at the top. Dark colours appear **twice**; change both. Also update the two colours in `src/js/theme.js`. |
| Words on screen | `src/index.html` | Search for the sentence. |
| Messages during play | `src/js/app.js` | Search for the sentence. |
| Levels and number of tries | `src/js/game.js` | `LEVELS`. Update the matching labels in `src/index.html`. |
| Fonts | `src/fonts/` and `src/css/styles.css` | Replace the `.woff2` file, keep the same name. |
| App name | `src/index.html`, `src/manifest.webmanifest` | "Closing In" |

## Icons

Replace the files in `src/icons/` (and `src/favicon.ico`) with your own, keeping the same names and sizes: `icon-192.png` (192×192), `icon-512.png` (512×512), `maskable-512.png` (512×512, artwork inside the middle 80%), `apple-touch-icon.png` (180×180), `favicon-32.png` (32×32), `icon.svg`. The sharing picture is `src/assets/og-image.png` (1200×630).

If you change a level, the automatic test may fail when a level can no longer always be won. Give that level more tries.
