/* Wordsmith: an original crossword tile game played by the classic rules. 100 tiles (2 blanks), 7 on each rack.
   Words read across or down and must join the words already on the board; the first covers the centre star.
   Letter squares double or triple a tile; word squares double or triple the whole word. Using all 7 tiles adds 50.
   On your turn: play, swap tiles (if at least 7 remain in the bag) or pass. The game ends when someone plays out with
   the bag empty (they gain the others' leftover tiles, everyone else loses their own) or after six scoreless turns
   in a row. Words are checked against an English word list, so there are no challenges.
   The bonus squares follow the standard layout of the classic game; the look of the tiles is original to this game. */
(function () {
  'use strict';
  const T = THREE, SZ = 15, CEN = 7 * SZ + 7;
  const SEAT = ['#ff9a3c', '#3f8cff', '#3ddc97', '#c07bff'];
  const DIST = { a: [9, 1], b: [2, 3], c: [2, 3], d: [4, 2], e: [12, 1], f: [2, 4], g: [3, 2], h: [2, 4], i: [9, 1], j: [1, 8], k: [1, 5], l: [4, 1], m: [2, 3], n: [6, 1], o: [8, 1], p: [2, 3], q: [1, 10], r: [6, 1], s: [4, 1], t: [6, 1], u: [4, 1], v: [2, 4], w: [2, 4], x: [1, 8], y: [2, 4], z: [1, 10], '?': [2, 0] };
  const TILES = []; for (const l in DIST) for (let i = 0; i < DIST[l][0]; i++) TILES.push(l);
  const val = l => DIST[l] ? DIST[l][1] : 0;
  /* the standard premium-square layout of the classic game, mirrored into all four corners:
     3W = triple word score, 2W = double word score, 3L = triple letter score, 2L = double letter score; the centre star is a double word */
  const Q = {}; const put = (k, list) => list.forEach(([r, c]) => { Q[r + ',' + c] = k; Q[c + ',' + r] = k; });
  put('3W', [[0, 0], [0, 7]]); put('2W', [[1, 1], [2, 2], [3, 3], [4, 4]]); put('3L', [[1, 5], [5, 5]]); put('2L', [[0, 3], [2, 6], [3, 7], [6, 6]]);
  const prem = i => { if (i === CEN) return '2W'; let r = Math.floor(i / SZ), c = i % SZ; r = r > 7 ? 14 - r : r; c = c > 7 ? 14 - c : c; return Q[r + ',' + c] || ''; };

  /* ---------------- dictionary: a Set for checking and a compact trie for the computer ---------------- */
  const D = { ready: false, set: null, fc: null, ns: null, ch: null, term: null, n: 1, loading: null };
  function loadDict() {
    if (D.loading) return D.loading;
    D.loading = fetch('games/words.txt').then(r => { if (!r.ok) throw new Error('words'); return r.text(); }).then(txt => {
      const words = txt.split('\n').filter(w => w.length >= 2);
      D.set = new Set(words);
      const cap = 700000; /* the word tree for the computer (about 600,000 letters) */ D.fc = new Int32Array(cap); D.ns = new Int32Array(cap); D.ch = new Uint8Array(cap); D.term = new Uint8Array(cap); D.n = 1;
      for (const w of words) { let nd = 0; for (let i = 0; i < w.length; i++) { const c = w.charCodeAt(i) - 97; let k = D.fc[nd], prev = 0; while (k && D.ch[k] !== c) { prev = k; k = D.ns[k]; } if (!k) { k = D.n++; D.ch[k] = c; if (prev) D.ns[prev] = k; else D.fc[nd] = k; } nd = k; } D.term[nd] = 1; }
      D.ready = true;
    }).catch(e => { console.warn('Wordsmith dictionary:', e && e.message); D.loading = null; });
    return D.loading;
  }
  const child = (nd, c) => { let k = D.fc[nd]; while (k && D.ch[k] !== c) k = D.ns[k]; return k; };
  const isWord = w => D.ready && D.set.has(w);

  function rnd(s) { s.rng = (s.rng + 0x6D2B79F5) >>> 0; let t = s.rng; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  function shuffle(s, a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd(s) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  const draw = (s, seat) => { while (s.racks[seat].length < 7 && s.bag.length) s.racks[seat].push(s.bag.pop()); };

  /* the words a play makes and their score (no dictionary needed, so every screen agrees) */
  function score(board, placed) {
    if (!placed.length) return { err: 'none' };
    const at = new Map(placed.map(p => [p.i, p])), get = i => at.has(i) ? at.get(i).l : board[i] ? board[i].l : null;
    const rows = new Set(placed.map(p => Math.floor(p.i / SZ))), cols = new Set(placed.map(p => p.i % SZ));
    if (placed.some(p => board[p.i])) return { err: 'taken' };
    if (rows.size > 1 && cols.size > 1) return { err: 'line' };
    const empty = board.every(x => !x);
    if (empty && !at.has(CEN)) return { err: 'center' };
    const across = rows.size === 1 && (cols.size > 1 || (placed.length === 1 && (get(placed[0].i - 1) && placed[0].i % SZ > 0 || get(placed[0].i + 1) && placed[0].i % SZ < 14)));
    const step = across ? 1 : SZ, inLine = (a, b, st) => st !== 1 || Math.floor(a / SZ) === Math.floor(b / SZ);
    const wordAt = (i, st) => { let a = i; while (a - st >= 0 && inLine(a - st, i, st) && get(a - st)) a -= st; const cells = []; let b = a; while (b < SZ * SZ && inLine(b, i, st) && get(b)) { cells.push(b); b += st; if (st === 1 && b % SZ === 0) break; } return cells; };
    const sorted = placed.map(p => p.i).sort((a, b) => a - b), main = wordAt(sorted[0], step);
    if (!sorted.every(i => main.includes(i))) return { err: 'gap' };
    const words = []; if (main.length >= 2) words.push(main);
    for (const p of placed) { const w = wordAt(p.i, across ? SZ : 1); if (w.length >= 2) words.push(w); }
    if (!words.length) return { err: 'short' };
    if (!empty && !words.some(w => w.some(i => board[i]))) return { err: 'connect' };
    let total = 0; const strs = [];
    for (const w of words) {
      let sum = 0, mult = 1;
      for (const i of w) { const p = at.get(i); let v = p ? (p.blank ? 0 : val(p.l)) : (board[i].b ? 0 : val(board[i].l)); if (p) { const q = prem(i); if (q === '2L') v *= 2; if (q === '3L') v *= 3; if (q === '2W') mult *= 2; if (q === '3W') mult *= 3; } sum += v; }
      total += sum * mult; strs.push(w.map(get).join(''));
    }
    if (placed.length === 7) total += 50;
    return { words: strs, score: total };
  }

  const rules = {
    init({ n = 2, first = 0, seed }) {
      const s = { n, rng: (seed == null ? Math.floor(Math.random() * 2e9) : seed) >>> 0, board: Array(SZ * SZ).fill(null), racks: Array.from({ length: n }, () => []), scores: Array(n).fill(0), bag: [], turn: first, first, scoreless: 0, last: null, res: null, mv: 0 };
      s.bag = shuffle(s, TILES.map((_, i) => i)); for (let k = 0; k < n; k++) draw(s, (first + k) % n); return s;
    },
    turn: s => s.res ? -1 : s.turn,
    legal: s => s.res ? [] : [{ t: 'pass' }],
    apply(s, m, seat) {
      s = GN.clone(s); s.mv++;
      if (m.t === 'wait') { s.mv--; return s; }
      const L = s.last = { t: m.t, seat }, next = () => { s.turn = (seat + 1) % s.n; };
      const endGame = (outBy) => {
        const left = s.racks.map(r => r.reduce((a, id) => a + val(TILES[id]), 0));
        s.racks.forEach((r, k) => { s.scores[k] -= left[k]; if (outBy === k) s.scores[k] += left.reduce((a, v, j) => a + (j === k ? 0 : v), 0); });
        const best = Math.max(...s.scores); s.res = { winners: s.scores.map((v, k) => v === best ? k : -1).filter(k => k >= 0), scores: s.scores.slice(), outBy };
      };
      if (m.t === 'play') {
        const rack = s.racks[seat], placed = [];
        for (const p of m.tiles) { const k = rack.indexOf(p.id); if (k < 0) return s; const blank = TILES[p.id] === '?'; placed.push({ i: p.i, id: p.id, l: blank ? p.l : TILES[p.id], blank }); }
        const r = score(s.board, placed); if (r.err) return s;
        if (D.ready && !r.words.every(w => D.set.has(w))) return s; // every word made, across and down, must be in the dictionary
        for (const p of placed) { s.board[p.i] = { id: p.id, l: p.l, b: p.blank }; rack.splice(rack.indexOf(p.id), 1); }
        s.scores[seat] += r.score; Object.assign(L, { words: r.words, score: r.score, cells: placed.map(p => p.i), bingo: placed.length === 7 }); s.scoreless = r.score ? 0 : s.scoreless + 1;
        draw(s, seat);
        if (!rack.length && !s.bag.length) { endGame(seat); return s; }
        next(); return s;
      }
      if (m.t === 'swap') { if (s.bag.length < 7) return s; const rack = s.racks[seat]; const out = m.ids.filter(id => rack.includes(id)); out.forEach(id => rack.splice(rack.indexOf(id), 1)); draw(s, seat); s.bag.push(...out); shuffle(s, s.bag); L.n = out.length; s.scoreless++; }
      if (m.t === 'pass') s.scoreless++;
      if (s.scoreless >= 6) { endGame(-1); return s; }
      next(); return s;
    },
    result: s => s.res,
  };

  /* ---------------- move finder (anchors + trie), used by the computer and by r1 suggestions ---------------- */
  function findMoves(board, rack, cap = 4000) {
    if (!D.ready) return [];
    const out = [], cnt = new Array(27).fill(0), ids = {}; for (const id of rack) { const l = TILES[id]; const k = l === '?' ? 26 : l.charCodeAt(0) - 97; cnt[k]++; (ids[k] = ids[k] || []).push(id); }
    const empty = board.every(x => !x);
    for (const across of [true, false]) {
      const cell = (r, c) => board[across ? r * SZ + c : c * SZ + r], idx = (r, c) => across ? r * SZ + c : c * SZ + r;
      const filled = (r, c) => r >= 0 && r < SZ && c >= 0 && c < SZ && !!cell(r, c);
      // which letters may go in each empty square, given the tiles above and below it
      const cross = []; for (let r = 0; r < SZ; r++) { cross.push([]); for (let c = 0; c < SZ; c++) {
        if (cell(r, c)) { cross[r].push(0); continue; }
        if (!filled(r - 1, c) && !filled(r + 1, c)) { cross[r].push(0x3ffffff); continue; }
        let up = '', k = r - 1; while (filled(k, c)) { up = cell(k, c).l + up; k--; } let dn = ''; k = r + 1; while (filled(k, c)) { dn += cell(k, c).l; k++; }
        let mask = 0; for (let L = 0; L < 26; L++) if (D.set.has(up + String.fromCharCode(97 + L) + dn)) mask |= 1 << L; cross[r].push(mask);
      } }
      for (let r = 0; r < SZ; r++) {
        const anchor = c => !cell(r, c) && (empty ? idx(r, c) === CEN : filled(r - 1, c) || filled(r + 1, c) || filled(r, c - 1) || filled(r, c + 1));
        for (let a = 0; a < SZ; a++) {
          if (!anchor(a)) continue;
          const placed = [];
          const record = () => {
            if (out.length >= cap) return;
            const tiles = placed.map(p => ({ i: idx(r, p.c), id: p.id, l: p.l, blank: TILES[p.id] === '?' }));
            const sc = score(board, tiles); if (!sc.err && sc.words.every(w => D.set.has(w))) out.push({ tiles: tiles.map(t => ({ i: t.i, id: t.id, l: t.l })), score: sc.score, words: sc.words });
          };
          const extend = (nd, c) => {
            if (c < SZ && !cell(r, c)) {
              if (D.term[nd] && c > a && placed.length) record();
              for (let k = D.fc[nd]; k; k = D.ns[k]) {
                const L = D.ch[k]; if (!(cross[r][c] >> L & 1)) continue;
                const use = cnt[L] > 0 ? L : cnt[26] > 0 ? 26 : -1; if (use < 0) continue;
                cnt[use]--; const id = ids[use][cnt[use]]; placed.push({ c, id, l: String.fromCharCode(97 + L) }); extend(k, c + 1); placed.pop(); cnt[use]++;
              }
            } else if (c < SZ) { const k = child(nd, cell(r, c).l.charCodeAt(0) - 97); if (k) extend(k, c + 1); }
            else if (D.term[nd] && placed.length && c > a) record();
          };
          if (filled(r, a - 1)) { // continue the word already on the left
            let st = a - 1; while (filled(r, st - 1)) st--; let nd = 0; for (let c = st; c < a; c++) { nd = child(nd, cell(r, c).l.charCodeAt(0) - 97); if (!nd) break; }
            if (nd) extend(nd, a);
          } else {
            let lim = 0; while (a - lim - 1 >= 0 && !cell(r, a - lim - 1) && !anchor(a - lim - 1) && lim < 7) lim++;
            const left = (nd, len) => {
              // place the left part ending just before the anchor
              const start = a - len; placed.forEach((p, k) => { p.c = start + k; });
              extend(nd, a);
              if (len >= lim) return;
              for (let k = D.fc[nd]; k; k = D.ns[k]) {
                const L = D.ch[k], use = cnt[L] > 0 ? L : cnt[26] > 0 ? 26 : -1; if (use < 0) continue;
                cnt[use]--; const id = ids[use][cnt[use]]; placed.push({ c: 0, id, l: String.fromCharCode(97 + L) }); left(k, len + 1); placed.pop(); cnt[use]++;
                placed.forEach((p, q) => { p.c = a - len + q; });
              }
            };
            left(0, 0);
          }
        }
      }
    }
    const seen = new Set(); return out.filter(m => { const k = m.tiles.map(t => t.i + t.l).sort().join(); if (seen.has(k)) return false; seen.add(k); return true; }).sort((x, y) => y.score - x.score);
  }
  function ai(s, seat, level, rand = Math.random) {
    if (!D.ready) { loadDict(); return { t: 'wait' }; }
    const rack = s.racks[seat], moves = findMoves(s.board, rack);
    if (!moves.length) return s.bag.length >= 7 ? { t: 'swap', ids: rack.filter(id => !'?s'.includes(TILES[id])).slice(0, 4) } : { t: 'pass' };
    let pick;
    if (level === 'hard') pick = moves[0];
    else if (level === 'normal') pick = moves[Math.floor(rand() * Math.min(moves.length, Math.max(3, moves.length * .15)))];
    else { const lo = moves.slice(Math.floor(moves.length * .4)); pick = (lo.length ? lo : moves)[Math.floor(rand() * (lo.length || moves.length))]; }
    return { t: 'play', tiles: pick.tiles };
  }

  /* ---------------- 3D ---------------- */
  const CS = .62, B0 = -(SZ - 1) / 2 * CS, cellPos = i => new T.Vector3(B0 + (i % SZ) * CS, .36, B0 + Math.floor(i / SZ) * CS);
  const PCOL = { '3W': '#e0302f', '2W': '#ff8fab', '3L': '#1f63d6', '2L': '#7cc8f2' };
  const PLAB = { '3W': ['TRIPLE', 'WORD', 'SCORE'], '2W': ['DOUBLE', 'WORD', 'SCORE'], '3L': ['TRIPLE', 'LETTER', 'SCORE'], '2L': ['DOUBLE', 'LETTER', 'SCORE'] };
  function boardTex() {
    return E.tex.canvas('wsboard3', 1536, 1536, (x, w) => {
      x.fillStyle = '#1f5f4a'; x.fillRect(0, 0, w, w); const c = w / SZ;
      for (let i = 0; i < SZ * SZ; i++) {
        const r = Math.floor(i / SZ), q = i % SZ, p = prem(i), X = q * c, Y = r * c;
        x.fillStyle = p ? PCOL[p] : '#e9e2cf'; x.fillRect(X + 3, Y + 3, c - 6, c - 6);
        if (!p) continue;
        x.fillStyle = 'rgba(255,255,255,.18)'; x.fillRect(X + 3, Y + 3, c - 6, (c - 6) * .45); // a soft shine
        x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = p === '2L' || p === '2W' ? '#3b1020' : '#fff';
        if (p === '2L') x.fillStyle = '#0d3a5c';
        if (i === CEN) { x.font = `${Math.round(c * .62)}px sans-serif`; x.fillStyle = '#7a1f33'; x.fillText('★', X + c / 2, Y + c / 2 + 2); continue; }
        // the short code big, the full words underneath, so a square reads at a glance and up close
        /* every label is fitted to stay inside its own square */
        const fit = (txt, weight, size, maxW, y) => { let f = size; x.font = `${weight} ${Math.round(f)}px Fredoka, sans-serif`; const wd = x.measureText(txt).width; if (wd > maxW) { f = f * maxW / wd; x.font = `${weight} ${Math.round(f)}px Fredoka, sans-serif`; } x.fillText(txt, X + c / 2, y); };
        fit(p === '3W' ? '3×W' : p === '2W' ? '2×W' : p === '3L' ? '3×L' : '2×L', 800, c * .34, c * .74, Y + c * .37);
        fit(PLAB[p][0] + ' ' + PLAB[p][1], 700, c * .13, c * .8, Y + c * .67); fit(PLAB[p][2], 700, c * .13, c * .8, Y + c * .83);
      }
    }, true);
  }
  function tileTex(l, blank) {
    return E.tex.canvas('wst2' + l + (blank ? 'b' : ''), 128, 128, (x, w) => {
      const g = x.createLinearGradient(0, 0, 0, w); g.addColorStop(0, '#fff3d6'); g.addColorStop(1, '#f0d9a8'); x.fillStyle = g; x.fillRect(0, 0, w, w);
      x.fillStyle = blank ? '#c8402f' : '#2a1d12'; x.font = '400 66px "Lilita One", Fredoka, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
      if (l !== '?') { const L = l.toUpperCase(), wd = x.measureText(L).width; if (wd > 84) x.font = `400 ${Math.floor(66 * 84 / wd)}px "Lilita One", Fredoka, sans-serif`; x.fillText(L, 58, 62); }
      if (!blank && l !== '?') { x.font = '700 22px Fredoka, sans-serif'; x.fillStyle = '#2a1d12'; x.fillText(String(val(l)), 106, 106); }
    }, true);
  }
  let tileGeo = null;
  function tileMesh(l, blank) {
    tileGeo = tileGeo || E.roundedBox(CS * .9, .1, CS * .9, .07, .025, 2);
    const g = new T.Group(); g.add(new T.Mesh(tileGeo, E.mat.plastic(0xf3dfb0, { roughness: .45 })));
    const f = new T.Mesh(new T.PlaneGeometry(CS * .84, CS * .84), new T.MeshStandardMaterial({ map: tileTex(l, blank), roughness: .5, toneMapped: false })); f.rotation.x = -Math.PI / 2; f.position.y = .102; g.add(f); g.userData.face = f; E.markShadows(g, {}); return g;
  }
  const RACK_Z = (SZ / 2) * CS + 1.0;
  class View extends GN.BaseView {
    build() {
      const st = this.stage = new E.Stage({ elev: 64, size: [SZ * CS + 1, 1, SZ * CS + 2.6], target: [0, 0, .7], margin: .02, shadowSize: 8, key: 2.2, keyPos: [-4, 12, 6] });
      st.root.add(GN.softRect(14, 14, .7));
      st.add(new T.Mesh(E.roundedBox(SZ * CS + .5, .3, SZ * CS + .5, .25, .08, 3), E.mat.wood(E.tex.wood('wsw', '#7a4a26', '#3a1e0c', '#9a6a3a', 41), 0xffffff, { roughness: .3, clearcoat: 1 })));
      const top = new T.Mesh(new T.PlaneGeometry(SZ * CS, SZ * CS), new T.MeshBasicMaterial({ map: boardTex(), toneMapped: false })); top.rotation.x = -Math.PI / 2; top.position.y = .305; top.receiveShadow = true; st.root.add(top);
      this.hit = new T.Mesh(new T.PlaneGeometry(SZ * CS, SZ * CS), new T.MeshBasicMaterial({ visible: false })); this.hit.rotation.x = -Math.PI / 2; this.hit.position.y = .31; st.root.add(this.hit);
      const rack = new T.Mesh(E.roundedBox(7 * CS * 1.12 + .4, .22, .8, .12, .05, 2), E.mat.wood(E.tex.wood('wsw', '#7a4a26', '#3a1e0c', '#9a6a3a', 41), 0xffffff, { roughness: .3 })); rack.position.set(0, .3, RACK_Z); st.add(rack);
      this.tiles = new Map(); this.rackG = []; this.tent = []; this.sel = -1; this.swap = new Set(); this.mode = 'play'; this.sugg = null; this.cur = -1;
      loadDict().then(() => { if (this.state) this.syncHud(); });
      return st;
    }
    me() { const m = this.ctx.mySeat(); return m == null ? 0 : m; }
    drawBoard() {
      const s = this.state;
      s.board.forEach((t, i) => { if (!t) { if (this.tiles.has(i)) { this.stage.root.remove(this.tiles.get(i)); this.tiles.delete(i); } return; } if (this.tiles.has(i)) return; const g = tileMesh(t.l, t.b); g.position.copy(cellPos(i)); this.stage.root.add(g); this.tiles.set(i, g); });
    }
    rackIds() { const s = this.state, r = (s.racks[this.me()] || []).slice(); if (this.order) { r.sort((a, b) => this.order.indexOf(a) - this.order.indexOf(b)); } return r.filter(id => !this.tent.some(p => p.id === id)); }
    drawRack() {
      this.rackG.forEach(g => this.stage.root.remove(g)); this.rackG = [];
      const ids = this.rackIds(); ids.forEach((id, k) => { const l = TILES[id], g = tileMesh(l, false); g.position.set((k - (ids.length - 1) / 2) * CS * 1.12, .55 + (this.sel === id ? .25 : 0) + (this.swap.has(id) ? .15 : 0), RACK_Z - (this.sel === id ? .15 : 0)); g.rotation.x = -.5; g.userData.id = id; if (this.swap.has(id)) g.children[0].material = E.mat.plastic(0xffb36a); this.stage.root.add(g); this.rackG.push(g); });
      this.tent.forEach(p => { if (!p.g) { p.g = tileMesh(p.l, TILES[p.id] === '?'); this.stage.root.add(p.g); } p.g.position.copy(cellPos(p.i)).setY(.42); p.g.children[0].material = E.mat.plastic(0xffe68a); });
    }
    clearTent() { this.tent.forEach(p => p.g && this.stage.root.remove(p.g)); this.tent = []; }
    async sync(state, ev) {
      const prev = this.state; this.state = state; const L = state.last, t = this.ctx.t, nm = i => this.ctx.name(i);
      if (prev && ev && L && L.seat === this.me()) this.clearTent();
      this.drawBoard();
      if (prev && ev && L) {
        if (L.t === 'play') { L.cells.forEach((i, k) => { const g = this.tiles.get(i); if (g) { g.position.y = 1.4; E.tween(g.position, { y: .36 }, { dur: 360, delay: k * 70, ease: 'outBounce' }); } }); this.ctx.sfx('clack'); this.ctx.toast(t(L.bingo ? 'wsBingo' : 'wsPlayed', nm(L.seat), L.words[0].toUpperCase(), L.score), 2200); await E.wait(450 + L.cells.length * 70); }
        if (L.t === 'swap') this.ctx.toast(t('wsSwapped', nm(L.seat), L.n), 1600);
        if (L.t === 'pass') this.ctx.toast(t('wsPassed', nm(L.seat)), 1400);
      }
      this.order = null; this.sugg = null; this.drawRack(); this.syncHud();
    }
    setTurn(seat) { this.my = seat; this.sel = -1; this.cur = -1; this.mode = 'play'; this.swap.clear(); this.sugg = null; if (seat == null) this.clearTent(); if (this.state) this.drawRack(); this.syncHud(); }
    preview() { if (!this.tent.length) return null; const r = score(this.state.board, this.tent.map(p => ({ i: p.i, id: p.id, l: p.l, blank: TILES[p.id] === '?' }))); if (r.err) return { err: r.err }; const bad = r.words.filter(w => !isWord(w)); return bad.length ? { err: 'word', bad, score: r.score } : r; }
    syncHud() {
      if (!this.ctx.hud) return;
      if (!this.hudEl) { this.hudEl = document.createElement('div'); this.hudEl.className = 'picker ws'; this.ctx.hud.appendChild(this.hudEl); this.hudEl.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.disabled) return; this.act(b.dataset.act, b.dataset.v); }); }
      const s = this.state, t = this.ctx.t;
      if (this.my == null || !s || s.res) { this.hudEl.hidden = true; this.ctx.refreshHud && this.ctx.refreshHud(); return; }
      let h = '';
      if (!D.ready) h = `<p class="hud-note">${t('wsLoading')}</p>`;
      else if (this.blankFor != null) h = `<p class="hud-note">${t('wsBlankQ')}</p><div class="ws-abc">${'abcdefghijklmnopqrstuvwxyz'.split('').map(c => `<button data-act="blank" data-v="${c}">${c.toUpperCase()}</button>`).join('')}</div>`;
      else if (this.mode === 'swap') h = `<p class="hud-note">${t('wsSwapQ')}</p><div class="tray-act"><button class="ta" data-act="cancel">${t('cancel')}</button><button class="ta go" data-act="doSwap" ${this.swap.size ? '' : 'disabled'}>${t('wsSwapN', this.swap.size)}</button></div>`;
      else {
        const p = this.preview(), sug = this.sugg && this.cur >= 0 ? this.sugg[this.cur] : null;
        const note = sug ? t('wsSuggest', sug.words[0].toUpperCase(), sug.score) : !p ? t('wsHow', s.bag.length) : p.err === 'word' ? t('wsNotWord', p.bad.map(w => w.toUpperCase()).join(', ')) : p.err ? t('wsErr_' + p.err) : t('wsWorth', p.words.map(w => w.toUpperCase()).join(', '), p.score);
        h = `<p class="hud-note">${note}</p><div class="tray-act">${this.tent.length ? `<button class="ta" data-act="recall">${t('wsRecall')}</button>` : `<button class="ta" data-act="shuffle">${t('wsShuffle')}</button><button class="ta" data-act="swap" ${s.bag.length >= 7 ? '' : 'disabled'}>${t('wsSwap')}</button><button class="ta" data-act="pass">${t('wsPass')}</button>`}<button class="ta go" data-act="play" ${p && !p.err ? '' : 'disabled'}>${t('wsPlay')}</button></div>`;
      }
      // a key to the bonus squares, always under the controls
      const key = ['3W', '2W', '3L', '2L'].map(p => `<span><i style="background:${PCOL[p]}"></i>${t('wsKey' + p)}</span>`).join('');
      this.hudEl.hidden = false; this.hudEl.innerHTML = h + `<div class="ws-key">${key}</div>`; this.ctx.refreshHud && this.ctx.refreshHud();
    }
    act(a, v) {
      if (this.my == null) return; const s = this.state;
      if (a === 'blank') { const p = this.tent.find(q => q.id === this.blankFor); if (p) { p.l = v; if (p.g) { this.stage.root.remove(p.g); p.g = null; } } this.blankFor = null; this.drawRack(); this.syncHud(); return; }
      if (a === 'recall') { this.clearTent(); this.sel = -1; this.drawRack(); this.syncHud(); return; }
      if (a === 'shuffle') { this.order = this.rackIds(); for (let i = this.order.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [this.order[i], this.order[j]] = [this.order[j], this.order[i]]; } this.ctx.sfx('tick'); this.drawRack(); return; }
      if (a === 'swap') { this.clearTent(); this.mode = 'swap'; this.swap.clear(); this.drawRack(); this.syncHud(); return; }
      if (a === 'cancel') { this.mode = 'play'; this.swap.clear(); this.drawRack(); this.syncHud(); return; }
      if (a === 'doSwap') { const ids = [...this.swap]; this.mode = 'play'; this.swap.clear(); this.ctx.onMove({ t: 'swap', ids }); return; }
      if (a === 'pass') { this.ctx.onMove({ t: 'pass' }); return; }
      if (a === 'play') { const p = this.preview(); if (!p || p.err) return; this.ctx.event && this.ctx.event('play'); this.ctx.onMove({ t: 'play', tiles: this.tent.map(q => ({ i: q.i, id: q.id, l: q.l })) }); }
    }
    pointer(type, x, y) {
      if (type !== 'tap' || this.my == null || this.blankFor != null) return;
      const rh = E.pick(x, y, this.rackG);
      if (rh) { let o = rh.object; while (o.parent && !this.rackG.includes(o)) o = o.parent; const id = o.userData.id; if (this.mode === 'swap') { this.swap.has(id) ? this.swap.delete(id) : this.swap.add(id); this.drawRack(); this.syncHud(); return; } this.sel = this.sel === id ? -1 : id; this.ctx.sfx('tick'); this.ctx.event && this.ctx.event('select'); this.drawRack(); return; }
      const th = E.pick(x, y, this.tent.map(p => p.g).filter(Boolean)); if (th) { let o = th.object; const p = this.tent.find(q => q.g && (q.g === o || q.g === o.parent)); if (p) { this.stage.root.remove(p.g); this.tent = this.tent.filter(q => q !== p); this.drawRack(); this.syncHud(); } return; }
      const h = E.pick(x, y, [this.hit]); if (!h || this.sel < 0) return;
      const p = h.point, c = Math.round((p.x - B0) / CS), r = Math.round((p.z - B0) / CS); if (c < 0 || c >= SZ || r < 0 || r >= SZ) return;
      const i = r * SZ + c; if (this.state.board[i] || this.tent.some(q => q.i === i)) return;
      const id = this.sel; this.sel = -1; this.tent.push({ i, id, l: TILES[id] === '?' ? 'a' : TILES[id] }); this.ctx.sfx('clack'); this.ctx.event && this.ctx.event('place');
      if (TILES[id] === '?') this.blankFor = id;
      this.drawRack(); this.syncHud();
    }
    /* r1 / keyboard: scroll through the best plays the move finder sees, press to play one */
    hwCycle(d) {
      if (this.my == null || !D.ready) return;
      if (!this.sugg) { this.sugg = findMoves(this.state.board, this.state.racks[this.my], 3000).slice(0, 20); }
      if (!this.sugg.length) { this.ctx.hint && this.ctx.hint(this.ctx.t('wsNoMoves')); return; }
      this.cur = ((this.cur < 0 ? -1 : this.cur) + d + this.sugg.length) % this.sugg.length;
      this.clearTent(); this.tent = this.sugg[this.cur].tiles.map(q => ({ ...q })); this.drawRack(); this.syncHud(); this.ctx.sfx('tick');
    }
    hwArrow(dx, dy) { this.hwCycle(dx + dy >= 0 ? 1 : -1); }
    hwOk() { if (this.my == null) return; if (this.tent.length) return this.act('play'); this.hwCycle(1); }
    hwKey(k) { if (k === 'Enter' && this.my != null) { this.act('play'); return true; } return false; }
    win(res) { if (res) this.ctx.toast(res.scores.map((v, i) => `${this.ctx.name(i)}: ${v}`).join(' · '), 4000); }
    demo() { const s = rules.init({ n: 2, first: 0, seed: 2 }); const put = (w, i0, st) => w.split('').forEach((l, k) => { s.board[i0 + k * st] = { id: 0, l, b: false }; }); put('night', CEN - 2, 1); put('games', CEN - 2 - SZ * 1 + 0, SZ); put('board', CEN + 2 - SZ * 2, SZ); this.sync(s, null); }
  }
  GN.register({
    id: 'words', min: 2, max: 4, soloMax: 3, theme: 'words', aiPace: 500,
    seatColor: (s, seat) => SEAT[seat],
    chip: (s, seat) => s ? String(s.scores[seat]) : '',
    myStatus: () => 'wsTurnS',
    hero: () => { const g = new T.Group(); 'word'.split('').forEach((l, k) => { const m = tileMesh(l, false); m.position.set((k - 1.5) * CS * 1.05, 0, k % 2 ? .1 : 0); m.rotation.y = (k - 1.5) * -.08; g.add(m); }); return [g]; },
    ...rules, ai, View, score, findMoves, loadDict, D, TILES, prem,
  });
})();
