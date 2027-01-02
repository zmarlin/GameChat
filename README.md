# GameChat & Daily Astrology

A lightweight browser-based number guessing game with a daily astrology panel. Built with vanilla HTML, CSS, and JavaScript ES modules.

## Features

- Easy, Medium, and Hard number-guessing modes.
- Daily horoscope retrieval with validated responses, timeouts, and a local generated fallback.
- Daily horoscope caching (localStorage when available, in-memory when not).
- Theme and zodiac preferences that safely degrade when browser storage is blocked.
- Optional browser text-to-speech.
- Installable Progressive Web App with an offline application-shell cache.
- Automated tests for core game behavior.

## Run locally

JavaScript modules and service workers require an HTTP server. From the repository directory, run:

```sh
python -m http.server 8000
```

Then open http://localhost:8000.

## Run tests

Requires Node.js 18 or newer:

```sh
npm test
```

## Offline behavior

Visit the app once while online so the service worker can cache the application shell. After installation, the core game and local horoscope generator remain available offline. Live horoscope retrieval requires an internet connection; if the API and optional proxy are unavailable, a locally generated reading is shown.

The service worker caches same-origin app files only. Third-party API requests are deliberately left to the browser/network.

## Recovery and safe deployment

- `main` remains the production branch.
- `stable` is the untouched pre-change snapshot.
- `development` contains proposed fixes and tests.
- Review and test the development branch before merging it into main.
- To restore the original code, use the `stable` branch as the source for a revert or recovery pull request.

## Live application

https://zmarlin.github.io/GameChat/
