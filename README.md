# Word Quest

A lightweight, responsive Word Quest PWA with eight games: the original Guess the Word and Path Puzzles, plus Word Search, Anagrams, Mini Crossword, Memory Match, Sudoku, and Quick Quiz. Built with plain HTML, CSS and JavaScript; no build step.

## Games

- **Guess the Word**: choose a category and difficulty, tap letters or use a keyboard, and build a saved streak.
- **Path Puzzles**: connect every open tile in one unbroken path, visiting numbered checkpoints in order. Trail levels use an open grid; Maze levels add walls. Drag or click adjacent tiles, use arrow keys, undo with Backspace, and restart with R. Completed levels unlock the next one on this device.

## Play and install

Serve the repository root over HTTPS (or localhost) and open `/`. Use your browser's install/add-to-home-screen option to install Word Quest. The service worker caches the app shell and game assets for offline use after the first successful load. Opening `index.html` directly as a `file:` URL does not provide service-worker installation/offline support.

## Tests

Run `node --test` to verify the existing leaderboard endpoint and that every included path-puzzle solution covers all playable cells with valid adjacent steps and ordered checkpoints.

## GitHub Pages

To share this game publicly, enable GitHub Pages in repository settings and deploy from the main branch and root folder. Pages availability depends on your GitHub plan and repository visibility. A public repository makes its source code public.
