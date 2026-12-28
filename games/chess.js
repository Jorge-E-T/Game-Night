/* Chess, FIDE Laws of Chess. White moves first. Castling (king and rook unmoved, no pieces between, the king not in check
   and not passing through or landing on an attacked square), en passant, promotion to queen, rook, bishop or knight.
   Checkmate wins; resigning loses. Draws: stalemate, dead position (not enough material to mate), threefold repetition,
   fifty moves by each side with no capture or pawn move (both ended at once here, as most apps do), or agreement. */
(function () {
  'use strict';
  const T = THREE, N = 8;
  /* ---------------- words (English / Spanish) ---------------- */
  (function () {
    const add = (lang, o) => { const L = I18N[lang]; for (const k in o) { if (L[k] && typeof L[k] === 'object' && !Array.isArray(L[k])) Object.assign(L[k], o[k]); else L[k] = o[k]; } };
    add('en', {
      names: { chess: 'Chess' }, tags: { chess: 'Checkmate the king' },
      rules: { chess: [
        'For 2 players on an 8×8 board. Each side has a <b>king, queen, 2 rooks, 2 bishops, 2 knights and 8 pawns</b>. <b>White moves first</b>, then you take turns moving one piece.',
        '<b>King</b>: one square any way. <b>Queen</b>: any distance in a straight line or diagonal. <b>Rook</b>: straight lines. <b>Bishop</b>: diagonals. <b>Knight</b>: an L shape (two squares one way, one square to the side), and it can jump over pieces. Only the knight jumps.',
        '<b>Pawns</b> move straight forward one square, or two from their starting square, and <b>capture one square diagonally forward</b>. A pawn that reaches the far row is <b>promoted</b> to a queen, rook, bishop or knight (your choice).',
        '<b>Capture</b> by moving onto an enemy piece. <b>En passant</b>: if an enemy pawn moves two squares and lands right beside your pawn, your pawn may capture it as if it had moved one, but only on the very next move.',
        '<b>Castling</b>: move the king two squares towards a rook and the rook jumps to the other side of the king. Allowed only if neither has moved, the squares between are empty, and the king is not in check, does not cross an attacked square and does not land in check.',
        'A king that is attacked is in <b>check</b>. You must get out of check, and you may never make a move that leaves your own king in check.',
        '<b>Checkmate</b>: the king is in check and there is no way out. <b>Checkmate wins the game.</b> You may also <b>resign</b>.',
        '<b>Draws</b>: <b>stalemate</b> (the player to move is not in check but has no legal move); not enough pieces left for anyone to checkmate; the <b>same position three times</b>; <b>50 moves each</b> with no capture and no pawn move; or both players <b>agree</b> (Offer draw).',
      ] },
      ctl: { chess: [
        '<b>Phone:</b> tap one of your pieces: dots show where it can go (rings show captures). Tap a dot to move. Tap another piece to change your mind.',
        '<b>Computer:</b> click a piece, then a dot. Or use the arrow keys to cycle through every legal move and Enter to play it.',
        '<b>rabbit r1:</b> scroll to cycle through the legal moves, press the side button to play the one shown.',
      ] },
      tut: { chess: [
        { t: 'Tap one of your pieces (try a pawn in the middle). Green dots show where it can move.', k: 'Click one of your pieces (try a pawn in the middle). Green dots show where it can move.', r: 'Scroll: the ring shows a piece and the green square where it would move.' },
        { t: 'Tap a dot to move there. Knights jump in an L; bishops slide on diagonals.', k: 'Click a dot to move there. Knights jump in an L; bishops slide on diagonals.', r: 'Press the button to play the move shown.' },
        { t: 'Keep developing: bring out knights and bishops, then castle to keep your king safe.', k: 'Keep developing: bring out knights and bishops, then castle to keep your king safe.', r: 'Keep going: bring pieces towards the middle and castle when you can.' },
      ] },
      chCheck: 'Check!', chMate: 'Checkmate!', chPromote: 'Promote your pawn to:', chResign: 'Resign', chResignQ: 'Resign this game?', chYesResign: 'Yes, resign', chKeep: 'Keep playing',
      chOffer: 'Offer draw', chOfferQ: n => `${n} offers a draw`, chAccept: 'Accept draw', chDecline: 'Decline', chDeclined: n => n === 'You' ? 'You declined the draw' : `${n} declined the draw`, chOffered: 'Draw offered…',
      chOfferWait: 'You can offer a draw again in a few moves', chCastle: 'Castled', chEp: 'En passant!', chPromoted: p => `Promoted to a ${p}!`,
      chPieces: { q: 'queen', r: 'rook', b: 'bishop', n: 'knight' },
      chWhy: { mate: 'Checkmate', resign: 'Resigned', stalemate: 'Stalemate', material: 'Not enough pieces to checkmate', three: 'Same position three times', fifty: '50 moves with no capture or pawn move', agreed: 'Draw agreed' },
      chMoveS: 'Your move', chOfferS: 'Answer the draw offer', chPromoS: 'Choose a piece',
    });
    add('es', {
      names: { chess: 'Ajedrez' }, tags: { chess: 'Da jaque mate al rey' },
      rules: { chess: [
        'Para 2 jugadores en un tablero de 8×8. Cada bando tiene <b>rey, dama, 2 torres, 2 alfiles, 2 caballos y 8 peones</b>. <b>Empiezan las blancas</b> y luego se turnan moviendo una pieza.',
        '<b>Rey</b>: una casilla en cualquier dirección. <b>Dama</b>: cualquier distancia en línea recta o diagonal. <b>Torre</b>: líneas rectas. <b>Alfil</b>: diagonales. <b>Caballo</b>: en forma de L (dos casillas en una dirección y una al lado) y puede saltar piezas. Solo el caballo salta.',
        'Los <b>peones</b> avanzan una casilla, o dos desde su casilla inicial, y <b>capturan una casilla en diagonal hacia delante</b>. Un peón que llega a la última fila <b>corona</b> en dama, torre, alfil o caballo (tú eliges).',
        '<b>Capturas</b> moviendo a la casilla de una pieza enemiga. <b>Al paso</b>: si un peón enemigo avanza dos casillas y queda justo al lado de tu peón, puedes capturarlo como si hubiera avanzado una, pero solo en la jugada siguiente.',
        '<b>Enroque</b>: el rey se mueve dos casillas hacia una torre y la torre salta al otro lado del rey. Solo si ninguno se ha movido, las casillas entre ellos están vacías y el rey no está en jaque, no cruza una casilla atacada y no queda en jaque.',
        'Un rey atacado está en <b>jaque</b>. Debes salir del jaque y nunca puedes hacer una jugada que deje a tu rey en jaque.',
        '<b>Jaque mate</b>: el rey está en jaque y no tiene escapatoria. <b>El jaque mate gana la partida.</b> También puedes <b>abandonar</b>.',
        '<b>Tablas</b>: <b>ahogado</b> (el jugador que mueve no está en jaque pero no tiene jugadas legales); no quedan piezas suficientes para dar mate; la <b>misma posición tres veces</b>; <b>50 jugadas de cada uno</b> sin capturas ni movimientos de peón; o ambos lo <b>acuerdan</b> (Ofrecer tablas).',
      ] },
      ctl: { chess: [
        '<b>Teléfono:</b> toca una de tus piezas: los puntos muestran adónde puede ir (los anillos son capturas). Toca un punto para mover. Toca otra pieza para cambiar.',
        '<b>Computadora:</b> haz clic en una pieza y luego en un punto. O usa las flechas para recorrer todas las jugadas legales y Enter para jugarla.',
        '<b>rabbit r1:</b> gira la rueda para recorrer las jugadas legales y pulsa el botón lateral para jugar la que se muestra.',
      ] },
      tut: { chess: [
        { t: 'Toca una de tus piezas (prueba un peón del centro). Los puntos verdes muestran adónde puede ir.', k: 'Haz clic en una de tus piezas (prueba un peón del centro). Los puntos verdes muestran adónde puede ir.', r: 'Gira: el anillo muestra una pieza y la casilla verde adonde iría.' },
        { t: 'Toca un punto para mover ahí. Los caballos saltan en L; los alfiles van en diagonal.', k: 'Haz clic en un punto para mover ahí. Los caballos saltan en L; los alfiles van en diagonal.', r: 'Pulsa el botón para jugar la jugada mostrada.' },
        { t: 'Sigue desarrollando: saca caballos y alfiles y luego enroca para proteger a tu rey.', k: 'Sigue desarrollando: saca caballos y alfiles y luego enroca para proteger a tu rey.', r: 'Sigue: lleva piezas al centro y enroca cuando puedas.' },
      ] },
      chCheck: '¡Jaque!', chMate: '¡Jaque mate!', chPromote: 'Corona tu peón en:', chResign: 'Abandonar', chResignQ: '¿Abandonar esta partida?', chYesResign: 'Sí, abandonar', chKeep: 'Seguir jugando',
      chOffer: 'Ofrecer tablas', chOfferQ: n => `${n} ofrece tablas`, chAccept: 'Aceptar tablas', chDecline: 'Rechazar', chDeclined: n => n === 'Tú' || n === 'You' ? 'Rechazaste las tablas' : `${n} rechazó las tablas`, chOffered: 'Tablas ofrecidas…',
      chOfferWait: 'Podrás ofrecer tablas de nuevo en unas jugadas', chCastle: 'Enroque', chEp: '¡Al paso!', chPromoted: p => `¡Coronó en ${p}!`,
      chPieces: { q: 'dama', r: 'torre', b: 'alfil', n: 'caballo' },
      chWhy: { mate: 'Jaque mate', resign: 'Abandono', stalemate: 'Ahogado', material: 'No quedan piezas para dar mate', three: 'Misma posición tres veces', fifty: '50 jugadas sin capturas ni peones', agreed: 'Tablas acordadas' },
      chMoveS: 'Tu jugada', chOfferS: 'Responde a la oferta de tablas', chPromoS: 'Elige una pieza',
    });
  })();

  /* ---------------- rules ----------------
     squares 0..63 = rank * 8 + file, rank 0 is White's back rank (rank 1). A piece is colour * 8 + type:
     type 1 pawn, 2 knight, 3 bishop, 4 rook, 5 queen, 6 king; colour 0 white, 1 black; 0 = empty square. */
  const P = 1, KN = 2, B = 3, R = 4, Q = 5, K = 6;
  const col = v => v >> 3, typ = v => v & 7, fileOf = i => i & 7, rankOf = i => i >> 3;
  const KN_D = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]], K_D = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
  const DIAG = [[1, 1], [1, -1], [-1, 1], [-1, -1]], ORTH = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const at = (f, r) => (f >= 0 && f < 8 && r >= 0 && r < 8) ? r * 8 + f : -1;
  function startBoard() {
    const b = Array(64).fill(0), back = [R, KN, B, Q, K, B, KN, R];
    for (let f = 0; f < 8; f++) { b[f] = back[f]; b[8 + f] = P; b[48 + f] = 8 + P; b[56 + f] = 8 + back[f]; }
    return b;
  }
  /* is square sq attacked by colour c? */
  function attacked(b, sq, c) {
    const f = fileOf(sq), r = rankOf(sq), pd = c === 0 ? -1 : 1; // a white pawn attacks from the rank below
    for (const df of [-1, 1]) { const i = at(f + df, r + pd); if (i >= 0 && b[i] === c * 8 + P) return true; }
    for (const [df, dr] of KN_D) { const i = at(f + df, r + dr); if (i >= 0 && b[i] === c * 8 + KN) return true; }
    for (const [df, dr] of K_D) { const i = at(f + df, r + dr); if (i >= 0 && b[i] === c * 8 + K) return true; }
    for (const [df, dr] of DIAG) for (let k = 1; ; k++) { const i = at(f + df * k, r + dr * k); if (i < 0) break; const v = b[i]; if (v) { if (col(v) === c && (typ(v) === B || typ(v) === Q)) return true; break; } }
    for (const [df, dr] of ORTH) for (let k = 1; ; k++) { const i = at(f + df * k, r + dr * k); if (i < 0) break; const v = b[i]; if (v) { if (col(v) === c && (typ(v) === R || typ(v) === Q)) return true; break; } }
    return false;
  }
  const kingSq = (b, c) => b.indexOf(c * 8 + K);
  const inCheck = (b, c) => attacked(b, kingSq(b, c), 1 - c);
  /* moves: { f, t, p (promotion type), x (captured square, for en passant), c (castling rook from,to) } */
  function pseudo(pos, c, out = []) {
    const b = pos.b;
    for (let i = 0; i < 64; i++) {
      const v = b[i]; if (!v || col(v) !== c) continue;
      const f = fileOf(i), r = rankOf(i), ty = typ(v);
      if (ty === P) {
        const d = c === 0 ? 1 : -1, last = c === 0 ? 7 : 0, home = c === 0 ? 1 : 6;
        const push = (t, x) => { if (rankOf(t) === last) for (const p of [Q, R, B, KN]) out.push({ f: i, t, p, x }); else out.push({ f: i, t, x }); };
        const one = at(f, r + d);
        if (one >= 0 && !b[one]) { push(one); const two = at(f, r + 2 * d); if (r === home && !b[two]) out.push({ f: i, t: two, dbl: 1 }); }
        for (const df of [-1, 1]) { const t = at(f + df, r + d); if (t < 0) continue; if (b[t] && col(b[t]) !== c) push(t); else if (t === pos.ep) push(t, at(f + df, r)); }
      } else if (ty === KN || ty === K) {
        for (const [df, dr] of ty === KN ? KN_D : K_D) { const t = at(f + df, r + dr); if (t >= 0 && (!b[t] || col(b[t]) !== c)) out.push({ f: i, t }); }
        if (ty === K) { // castling
          const base = c === 0 ? 0 : 56, kr = c === 0 ? 1 : 4, qr = c === 0 ? 2 : 8;
          if (i === base + 4 && !attacked(b, i, 1 - c)) {
            if ((pos.cas & kr) && b[base + 7] === c * 8 + R && !b[base + 5] && !b[base + 6] && !attacked(b, base + 5, 1 - c) && !attacked(b, base + 6, 1 - c)) out.push({ f: i, t: base + 6, c: [base + 7, base + 5] });
            if ((pos.cas & qr) && b[base] === c * 8 + R && !b[base + 1] && !b[base + 2] && !b[base + 3] && !attacked(b, base + 3, 1 - c) && !attacked(b, base + 2, 1 - c)) out.push({ f: i, t: base + 2, c: [base, base + 3] });
          }
        }
      } else {
        const dirs = ty === B ? DIAG : ty === R ? ORTH : DIAG.concat(ORTH);
        for (const [df, dr] of dirs) for (let k = 1; ; k++) { const t = at(f + df * k, r + dr * k); if (t < 0) break; if (b[t]) { if (col(b[t]) !== c) out.push({ f: i, t }); break; } out.push({ f: i, t }); }
      }
    }
    return out;
  }
  /* play a move on a position (changes it); returns what is needed to undo it */
  const CAS_LOSS = (() => { const a = Array(64).fill(15); a[4] &= ~3; a[60] &= ~12; a[0] &= ~2; a[7] &= ~1; a[56] &= ~8; a[63] &= ~4; return a; })();
  function make(pos, m) {
    const b = pos.b, v = b[m.f], u = { m, cap: b[m.x != null ? m.x : m.t], ep: pos.ep, cas: pos.cas, half: pos.half };
    if (m.x != null) b[m.x] = 0;
    b[m.t] = m.p ? col(v) * 8 + m.p : v; b[m.f] = 0;
    if (m.c) { b[m.c[1]] = b[m.c[0]]; b[m.c[0]] = 0; }
    pos.ep = m.dbl ? (m.f + m.t) >> 1 : -1;
    pos.cas &= CAS_LOSS[m.f] & CAS_LOSS[m.t];
    pos.half = typ(v) === P || u.cap ? 0 : pos.half + 1;
    pos.side ^= 1;
    return u;
  }
  function unmake(pos, u) {
    const b = pos.b, m = u.m, v = b[m.t];
    b[m.f] = m.p ? col(v) * 8 + P : v; b[m.t] = 0;
    if (m.x != null) b[m.x] = u.cap; else b[m.t] = u.cap;
    if (m.c) { b[m.c[0]] = b[m.c[1]]; b[m.c[1]] = 0; }
    pos.ep = u.ep; pos.cas = u.cas; pos.half = u.half; pos.side ^= 1;
  }
  function legalMoves(pos, c = pos.side) {
    const out = [];
    for (const m of pseudo(pos, c)) { const u = make(pos, m); if (!inCheck(pos.b, c)) out.push(m); unmake(pos, u); }
    return out;
  }
  /* a position counts as the same only if the same side moves, with the same castling rights and en passant chance */
  function posKey(pos) {
    let ep = -1;
    if (pos.ep >= 0) { const c = pos.side, f = fileOf(pos.ep), r = rankOf(pos.ep) - (c === 0 ? 1 : -1); for (const df of [-1, 1]) { const i = at(f + df, r); if (i >= 0 && pos.b[i] === c * 8 + P) ep = pos.ep; } }
    return pos.b.map(v => v.toString(16)).join('') + pos.side + pos.cas + ':' + ep;
  }
  /* dead position: K v K, K+minor v K, or kings with bishops all on squares of one colour */
  function noMate(b) {
    const rest = []; for (let i = 0; i < 64; i++) { const v = b[i]; if (v && typ(v) !== K) rest.push([v, i]); }
    if (!rest.length) return true;
    if (rest.some(([v]) => typ(v) === P || typ(v) === R || typ(v) === Q)) return false;
    if (rest.length === 1) return true;
    if (rest.every(([v]) => typ(v) === B)) { const sc = rest.map(([, i]) => (fileOf(i) + rankOf(i)) % 2); return sc.every(x => x === sc[0]); }
    return false;
  }
  const LETTER = ['', '', 'N', 'B', 'R', 'Q', 'K'];
  const sqName = i => 'abcdefgh'[fileOf(i)] + (rankOf(i) + 1);
  function san(pos, m, all) {
    const v = pos.b[m.f], ty = typ(v); let s;
    if (m.c) s = fileOf(m.t) === 6 ? 'O-O' : 'O-O-O';
    else {
      const cap = pos.b[m.t] || m.x != null;
      if (ty === P) s = (cap ? 'abcdefgh'[fileOf(m.f)] + 'x' : '') + sqName(m.t) + (m.p ? '=' + LETTER[m.p] : '');
      else {
        const rivals = all.filter(o => o.t === m.t && o.f !== m.f && pos.b[o.f] === v); let dis = '';
        if (rivals.length) { if (!rivals.some(o => fileOf(o.f) === fileOf(m.f))) dis = 'abcdefgh'[fileOf(m.f)]; else if (!rivals.some(o => rankOf(o.f) === rankOf(m.f))) dis = String(rankOf(m.f) + 1); else dis = sqName(m.f); }
        s = LETTER[ty] + dis + (cap ? 'x' : '') + sqName(m.t);
      }
    }
    const u = make(pos, m), chk = inCheck(pos.b, pos.side), mate = chk && !legalMoves(pos).length; unmake(pos, u);
    return s + (mate ? '#' : chk ? '+' : '');
  }
  const posOf = s => ({ b: s.b.slice(), side: s.side, cas: s.cas, ep: s.ep, half: s.half });
  const seatOf = (s, c) => c === 0 ? s.first : 1 - s.first, colorOf = (s, seat) => seat === s.first ? 0 : 1;
  const sameMove = (a, b) => a.f === b.f && a.t === b.t && (a.p || 0) === (b.p || 0);
  const rules = {
    init({ first = 0 }) {
      const s = { b: startBoard(), side: 0, cas: 15, ep: -1, half: 0, ply: 0, first, res: null, last: null, offer: null, offered: [-99, -99], moves: [], capt: [[], []] };
      s.reps = { [posKey(s)]: 1 }; return s;
    },
    turn: s => s.res ? -1 : s.offer != null ? 1 - s.offer : seatOf(s, s.side),
    legal(s) {
      if (s.res) return [];
      if (s.offer != null) return [{ t: 'accept' }, { t: 'decline' }];
      return legalMoves(posOf(s)).map(m => ({ f: m.f, t: m.t, p: m.p }));
    },
    anytime: (s, m, seat) => !s.res && m && m.t === 'resign' && (seat === 0 || seat === 1),
    apply(s, m, seat) {
      if (s.res || !m) return s;
      if (m.t === 'resign') { s = GN.clone(s); s.res = { winners: [1 - seat], why: 'resign' }; s.last = { t: 'resign', seat }; return s; }
      if (s.offer != null) {
        if (seat !== 1 - s.offer || (m.t !== 'accept' && m.t !== 'decline')) return s;
        s = GN.clone(s); const by = s.offer; s.offer = null; s.last = { t: m.t, seat, by };
        if (m.t === 'accept') s.res = { draw: true, why: 'agreed' };
        return s;
      }
      if (seat !== seatOf(s, s.side)) return s;
      if (m.t === 'offer') { if (s.ply - s.offered[seat] < 6) return s; s = GN.clone(s); s.offer = seat; s.offered[seat] = s.ply; s.last = { t: 'offer', seat }; return s; }
      const pos = posOf(s), all = legalMoves(pos), mv = all.find(x => sameMove(x, m)); if (!mv) return s;
      s = GN.clone(s);
      const note = san(pos, mv, all), captured = pos.b[mv.x != null ? mv.x : mv.t], mover = pos.b[mv.f];
      make(pos, mv); Object.assign(s, { b: pos.b, side: pos.side, cas: pos.cas, ep: pos.ep, half: pos.half }); s.ply++;
      if (captured) s.capt[1 - col(captured)].push(typ(captured)); // pieces each side has lost
      s.moves.push(note);
      const key = posKey(pos); s.reps[key] = (s.reps[key] || 0) + 1;
      const chk = inCheck(pos.b, pos.side), any = legalMoves(pos).length > 0;
      s.last = { t: 'move', seat, f: mv.f, t2: mv.t, p: mv.p || 0, x: mv.x, c: mv.c || null, cap: captured || 0, piece: mover, san: note, check: chk };
      if (!any) s.res = chk ? { winners: [seat], why: 'mate' } : { draw: true, why: 'stalemate' };
      else if (noMate(pos.b)) s.res = { draw: true, why: 'material' };
      else if (s.reps[key] >= 3) s.res = { draw: true, why: 'three' };
      else if (pos.half >= 100) s.res = { draw: true, why: 'fifty' };
      return s;
    },
    result: s => s.res,
  };

  /* ---------------- computer: alpha-beta search with quiescence ---------------- */
  const VAL = [0, 100, 320, 330, 500, 900, 0];
  const PST = { // from White's side, rank 8 first (as printed in books)
    1: [0, 0, 0, 0, 0, 0, 0, 0, 50, 50, 50, 50, 50, 50, 50, 50, 10, 10, 20, 30, 30, 20, 10, 10, 5, 5, 10, 25, 25, 10, 5, 5, 0, 0, 0, 20, 20, 0, 0, 0, 5, -5, -10, 0, 0, -10, -5, 5, 5, 10, 10, -20, -20, 10, 10, 5, 0, 0, 0, 0, 0, 0, 0, 0],
    2: [-50, -40, -30, -30, -30, -30, -40, -50, -40, -20, 0, 0, 0, 0, -20, -40, -30, 0, 10, 15, 15, 10, 0, -30, -30, 5, 15, 20, 20, 15, 5, -30, -30, 0, 15, 20, 20, 15, 0, -30, -30, 5, 10, 15, 15, 10, 5, -30, -40, -20, 0, 5, 5, 0, -20, -40, -50, -40, -30, -30, -30, -30, -40, -50],
    3: [-20, -10, -10, -10, -10, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 10, 10, 5, 0, -10, -10, 5, 5, 10, 10, 5, 5, -10, -10, 0, 10, 10, 10, 10, 0, -10, -10, 10, 10, 10, 10, 10, 10, -10, -10, 5, 0, 0, 0, 0, 5, -10, -20, -10, -10, -10, -10, -10, -10, -20],
    4: [0, 0, 0, 0, 0, 0, 0, 0, 5, 10, 10, 10, 10, 10, 10, 5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, 0, 0, 0, 5, 5, 0, 0, 0],
    5: [-20, -10, -10, -5, -5, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 5, 5, 5, 0, -10, -5, 0, 5, 5, 5, 5, 0, -5, 0, 0, 5, 5, 5, 5, 0, -5, -10, 5, 5, 5, 5, 5, 0, -10, -10, 0, 5, 0, 0, 0, 0, -10, -20, -10, -10, -5, -5, -10, -10, -20],
    6: [-30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -20, -30, -30, -40, -40, -30, -30, -20, -10, -20, -20, -20, -20, -20, -20, -10, 20, 20, 0, 0, 0, 0, 20, 20, 20, 30, 10, 0, 0, 10, 30, 20],
    7: [-50, -40, -30, -20, -20, -30, -40, -50, -30, -20, -10, 0, 0, -10, -20, -30, -30, -10, 20, 30, 30, 20, -10, -30, -30, -10, 30, 40, 40, 30, -10, -30, -30, -10, 30, 40, 40, 30, -10, -30, -30, -10, 20, 30, 30, 20, -10, -30, -30, -30, 0, 0, 0, 0, -30, -30, -50, -30, -30, -30, -30, -30, -30, -50],
  };
  const pst = (ty, c, i, end) => (ty === K && end ? PST[7] : PST[ty])[c === 0 ? (7 - rankOf(i)) * 8 + fileOf(i) : rankOf(i) * 8 + fileOf(i)];
  function evaluate(b, side) { // from the point of view of the side to move
    let sc = 0, npm = [0, 0], bish = [0, 0];
    for (let i = 0; i < 64; i++) { const v = b[i]; if (v && typ(v) !== P && typ(v) !== K) npm[col(v)] += VAL[typ(v)]; }
    const end = npm[0] + npm[1] <= 2600 || (npm[0] <= 1300 && npm[1] <= 1300);
    for (let i = 0; i < 64; i++) { const v = b[i]; if (!v) continue; const c = col(v), ty = typ(v); const w = VAL[ty] + pst(ty, c, i, end); sc += c === 0 ? w : -w; if (ty === B) bish[c]++; }
    if (bish[0] >= 2) sc += 30; if (bish[1] >= 2) sc -= 30;
    return side === 0 ? sc : -sc;
  }
  const MATE = 100000;
  const order = (b, ms, best) => ms.map(m => ({ m, k: (best && sameMove(m, best) ? 1e6 : 0) + (b[m.t] ? VAL[typ(b[m.t])] * 10 - VAL[typ(b[m.f])] : 0) + (m.p ? VAL[m.p] : 0) + (m.x != null ? 1000 : 0) })).sort((a, z) => z.k - a.k).map(o => o.m);
  function quiesce(pos, al, be, clk, qd) {
    if ((++clk.n & 1023) === 0 && performance.now() > clk.end) clk.out = true;
    const stand = evaluate(pos.b, pos.side); if (stand >= be) return be; if (stand > al) al = stand;
    if (qd > 6) return al;
    const caps = pseudo(pos, pos.side).filter(m => pos.b[m.t] || m.x != null || m.p === Q);
    for (const m of order(pos.b, caps)) {
      const c = pos.side, u = make(pos, m); if (inCheck(pos.b, c)) { unmake(pos, u); continue; }
      const v = -quiesce(pos, -be, -al, clk, qd + 1); unmake(pos, u);
      if (clk.out) return 0; if (v >= be) return be; if (v > al) al = v;
    }
    return al;
  }
  function search(pos, d, al, be, ply, clk) {
    if ((++clk.n & 1023) === 0 && performance.now() > clk.end) clk.out = true;
    if (clk.out) return 0;
    const c = pos.side, chk = inCheck(pos.b, c);
    if (d <= 0 && !chk) return quiesce(pos, al, be, clk, 0);
    let any = false, best = -MATE * 2;
    for (const m of order(pos.b, pseudo(pos, c), clk.killer[ply])) {
      const u = make(pos, m); if (inCheck(pos.b, c)) { unmake(pos, u); continue; } any = true;
      const v = -search(pos, d - 1, -be, -al, ply + 1, clk); unmake(pos, u);
      if (clk.out) return 0;
      if (v > best) best = v; if (v > al) al = v; if (al >= be) { if (!pos.b[m.t]) clk.killer[ply] = m; break; }
    }
    if (!any) return chk ? -MATE + ply : 0;
    if (pos.half >= 100) return 0;
    return best;
  }
  function ai(s, seat, level, rnd = Math.random) {
    if (s.res) return null;
    if (s.offer != null) { // accept a draw when behind (an easy computer sometimes just accepts)
      const pos = posOf(s), myCol = colorOf(s, seat); pos.side = myCol; const e = evaluate(pos.b, myCol);
      return { t: e < (level === 'easy' ? 60 : -120) || (level === 'easy' && rnd() < .3) ? 'accept' : 'decline' };
    }
    const pos = posOf(s), ms = legalMoves(pos); if (!ms.length) return null;
    const pick = m => ({ f: m.f, t: m.t, p: m.p });
    if (level === 'easy' && rnd() < .3) { const m = GN.pick(ms, rnd); return pick(m.p ? Object.assign({}, m, { p: Q }) : m); }
    const maxD = level === 'easy' ? 1 : level === 'normal' ? 3 : 7, clk = { n: 0, out: false, end: performance.now() + (level === 'hard' ? 1800 : level === 'normal' ? 700 : 250), killer: [] };
    const noise = level === 'easy' ? 60 : level === 'normal' ? 12 : 3;
    let best = ms[0], list = order(pos.b, ms);
    for (let d = 1; d <= maxD; d++) {
      let bv = -MATE * 3, bm = null; const scored = [];
      for (const m of list) {
        const u = make(pos, m); const v = -search(pos, d - 1, -MATE * 2, MATE * 2, 1, clk) + (d === 1 || level !== 'hard' ? rnd() * noise : 0); unmake(pos, u);
        if (clk.out) break; scored.push([m, v]); if (v > bv) { bv = v; bm = m; }
      }
      if (clk.out && d > 1) break;
      if (bm) { best = bm; list = scored.sort((a, z) => z[1] - a[1]).map(x => x[0]).concat(list.filter(m => !scored.some(x => x[0] === m))); }
      if (bv > MATE - 100) break; // a forced mate was found
    }
    return pick(best);
  }

  /* ---------------- 3D: a walnut and maple board, turned and carved pieces ---------------- */
  const S = .72, TOP = .32;
  const cpos = i => new T.Vector3((fileOf(i) - 3.5) * S, TOP, (3.5 - rankOf(i)) * S);
  const PROF = { // lathe profiles [radius, height], bottom to top
    base: [[0, 0], [.27, 0], [.28, .02], [.27, .05], [.24, .07], [.25, .09], [.22, .11]],
    1: [[.22, .11], [.13, .14], [.1, .22], [.085, .3], [.13, .32], [.13, .34], [.08, .355], [.11, .4], [.12, .45], [.1, .5], [.05, .53], [0, .54]],
    4: [[.22, .11], [.16, .14], [.15, .2], [.14, .44], [.18, .47], [.19, .54], [.15, .54], [.15, .5], [0, .5]],
    3: [[.22, .11], [.14, .14], [.1, .26], [.08, .42], [.13, .44], [.13, .46], [.08, .48], [.11, .54], [.12, .6], [.09, .67], [.04, .71], [.05, .73], [.03, .76], [0, .765]],
    5: [[.22, .11], [.15, .14], [.11, .28], [.09, .5], [.15, .53], [.15, .555], [.1, .575], [.12, .66], [.17, .74], [.15, .76], [.07, .73], [0, .75]],
    6: [[.22, .11], [.16, .14], [.115, .3], [.095, .54], [.16, .57], [.16, .595], [.105, .615], [.13, .7], [.16, .78], [.08, .8], [0, .8]],
    2: [[.22, .11], [.17, .13], [.16, .16], [0, .17]],
  };
  const geos = {};
  function lathe(ty) {
    if (geos[ty]) return geos[ty];
    const pts = PROF.base.concat(PROF[ty]).map(([r, y]) => new T.Vector2(Math.max(r, 0.0001), y));
    const g = new T.LatheGeometry(pts, 40); g.computeVertexNormals(); g.userData.shared = true; return (geos[ty] = g);
  }
  function knightHead() {
    if (geos.head) return geos.head;
    const pts = [[-.15, 0], [.16, 0], [.14, .06], [.08, .12], [.12, .18], [.22, .22], [.26, .28], [.24, .33], [.15, .34], [.09, .37], [.11, .45], [.07, .5], [.03, .46], [-.01, .5], [-.04, .43], [-.11, .38], [-.16, .28], [-.18, .15], [-.17, .06]];
    const sh = new T.Shape(); pts.forEach(([x, y], i) => i ? sh.lineTo(x, y) : sh.moveTo(x, y)); sh.closePath();
    const g = new T.ExtrudeGeometry(sh, { depth: .13, bevelEnabled: true, bevelThickness: .035, bevelSize: .03, bevelSegments: 4, curveSegments: 6 });
    g.translate(0, 0, -.065); g.computeVertexNormals(); g.userData.shared = true; return (geos.head = g);
  }
  const mats = {};
  const pieceMat = c => mats[c] || (mats[c] = c === 0 ? E.mat.plastic(0xf4ead6, { roughness: .32, clearcoat: .8, emissive: 0xffd34d, emissiveIntensity: 0 }) : E.mat.plastic(0x232027, { roughness: .26, clearcoat: 1, emissive: 0xffd34d, emissiveIntensity: 0 }));
  const goldM = () => mats.gold || (mats.gold = E.mat.metal(0xe8b93a, { roughness: .25 }));
  function pieceMesh(v, sq) {
    const c = col(v), ty = typ(v), m = pieceMat(c), g = new T.Group();
    const body = new T.Mesh(lathe(ty), m); g.add(body);
    if (ty === KN) { const h = new T.Mesh(knightHead(), m); h.position.y = .15; g.add(h); const eye = new T.Mesh(new T.SphereGeometry(.018, 8, 6), goldM()); for (const z of [-.105, .105]) { const e2 = eye.clone(); e2.position.set(.15, .45, z); g.add(e2); } g.rotation.y = (c === 0 ? Math.PI / 2 : -Math.PI / 2) + (c === 0 ? 1 : -1) * (sq != null && fileOf(sq) < 4 ? .9 : -.9); } // knights look towards the middle, so you see their profile
    if (ty === R) for (let k = 0; k < 4; k++) { const cren = new T.Mesh(new T.BoxGeometry(.09, .07, .07), m); const a = k * Math.PI / 2 + Math.PI / 4; cren.position.set(Math.cos(a) * .15, .57, Math.sin(a) * .15); cren.rotation.y = -a; g.add(cren); }
    if (ty === B) { const slit = new T.Mesh(new T.BoxGeometry(.012, .09, .2), new T.MeshStandardMaterial({ color: c ? 0x0a090c : 0x8a7a64, roughness: .6 })); slit.position.set(.02, .64, 0); slit.rotation.z = -.5; g.add(slit); }
    if (ty === Q) { for (let k = 0; k < 9; k++) { const a = k * Math.PI * 2 / 9, ball = new T.Mesh(new T.SphereGeometry(.03, 10, 8), m); ball.position.set(Math.cos(a) * .15, .77, Math.sin(a) * .15); g.add(ball); } const top = new T.Mesh(new T.SphereGeometry(.05, 14, 10), goldM()); top.position.y = .79; g.add(top); }
    if (ty === K) { const cr = goldM(); const a = new T.Mesh(new T.BoxGeometry(.05, .2, .05), cr); a.position.y = .89; const b2 = new T.Mesh(new T.BoxGeometry(.16, .05, .05), cr); b2.position.y = .92; g.add(a, b2); }
    if (ty === P) g.scale.setScalar(.95);
    g.userData.v = v; return g;
  }

  class View extends GN.BaseView {
    build() {
      const st = this.stage = new E.Stage({ elev: 52, size: [7.4, 1.1, 7.0], target: [0, .2, .1], margin: .02, maxZoom: 3.2, shadowSize: 6, key: 2.4, keyPos: [-4, 10, 5] });
      const fw = 8 * S + .7;
      const frame = new T.Mesh(E.roundedBox(fw, .3, fw, .3, .08, 4), E.mat.wood(E.tex.wood('chf', '#4a2412', '#1c0c05', '#7a4526', 41), 0xffffff, { roughness: .3, clearcoat: 1 })); st.add(frame);
      /* file letters and rank numbers in gold on the frame */
      const lab = E.tex.canvas('chlab2', 1024, 1024, (x, w) => {
        const sq = w * S / fw, off = (w - 8 * sq) / 2; x.fillStyle = '#e8c56a'; x.font = `600 ${Math.round(off * .5)}px Fredoka, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
        for (let i = 0; i < 8; i++) { const c = off + (i + .5) * sq; x.fillText('abcdefgh'[i], c, w - off / 2); x.fillText('abcdefgh'[i], c, off / 2); x.fillText(String(8 - i), off / 2, c); x.fillText(String(8 - i), w - off / 2, c); }
      }, true);
      const lp = new T.Mesh(new T.PlaneGeometry(fw, fw), new T.MeshBasicMaterial({ map: lab, transparent: true, depthWrite: false, toneMapped: false })); lp.rotation.x = -Math.PI / 2; lp.position.y = .301; st.root.add(lp);
      st.root.add(GN.softRect(11, 11, .75));
      const lightM = E.mat.wood(E.tex.wood('chmaple', '#ecd0a0', '#c29a64', '#f8e4bc', 37), 0xffffff, { roughness: .35, clearcoat: .8 });
      const darkM = E.mat.wood(E.tex.wood('chwal', '#7a4a2a', '#3a1e0e', '#9a6038', 43), 0xffffff, { roughness: .35, clearcoat: .8 });
      const sq = E.roundedBox(S, .04, S, .01, .006, 1); this.hits = [];
      for (let i = 0; i < 64; i++) { const m = new T.Mesh(sq, (fileOf(i) + rankOf(i)) % 2 ? lightM : darkM); m.position.copy(cpos(i)).setY(TOP - .04); m.userData.cell = i; st.add(m, { cast: false }); this.hits.push(m); }
      this.pieces = new Map(); this.pads = new T.Group(); st.root.add(this.pads); this.marks = new T.Group(); st.root.add(this.marks); this.taken = new T.Group(); st.root.add(this.taken);
      this.sel = -1; this.hk = -1; this.cursorOn = false;
      this.ring = GN.cursorRing(.34); this.ring.visible = false; st.root.add(this.ring);
      st.onUpdate(() => {
        const { W, H } = E.size(), tall = W / Math.max(1, H - E.inset.top - E.inset.bottom) < .9;
        if (tall !== this.tall) { this.tall = tall; st.frame({ size: tall ? [6.4, 1.1, 8.4] : [7.4, 1.1, 7.0] }); if (this.state) this.showTaken(this.state); }
        this.ring.userData.tick(); const p = .5 + Math.sin(E.time * .008) * .18; for (const m of this.pads.children) m.material.opacity = m.userData.cap ? p + .2 : p; if (this.checkM) this.checkM.material.opacity = .45 + Math.sin(E.time * .01) * .25; });
      return st;
    }
    myCol() { const me = this.ctx.mySeat(); return me == null || !this.state ? 0 : colorOf(this.state, me); }
    facing() { this.stage.frame({ azim: this.myCol() === 0 ? 0 : 180 }); }
    place(i, v) { const g = pieceMesh(v, i); g.position.copy(cpos(i)); E.markShadows(g, {}); this.stage.root.add(g); this.pieces.set(i, g); return g; }
    rebuild(s) { for (const g of this.pieces.values()) this.stage.root.remove(g); this.pieces.clear(); for (let i = 0; i < 64; i++) if (s.b[i]) this.place(i, s.b[i]); this.showTaken(s); }
    /* captured pieces stand in a row beside the board, on the side of the player who took them */
    showTaken(s) {
      this.taken.clear();
      for (const c of [0, 1]) {
        const lost = s.capt[c].slice().sort((a, b) => VAL[b] - VAL[a]);
        lost.forEach((ty, k) => {
          const g = pieceMesh(c * 8 + ty, k % 2 ? 0 : 7), side = c === 0 ? -1 : 1, row = k >= 8 ? .42 : 0; g.scale.multiplyScalar(.62);
          if (this.tall) g.position.set((k % 8 - 3.5) * .4, .02, side * -(4 * S + .62 + row)); // tall phone screen: rows beyond the far and near edges
          else g.position.set(side * (4 * S + .75 + row), .02, (k % 8 - 3.5) * .4 * -side);
          E.markShadows(g, {}); this.taken.add(g);
        });
      }
    }
    marksFor(s) {
      this.marks.clear(); this.checkM = null;
      const L = s.last; if (L && L.t === 'move') for (const i of [L.f, L.t2]) { const m = new T.Mesh(new T.PlaneGeometry(S * .96, S * .96), new T.MeshBasicMaterial({ color: E.col(0xffd34d), transparent: true, opacity: .32, depthWrite: false, toneMapped: false })); m.rotation.x = -Math.PI / 2; m.position.copy(cpos(i)).setY(TOP + .002); this.marks.add(m); }
      const side = s.side, k = kingSq(s.b, side);
      if (k >= 0 && inCheck(s.b, side)) { const m = new T.Mesh(new T.CircleGeometry(.34, 40), new T.MeshBasicMaterial({ color: E.col(0xff2b3b), transparent: true, opacity: .6, depthWrite: false, toneMapped: false })); m.rotation.x = -Math.PI / 2; m.position.copy(cpos(k)).setY(TOP + .003); this.marks.add(m); this.checkM = m; }
    }
    async sync(state, ev) {
      const prev = this.state, fresh = !prev || !ev; this.state = state; this.clearPads();
      const L = state.last;
      if (fresh || !L || L.t !== 'move') { if (fresh) { this.rebuild(state); this.facing(); } }
      else {
        let g = this.pieces.get(L.f); this.pieces.delete(L.f); if (!g) g = this.place(L.f, L.piece);
        const capSq = L.x != null ? L.x : L.t2, cg = L.cap ? this.pieces.get(capSq) : null;
        const from = g.position.clone(), to = cpos(L.t2), hop = typ(L.piece) === KN, o = { t: 0 };
        this.ctx.sfx(hop ? 'lift' : 'slide');
        await E.tween(o, { t: 1 }, { dur: hop ? 420 : 300 + Math.min(260, from.distanceTo(to) * 60), ease: 'inOutCubic', onUpdate: () => { g.position.lerpVectors(from, to, o.t); g.position.y = TOP + Math.sin(o.t * Math.PI) * (hop ? .7 : .12); } });
        this.ctx.sfx('clack');
        if (cg) { this.pieces.delete(capSq); this.ctx.sfx('capture'); this.stage.particles.emit({ pos: cpos(capSq).setY(TOP + .3), count: 22, color: 0xffe08a, color2: 0xffffff, speed: 2.6, size: .14, life: 650, gravity: -2 }); E.tween(cg.position, { y: TOP + .9 }, { dur: 380, ease: 'outCubic' }); GN.popOut(cg, 380).then(() => this.stage.root.remove(cg)); }
        this.pieces.set(L.t2, g);
        if (L.c) { const rg = this.pieces.get(L.c[0]); if (rg) { this.pieces.delete(L.c[0]); const rf = rg.position.clone(), rt = cpos(L.c[1]), q = { t: 0 }; await E.tween(q, { t: 1 }, { dur: 360, ease: 'inOutCubic', onUpdate: () => { rg.position.lerpVectors(rf, rt, q.t); rg.position.y = TOP + Math.sin(q.t * Math.PI) * .6; } }); this.pieces.set(L.c[1], rg); this.ctx.sfx('clack'); } this.ctx.toast(this.ctx.t('chCastle'), 1200); }
        if (L.x != null) this.ctx.toast(this.ctx.t('chEp'), 1400);
        if (L.p) { this.stage.root.remove(g); const ng = this.place(L.t2, state.b[L.t2]); GN.popIn(ng, 420); this.ctx.sfx('claim'); this.stage.particles.emit({ pos: cpos(L.t2).setY(TOP + .5), count: 40, color: 0xffd34d, color2: 0xffffff, speed: 3, size: .16, life: 900, gravity: -1 }); this.ctx.toast(this.ctx.t('chPromoted', this.ctx.t('chPieces')[' pnbrqk'[L.p]]), 1600); }
        this.showTaken(state);
        if (L.check && !state.res) { this.ctx.toast(this.ctx.t('chCheck'), 1300); this.ctx.sfx('turn'); }
        if (state.res && state.res.why === 'mate') this.ctx.toast(this.ctx.t('chMate'), 2200);
      }
      if (L && L.t === 'decline') this.ctx.toast(this.ctx.t('chDeclined', this.ctx.name(L.seat)), 1800);
      this.marksFor(state); this.sel = -1; this.syncHud();
    }
    /* ---- choosing a move: tap a piece, then a dot ---- */
    setTurn(seat) { this.my = seat; this.sel = -1; this.hk = -1; this.cursorOn = false; this.promo = null; this.confirmResign = false; this.showPads(); this.syncHud(); }
    legal() { const s = this.state; if (this.my == null || !s || s.res || s.offer != null) return []; return legalMoves(posOf(s)); }
    clearPads() { this.pads.clear(); this.ring.visible = false; for (const g of this.pieces.values()) GN.setTint(g, 0xffd34d, 0); }
    dot(i, cap) {
      const m = cap ? new T.Mesh(new T.RingGeometry(.27, .34, 40), new T.MeshBasicMaterial({ color: E.col(0x34d27a), transparent: true, opacity: .7, depthWrite: false, toneMapped: false })) : new T.Mesh(new T.CircleGeometry(.11, 28), new T.MeshBasicMaterial({ color: E.col(0x34d27a), transparent: true, opacity: .6, depthWrite: false, toneMapped: false }));
      m.rotation.x = -Math.PI / 2; m.position.copy(cpos(i)).setY(TOP + .006); m.userData.cap = cap; m.renderOrder = 6; this.pads.add(m);
    }
    showPads() {
      this.clearPads(); const lg = this.legal(); if (!lg.length) return; const b = this.state.b;
      if (this.cursorOn && this.hk >= 0) { const m = this.hwList()[this.hk]; this.ring.visible = true; this.ring.position.copy(cpos(m.f)).setY(TOP + .01); this.dot(m.t, !!b[m.t] || m.x != null); return; }
      if (this.sel < 0) return;
      GN.setTint(this.pieces.get(this.sel), 0xffd34d, col(b[this.sel]) === 0 ? .12 : .3);
      const seen = new Set(); lg.filter(m => m.f === this.sel).forEach(m => { if (seen.has(m.t)) return; seen.add(m.t); this.dot(m.t, !!b[m.t] || m.x != null); });
      this.ring.visible = true; this.ring.position.copy(cpos(this.sel)).setY(TOP + .01);
    }
    tryMove(f, t) {
      const opts = this.legal().filter(m => m.f === f && m.t === t); if (!opts.length) return false;
      if (opts[0].p) { this.promo = { f, t }; this.syncHud(); return true; } // a pawn reaching the far row: ask which piece
      this.ctx.onMove({ f, t }); return true;
    }
    pointer(type, x, y) {
      if (type !== 'tap' || this.my == null || this.promo) return;
      const h = E.pick(x, y, [...this.hits, ...this.pieces.values()]); if (!h) return;
      let o = h.object; while (o && o.userData.cell == null && o.parent && ![...this.pieces.values()].includes(o)) o = o.parent;
      const i = o.userData.cell != null ? o.userData.cell : [...this.pieces].find(([, g]) => g === o)?.[0]; if (i == null) return;
      this.cursorOn = false; this.hk = -1; const lg = this.legal();
      if (this.sel >= 0 && this.tryMove(this.sel, i)) return;
      if (lg.some(m => m.f === i)) { this.sel = i; this.ctx.sfx('tick'); this.ctx.event && this.ctx.event('pick'); this.showPads(); return; }
      this.ctx.sfx('nope'); if (this.sel >= 0) { this.sel = -1; this.showPads(); }
    }
    /* keyboard / r1: step through every legal move (one entry per destination; promotions pick a queen unless chosen) */
    hwList() { const out = [], seen = new Set(); for (const m of this.legal()) { const k = m.f * 64 + m.t; if (!seen.has(k)) { seen.add(k); out.push(m); } } return out.sort((a, b) => a.f - b.f || a.t - b.t); }
    hwCycle(d) { if (this.promo) { this.promoHi = ((this.promoHi || 0) + d + 4) % 4; this.syncHud(); return; } const lg = this.hwList(); if (!lg.length) return; this.cursorOn = true; this.hk = ((this.hk < 0 ? -1 : this.hk) + d + lg.length) % lg.length; this.ctx.sfx('tick'); this.ctx.event && this.ctx.event('pick'); this.showPads(); }
    hwArrow(dx, dy) { this.hwCycle(dx + dy >= 0 ? 1 : -1); }
    hwOk() {
      if (this.promo) { this.ctx.onMove({ f: this.promo.f, t: this.promo.t, p: [Q, R, B, KN][this.promoHi || 0] }); this.promo = null; return; }
      const s = this.state; if (s && s.offer != null && this.my != null) { this.ctx.onMove({ t: 'decline' }); return; }
      if (!this.cursorOn || this.hk < 0) return this.hwCycle(1);
      const m = this.hwList()[this.hk]; this.hk = -1; this.cursorOn = false; this.tryMove(m.f, m.t);
    }
    /* the bar under the board: promotion choice, draw offers, resign */
    syncHud() {
      if (!this.ctx.hud) return;
      if (!this.hudEl) { this.hudEl = document.createElement('div'); this.hudEl.className = 'picker chess'; this.ctx.hud.appendChild(this.hudEl); this.hudEl.addEventListener('click', e => { const b = e.target.closest('button'); if (b) this.act(b.dataset.act, b.dataset.v); }); }
      const s = this.state, t = this.ctx.t, me = this.ctx.mySeat(), parts = [];
      if (!s || s.res || me == null || this.ctx.spectator()) { this.hudEl.hidden = true; this.ctx.refreshHud && this.ctx.refreshHud(); return; }
      const c = colorOf(s, me), glyph = { 5: c ? '♛' : '♕', 4: c ? '♜' : '♖', 3: c ? '♝' : '♗', 2: c ? '♞' : '♘' };
      if (this.promo) parts.push(`<p class="hud-note">${t('chPromote')}</p><div class="tray-act ch-promo">${[Q, R, B, KN].map((p, k) => `<button class="ta ${k === (this.promoHi || 0) && this.cursorOn !== null ? '' : ''} ${p === Q ? 'go' : ''}" data-act="promo" data-v="${p}"><span class="ch-g">${glyph[p]}</span>${t('chPieces')[' pnbrqk'[p]]}</button>`).join('')}</div>`);
      else if (s.offer != null && this.my != null) parts.push(`<p class="hud-note">${t('chOfferQ', this.ctx.name(s.offer))}</p><div class="tray-act"><button class="ta go" data-act="accept">${t('chAccept')}</button><button class="ta" data-act="decline">${t('chDecline')}</button></div>`);
      else if (s.offer === me) parts.push(`<p class="hud-note">${t('chOffered')}</p>`);
      else if (this.confirmResign) parts.push(`<p class="hud-note">${t('chResignQ')}</p><div class="tray-act"><button class="ta" data-act="resignYes">${t('chYesResign')}</button><button class="ta go" data-act="keep">${t('chKeep')}</button></div>`);
      else parts.push(`<div class="tray-act"><button class="ta" data-act="offer" ${this.my == null || s.ply - s.offered[me] < 6 ? 'disabled' : ''}>${t('chOffer')}</button><button class="ta" data-act="resign">${t('chResign')}</button></div>`);
      this.hudEl.innerHTML = parts.join(''); this.hudEl.hidden = false; this.ctx.refreshHud && this.ctx.refreshHud();
    }
    act(a, v) {
      const s = this.state; if (!s || s.res) return;
      if (a === 'promo' && this.promo) { const p = this.promo; this.promo = null; this.ctx.onMove({ f: p.f, t: p.t, p: +v }); return; }
      if (a === 'accept' || a === 'decline') { if (this.my != null) this.ctx.onMove({ t: a }); return; }
      if (a === 'offer') { if (this.my == null) return; if (s.ply - s.offered[this.ctx.mySeat()] < 6) { this.ctx.toast(this.ctx.t('chOfferWait'), 1600); return; } this.ctx.onMove({ t: 'offer' }); return; }
      if (a === 'resign') { this.confirmResign = true; this.syncHud(); return; }
      if (a === 'keep') { this.confirmResign = false; this.syncHud(); return; }
      if (a === 'resignYes') { this.confirmResign = false; this.ctx.onMove({ t: 'resign' }); }
    }
    hwKey(k) { if (k === 'Escape' && (this.sel >= 0 || this.promo)) { this.sel = -1; this.promo = null; this.showPads(); this.syncHud(); return true; } return false; }
    win(res) { if (!res || res.draw) return; const c = colorOf(this.state, res.winners[0]); let k = 0; for (const [i, g] of this.pieces) if (col(this.state.b[i]) === c) GN.hop(g, (k++) * 50, .35); }
    demo() { // a famous opening: the Ruy Lopez
      let s = rules.init({ first: 0 });
      const line = [[12, 28], [52, 36], [6, 21], [57, 42], [5, 33], [48, 40], [33, 24], [62, 45]];
      for (const [f, t] of line) s = rules.apply(s, { f, t }, rules.turn(s));
      this.sync(s, null);
    }
    dispose() { if (super.dispose) super.dispose(); }
  }
  GN.register({
    id: 'chess', min: 2, max: 2, soloMax: 1, theme: 'chess',
    seatColor: (s, seat) => (s ? colorOf(s, seat) : seat) === 0 ? '#f4ead6' : '#232027',
    chip: (s, seat) => s && s.last && s.last.t === 'move' && s.last.seat === seat ? s.last.san : '', // the move just played
    myStatus: s => s.offer != null ? 'chOfferS' : 'chMoveS',
    overSub: (res, t) => res && res.why ? t('chWhy')[res.why] : '',
    aiPace: 500,
    hero: () => [pieceMesh(K), pieceMesh(8 + KN)],
    ...rules, ai, View,
    _test: { legalMoves, posOf, perft: (pos, d) => { if (!d) return 1; let n = 0; for (const m of legalMoves(pos)) { const u = make(pos, m); n += GAMES.chess._test.perft(pos, d - 1); unmake(pos, u); } return n; } },
  });
})();
