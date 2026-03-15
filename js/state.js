// ═══════════════════════════════════════
// GAME STATE
// ═══════════════════════════════════════

let G = {};

function freshState() {
  return {
    chapter: 1,
    xp: 0,
    gold: 0,
    totalWords: 0,
    powers: [],         // [{id, name, desc, charges}]
    carryTiles: [],     // bought tiles that go into next bag
    chaptersEscaped: 0,
  };
}

let RUN = freshState();

// Per-chapter state
let C = {};

function makeBag(extras = []) {
  const all = [...BASE_BAG_LETTERS, ...extras];
  return shuffle(all.map(l => ({ letter: l, pts: TILE_PTS[l] || 1 })));
}

function generateSpecialMap(specialPositions, entry, exit, blocked = new Set()) {
  const entryKey = `${entry[0]},${entry[1]}`;
  const exitKey  = `${exit[0]},${exit[1]}`;
  const map = {};
  specialPositions.forEach(([r,c]) => {
    const key = `${r},${c}`;
    if (key === entryKey || key === exitKey) return; // safety guard
    if (blocked.has(key)) return; // wall
    const roll = Math.random();
    if (roll < SPECIAL_PROB_MULTI) {
      map[key] = { type:'multi', power: Math.random() < MULTI_X3_CHANCE ? 3 : 2 };
    } else if (roll < SPECIAL_PROB_CHEST) {
      map[key] = { type:'chest', gold: Math.floor(Math.random() * (CHEST_GOLD_MAX - CHEST_GOLD_MIN + 1)) + CHEST_GOLD_MIN };
    } else {
      map[key] = { type:'monster', xpLoss: Math.floor(Math.random() * (MONSTER_XP_MAX - MONSTER_XP_MIN + 1)) + MONSTER_XP_MIN };
    }
  });
  return map;
}

function freshChapter(ch) {
  const room = CHAPTER_ROOMS[ch - 1];
  return {
    rows:     room.height,
    cols:     room.width,
    entry:    room.entry,
    exit:     room.exit,
    exitReached: false,
    blockedCells: new Set((room.blockedCells || []).map(([r,c]) => `${r},${c}`)),
    board:    Array(room.height).fill(null).map(() => Array(room.width).fill(null)),
    revealed: Array(room.height).fill(null).map(() => Array(room.width).fill(false)),
    specials: generateSpecialMap(room.specials, room.entry, room.exit, new Set((room.blockedCells || []).map(([r,c]) => `${r},${c}`))),
    triggeredSpecials: {},
    bag:      makeBag(RUN.carryTiles),
    rack:     [],
    placed:   [],       // {r,c,rackIdx} this turn
    dir:      'H',
    selTile:  null,
    bagEmpty: false,
    wordsThisChapter: 0,
  };
}
