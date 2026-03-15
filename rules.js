// ═══════════════════════════════════════
// LEXDUNGEON — Game Rules & Parameters
// ═══════════════════════════════════════

// ── Rack / Bag ─────────────────────────
const RACK_SIZE = 7;
const EXCHANGE_MIN_BAG = 7;

// ── Scoring ────────────────────────────
const BINGO_TILE_COUNT = 7;
const BINGO_BONUS_XP   = 15;

// ── Locale names for each floor (displayed in UI) ──
const CHAPTER_NAMES = [
  'Entrance',
  'Hallway',
  'Small Chamber',
  'Passage',
  'Ruins',
  'Bridge',
  'Great Hall',
  'Prisoners\' Cells',
  'Hidden Fortifications',
  'Throne Room',
];

// Short Roman numerals — used only for the small chapter-pip indicators
const ROMAN = ['I','II','III','IV','V','VI','VII','VIII','IX','X'];

// ── Room definitions ────────────────────
const CHAPTER_ROOMS = [
  // 1 — Entrance: 7×5
  {
    width: 7, height: 5,
    entry: [0, 0],
    exit:  [4, 6],
    specials: [
      [0,3],[1,5],[2,2],[3,4],[4,1],
    ],
  },
  // 2 — Hallway: 9×5
  {
    width: 9, height: 5,
    entry: [0, 0],
    exit:  [4, 8],
    specials: [
      [0,4],[1,2],[1,7],[2,5],[3,1],[3,6],[4,3],
    ],
  },
  // 3 — Small Chamber: 9×7
  {
    width: 9, height: 7,
    entry: [0, 0],
    exit:  [6, 8],
    specials: [
      [0,4],[1,2],[1,7],[2,5],[3,1],[3,7],[4,3],[4,6],[5,2],[5,5],[6,1],[6,4],
    ],
  },
  // 4 — Passage: 11×7
  {
    width: 11, height: 7,
    entry: [0, 0],
    exit:  [6, 10],
    specials: [
      [0,3],[0,8],[1,5],[2,2],[2,9],[3,4],[3,7],[4,1],[4,6],[4,9],[5,3],[5,8],[6,2],[6,6],
    ],
  },
  // 5 — Ruins: 11×9
  {
    width: 11, height: 9,
    entry: [0, 0],
    exit:  [8, 10],
    specials: [
      [0,4],[0,8],[1,2],[1,6],[2,4],[2,9],[3,1],[3,7],[4,3],[4,6],[4,9],[5,2],[5,5],[5,8],[6,1],[6,4],[6,7],[7,3],[7,9],[8,2],[8,6],
    ],
  },
  // 6 — Bridge: 13×7
  {
    width: 13, height: 7,
    entry: [0, 0],
    exit:  [6, 12],
    blockedCells: [
      [0,3],[0,4],[0,5],[0,6],
      [0,7],[0,8],[0,9],[0,10],
      [0,11],[0,12],[1,3],[1,4],
      [1,5],[1,6],[1,7],[1,8],
      [1,9],[1,10],[1,11],[1,12],
      [5,0],[5,1],[5,2],[5,3],
      [5,4],[5,5],[5,6],[5,7],
      [5,8],[5,9],[6,0],[6,1],
      [6,2],[6,3],[6,4],[6,5],
      [6,6],[6,7],[6,8],[6,9],
    ],
    specials: [
      [0,1],[0,2],[1,0],[1,2],[2,3],[2,5],[2,7],[2,10],[3,3],[3,6],[3,9],[4,2],[4,5],[4,7],[4,11],[5,10],[5,11],[6,10],[6,11],
    ],
  },
  // 7 — Great Hall: 13×11
  {
    width: 13, height: 11,
    entry: [0, 0],
    exit:  [10, 12],
    specials: [
      [0,4],[0,9],[1,2],[1,7],[1,11],[2,5],[2,10],[3,1],[3,6],[3,11],[4,3],[4,8],[5,1],[5,5],[5,9],[5,12],[6,3],[6,7],[6,11],[7,1],[7,5],[7,9],[8,2],[8,7],[8,11],[9,4],[9,9],[10,2],[10,7],
    ],
  },
  // 8 — Prisoners' Cells: 13×11
  {
    width: 13, height: 11,
    entry: [0, 0],
    exit:  [10, 12],
    blockedCells: [
      [0,3],[0,4],[0,8],[0,9],
      [1,3],[1,4],[1,8],[1,9],
      [2,3],[2,4],[2,8],[2,9],
      [3,3],[3,4],[3,8],[3,9],
      [7,3],[7,4],[7,8],[7,9],
      [8,3],[8,4],[8,8],[8,9],
      [9,3],[9,4],[9,8],[9,9],
      [10,3],[10,4],[10,8],[10,9],
    ],
    specials: [
      [0,5],[0,10],[1,2],[1,6],[2,2],[2,11],[3,1],[3,6],[3,10],[4,3],[4,8],[4,12],[5,2],[5,6],[5,10],[6,1],[6,5],[6,9],[6,12],[7,1],[7,7],[7,11],[8,1],[8,5],[8,10],[9,2],[9,6],[9,11],[10,2],[10,6],[10,10],
    ],
  },
  // 9 — Hidden Fortifications: 15×11
  {
    width: 15, height: 11,
    entry: [0, 0],
    exit:  [10, 14],
    blockedCells: [
      [0,11],[0,12],[0,13],[0,14],
      [1,11],[1,12],[1,13],[1,14],
      [2,11],[2,12],[2,13],[2,14],
      [3,11],[3,12],[3,13],[3,14],
      [7,0],[7,1],[7,2],[7,3],
      [8,0],[8,1],[8,2],[8,3],
      [9,0],[9,1],[9,2],[9,3],
      [10,0],[10,1],[10,2],[10,3],
    ],
    specials: [
      [0,4],[0,9],[0,10],[1,2],[1,7],[1,10],[2,5],[2,9],[2,10],[3,1],[3,6],[3,10],[4,3],[4,8],[4,12],[5,1],[5,5],[5,9],[5,13],[6,3],[6,7],[6,11],[7,4],[7,6],[7,10],[7,13],[8,4],[8,8],[8,12],[9,4],[9,6],[9,10],[10,4],[10,7],[10,11],
    ],
  },
  // 10 — Throne Room: 15×11
  {
    width: 15, height: 11,
    entry: [0, 0],
    exit:  [10, 14],
    specials: [
      [0,3],[0,7],[0,11],[1,2],[1,5],[1,9],[1,13],[2,4],[2,8],[2,12],[3,1],[3,6],[3,10],[4,3],[4,7],[4,11],[5,2],[5,5],[5,9],[5,13],[6,1],[6,5],[6,8],[6,12],[7,3],[7,7],[7,11],[8,2],[8,6],[8,10],[9,4],[9,8],[9,12],[10,2],[10,6],[10,9],
    ],
  },
];

