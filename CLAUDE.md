# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**LexDungeon** is a Scrabble-based roguelike dungeon crawler — players spell words on variable-size boards to earn XP, progress through 10 dungeon floors, and purchase powers at waystations between floors.

## Running the Game

No build system or dependencies. Open files directly in a browser:

- **Game:** Open `index.html`
- **Content editor:** Open `editor.html`
- **Landing page:** Open `landing.html`

For local development, serve via any static HTTP server (e.g., `python -m http.server` or VS Code Live Server).

## File Structure

```
lexdungeon/
  index.html      — game shell: CSS + HTML screens only, no inline JS
  editor.html     — GUI editor for bag composition, shop tiles, chapter order
  landing.html    — standalone marketing page
  rules.js        — all game constants (loaded first by index.html)
  js/
    words.js      — WORDS Set (~2000 common English words)
    utils.js      — shuffle, addLog, showToast, spawnPop
    state.js      — RUN, C, freshState(), freshChapter(), makeBag(), generateSpecialMap()
    validate.js   — inferDir, adjacentToPerm, getWord, getCross, validateAndScore, updatePreview
    render.js     — renderAll, renderBoard, renderRack, renderStats, renderPowers, renderMiniBag
    actions.js    — drawToRack, selectTile, placeTile, recallOne, recallAll, exchangeTiles, playWord
    shop.js       — activatePower, populateShop, buyPower, buyTile
    ui.js         — showScreen, buildTitlePips, showEventModal, closeModal, populateBagView
    flow.js       — startRun, showBagView, proceedToChapter, tryEscape, escapeChapter, showShop, showEndScreen
    main.js       — entry point: calls buildTitlePips() on load
```

**Script load order** in `index.html` (globals, not ES modules — preserves `file://` compatibility):
`rules.js` → `words.js` → `utils.js` → `state.js` → `validate.js` → `render.js` → `actions.js` → `shop.js` → `ui.js` → `flow.js` → `main.js`

## Architecture

### State model

```js
RUN = freshState()   // Persistent across chapters: chapter#, XP, gold, powers[], carryTiles[]
C   = {}             // Per-chapter: board (rows×cols array), rack, bag, placed[], blockedCells Set
```

### Core game loop

```
startRun() → showBagView() → proceedToChapter() → player places tiles → playWord()
  → validateAndScore() → reveal specials → player reaches exit square
  → tryEscape() → escapeChapter() → showShop() → beginNextChapter()
```

### Key functions

| Function | File | Purpose |
|---|---|---|
| `freshState()` / `freshChapter(ch)` | state.js | Initialize run/chapter state |
| `makeBag(extras)` | state.js | Build shuffled tile bag from `BASE_BAG_LETTERS` |
| `generateSpecialMap()` | state.js | Assign random types to special positions |
| `renderAll()` | render.js | Full UI re-render (called after each action) |
| `renderBoard()` / `renderRack()` | render.js | Draw variable-size board and 7-tile rack |
| `validateAndScore()` | validate.js | Main word validation engine |
| `getWord()` / `getCross()` | validate.js | Extract H/V words, respecting wall boundaries |
| `selectTile()` / `placeTile()` | actions.js | Rack → board interaction |
| `recallOne()` / `recallAll()` | actions.js | Undo tile placements |
| `showScreen(id)` | ui.js | Switch between UI screens |
| `populateBagView()` | ui.js | Render tile flip-cards on the bag preview screen |

### Room system (`rules.js` → `CHAPTER_ROOMS`)

Each chapter defines its own board shape:

```js
{
  width, height,          // board dimensions
  entry: [r, c],          // green ★ — first word must anchor here
  exit:  [r, c],          // gold ⬆ — reaching this wins the chapter
  specials: [[r,c], ...], // positions that may hold multipliers/chests/monsters
  blockedCells: [[r,c], ...], // optional — wall cells (transparent, non-interactive)
}
```

Rooms scale from 7×5 (Entrance) to 15×11 (Throne Room). Three rooms use `blockedCells` for non-rectilinear shapes:
- **Ch6 Bridge** — L-shaped corridor with entry/exit alcoves
- **Ch8 Prisoners' Cells** — central corridor with 6 alcoves separated by wall pillars
- **Ch9 Hidden Fortifications** — diagonal fortress silhouette (corners blocked)

`freshChapter()` converts `blockedCells` to a `Set<"r,c">`. All board logic (`renderBoard`, `placeTile`, `getWord`, `getCross`, `generateSpecialMap`) checks this set.

### Special board mechanics

- **Specials**: hidden squares revealed on word play — multiplier ×2/×3, treasure chest (gold), or monster (XP loss). Probabilities in `rules.js`.
- **`TILE_PTS{}`**: Letter point values (Scrabble-standard), defined in `rules.js`.
- **Powers**: Rune Sight, Warding Glyph, Quick Swap, Bingo Bonus, Deep Pockets — purchased at shop between floors.

### Content editor (`editor.html`)

Standalone GUI for editing `rules.js` without touching code:
- **Bag panel**: +/− controls per letter, live stats
- **Shop tiles panel**: editable costs, add/remove tiles
- **Chapter sequencer**: rename, reorder (▲▼), add/delete chapters
- **Save**: uses File System Access API (`showOpenFilePicker` → user selects existing `rules.js` to overwrite). Falls back to download if API unavailable or write fails.

### `landing.html`

Standalone marketing page. No shared code with the game.

## Active Development Notes

- **Word validation is suspended for playtesting** (see `validate.js` — condition always passes). Re-enable before beta.
- Rendering is DOM-based (board fully re-created each turn). Performance optimizations may be needed for slower devices.
- No localStorage save/load is currently implemented.
- The old monolithic JS block remains in `index.html` wrapped in `<script>/* ... */</script>` — it is inert and can be deleted once the module split is confirmed stable.
