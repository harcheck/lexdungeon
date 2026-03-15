# LexDungeon — Dev Session Log

---

## Session 5 — 2026-03-13

### Summary
Debugged the content editor's save mechanism, which was writing to the wrong file due to `showSaveFilePicker` opening a "Save As" dialog instead of overwriting the project file. Fixed and verified working.

### Changes & Features
- **Editor save fix** — Replaced `showSaveFilePicker` with `showOpenFilePicker` in `editor.html`. The user now selects the existing `rules.js` to overwrite, rather than creating a new file at an arbitrary save location. File handle is cached in session so subsequent saves skip the picker.
- **Post-save verification** — After writing, the editor reads the file back and checks that `BASE_BAG_LETTERS` is present and the content is non-trivial. On failure it automatically falls back to a download with instructions. Status bar shows byte count on successful save (e.g. `Saved ✓ (2847 bytes)`).
- **Download fallback** — If the File System Access API is unavailable or write fails, `downloadFallback()` triggers a `rules.js` download that the user can drag into the project folder.

---

## Session 4 — 2026-03-13

### Summary
Split the monolithic `index.html` into separate JS module files and built a GUI content editor (`editor.html`) for bag composition, shop tiles, and chapter sequencing. Added non-rectilinear room support via a `blockedCells` mask.

### Changes & Features
- **JS refactor** — Extracted all inline JavaScript from `index.html` into 10 separate files under `js/`: `words.js`, `utils.js`, `state.js`, `validate.js`, `render.js`, `actions.js`, `shop.js`, `ui.js`, `flow.js`, `main.js`. Loaded via ordered `<script src="">` tags (classic globals, not ES modules — preserves `file://` compatibility).
- **Non-rectilinear rooms** — Added optional `blockedCells: [[r,c], ...]` array to `CHAPTER_ROOMS` entries. Wall cells are transparent/non-interactive in the rendered grid (CSS class `.cell.wall`). `freshChapter()` builds a `Set` of blocked coord strings; `generateSpecialMap()`, `renderBoard()`, `placeTile()`, `getWord()`, and `getCross()` all respect blocked cells.
  - Ch6 Bridge: L-shaped corridor with entry alcove (top-left) and exit alcove (bottom-right).
  - Ch8 Prisoners' Cells: central corridor (rows 4–6) with 6 alcoves off the top and bottom, separated by wall pillars.
  - Ch9 Hidden Fortifications: top-right and bottom-left corners blocked, creating a diagonal fortress silhouette.
- **`editor.html`** — Standalone GUI tool for editing `rules.js` content without touching code:
  - **Bag panel**: +/− controls per letter (A–Z + blank), live stats (total tiles, unique letters, vowel %).
  - **Shop tiles panel**: editable cost fields, add/remove rows, letter selector.
  - **Chapter sequencer**: rename chapters, reorder with ▲▼ buttons, add (duplicates last), delete.
  - **Save**: uses File System Access API to overwrite `rules.js` directly; download fallback for unsupported browsers.

---

## Session 3 — 2026-03-12

### Up Next (planned for next session)
- **Non-rectilinear room layouts** — Use a cell-mask or wall map to define walkable vs. blocked squares within a bounding rectangle, enabling L-shaped rooms, corridors with alcoves, etc.
- **Path picker** — Allow the player to choose between branching dungeon paths at the start of a run.
- **Mini bag panel** — Was planned last session but may need review/finishing after the board refactor.

### Summary
Replaced the fixed 15×15 board with per-room variable-dimension boards, added spatial entry/exit squares, and simplified the victory condition to a single mechanic: reach the exit.

