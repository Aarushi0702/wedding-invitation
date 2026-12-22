# Shubh Aarambh — wedding invitation

A single-page invitation built with plain HTML, CSS and JavaScript. No build step.

## Personalise
- Details: edit `details.json` (keep each event `id` unchanged; it names that event's photo).
- Photos: see [photos/README.md](photos/README.md).
- Song: add `mp3/song.mp3`.

## Preview locally
    python3 -m http.server 8000

Opening `index.html` directly from disk will not load `details.json`.

## Publish with GitHub Pages
Settings → Pages → Deploy from a branch → `main` / `(root)`.
