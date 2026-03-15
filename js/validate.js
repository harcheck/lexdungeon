// ═══════════════════════════════════════
// WORD VALIDATION & SCORING
// ═══════════════════════════════════════

function inferDir() {
  if (C.placed.length < 2) return C.dir;
  const rows = [...new Set(C.placed.map(p=>p.r))];
  const cols = [...new Set(C.placed.map(p=>p.c))];
  if (rows.length > 1) return 'V';
  if (cols.length > 1) return 'H';
  return C.dir;
}

function adjacentToPerm(r,c) {
  return [[-1,0],[1,0],[0,-1],[0,1]].some(([dr,dc]) => {
    const nr=r+dr,nc=c+dc;
    return nr>=0&&nr<C.rows&&nc>=0&&nc<C.cols&&C.board[nr][nc]?.placed==='permanent';
  });
}

function getWord(placed, dir) {
  const isH = dir==='H';
  const fixed = isH ? placed[0].r : placed[0].c;
  let start = isH ? Math.min(...placed.map(p=>p.c)) : Math.min(...placed.map(p=>p.r));
  let end   = isH ? Math.max(...placed.map(p=>p.c)) : Math.max(...placed.map(p=>p.r));

  while (start>0) {
    const wallKey = isH ? `${fixed},${start-1}` : `${start-1},${fixed}`;
    if (C.blockedCells.has(wallKey)) break;
    const t = isH ? C.board[fixed][start-1] : C.board[start-1][fixed];
    if (t) start--; else break;
  }
  const limitW = isH ? C.cols - 1 : C.rows - 1;
  while (end<limitW) {
    const wallKey = isH ? `${fixed},${end+1}` : `${end+1},${fixed}`;
    if (C.blockedCells.has(wallKey)) break;
    const t = isH ? C.board[fixed][end+1] : C.board[end+1][fixed];
    if (t) end++; else break;
  }

  let word='', xp=0;
  for (let i=start;i<=end;i++) {
    const t = isH ? C.board[fixed][i] : C.board[i][fixed];
    if (!t) return null;
    word += t.letter;
    xp += t.pts;
  }
  return {word, xp};
}

function getCross(r,c,dir) {
  const isH = dir==='H';
  let start = isH ? c : r;
  let end   = isH ? c : r;
  const limitC = isH ? C.cols - 1 : C.rows - 1;
  while (start>0)    { const wk=isH?`${r},${start-1}`:`${start-1},${c}`; if(C.blockedCells.has(wk))break; const t=isH?C.board[r][start-1]:C.board[start-1][c]; if(t)start--;else break; }
  while (end<limitC) { const wk=isH?`${r},${end+1}`:`${end+1},${c}`;   if(C.blockedCells.has(wk))break; const t=isH?C.board[r][end+1]  :C.board[end+1][c];   if(t)end++;  else break; }
  if (start===end) return null;
  let word='',xp=0;
  for (let i=start;i<=end;i++) {
    const t=isH?C.board[r][i]:C.board[i][c];
    if(!t) return null;
    word+=t.letter; xp+=t.pts;
  }
  return {word,xp};
}

function validateAndScore() {
  const placed = C.placed;
  if (!placed.length) return { valid:false, error:'No tiles placed.' };

  const rows = [...new Set(placed.map(p=>p.r))];
  const cols = [...new Set(placed.map(p=>p.c))];
  if (rows.length > 1 && cols.length > 1) return { valid:false, error:'Tiles must be in a row or column!' };

  const hasPerm = C.board.some(row=>row.some(t=>t?.placed==='permanent'));
  if (!hasPerm) {
    if (!placed.some(p=>p.r===C.entry[0]&&p.c===C.entry[1])) return { valid:false, error:'First word must pass through the entry square!' };
  } else {
    const touches = placed.some(p => adjacentToPerm(p.r,p.c));
    if (!touches) return { valid:false, error:'Must connect to an existing word!' };
  }

  const words = [];
  let totalXP = 0;

  const mainDir = rows.length > 1 ? 'V' : cols.length > 1 ? 'H' : inferDir();
  const main = getWord(placed, mainDir);
  if (!main || main.word.length < 2) return { valid:false, error:'Word must be at least 2 letters.' };
  // VALIDATION SUSPENDED FOR PLAYTESTING — re-enable before beta
  words.push(main.word);
  totalXP += main.xp;

  const crossDir = mainDir === 'H' ? 'V' : 'H';
  for (const p of placed) {
    const cross = getCross(p.r, p.c, crossDir);
    if (cross && cross.word.length >= 2) {
      words.push(cross.word);
      totalXP += cross.xp;
    }
  }

  return { valid:true, words, xp: totalXP };
}

function updatePreview() {
  if (!C.placed.length) {
    document.getElementById('prev-word').textContent='—';
    document.getElementById('prev-score').textContent='';
    return;
  }
  const res = validateAndScore();
  if (res.valid) {
    document.getElementById('prev-word').textContent = res.words.join(', ');
    document.getElementById('prev-score').textContent = `+${res.xp} XP preview`;
  } else {
    document.getElementById('prev-word').textContent = res.error;
    document.getElementById('prev-score').textContent = '';
  }
}
