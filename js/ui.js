// ═══════════════════════════════════════
// UI HELPERS
// ═══════════════════════════════════════

function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById('screen-'+id).classList.add('active');
}

function buildTitlePips() {
  const el = document.getElementById('title-chapter-list');
  el.innerHTML = '';
  for (let i = 1; i <= 10; i++) {
    const pip = document.createElement('div');
    pip.className = 'ch-pip' + (i < RUN.chapter ? ' done' : i === RUN.chapter ? ' current' : '');
    pip.textContent = ROMAN[i-1];
    el.appendChild(pip);
  }
}

function updateHint() {
  document.getElementById('hint').textContent = C.selTile !== null
    ? `"${C.rack[C.selTile]?.letter}" selected — click any empty cell to place it`
    : 'Select a tile from your rack, then click any empty cell';
}

function showEventModal(event, xpDelta, gold) {
  const {sp} = event;
  const titleEl = document.getElementById('modal-title');
  const bodyEl = document.getElementById('modal-body');
  if (sp.type === 'multi') {
    titleEl.textContent = `✦ Rune of Power ×${sp.power}`;
    titleEl.className = 'multi';
    bodyEl.textContent = `Your word landed on an ancient multiplier rune! XP for this play multiplied by ${sp.power}.`;
  } else if (sp.type === 'chest') {
    titleEl.textContent = '⬡ Treasure Chest';
    titleEl.className = 'chest';
    bodyEl.textContent = `A hidden chest bursts open! You find ${sp.gold} gold. Spend it between chapters at the Waystation.`;
  } else {
    titleEl.textContent = '☠ Monster Encounter';
    titleEl.className = 'monster';
    bodyEl.textContent = `A dungeon creature attacks! You lose ${sp.xpLoss} XP in the struggle.`;
  }
  document.getElementById('modal').classList.add('open');
}

function closeModal() {
  document.getElementById('modal').classList.remove('open');
  renderAll();
}

// ── Tally marks: render pts as tally strokes (groups of 5: ||||⟋) ──────────
function tallyMarks(pts) {
  if (pts === 0) return '';
  const h = 7, sp = 2.5, gw = 13;
  const marks = [];
  let x = 0, rem = pts;
  while (rem >= 5) {
    for (let i = 0; i < 4; i++)
      marks.push(`<line x1="${(x+i*sp).toFixed(1)}" y1="0" x2="${(x+i*sp).toFixed(1)}" y2="${h}"/>`);
    marks.push(`<line x1="${(x-1).toFixed(1)}" y1="${h}" x2="${(x+3*sp+2).toFixed(1)}" y2="0"/>`);
    x += gw; rem -= 5;
  }
  for (let i = 0; i < rem; i++)
    marks.push(`<line x1="${(x+i*sp).toFixed(1)}" y1="0" x2="${(x+i*sp).toFixed(1)}" y2="${h}"/>`);
  const w = x + (rem > 0 ? (rem-1)*sp + 1 : gw - 2);
  return `<svg width="${Math.ceil(w)}" height="${h}" viewBox="0 0 ${Math.ceil(w)} ${h}" style="display:block;overflow:visible" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" fill="none">${marks.join('')}</svg>`;
}

function makeBagTileEl(letter, pts, isCarry) {
  const outer = document.createElement('div');
  outer.className = 'bag-tile' + (isCarry ? ' carry' : '');

  const inner = document.createElement('div');
  inner.className = 'tile-inner';

  const front = document.createElement('div');
  front.className = 'tile-face tile-front';
  const tally = tallyMarks(pts);
  front.innerHTML = `<span class="tl">${letter === '?' ? '★' : letter}</span>${tally ? `<div class="tp-tally">${tally}</div>` : ''}`;

  const back = document.createElement('div');
  back.className = 'tile-face tile-back';
  back.innerHTML = `<span class="big-pts">${pts}</span>`;

  inner.appendChild(front);
  inner.appendChild(back);
  outer.appendChild(inner);

  outer.addEventListener('pointerdown', () => outer.classList.add('flipped'));
  outer.addEventListener('pointerup',   () => outer.classList.remove('flipped'));
  outer.addEventListener('pointerleave',() => outer.classList.remove('flipped'));

  return outer;
}

