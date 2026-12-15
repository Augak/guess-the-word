<p align="center"><img src="docs/readme-banner.svg" alt="Word Quest letter-grid banner" width="100%"></p>

# Word Quest

A lightweight, responsive collection of browser games built with plain HTML, CSS, and JavaScript. No build step required.

**Eight games:** Guess the Word, Path Puzzles, Word Search, Anagrams, Mini Crossword, Memory Match, Sudoku, and Quick Quiz.

## Choose a round

- **Guess the Word** — choose a category and difficulty, enter letters by tapping or typing, and build a saved streak.
- **Path Puzzles** — trace one unbroken route through every open tile, visiting numbered checkpoints in order. Trail boards are open grids; Maze boards add walls. Drag or click adjacent tiles, use arrow keys, undo with Backspace, and restart with R. Completing a level unlocks the next on this device.
- **Word Search, Anagrams, Mini Crossword, Memory Match, Sudoku, Quick Quiz** — six more short-form word and logic games in the same collection.

## Play and install

Serve the repository root over HTTPS (or localhost) and open `/`. Use your browser install/add-to-home-screen option to install Word Quest. After the first successful load, the service worker caches the app shell and game assets for offline use. Opening `index.html` directly as a `file:` URL does not provide service-worker installation or offline support.

**Hosted version:** [kastine-word-quest.vercel.app](https://kastine-word-quest.vercel.app).

## Tests

Run `node --test` to verify the existing leaderboard endpoint and that every included Path Puzzle solution covers all playable cells with valid adjacent steps and ordered checkpoints.

## Deployment

The hosted version is available above. To use GitHub Pages instead, enable Pages in repository settings and deploy from the main branch and root folder. Availability depends on the GitHub plan and repository visibility; a public repository exposes its source.

## Project

Word Quest is independent product work by [Kastine Augak](https://augak.github.io/kastineaugak.github.io/).
