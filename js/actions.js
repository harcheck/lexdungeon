// ═══════════════════════════════════════
// TILE / BAG LOGIC & BOARD ACTIONS
// ═══════════════════════════════════════

function drawToRack() {
  const need = RACK_SIZE - C.rack.filter(t=>t!==null).length;
  for (let i = 0; i < need && C.bag.length > 0; i++) {
    const slot = C.rack.indexOf(null);
    if (slot >= 0) C.rack[slot] = C.bag.pop();
    else C.rack.push(C.bag.pop());
  }
  while (C.rack.length < RACK_SIZE) C.rack.push(null);
  checkBagEmpty();
}

function checkBagEmpty() {
  if (!C.bagEmpty && C.bag.length === 0) {
    C.bagEmpty = true;
    document.getElementById('bag-notice').classList.add('show');
    document.getElementById('escape-btn').style.display = 'inline-block';
    addLog('The bag is empty. Play on or escape.', 'info');
  }
}

function selectTile(i) {
  if (C.placed.find(p=>p.rackIdx===i)) return;
  C.selTile = (C.selTile === i) ? null : i;
  updateHint();
  renderBoard();
  renderRack();
}

function placeTile(r, c) {
  if (C.selTile === null) return;
  if (C.blockedCells.has(`${r},${c}`)) return; // wall
  if (C.board[r][c]) return; // occupied
  const tile = C.rack[C.selTile];
  if (!tile) return;

  let letter = tile.letter;
  if (letter === '?') {
    letter = (prompt('Enter letter for blank:') || '').toUpperCase().trim();
    if (!/^[A-Z]$/.test(letter)) return;
  }

  C.board[r][c] = { letter, pts: tile.pts, placed: 'current' };
  C.placed.push({ r, c, rackIdx: C.selTile });
  C.selTile = null;
  updateHint();
  renderAll();
  updatePreview();
}

function recallOne(r, c) {
  const i = C.placed.findIndex(p=>p.r===r&&p.c===c);
  if (i < 0) return;
  C.board[r][c] = null;
  C.placed.splice(i, 1);
  renderAll();
  updatePreview();
}

function recallAll() {
  C.placed.forEach(({r,c}) => { C.board[r][c] = null; });
  C.placed = [];
  C.selTile = null;
  renderAll();
  updatePreview();
}

function exchangeTiles() {
  if (C.bag.length < EXCHANGE_MIN_BAG) { showToast('Bag too small to exchange!'); return; }
  recallAll();
  const held = C.rack.filter(t=>t!==null);
  held.forEach(t => C.bag.unshift(t));
  C.rack = Array(RACK_SIZE).fill(null);
  shuffle(C.bag);
  drawToRack();
  addLog('Tiles exchanged.', 'info');
  renderAll();
}

function playWord() {
  if (C.placed.length === 0) { showToast('Place at least one tile!'); return; }

  const result = validateAndScore();
  if (!result.valid) { showToast(result.error); return; }

  // Commit tiles
  C.placed.forEach(({r,c,rackIdx}) => {
    C.board[r][c].placed = 'permanent';
    C.rack[rackIdx] = null;
  });

  // Check special squares triggered
  let xpMult = 1;
  let pendingEvents = [];
  C.placed.forEach(({r,c}) => {
    const key = `${r},${c}`;
    const sp = C.specials[key];
    if (sp && !C.triggeredSpecials[key]) {
      C.triggeredSpecials[key] = true;
      pendingEvents.push({ key, sp, r, c });
    }
  });

  // Compute base XP
  let baseXP = result.xp;
  const bingo = C.placed.length === BINGO_TILE_COUNT;
  if (bingo) baseXP += BINGO_BONUS_XP;

  // Apply power: double XP
  if (RUN.powers.find(p=>p.id==='double_xp' && p.active)) {
    baseXP *= 2;
    const pw = RUN.powers.find(p=>p.id==='double_xp');
    pw.active = false; pw.charges--;
    if (pw.charges <= 0) RUN.powers = RUN.powers.filter(p=>p.id!=='double_xp');
  }

  // Collect special effects
  let totalXPDelta = baseXP;
  let goldGained = 0;

  pendingEvents.forEach(({key, sp, r, c}) => {
    if (sp.type === 'multi') {
      totalXPDelta = Math.round(totalXPDelta * sp.power);
    } else if (sp.type === 'chest') {
      goldGained += sp.gold;
      if (RUN.powers.find(p=>p.id==='chest_boost' && p.passive)) goldGained += 3;
    } else if (sp.type === 'monster') {
      const ward = RUN.powers.find(p=>p.id==='safe_word' && p.active);
      if (ward) {
        ward.active = false;
        addLog('Warding Glyph blocked the monster!', 'special');
      } else {
        totalXPDelta -= sp.xpLoss;
      }
    }
  });

  // Apply bingo bonus power
  if (bingo && RUN.powers.find(p=>p.id==='bingo_bonus' && p.passive)) {
    totalXPDelta += 30;
  }

  // Apply
  RUN.xp = Math.max(0, RUN.xp + totalXPDelta);
  RUN.gold += goldGained;
  RUN.totalWords++;
  C.wordsThisChapter++;

  // Log
  const wordStr = result.words.join(', ');
  addLog(`${wordStr} → +${totalXPDelta} XP${bingo ? ' (BINGO!)' : ''}`, totalXPDelta >= 0 ? 'good' : 'bad');
  if (goldGained > 0) addLog(`⬡ Found ${goldGained} gold in a treasure chest!`, 'gold');
  pendingEvents.forEach(({sp}) => {
    if (sp.type === 'multi') addLog(`× Multiplier! ×${sp.power}`, 'special');
    if (sp.type === 'monster') addLog(`! Monster struck for -${sp.xpLoss} XP!`, 'bad');
  });

  // Score pop
  spawnPop(C.placed[0].r, C.placed[0].c, `${totalXPDelta>=0?'+':''}${totalXPDelta}`);

  C.placed = [];

  // Check if a tile now covers the exit square
  if (!C.exitReached && C.board[C.exit[0]][C.exit[1]]) {
    C.exitReached = true;
    addLog('You found the exit! Escape when ready.', 'special');
    document.getElementById('escape-btn').style.display = 'inline-block';
  }

  // Show modal for special events
  if (pendingEvents.length > 0) {
    showEventModal(pendingEvents[0], totalXPDelta, goldGained);
  }

  drawToRack();

  if (C.bagEmpty) {
    document.getElementById('escape-btn').style.display = 'inline-block';
  }

  renderAll();
}
