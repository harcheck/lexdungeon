// ═══════════════════════════════════════
// GAME FLOW
// ═══════════════════════════════════════

function startRun() {
  RUN = freshState();
  buildTitlePips();
  showBagView(1);
}

function showBagView(ch) {
  RUN.chapter = ch;
  C = freshChapter(ch);

  const locale = CHAPTER_NAMES[ch-1];
  document.getElementById('bag-view-title').textContent = `⚔ The ${locale}`;
  const carryCount = RUN.carryTiles.length;
  document.getElementById('bag-view-sub').textContent = carryCount > 0
    ? `Bag ready — ${carryCount} tile${carryCount !== 1 ? 's' : ''} added at the Waystation`
    : `Your starting bag for this descent`;
  document.getElementById('bag-descend-btn').textContent = `Descend into the ${locale} →`;

  populateBagView();
  showScreen('bag');
}

function proceedToChapter() {
  document.getElementById('bag-notice').classList.remove('show');
  document.getElementById('escape-btn').style.display = 'none';

  drawToRack();
  showScreen('game');
  const chName = CHAPTER_NAMES[RUN.chapter-1];
  document.getElementById('chapter-badge').textContent = chName.toUpperCase();

  addLog(`The ${chName} — Find the exit!`, 'info');
  addLog(`Bag: ${C.bag.length} tiles. Drawing ${RACK_SIZE}.`, 'info');
  renderAll();
}

function tryEscape() {
  if (!C.exitReached) {
    addLog('You have not reached the exit yet.', 'bad');
    showToast('Reach the exit square first!');
    return;
  }
  const tilesLeft = C.rack.filter(t=>t!==null);
  const penalty = tilesLeft.reduce((s,t) => s + (t ? t.pts : 0), 0);
  RUN.xp = Math.max(0, RUN.xp - penalty);
  addLog(`Escaped! Unplayed tile penalty: -${penalty} XP. Score: ${RUN.xp} XP.`, 'good');
  escapeChapter(true);
}

function escapeChapter(success) {
  RUN.chaptersEscaped++;
  if (RUN.chapter >= 10) {
    showEndScreen(true);
    return;
  }
  showShop();
}

function showShop() {
  populateShop();
  document.getElementById('shop-subtitle').textContent =
    `The ${CHAPTER_NAMES[RUN.chapter-1]} cleared — ${RUN.xp} XP earned. Spend gold before the next descent.`;
  document.getElementById('shop-gold').textContent = RUN.gold;
  document.getElementById('shop-next-ch').textContent = CHAPTER_NAMES[RUN.chapter];
  showScreen('shop');
}

function beginNextChapter() {
  showBagView(RUN.chapter + 1);
}

function showEndScreen(win) {
  document.getElementById('end-title').textContent = win ? '⚔ CONQUERED' : '⚰ FALLEN';
  document.getElementById('end-title').className = win ? 'win' : 'lose';
  document.getElementById('end-msg').textContent = win
    ? `You have mastered all ten chapters of the dungeon. The ancient runes yield their secrets.`
    : `The dungeon has claimed you. The ${CHAPTER_NAMES[RUN.chapter-1]} stands undefeated.`;
  document.getElementById('end-stats').innerHTML = `
    <div class="end-stat"><span class="esl">Chapters</span><span class="esv">${RUN.chaptersEscaped}/10</span></div>
    <div class="end-stat"><span class="esl">Final XP</span><span class="esv">${RUN.xp}</span></div>
    <div class="end-stat"><span class="esl">Gold Left</span><span class="esv">${RUN.gold}</span></div>
    <div class="end-stat"><span class="esl">Words</span><span class="esv">${RUN.totalWords}</span></div>
  `;
  showScreen('end');
}

function resetGame() {
  RUN = freshState();
  showScreen('title');
  buildTitlePips();
}
