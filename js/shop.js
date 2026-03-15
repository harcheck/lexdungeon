// ═══════════════════════════════════════
// SHOP & POWERS
// ═══════════════════════════════════════

function activatePower(id) {
  const pw = RUN.powers.find(p=>p.id===id);
  if (!pw || pw.passive || pw.charges<=0 || pw.active) return;

  if (id==='safe_word') {
    pw.active = true;
    pw.charges--;
    addLog('Warding Glyph active — next monster is blocked.', 'special');
    showToast('Next monster blocked!');
    renderAll();
  } else if (id==='quick_swap') {
    recallAll();
    const toSwap = C.rack.filter(t=>t!==null).slice(0,3);
    toSwap.forEach(t=>C.bag.unshift(t));
    C.rack = C.rack.map(t=>toSwap.includes(t)?null:t);
    shuffle(C.bag);
    drawToRack();
    pw.charges--;
    addLog('Quick Swap: 3 tiles swapped, turn preserved.', 'special');
    showToast('Tiles swapped!');
    renderAll();
  } else if (id==='double_xp') {
    pw.active = true;
    addLog('Rune Sight active — next word ×2 XP.', 'special');
    showToast('×2 XP for next word!');
    renderAll();
  }
}

function populateShop() {
  const shopPowersEl = document.getElementById('shop-powers');
  shopPowersEl.innerHTML = '';
  const available = POWER_DEFS.filter(p => !RUN.powers.find(r=>r.id===p.id));
  const offered = shuffle([...available]).slice(0, SHOP_POWERS_OFFERED);
  if (!offered.length) {
    shopPowersEl.innerHTML = '<div style="font-size:0.78rem;color:var(--text2);font-style:italic;">All powers acquired.</div>';
  }
  offered.forEach(pw => {
    const cantAfford = RUN.gold < pw.cost;
    const card = document.createElement('div');
    card.className = 'shop-card' + (cantAfford?' cant-afford':'');
    card.innerHTML = `<h4>${pw.name}</h4><p>${pw.desc}</p><div class="shop-price">⬡${pw.cost}</div>`;
    card.onclick = ()=>{ if(cantAfford) return; buyPower(pw, card); };
    shopPowersEl.appendChild(card);
  });

  const shopTilesEl = document.getElementById('shop-tiles');
  shopTilesEl.innerHTML = '';
  const offeredTiles = shuffle([...SHOP_TILES]).slice(0, SHOP_TILES_OFFERED);
  offeredTiles.forEach(st => {
    const cantAfford = RUN.gold < st.cost;
    const el = document.createElement('div');
    el.className = 'shop-tile' + (cantAfford?' cant-afford':'');
    el.innerHTML = `<span class="price">⬡${st.cost}</span><span class="tl">${st.letter}</span><span class="tp">${TILE_PTS[st.letter]||0}</span>`;
    el.onclick = ()=>{ if(cantAfford) return; buyTile(st, el); };
    shopTilesEl.appendChild(el);
  });

  document.getElementById('shop-gold').textContent = RUN.gold;
}

function buyPower(pw, card) {
  if (RUN.gold < pw.cost) return;
  RUN.gold -= pw.cost;
  RUN.powers.push({ ...pw, active: false });
  card.classList.add('sold');
  card.innerHTML += '<div class="shop-sold-label">Acquired</div>';
  card.onclick = null;
  document.getElementById('shop-gold').textContent = RUN.gold;
  showToast(`${pw.name} acquired!`);
}

function buyTile(st, el) {
  if (RUN.gold < st.cost) return;
  RUN.gold -= st.cost;
  RUN.carryTiles.push(st.letter);
  el.style.borderColor = 'var(--green)';
  el.style.opacity = '0.5';
  el.onclick = null;
  document.getElementById('shop-gold').textContent = RUN.gold;
  showToast(`${st.letter} tile added to next bag!`);
}