let bagViewMode = 'all';    // 'grouped' | 'all'
let bagViewSort = 'alpha';  // 'freq' | 'alpha'

function setBagView(mode) {
  bagViewMode = mode;
  document.getElementById('toggle-grouped').classList.toggle('active', mode === 'grouped');
  document.getElementById('toggle-all').classList.toggle('active', mode === 'all');
  populateBagView();
}

function setBagSort(sort) {
  bagViewSort = sort;
  document.getElementById('toggle-freq').classList.toggle('active', sort === 'freq');
  document.getElementById('toggle-alpha').classList.toggle('active', sort === 'alpha');
  populateBagView();
}

function populateBagView() {
  document.getElementById('toggle-grouped').classList.toggle('active', bagViewMode === 'grouped');
  document.getElementById('toggle-all').classList.toggle('active', bagViewMode === 'all');
  document.getElementById('toggle-freq').classList.toggle('active', bagViewSort === 'freq');
  document.getElementById('toggle-alpha').classList.toggle('active', bagViewSort === 'alpha');

  const counts = {};
  C.bag.forEach(tile => { counts[tile.letter] = (counts[tile.letter] || 0) + 1; });

  const carryCounts = {};
  RUN.carryTiles.forEach(l => { carryCounts[l] = (carryCounts[l] || 0) + 1; });
  const hasCarry = RUN.carryTiles.length > 0;

  const sortFn = bagViewSort === 'alpha'
    ? (a, b) => a.localeCompare(b)
    : (a, b) => counts[b] !== counts[a] ? counts[b] - counts[a] : a.localeCompare(b);
  const letters = Object.keys(counts).sort(sortFn);

  const display = document.getElementById('bag-tile-display');
  display.innerHTML = '';

  if (bagViewMode === 'grouped') {
    letters.forEach(letter => {
      const count = counts[letter];
      const isCarry = (carryCounts[letter] || 0) > 0;
      const pts = TILE_PTS[letter] || 0;
      const group = document.createElement('div');
      group.className = 'bag-letter-group';
      group.appendChild(makeBagTileEl(letter, pts, isCarry));
      const countEl = document.createElement('div');
      countEl.className = 'bag-tile-count' + (isCarry ? ' carry' : '');
      countEl.textContent = `×${count}`;
      group.appendChild(countEl);
      display.appendChild(group);
    });
  } else {
    letters.forEach(letter => {
      const count = counts[letter];
      const isCarry = (carryCounts[letter] || 0) > 0;
      const pts = TILE_PTS[letter] || 0;
      for (let i = 0; i < count; i++)
        display.appendChild(makeBagTileEl(letter, pts, isCarry));
    });
  }

  const total = C.bag.length;
  const avgPts = total > 0 ? (C.bag.reduce((s, t) => s + t.pts, 0) / total).toFixed(1) : '0';
  const vowelPct = total > 0 ? Math.round(C.bag.filter(t => 'AEIOU'.includes(t.letter)).length / total * 100) : 0;

  document.getElementById('bag-stats-row').innerHTML = `
    <div class="bag-stat"><span class="bsl">Tiles in Bag</span><span class="bsv">${total}</span></div>
    <div class="bag-stat"><span class="bsl">Unique Letters</span><span class="bsv">${letters.length}</span></div>
    <div class="bag-stat"><span class="bsl">Avg. Points</span><span class="bsv">${avgPts}</span></div>
    <div class="bag-stat"><span class="bsl">Vowel %</span><span class="bsv">${vowelPct}%</span></div>
  `;

  document.getElementById('bag-legend').style.display = hasCarry ? 'flex' : 'none';
}
