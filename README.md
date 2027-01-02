GameChat & Daily Astrology
==========================

A browser-based number guessing chatbot paired with a live Daily Astrology side panel built with vanilla HTML, CSS, and JavaScript ES modules.

Features:
- Number Guessing Game: Easy (1-50), Medium (1-100), and Hard (1-500) modes with guess limits and history
- Daily Astrology Panel: Select any of the 12 zodiac signs to fetch today's horoscope reading (saved automatically in localStorage), plus a 'Read to Me' voice button
- Dark / Light Mode: Toggle themes anytime in the header (saved automatically in localStorage)
- Installable Desktop App (PWA): Click 'Install App' in the header (or the browser address bar icon) to add a desktop shortcut that opens in a standalone app window

Project Structure:
- index.html       : Two-column layout for GameChat and the Daily Astrology panel
- styles.css       : Responsive flexbox styling for both panels
- script.js        : UI event handling for the game and zodiac sign selector
- src/game.js      : Core Game class logic
- src/astrology.js : Public daily horoscope fetcher with automatic fallback
- README.txt       : Project documentation

How to Run Locally (Optional):
Because this project uses JavaScript ES modules (import/export), serve it with a local HTTP server:
1. Clone the repository: git clone https://github.com/zmarlin/GameChat.git
2. Open the GameChat folder in VS Code and click 'Go Live' (Live Server extension), or open a terminal inside the GameChat folder and run 'python -m http.server 8000'
3. If using Python, open http://localhost:8000 in your browser (VS Code opens it automatically).

Live GitHub Pages URL:
https://zmarlin.github.io/GameChat/