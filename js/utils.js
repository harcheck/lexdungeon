// ═══════════════════════════════════════
// UTILS
// ═══════════════════════════════════════

function shuffle(arr) {
  for (let i=arr.length-1;i>0;i--) { const j=Math.floor(Math.random()*(i+1)); [arr[i],arr[j]]=[arr[j],arr[i]]; }
  return arr;
}

function addLog(msg, type='info') {
  const el = document.getElementById('log');
  const div = document.createElement('div');
  div.className = `log-entry ${type}`;
  div.textContent = msg;
  el.prepend(div);
  while (el.children.length > 25) el.removeChild(el.lastChild);
}

let toastT;
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastT);
  toastT = setTimeout(()=>t.classList.remove('show'), 2400);
}

function spawnPop(r, c, text) {
  const grid = document.getElementById('board-grid');
  const cells = grid.querySelectorAll('.cell');
  const cell = cells[r * C.cols + c];
  if (!cell) return;
  const rect = cell.getBoundingClientRect();
  const pop = document.createElement('div');
  pop.className = 'score-pop';
  pop.textContent = text;
  pop.style.cssText = `left:${rect.left+rect.width/2}px;top:${rect.top}px;color:${text.startsWith('-')?'var(--red)':'var(--green)'};font-size:1.1rem;`;
  document.body.appendChild(pop);
  setTimeout(()=>pop.remove(), 1300);
}