// ── Tile point values ───────────────────
const TILE_PTS = {
  A:1, B:3, C:3, D:2, E:1, F:4, G:2, H:4, I:1, J:8, K:5, L:1, M:3,
  N:1, O:1, P:3, Q:10, R:1, S:1, T:1, U:1, V:4, W:4, X:8, Y:4, Z:10, '?':0
};

// ── Base bag composition ─────────────────
const BASE_BAG_LETTERS = [
  'A','A','C','E','E','I','I','L','L','M','N','N','O','O','P','R','R','S','S','T','T','U','U'
];

// ── Special square probabilities ─────────
const SPECIAL_PROB_MULTI = 0.4;
const SPECIAL_PROB_CHEST = 0.75;
const MULTI_X3_CHANCE = 0.4;
const CHEST_GOLD_MIN = 2;
const CHEST_GOLD_MAX = 5;
const MONSTER_XP_MIN = 3;
const MONSTER_XP_MAX = 10;

// ── Powers ──────────────────────────────
const POWER_DEFS = [
  { id:'double_xp',   name:'Rune Sight',    desc:'Next word grants ×2 XP.',          cost:5, charges:2, passive:false },
  { id:'safe_word',   name:'Warding Glyph', desc:'Next monster deals 0 XP damage.',   cost:4, charges:2, passive:false },
  { id:'quick_swap',  name:'Quick Swap',    desc:'Swap 3 tiles without losing turn.',  cost:4, charges:2, passive:false },
  { id:'bingo_bonus', name:'Bingo Bonus',   desc:'Bingos grant +30 extra XP.',         cost:6, charges:0, passive:true  },
  { id:'chest_boost', name:'Deep Pockets',  desc:'Chests yield +3 extra gold.',        cost:5, charges:0, passive:true  },
];

// ── Shop ────────────────────────────────
const SHOP_POWERS_OFFERED = 3;
const SHOP_TILES_OFFERED  = 12;

const SHOP_TILES = [
    { letter:'S', cost:3 },   { letter:'E', cost:2 },   { letter:'A', cost:2 },   { letter:'R', cost:2 },   { letter:'T', cost:2 },   { letter:'I', cost:2 },   { letter:'N', cost:2 },   { letter:'L', cost:2 },   { letter:'H', cost:3 },   { letter:'C', cost:3 },   { letter:'M', cost:3 },   { letter:'P', cost:3 },   { letter:'B', cost:4 },   { letter:'F', cost:4 },   { letter:'G', cost:3 },   { letter:'W', cost:4 },   { letter:'Y', cost:4 },   { letter:'K', cost:5 },   { letter:'V', cost:5 },   { letter:'?', cost:6 },
];
