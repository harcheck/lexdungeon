// ═══════════════════════════════════════
// RENDER
// ═══════════════════════════════════════

function renderAll() {
  renderBoard();
  renderRack();
  renderStats();
  renderPowers();
  renderMiniBag();
}

function renderMiniBag() {
  const container = document.getElementById('mini-bag-tiles');
  const countEl   = document.getElementById('mini-bag-count');
  if (!container || !C) return;

  container.innerHTML = '';
  countEl.textContent = C.bag.length;

  const sorted = [...C.bag].sort((a, b) => a.letter.localeCompare(b.letter));
  sorted.forEach(tile => {
    const letter = tile.letter;
    const pts    = TILE_PTS[letter] || 0;

    const outer = document.createElement('div');
    outer.className = 'mini-bag-tile bag-tile';

    const inner = document.createElement('div');
    inner.className = 'tile-inner';

    const front = document.createElement('div');
    front.className = 'tile-face tile-front';
    front.innerHTML = `<span class="tl">${letter === '?' ? '★' : letter}</span>`;

    const back = document.createElement('div');
    back.className = 'tile-face tile-back';
    back.innerHTML = `<span class="big-pts">${pts}</span>`;

    inner.appendChild(front);
    inner.appendChild(back);
    outer.appendChild(inner);

    outer.addEventListener('pointerdown', () => outer.classList.add('flipped'));
    outer.addEventListener('pointerup',   () => outer.classList.remove('flipped'));
    outer.addEventListener('pointerleave',() => outer.classList.remove('flipped'));

    container.appendChild(outer);
  });
}

function renderBoard() {
  const grid = document.getElementById('board-grid');
  grid.innerHTML = '';

  grid.style.gridTemplateColumns = `repeat(${C.cols}, 1fr)`;
  const cellSize = Math.max(28, Math.floor(520 / C.cols));
  grid.style.setProperty('--cell-size', cellSize + 'px');

  for (let r=0;r<C.rows;r++) {
    for (let c=0;c<C.cols;c++) {
      const cell = document.createElement('div');
      cell.className = 'cell';
      const key = `${r},${c}`;

      if (C.blockedCells.has(key)) {
        cell.classList.add('wall');
        grid.appendChild(cell);
        continue;
      }

      const boardTile = C.board[r][c];
      const placing = C.placed.find(p=>p.r===r&&p.c===c);
      const isEntry = r === C.entry[0] && c === C.entry[1];
      const isExit  = r === C.exit[0]  && c === C.exit[1];

      if (boardTile) {
        const triggered = C.triggeredSpecials[key];
        const sp = C.specials[key];
        if (triggered && sp) {
          cell.classList.add(`sq-${sp.type}`);
          const lbl = document.createElement('div');
          lbl.className = `sq-label ${sp.type}`;
          lbl.textContent = sp.type==='multi' ? `×${sp.power}` : sp.type==='chest' ? '⬡' : '☠';
          cell.appendChild(lbl);
        } else if (isExit) {
          cell.classList.add(C.exitReached ? 'sq-exit-reached' : 'sq-exit');
        } else if (isEntry) {
          cell.classList.add('sq-entry');
        } else {
          cell.classList.add('empty');
        }

        if (placing) cell.classList.add('placing');

        const tileEl = document.createElement('div');
        tileEl.className = 'tile';
        tileEl.innerHTML = `<span class="tl">${boardTile.letter}</span><span class="tp">${boardTile.pts}</span>`;
        cell.appendChild(tileEl);

        if (placing) { cell.onclick = ()=>recallOne(r,c); cell.style.cursor='pointer'; }

      } else {
        const sp = C.specials[key];
        const triggered = C.triggeredSpecials[key];

        if (isExit) {
          cell.classList.add(C.exitReached ? 'sq-exit-reached' : 'sq-exit');
          const lbl = document.createElement('div');
          lbl.className = 'sq-label exit';
          lbl.textContent = '⬆';
          cell.appendChild(lbl);
        } else if (isEntry) {
          cell.classList.add('sq-entry');
          const lbl = document.createElement('div');
          lbl.className = 'sq-label entry';
          lbl.textContent = '★';
          cell.appendChild(lbl);
        } else if (sp && !triggered) {
          cell.classList.add('special-hidden');
          cell.style.borderColor = 'rgba(100,100,200,0.35)';
        } else {
          cell.classList.add('empty');
        }

        if (C.selTile !== null) {
          cell.classList.add('target');
          cell.onclick = ()=>placeTile(r,c);
        }
      }

      grid.appendChild(cell);
    }
  }
}

// (free placement — any empty cell is valid; validation happens at commit)

function renderRack() {
  const rackEl = document.getElementById('rack');
  rackEl.innerHTML = '';
  C.rack.forEach((tile,i) => {
    if (!tile) return;
    const el = document.createElement('div');
    el.className = 'rtile';
    if (C.selTile===i) el.classList.add('sel');
    if (C.placed.find(p=>p.rackIdx===i)) el.classList.add('used');
    el.innerHTML = `<span class="tl">${tile.letter}</span><span class="tp">${tile.pts}</span>`;
    el.onclick = ()=>selectTile(i);
    rackEl.appendChild(el);
  });
}

function renderStats() {
  const xp = RUN.xp;
  document.getElementById('xp-cur').textContent = xp + ' XP';
  document.getElementById('xp-tgt').textContent = C.exitReached ? '✓ Exit reached' : '— Find the exit';
  const bar = document.getElementById('xp-bar');
  bar.style.width = C.exitReached ? '100%' : '0%';
  bar.className = 'xp-bar-fill' + (C.exitReached ? ' over' : '');

  document.getElementById('h-xp').textContent = xp;
  document.getElementById('h-target').textContent = C.exitReached ? '✓' : '—';
  document.getElementById('h-gold').textContent = RUN.gold;
  document.getElementById('h-bag').textContent = C.bag.length;
  document.getElementById('s-bag').textContent = C.bag.length;
  document.getElementById('s-rack').textContent = C.rack.filter(t=>t!==null).length;
  document.getElementById('s-gold').textContent = RUN.gold;
  document.getElementById('s-words').textContent = C.wordsThisChapter;
}

function renderPowers() {
  const el = document.getElementById('powers-list');
  if (!RUN.powers.length) {
    el.innerHTML = '<div class="no-powers">None yet — visit the shop between chapters.</div>';
    return;
  }
  el.innerHTML = '';
  RUN.powers.forEach(pw => {
    const d = document.createElement('div');
    d.className = 'power-item' + (pw.charges<=0?' disabled':'') + (pw.active?' active':'');
    d.innerHTML = `<div class="power-name">${pw.name}</div><div class="power-desc">${pw.desc}</div><div class="power-charges">${pw.passive?'∞':pw.charges}</div>`;
    d.onclick = ()=>activatePower(pw.id);
    el.appendChild(d);
  });
}
