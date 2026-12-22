# Shubh Vivah — wedding invitation

A single-page invitation built with plain HTML, CSS and JavaScript. No build step.

## Personalise
| To change | Edit |
|---|---|
| Names, parents, city, hashtag | the top of `details.json` |
| Countdown, calendar and main date | `date` in `details.json` (change the Wedding Ceremony `start` to match) |
| Functions: order, name, date and time, place, dress code, description | `events` in `details.json`, shown in the order listed |
| Venue and map | `venue` in `details.json` (`mapQuery` is what Google Maps searches for) |
| Every heading and sentence | `text` in `details.json` (`\n` starts a new line) |
| Photos | files in `photos/`, see [photos/README.md](photos/README.md) |
| Song | `mp3/song.mp3` |

Dates are written like `2027-02-14T19:00:00+05:30` (year-month-day, 24-hour time, India). Keep every quote and comma;
one missing stops the page from loading. A function's `id` names its photo.

## Preview locally
    python3 -m http.server 8000

Opening `index.html` directly from disk will not load `details.json`.

## Publish with GitHub Pages
Settings → Pages → Deploy from a branch → `main` / `(root)`.