### Changes & Features
- **Variable room dimensions** — Each of the 10 chapters now has its own `width × height` grid (ranging from 7×5 for the Entrance up to 15×11 for the Throne Room), defined in `CHAPTER_ROOMS` in `rules.js`. Removed the global `BOARD_SIZE` constant.
- **`CHAPTER_ROOMS` data structure** — Replaces the old flat constants (`BOARD_SIZE`, `CENTER_ROW`, `CENTER_COL`, `CHAPTER_TARGETS`, `SPECIAL_POSITIONS`). Each room carries `width`, `height`, `entry`, `exit`, and `specials` (hand-placed positions appropriate to that room's size).
- **Entry square** — The green ★ square at `[0,0]` (top-left) replaces the old center anchor. First word must still pass through it. Renders with `sq-entry` class.
- **Exit square** — A gold ⬆ square near the opposite corner of each room. Touching it with a word sets `C.exitReached = true`, triggers a log message, and shows the Escape button. Renders with `sq-exit`; pulses with `sq-exit-reached` once touched.
- **Exit-only victory condition** — XP is now a pure cumulative score across all rooms (carried in `RUN.xp`). The only win condition per room is reaching the exit square. `tryEscape()` simplified: blocks if `!C.exitReached`, otherwise applies rack penalty and calls `escapeChapter()`.
- **Escape button visibility** — Appears when exit is reached OR when bag is empty (as a fallback).
- **Dynamic board rendering** — `renderBoard()` sets `grid-template-columns` and `--cell-size` CSS property dynamically based on `C.cols`. Cell size scales from 74px (7-wide room) down to 34px (15-wide room), min 28px.
- **Validation updated** — `adjacentToPerm()`, `getWord()`, `getCross()` all use `C.rows`/`C.cols` instead of the old `BOARD_SIZE` constant. Bounds are direction-aware.
- **XP bar repurposed** — Progress panel now shows exit status ("Find the exit" / "✓ Exit reached") instead of an XP percentage bar. Header "Target" stat renamed to "Exit" and shows — or ✓.
- **Legend updated** — Entry (green ★) and Exit (gold ⬆) rows added to the in-game legend panel. Center square entry removed.

---

## Session 2 — 2026-03-12

### Summary
Extended the bag view system and polished dungeon locale presentation across the UI.

### Changes & Features
- **`rules.js` extracted** — All game constants (board size, scoring, tile values, bag composition, special square layout, powers, shop) moved from `index.html` into a standalone `rules.js`, loaded via `<script src="rules.js">` in `<head>`. Keeps design parameters editable in one place.
- **Bag view screen** — New `#screen-bag` screen shown between the waystation and every chapter start. Displays tile composition with flip-on-hold cards (letter on front, point value on blue back).
  - Toggle: **Grouped** (one card per letter + ×count) vs. **All Tiles** (one card per tile, default).
  - Toggle: **A–Z** (default) vs. **Frequency** sort.
  - Green border highlights tiles purchased at the waystation.
  - SVG tally marks (groups of `||||⟋`) show point value on the front face.
- **Dungeon locale names** — Replaced Chapter I–X labels with descriptive names (`Entrance`, `Hallway`, `Small Chamber`, `Passage`, `Ruins`, `Bridge`, `Great Hall`, `Prisoners' Cells`, `Hidden Fortifications`, `Throne Room`) stored in `CHAPTER_NAMES` in `rules.js`. Updated badge, shop subtitle, shop button, end screen, and title subtitle.
- **Mini bag panel on game screen** — Compact 28px flip-card tile display added to the right column of the game screen (below Dungeon Log). Shows all remaining bag tiles sorted A–Z, no tally marks. Hold to flip reveals point value. Updates on every `renderAll()` call via new `renderMiniBag()` function.

---

## Session 1 — 2026-03-12

### Summary
Initial codebase analysis and project scaffolding session.

### Changes & Features
- **`CLAUDE.md` created** — Documents build/run commands, architecture overview, state model, key functions, and special mechanics for future Claude Code sessions.
- **Local HTTP server** — Established that the game must be served via `python -m http.server 8765` (not opened as a `file://`) due to browser restrictions on loading external `.js` files.
