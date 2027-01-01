GameChat - Guess the Number Chatbot
===================================

A browser-based number guessing chatbot built with vanilla HTML, CSS, and JavaScript ES modules.

Features:
- Three difficulty levels: Easy (1-50, 10 tries), Medium (1-100, 7 tries), Hard (1-500, 9 tries)
- Live guess history tracker and duplicate guess detection
- Instant reset and responsive chat interface

Project Structure:
- index.html   : Main entry point, difficulty selector, and chat interface
- styles.css   : Layout, header, history bar, and chat bubble styling
- script.js    : UI event handling, history updates, and DOM rendering
- src/game.js  : Core Game class logic (number generation, guess limits, validation)
- README.txt   : Project documentation

How to Run Locally:
Because this project uses JavaScript ES modules (import/export), opening index.html directly via file:// will trigger a CORS error in modern browsers. Serve it with a local HTTP server instead:
1. Open a terminal in <path-to-repo>
2. Run: npx serve . (or: python -m http.server 8000)
3. Open http://localhost:8000 in your browser.

Live GitHub Pages URL:
https://zmarlin.github.io/GameChat/
