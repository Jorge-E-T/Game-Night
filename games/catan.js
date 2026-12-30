/* CATAN (Klaus Teuber, Catan GmbH / KOSMOS), base game for 3-4 players, official rules.
   19 land hexes (4 forest, 4 pasture, 4 fields, 3 hills, 3 mountains, 1 desert), 18 number tokens, 9 harbors.
   Each player has 5 settlements, 4 cities, 15 roads. Setup in snake order; the second settlement collects resources.
   Roll for production; a 7 makes everyone with more than 7 cards discard half, then the robber moves and steals.
   Build roads, settlements, cities; buy development cards (14 knights, 5 victory points, 2 road building,
   2 year of plenty, 2 monopoly). Longest Road (5+) and Largest Army (3+ knights) are worth 2 points each.
   The first player to reach 10 victory points on their own turn wins. */
(function () {
  'use strict';
  const T = THREE;
  const RES = ['b', 'l', 'w', 'g', 'o'], ICON = { b: '🧱', l: '🪵', w: '🐑', g: '🌾', o: '🪨' };
  (function () {
    const add = (lang, o) => { const L = I18N[lang]; for (const k in o) { if (L[k] && typeof L[k] === 'object' && !Array.isArray(L[k])) Object.assign(L[k], o[k]); else L[k] = o[k]; } };
    const Y = n => n === 'You', TU = n => n === 'Tú' || n === 'You';
    add('en', {
      names: { catan: 'Catan' }, tags: { catan: 'Settle the island: trade, build and race to 10 points' },
      rules: { catan: [
        '<b>3 or 4 players.</b> The island has 19 land hexes, each producing one resource: <b>forest</b> (lumber), <b>pasture</b> (wool), <b>fields</b> (grain), <b>hills</b> (brick), <b>mountains</b> (ore). The desert produces nothing and starts with the robber. Each hex has a number token.',
        '<b>Setup:</b> in turn order each player places a settlement on a corner and a road beside it; then in reverse order a second settlement and road. Your second settlement collects one of each resource around it. Settlements may never be on a corner next to another settlement (the distance rule).',
        '<b>On your turn</b> roll the dice. Every hex showing that number produces: each settlement on its corners gets 1 resource, each city 2. If the bank runs short of a resource, nobody gets it that roll (unless only one player was due it).',
        '<b>Rolling a 7:</b> nothing is produced. Everyone holding more than 7 resource cards discards half (rounded down). Then you move the <b>robber</b> to another hex, which stops producing, and steal one random card from a player with a building on it.',
        '<b>Then trade and build.</b> Trade with other players, or with the bank at 4:1, or 3:1 and 2:1 at harbors you have a building on. Costs: <b>road</b> brick + lumber; <b>settlement</b> brick + lumber + wool + grain; <b>city</b> (upgrade a settlement) 3 ore + 2 grain; <b>development card</b> ore + wool + grain. Roads must connect to your network; new settlements must touch your road and keep the distance rule.',
        '<b>Development cards:</b> Knight (move the robber and steal), Road Building (2 free roads), Year of Plenty (take any 2 resources), Monopoly (everyone gives you all of one resource), Victory Point. You may play one card per turn, at any time on your turn, but not a card bought this turn.',
        '<b>Points:</b> settlement 1, city 2, victory point card 1. The first to a road of 5+ unbroken segments holds <b>Longest Road</b> (2 points); the first to play 3 knights holds <b>Largest Army</b> (2 points); someone who beats it takes it over. The first player to reach <b>10 points</b> on their own turn wins.',
        '<b>Undo:</b> made a mistake? The ↶ Undo button takes back your last settlement, road, city or bank trade, until you roll, buy a card, trade with a player or end your turn.',
      ] },
      ctl: { catan: [
        '<b>Phone:</b> tap <b>Roll</b>, then a build button: glowing spots show where you can build; tap one. <b>Trade</b> and <b>Cards</b> open their panels. Tap a hex to move the robber. Pinch to zoom, drag to look around.',
        '<b>Computer:</b> click the buttons and the glowing spots. R rolls, E ends your turn. Scroll to zoom.',
        '<b>rabbit r1:</b> scroll through the buttons (and the glowing spots when building) and press the side button.',
      ] },
      tut: { catan: [
        { t: 'Place your first settlement on a glowing corner: corners touching good numbers produce most.', k: 'Click a glowing corner for your first settlement.', r: 'Scroll to a corner and press.' },
        { t: 'Now place a road beside it.', k: 'Click a glowing edge for your road.', r: 'Scroll to an edge and press.' },
        { t: 'Roll the dice to produce, then build. The first to 10 points wins!', k: 'Roll the dice (R) to produce, then build.', r: 'Press to roll the dice.' },
      ] },
      ctRes: { b: 'Brick', l: 'Lumber', w: 'Wool', g: 'Grain', o: 'Ore' },
      ctRoll: 'Roll', ctEnd: 'End turn', ctUndo: 'Undo', ctUndone: n => n === 'You' ? 'You take it back' : `${n} takes it back`, ctRoad: 'Road', ctSet: 'Settlement', ctCity: 'City', ctDev: 'Buy card', ctCards: 'Cards', ctTrade: 'Trade', ctCancel: 'Cancel', ctClose: 'Close', ctAccept: 'Accept', ctDecline: 'Decline', ctSend: 'Send offer', ctBank: 'Bank', ctGive: 'You give', ctGet: 'You get', ctWith: 'Trade with', ctRate: k => `${k}:1`,
      ctSetupS: 'Place a settlement on a glowing corner.', ctSetupR: 'Place a road next to your new settlement.', ctRollQ: 'Roll the dice.', ctMain: 'Trade and build, then end your turn.', ctWait: n => `${n}'s turn`, ctPickSpot: 'Tap a glowing spot to build.', ctRobber: 'Move the robber: tap a hex.', ctSteal: 'Steal a card from:', ctDiscard: k => `You hold too many cards: discard ${k}.`, ctDiscardOther: n => `${n} is discarding…`, ctFreeRoads: k => `Road Building: place ${k} free road${k > 1 ? 's' : ''}.`, ctPlenty: 'Year of Plenty: choose 2 resources.', ctMono: 'Monopoly: choose a resource.',
      ctDevK: { knight: 'Knight', vp: 'Victory Point', road: 'Road Building', plenty: 'Year of Plenty', mono: 'Monopoly' }, ctDevD: { knight: 'Move the robber and steal a card.', vp: '1 point, kept secret.', road: 'Build 2 roads for free.', plenty: 'Take any 2 resources from the bank.', mono: 'Everyone gives you all of one resource.' }, ctPlay: 'Play', ctNew: 'new: next turn', ctNoCards: 'You have no development cards.',
      ctRolled: (n, a, b) => `${n}: ${a} + ${b} = ${a + b}`, ctSeven: 'A 7! The robber moves', ctBuiltRoad: n => Y(n) ? 'You build a road' : `${n} builds a road`, ctBuiltSet: n => Y(n) ? 'You build a settlement' : `${n} builds a settlement`, ctBuiltCity: n => Y(n) ? 'You build a city' : `${n} builds a city`, ctBoughtDev: n => Y(n) ? 'You buy a development card' : `${n} buys a development card`,
      ctPlayed: (n, k) => Y(n) ? `You play ${k}` : `${n} plays ${k}`, ctStole: (a, b) => Y(a) ? `You steal a card from ${b}` : TU(b) ? `${a} steals a card from you` : `${a} steals a card from ${b}`, ctMonoGot: (n, k, r) => Y(n) ? `You collect ${k} ${r}` : `${n} collects ${k} ${r}`, ctTraded: (a, b) => `${a} trades with ${b}`, ctBankTrade: n => Y(n) ? 'You trade with the bank' : `${n} trades with the bank`, ctNoDeal: n => Y(n) ? 'You turn the trade down' : `${n} turns the trade down`, ctOffer: (a, b) => `${a} offers ${b} a trade`,
      ctLongest: n => Y(n) ? 'You take Longest Road!' : `${n} takes Longest Road!`, ctArmy: n => Y(n) ? 'You take Largest Army!' : `${n} takes Largest Army!`, ctVP: 'points', ctTurnS: 'Your turn', ctSetupS2: 'Place a settlement', ctDiscardS: 'Discard cards', ctRobberS: 'Move the robber', ctTradeS: 'A trade offer', ctNothing: 'Nothing',
    });
    add('es', {
      names: { catan: 'Catan' }, tags: { catan: 'Coloniza la isla: comercia, construye y llega a 10 puntos' },
      rules: { catan: [
        '<b>3 o 4 jugadores.</b> La isla tiene 19 hexágonos de tierra, cada uno produce un recurso: <b>bosque</b> (madera), <b>pasto</b> (lana), <b>sembrado</b> (cereal), <b>colinas</b> (ladrillo), <b>montañas</b> (mineral). El desierto no produce y empieza con el ladrón. Cada hexágono tiene una ficha numerada.',
        '<b>Preparación:</b> por turnos cada jugador coloca un poblado en una esquina y un camino junto a él; luego, en orden inverso, un segundo poblado y camino. Tu segundo poblado recibe un recurso de cada hexágono que lo rodea. Un poblado nunca puede estar en una esquina vecina de otro poblado (regla de la distancia).',
        '<b>En tu turno</b> tira los dados. Cada hexágono con ese número produce: cada poblado en sus esquinas recibe 1 recurso, cada ciudad 2. Si el banco no tiene suficiente de un recurso, nadie lo recibe en esa tirada (salvo que solo un jugador lo reciba).',
        '<b>Si sale un 7:</b> no se produce nada. Quien tenga más de 7 cartas de recursos descarta la mitad (redondeando hacia abajo). Luego mueves el <b>ladrón</b> a otro hexágono, que deja de producir, y robas una carta al azar a un jugador con una construcción allí.',
        '<b>Después comercia y construye.</b> Comercia con otros jugadores, o con el banco a 4:1, o a 3:1 y 2:1 en los puertos donde tengas una construcción. Costes: <b>camino</b> ladrillo + madera; <b>poblado</b> ladrillo + madera + lana + cereal; <b>ciudad</b> (mejora un poblado) 3 mineral + 2 cereal; <b>carta de desarrollo</b> mineral + lana + cereal. Los caminos deben unirse a tu red; los poblados nuevos deben tocar tu camino y respetar la distancia.',
        '<b>Cartas de desarrollo:</b> Caballero (mueve el ladrón y roba), Construcción de carreteras (2 caminos gratis), Año de abundancia (toma 2 recursos cualesquiera), Monopolio (todos te dan todo de un recurso), Punto de victoria. Puedes jugar una carta por turno, en cualquier momento de tu turno, pero no una comprada en ese turno.',
        '<b>Puntos:</b> poblado 1, ciudad 2, carta de punto de victoria 1. El primero con un camino de 5 o más tramos seguidos tiene la <b>Gran Ruta Comercial</b> (2 puntos); el primero en jugar 3 caballeros tiene el <b>Mayor Ejército</b> (2 puntos); quien lo supere se lo queda. Gana el primero en llegar a <b>10 puntos</b> en su propio turno.',
        '<b>Deshacer:</b> ¿te equivocaste? El botón ↶ Deshacer anula tu último poblado, camino, ciudad o cambio con la banca, hasta que tires, compres una carta, comercies con un jugador o termines el turno.',
      ] },
      ctl: { catan: [
        '<b>Teléfono:</b> toca <b>Tirar</b> y luego un botón de construcción: los puntos brillantes muestran dónde puedes construir; toca uno. <b>Comerciar</b> y <b>Cartas</b> abren sus paneles. Toca un hexágono para mover el ladrón. Pellizca para acercar y arrastra para mirar.',
        '<b>Computadora:</b> haz clic en los botones y los puntos brillantes. R tira, E termina el turno. Usa la rueda para acercar.',
        '<b>rabbit r1:</b> gira para recorrer los botones (y los puntos brillantes al construir) y pulsa el botón lateral.',
      ] },
      tut: { catan: [
        { t: 'Coloca tu primer poblado en una esquina brillante: las esquinas con buenos números producen más.', k: 'Haz clic en una esquina brillante para tu primer poblado.', r: 'Gira hasta una esquina y pulsa.' },
        { t: 'Ahora coloca un camino a su lado.', k: 'Haz clic en un borde brillante para tu camino.', r: 'Gira hasta un borde y pulsa.' },
        { t: 'Tira los dados para producir y luego construye. ¡El primero en llegar a 10 puntos gana!', k: 'Tira los dados (R) para producir y luego construye.', r: 'Pulsa para tirar los dados.' },
      ] },
      ctRes: { b: 'Ladrillo', l: 'Madera', w: 'Lana', g: 'Cereal', o: 'Mineral' },
      ctRoll: 'Tirar', ctEnd: 'Terminar turno', ctUndo: 'Deshacer', ctUndone: n => (n === 'Tú' || n === 'You') ? 'Lo deshaces' : `${n} lo deshace`, ctRoad: 'Camino', ctSet: 'Poblado', ctCity: 'Ciudad', ctDev: 'Comprar carta', ctCards: 'Cartas', ctTrade: 'Comerciar', ctCancel: 'Cancelar', ctClose: 'Cerrar', ctAccept: 'Aceptar', ctDecline: 'Rechazar', ctSend: 'Enviar oferta', ctBank: 'Banco', ctGive: 'Das', ctGet: 'Recibes', ctWith: 'Comerciar con', ctRate: k => `${k}:1`,
      ctSetupS: 'Coloca un poblado en una esquina brillante.', ctSetupR: 'Coloca un camino junto a tu poblado nuevo.', ctRollQ: 'Tira los dados.', ctMain: 'Comercia y construye, luego termina tu turno.', ctWait: n => `Turno de ${n}`, ctPickSpot: 'Toca un punto brillante para construir.', ctRobber: 'Mueve el ladrón: toca un hexágono.', ctSteal: 'Roba una carta a:', ctDiscard: k => `Tienes demasiadas cartas: descarta ${k}.`, ctDiscardOther: n => `${n} está descartando…`, ctFreeRoads: k => `Construcción de carreteras: coloca ${k} camino${k > 1 ? 's' : ''} gratis.`, ctPlenty: 'Año de abundancia: elige 2 recursos.', ctMono: 'Monopolio: elige un recurso.',
      ctDevK: { knight: 'Caballero', vp: 'Punto de victoria', road: 'Construcción de carreteras', plenty: 'Año de abundancia', mono: 'Monopolio' }, ctDevD: { knight: 'Mueve el ladrón y roba una carta.', vp: '1 punto, en secreto.', road: 'Construye 2 caminos gratis.', plenty: 'Toma 2 recursos cualesquiera del banco.', mono: 'Todos te dan todo de un recurso.' }, ctPlay: 'Jugar', ctNew: 'nueva: el próximo turno', ctNoCards: 'No tienes cartas de desarrollo.',
      ctRolled: (n, a, b) => `${n}: ${a} + ${b} = ${a + b}`, ctSeven: '¡Un 7! El ladrón se mueve', ctBuiltRoad: n => TU(n) ? 'Construyes un camino' : `${n} construye un camino`, ctBuiltSet: n => TU(n) ? 'Construyes un poblado' : `${n} construye un poblado`, ctBuiltCity: n => TU(n) ? 'Construyes una ciudad' : `${n} construye una ciudad`, ctBoughtDev: n => TU(n) ? 'Compras una carta de desarrollo' : `${n} compra una carta de desarrollo`,
      ctPlayed: (n, k) => TU(n) ? `Juegas ${k}` : `${n} juega ${k}`, ctStole: (a, b) => TU(a) ? `Robas una carta a ${b}` : TU(b) ? `${a} te roba una carta` : `${a} roba una carta a ${b}`, ctMonoGot: (n, k, r) => TU(n) ? `Recibes ${k} de ${r}` : `${n} recibe ${k} de ${r}`, ctTraded: (a, b) => `${a} comercia con ${b}`, ctBankTrade: n => TU(n) ? 'Comercias con el banco' : `${n} comercia con el banco`, ctNoDeal: n => TU(n) ? 'Rechazas el trato' : `${n} rechaza el trato`, ctOffer: (a, b) => `${a} ofrece un trato a ${b}`,
      ctLongest: n => TU(n) ? '¡Consigues la Gran Ruta Comercial!' : `¡${n} consigue la Gran Ruta Comercial!`, ctArmy: n => TU(n) ? '¡Consigues el Mayor Ejército!' : `¡${n} consigue el Mayor Ejército!`, ctVP: 'puntos', ctTurnS: 'Tu turno', ctSetupS2: 'Coloca un poblado', ctDiscardS: 'Descarta cartas', ctRobberS: 'Mueve el ladrón', ctTradeS: 'Una oferta', ctNothing: 'Nada',
    });
  })();

  /* ---------------- the island's geometry: 19 hexes, 54 corners, 72 edges, 9 harbors ---------------- */
  const SZ = 1, S3 = Math.sqrt(3);
  const HEX = []; for (let q = -2; q <= 2; q++) for (let r = Math.max(-2, -q - 2); r <= Math.min(2, -q + 2); r++) HEX.push({ q, r, x: SZ * S3 * (q + r / 2), z: SZ * 1.5 * r });
  const V = [], E2 = [], vKey = new Map();
  HEX.forEach((h, hi) => { h.v = []; for (let k = 0; k < 6; k++) { const a = Math.PI / 180 * (60 * k - 30), x = h.x + SZ * Math.cos(a), z = h.z + SZ * Math.sin(a), key = Math.round(x * 100) + ',' + Math.round(z * 100); let vi = vKey.get(key); if (vi == null) { vi = V.length; V.push({ x, z, hexes: [], nb: [], edges: [] }); vKey.set(key, vi); } V[vi].hexes.push(hi); h.v.push(vi); } });
  { const eKey = new Map(); HEX.forEach((h, hi) => { h.e = []; for (let k = 0; k < 6; k++) { const a = h.v[k], b = h.v[(k + 1) % 6], key = Math.min(a, b) + '-' + Math.max(a, b); let ei = eKey.get(key); if (ei == null) { ei = E2.length; E2.push({ v: [a, b], hexes: [] }); eKey.set(key, ei); V[a].nb.push(b); V[b].nb.push(a); V[a].edges.push(ei); V[b].edges.push(ei); } E2[ei].hexes.push(hi); h.e.push(ei); } }); }
  const HNB = HEX.map(h => HEX.map((o, j) => j).filter(j => { const o = HEX[j]; return o !== h && Math.hypot(o.x - h.x, o.z - h.z) < SZ * 2; }));
  /* harbors on 9 of the 30 coastal edges, spaced 3, 3, 4 around the coast like the printed frame */
  const COAST = E2.map((e, i) => i).filter(i => E2[i].hexes.length === 1).sort((a, b) => { const m = i => Math.atan2((V[E2[i].v[0]].z + V[E2[i].v[1]].z) / 2, (V[E2[i].v[0]].x + V[E2[i].v[1]].x) / 2); return m(a) - m(b); });
  const PORT_EDGES = [0, 3, 7, 10, 13, 17, 20, 23, 27].map(i => COAST[i]);
  const PIPS = { 2: 1, 3: 2, 4: 3, 5: 4, 6: 5, 8: 5, 9: 4, 10: 3, 11: 2, 12: 1 };
  const COST = { road: { b: 1, l: 1 }, set: { b: 1, l: 1, w: 1, g: 1 }, city: { o: 3, g: 2 }, dev: { o: 1, w: 1, g: 1 } };
  const PIECES = { road: 15, set: 5, city: 4 };

  /* ---------------- rules ---------------- */
  function rnd(s) { s.rng = (s.rng + 0x6D2B79F5) >>> 0; let t = s.rng; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  function shuffle(s, a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd(s) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  const total = h => RES.reduce((a, r) => a + (h[r] || 0), 0);
  const has = (h, c) => RES.every(r => (h[r] || 0) >= (c[r] || 0));
  const pay = (s, seat, c) => { for (const r of RES) { s.hands[seat][r] -= c[r] || 0; s.bank[r] += c[r] || 0; } };
  const vOwner = (s, v) => s.vs[v] ? s.vs[v].p : -1;
  function portsOf(s, seat) { const out = new Set(); PORT_EDGES.forEach((ei, k) => { if (E2[ei].v.some(v => vOwner(s, v) === seat)) out.add(s.ports[k]); }); return out; }
  function rateOf(s, seat, r) { const p = portsOf(s, seat); return p.has(r) ? 2 : p.has('3') ? 3 : 4; }
  const distOK = (s, v) => !s.vs[v] && V[v].nb.every(n => !s.vs[n]);
  function roadTouches(s, seat, v) { return V[v].edges.some(e => s.es[e] === seat); }
  function legalSets(s, seat, setup) { return V.map((_, i) => i).filter(v => distOK(s, v) && (setup || roadTouches(s, seat, v))); }
  function legalRoads(s, seat) {
    if (s.phase === 'setup') { const v = s.setup.lastV; return V[v].edges.filter(e => s.es[e] == null); }
    return E2.map((_, i) => i).filter(e => s.es[e] == null && E2[e].v.some(v => vOwner(s, v) === seat || (vOwner(s, v) < 0 && roadTouches(s, seat, v))));
  }
  const legalCities = (s, seat) => Object.keys(s.vs).map(Number).filter(v => s.vs[v].p === seat && !s.vs[v].city);
  const count = (s, seat, kind) => kind === 'road' ? Object.values(s.es).filter(p => p === seat).length : Object.values(s.vs).filter(x => x.p === seat && (kind === 'city' ? x.city : !x.city)).length;
  function longestOf(s, seat) {
    const mine = Object.keys(s.es).map(Number).filter(e => s.es[e] === seat); let best = 0;
    const blocked = v => vOwner(s, v) >= 0 && vOwner(s, v) !== seat;
    const dfs = (v, used, len) => { best = Math.max(best, len); if (len && blocked(v)) return; for (const e of V[v].edges) if (s.es[e] === seat && !used.has(e)) { used.add(e); const o = E2[e].v[0] === v ? E2[e].v[1] : E2[e].v[0]; dfs(o, used, len + 1); used.delete(e); } };
    const starts = new Set(); mine.forEach(e => E2[e].v.forEach(v => starts.add(v)));
    for (const v of starts) dfs(v, new Set(), 0);
    return best;
  }
  function updateLongest(s) {
    const lens = [...Array(s.n).keys()].map(p => longestOf(s, p)), best = Math.max(...lens), cur = s.longest; let holder;
    if (cur >= 0 && lens[cur] >= 5 && lens[cur] === best) holder = cur; /* the holder keeps it on a tie */
    else { const tops = lens.map((l, p) => l === best && best >= 5 ? p : -1).filter(p => p >= 0); holder = tops.length === 1 ? tops[0] : -1; /* a tie after a break: nobody holds it */ }
    if (holder !== cur) { s.longest = holder; if (holder >= 0) ev(s, { t: 'longest', seat: holder }); }
    s.roadLen = lens;
  }
  function vp(s, seat, hidden = true) {
    let v = 0; for (const k in s.vs) if (s.vs[k].p === seat) v += s.vs[k].city ? 2 : 1;
    if (s.longest === seat) v += 2; if (s.army === seat) v += 2;
    if (hidden) v += s.devs[seat].filter(d => d.k === 'vp').length;
    return v;
  }
  const ev = (s, o) => s.last.ev.push(o);
  function checkWin(s) { const p = s.turn; if (s.phase !== 'setup' && vp(s, p) >= 10) { s.res = { winners: [p], vp: [...Array(s.n).keys()].map(k => vp(s, k)) }; s.phase = 'over'; } }
  function produce(s, roll) {
    const due = {}; RES.forEach(r => { due[r] = Array(s.n).fill(0); });
    HEX.forEach((h, hi) => { const t = s.hexes[hi]; if (t.num !== roll || hi === s.robber || t.res === 'd') return; for (const v of h.v) { const o = s.vs[v]; if (o) due[t.res][o.p] += o.city ? 2 : 1; } });
    const got = [];
    for (const r of RES) { const need = due[r].reduce((a, b) => a + b, 0); if (!need) continue; const who = due[r].map((k, p) => k ? p : -1).filter(p => p >= 0);
      if (need > s.bank[r] && who.length > 1) { ev(s, { t: 'short', res: r }); continue; }
      for (const p of who) { const k = Math.min(due[r][p], s.bank[r]); s.bank[r] -= k; s.hands[p][r] += k; if (k) got.push({ p, r, k }); } }
    ev(s, { t: 'prod', roll, got });
  }
  function startRobber(s, fromKnight) { s.robberBy = s.turn; s.resume = fromKnight ? s.phase : 'main'; s.phase = 'robber'; }
  function afterRobber(s) { s.phase = s.resume || 'main'; s.resume = null; }
  function stealFrom(s, victim) { const cards = []; RES.forEach(r => { for (let i = 0; i < s.hands[victim][r]; i++) cards.push(r); }); if (!cards.length) return; const r = cards[Math.floor(rnd(s) * cards.length)]; s.hands[victim][r]--; s.hands[s.turn][r]++; ev(s, { t: 'steal', seat: s.turn, from: victim, res: r }); }
  const victims = (s, hi) => [...new Set(HEX[hi].v.map(v => vOwner(s, v)).filter(p => p >= 0 && p !== s.turn && total(s.hands[p]) > 0))];

  const rules = {
    init({ n = 4, first = 0, seed }) {
      const s = { n, rng: (seed == null ? Math.floor(Math.random() * 2e9) : seed) >>> 0, hexes: [], robber: 0, ports: [], vs: {}, es: {}, hands: [], devs: [], deck: [], bank: { b: 19, l: 19, w: 19, g: 19, o: 19 }, knights: Array(n).fill(0), longest: -1, army: -1, roadLen: Array(n).fill(0), turn: first % n, phase: 'setup', setup: null, dice: [0, 0], devPlayed: false, freeRoads: 0, discardQ: [], discardNeed: {}, trade: null, resume: null, last: { ev: [] }, res: null, mv: 0, turns: 0, tried: {} };
      const terr = shuffle(s, [...'llllwwwwggggbbbooo', 'd'].join('').split(''));
      let nums;
      for (let tries = 0; tries < 400; tries++) { nums = shuffle(s, [2, 3, 3, 4, 4, 5, 5, 6, 6, 8, 8, 9, 9, 10, 10, 11, 11, 12]); let k = 0; const assign = terr.map(t => t === 'd' ? 0 : nums[k++]); const ok = assign.every((nm, i) => !(nm === 6 || nm === 8) || HNB[i].every(j => assign[j] !== 6 && assign[j] !== 8)); if (ok) { s.hexes = terr.map((t, i) => ({ res: t, num: assign[i] })); break; } }
      s.robber = s.hexes.findIndex(h => h.res === 'd');
      s.ports = shuffle(s, ['3', '3', '3', '3', 'b', 'l', 'w', 'g', 'o']);
      for (let i = 0; i < n; i++) { s.hands.push({ b: 0, l: 0, w: 0, g: 0, o: 0 }); s.devs.push([]); }
      s.deck = shuffle(s, [...Array(14).fill('knight'), ...Array(5).fill('vp'), 'road', 'road', 'plenty', 'plenty', 'mono', 'mono']);
      const order = []; for (let i = 0; i < n; i++) order.push((s.turn + i) % n); for (let i = n - 1; i >= 0; i--) order.push((s.turn + i) % n);
      s.setup = { order, i: 0, step: 'S', lastV: -1 };
      return s;
    },
    turn(s) { if (s.res) return -1; if (s.phase === 'setup') return s.setup.order[s.setup.i]; if (s.phase === 'discard') return s.discardQ[0]; if (s.phase === 'trade') return s.trade.to; return s.turn; },
    legal(s) { const seat = rules.turn(s); if (seat < 0) return []; const m = ai(s, seat, 'normal', () => .5); if (!m) return []; delete m.wait; return [m]; },
    apply(s0, m, seat) {
      /* undo: take back your last placement (settlement, road, city) or bank trade, as long as nobody has moved since; dice, cards and robbery can't be taken back */
      if (m && m.t === 'undo') { const st = s0.undo || []; if (s0.res || !st.length || s0.undoSeat !== seat || !s0.last || s0.last.seat !== seat) return s0; const prev = GN.clone(st[st.length - 1]); prev.undo = st.slice(0, -1); prev.undoSeat = seat; prev.mv = s0.mv + 1; prev.last = { t: 'undo', seat, ev: [{ t: 'undo', seat }] }; return prev; }
      if (!m || s0.res || seat !== rules.turn(s0)) return s0;
      const s = GN.clone(s0); s.mv++; s.last = { t: m.t, seat, ev: [] };
      const me = seat === s.turn, main = s.phase === 'main' && me;
      const UNDOABLE = { setS: 1, setR: 1, build: 1, bank: 1 };
      const ok = (() => {
        switch (m.t) {
          case 'setS': { if (s.phase !== 'setup' || s.setup.step !== 'S' || !legalSets(s, seat, true).includes(m.v)) return false; s.vs[m.v] = { p: seat, city: false }; s.setup.lastV = m.v; s.setup.step = 'R'; ev(s, { t: 'build', k: 'set', seat, at: m.v });
            if (s.setup.i >= s.n) { const got = []; for (const hi of V[m.v].hexes) { const r = s.hexes[hi].res; if (r !== 'd' && s.bank[r] > 0) { s.hands[seat][r]++; s.bank[r]--; got.push({ p: seat, r, k: 1 }); } } ev(s, { t: 'prod', roll: 0, got }); }
            return true; }
          case 'setR': { if (s.phase !== 'setup' || s.setup.step !== 'R' || !legalRoads(s, seat).includes(m.e)) return false; s.es[m.e] = seat; ev(s, { t: 'build', k: 'road', seat, at: m.e }); s.setup.i++; s.setup.step = 'S';
            if (s.setup.i >= s.setup.order.length) { s.phase = 'roll'; s.setup = null; s.turn = s.turn % s.n; } else s.turn = s.setup.order[s.setup.i];
            return true; }
          case 'roll': { if (s.phase !== 'roll' || !me) return false; const a = 1 + Math.floor(rnd(s) * 6), b = 1 + Math.floor(rnd(s) * 6); s.dice = [a, b]; ev(s, { t: 'dice', d: [a, b], seat });
            if (a + b === 7) { s.discardQ = []; s.discardNeed = {}; for (let k = 0; k < s.n; k++) { const p = (s.turn + k) % s.n, t = total(s.hands[p]); if (t > 7) { s.discardQ.push(p); s.discardNeed[p] = Math.floor(t / 2); } } ev(s, { t: 'seven' }); if (s.discardQ.length) { s.phase = 'discard'; } else startRobber(s); }
            else { produce(s, a + b); s.phase = 'main'; }
            return true; }
          case 'discard': { if (s.phase !== 'discard' || s.discardQ[0] !== seat) return false; const c = m.cards || {}, k = RES.reduce((a, r) => a + (c[r] | 0), 0); if (k !== s.discardNeed[seat] || !RES.every(r => (c[r] | 0) >= 0 && (c[r] | 0) <= s.hands[seat][r])) return false;
            for (const r of RES) { s.hands[seat][r] -= c[r] | 0; s.bank[r] += c[r] | 0; } ev(s, { t: 'discard', seat, k }); s.discardQ.shift(); if (!s.discardQ.length) startRobber(s); return true; }
          case 'robber': { if (s.phase !== 'robber' || !me || m.h === s.robber || !(m.h >= 0 && m.h < HEX.length)) return false; s.robber = m.h; ev(s, { t: 'robber', seat, h: m.h }); const vic = victims(s, m.h);
            if (vic.length > 1) { if (!vic.includes(m.from)) return false; stealFrom(s, m.from); } else if (vic.length === 1) stealFrom(s, vic[0]);
            afterRobber(s); checkWin(s); return true; }
          case 'build': {
            const k = m.k; if (!(main || (k === 'road' && s.phase === 'roads' && me))) return false;
            const free = s.phase === 'roads' && k === 'road';
            if (!free && !has(s.hands[seat], COST[k])) return false;
            if (k === 'road') { if (count(s, seat, 'road') >= PIECES.road || !legalRoads(s, seat).includes(m.at)) return false; s.es[m.at] = seat; }
            else if (k === 'set') { if (count(s, seat, 'set') >= PIECES.set || !legalSets(s, seat, false).includes(m.at)) return false; s.vs[m.at] = { p: seat, city: false }; }
            else if (k === 'city') { if (count(s, seat, 'city') >= PIECES.city || !legalCities(s, seat).includes(m.at)) return false; s.vs[m.at].city = true; }
            else return false;
            if (!free) pay(s, seat, COST[k]); ev(s, { t: 'build', k, seat, at: m.at });
            if (free) { s.freeRoads--; if (s.freeRoads <= 0 || !legalRoads(s, seat).length || count(s, seat, 'road') >= PIECES.road) { s.phase = s.resume || 'main'; s.resume = null; s.freeRoads = 0; } }
            if (k !== 'city') updateLongest(s); checkWin(s); return true;
          }
          case 'buyDev': { if (!main || !s.deck.length || !has(s.hands[seat], COST.dev)) return false; pay(s, seat, COST.dev); const k = s.deck.pop(); s.devs[seat].push({ k, fresh: true }); ev(s, { t: 'buyDev', seat }); checkWin(s); return true; }
          case 'play': {
            if (!me || s.devPlayed || !(s.phase === 'main' || s.phase === 'roll')) return false; const i = s.devs[seat].findIndex(d => d.k === m.k && !d.fresh && d.k !== 'vp'); if (i < 0) return false;
            s.devs[seat].splice(i, 1); s.devPlayed = true; ev(s, { t: 'play', seat, k: m.k });
            if (m.k === 'knight') { s.knights[seat]++; if (s.army !== seat && s.knights[seat] >= 3 && (s.army < 0 || s.knights[seat] > s.knights[s.army])) { s.army = seat; ev(s, { t: 'army', seat }); } startRobber(s, true); }
            else if (m.k === 'road') { s.resume = s.phase; s.phase = 'roads'; s.freeRoads = 2; if (!legalRoads(s, seat).length || count(s, seat, 'road') >= PIECES.road) { s.phase = s.resume; s.freeRoads = 0; } }
            else if (m.k === 'plenty') { const a = m.a, b = m.b; if (!RES.includes(a) || !RES.includes(b)) return false; for (const r of [a, b]) if (s.bank[r] > 0) { s.bank[r]--; s.hands[seat][r]++; } }
            else if (m.k === 'mono') { const r = m.a; if (!RES.includes(r)) return false; let got = 0; for (let p = 0; p < s.n; p++) if (p !== seat) { got += s.hands[p][r]; s.hands[seat][r] += s.hands[p][r]; s.hands[p][r] = 0; } ev(s, { t: 'mono', seat, res: r, k: got }); }
            checkWin(s); return true;
          }
          case 'bank': { if (!main || !RES.includes(m.give) || !RES.includes(m.get) || m.give === m.get) return false; const rate = rateOf(s, seat, m.give); if (s.hands[seat][m.give] < rate || s.bank[m.get] < 1) return false; s.hands[seat][m.give] -= rate; s.bank[m.give] += rate; s.hands[seat][m.get]++; s.bank[m.get]--; ev(s, { t: 'bank', seat, give: m.give, get: m.get, rate }); return true; }
          case 'offer': { if (!main || m.to === seat || !(m.to >= 0 && m.to < s.n)) return false; const g = m.give || {}, w = m.get || {}; if (!RES.some(r => g[r] | 0) || !RES.some(r => w[r] | 0) || !has(s.hands[seat], g) || !has(s.hands[m.to], w)) return false; s.trade = { from: seat, to: m.to, give: g, get: w }; s.phase = 'trade'; s.tried[(m.key || '')] = 1; ev(s, { t: 'offer', seat, to: m.to }); return true; }
          case 'accept': { const tr = s.trade; if (s.phase !== 'trade' || tr.to !== seat) return false; s.phase = 'main'; s.trade = null; if (!has(s.hands[tr.from], tr.give) || !has(s.hands[tr.to], tr.get)) return true; for (const r of RES) { const a = tr.give[r] | 0, b = tr.get[r] | 0; s.hands[tr.from][r] += b - a; s.hands[tr.to][r] += a - b; } ev(s, { t: 'traded', a: tr.from, b: tr.to }); return true; }
          case 'decline': { if (s.phase !== 'trade' || s.trade.to !== seat) return false; s.phase = 'main'; s.trade = null; ev(s, { t: 'nodeal', seat }); return true; }
          case 'end': { if (!main) return false; s.devs[seat].forEach(d => { d.fresh = false; }); s.turn = (s.turn + 1) % s.n; s.phase = 'roll'; s.devPlayed = false; s.turns++; s.tried = {}; return true; }
        }
        return false;
      })();
      if (!ok) return s0;
      if (UNDOABLE[m.t] && !s.res) { const snap = GN.clone(s0); delete snap.undo; delete snap.undoSeat; s.undo = (s0.undoSeat === seat ? (s0.undo || []).slice(-4) : []).concat([snap]); s.undoSeat = seat; } else { s.undo = []; s.undoSeat = null; }
      return s;
    },
    result: s => s.res,
  };

  /* ---------------- computer players ---------------- */
  const vScore = (s, v, seat) => { let sc = 0; const seen = new Set(); for (const hi of V[v].hexes) { const h = s.hexes[hi]; if (h.res === 'd') continue; sc += PIPS[h.num] * (hi === s.robber ? .4 : 1); if (!seen.has(h.res)) { sc += 1.2; seen.add(h.res); } } PORT_EDGES.forEach((ei, k) => { if (E2[ei].v.includes(v)) sc += s.ports[k] === '3' ? 1.2 : 1.6; }); if (seat != null) { const mine = new Set(); for (const k in s.vs) if (s.vs[k].p === seat) V[+k].hexes.forEach(hi => mine.add(s.hexes[hi].res)); for (const hi of V[v].hexes) if (!mine.has(s.hexes[hi].res)) sc += .8; } return sc; };
  function bestRoad(s, seat) {
    const roads = legalRoads(s, seat); if (!roads.length) return null;
    const targets = legalSets(s, seat, true).filter(v => true).map(v => ({ v, sc: vScore(s, v, seat) })).sort((a, b) => b.sc - a.sc).slice(0, 12);
    const distFrom = start => { const d = new Map([[start, 0]]), q = [start]; while (q.length) { const v = q.shift(); if (d.get(v) >= 4) continue; if (vOwner(s, v) >= 0 && vOwner(s, v) !== seat && v !== start) continue; for (const n of V[v].nb) if (!d.has(n)) { d.set(n, d.get(v) + 1); q.push(n); } } return d; };
    let best = null, bv = -1e9;
    for (const e of roads) { const far = E2[e].v.find(v => !(vOwner(s, v) === seat || roadTouches(s, seat, v))) ?? E2[e].v[1], d = distFrom(far); let val = 0; for (const t of targets) if (d.has(t.v)) val = Math.max(val, t.sc / (1 + d.get(t.v))); val += Math.random() * .01; if (val > bv) { bv = val; best = e; } }
    return best;
  }
  function need(s, seat) { /* what this player is saving for, in order */ const out = []; if (legalCities(s, seat).length && count(s, seat, 'city') < 4) out.push('city'); if (legalSets(s, seat, false).length && count(s, seat, 'set') < 5) out.push('set'); if (count(s, seat, 'road') < 15) out.push('road'); out.push('dev'); return out; }
  function ai(s, seat, level, rand = Math.random) {
    if (s.res || seat !== rules.turn(s)) return null;
    const wait = 500 + rand() * 450, H = s.hands[seat];
    if (s.phase === 'setup') { if (s.setup.step === 'S') { const c = legalSets(s, seat, true).map(v => ({ v, sc: vScore(s, v, seat) + rand() * (level === 'easy' ? 6 : level === 'normal' ? 1.5 : .3) })).sort((a, b) => b.sc - a.sc); return { t: 'setS', v: c[0].v, wait }; } return { t: 'setR', e: bestRoad(s, seat) ?? legalRoads(s, seat)[0], wait }; }
    if (s.phase === 'discard') { const k = s.discardNeed[seat], c = {}, h = Object.assign({}, H); for (let i = 0; i < k; i++) { const r = RES.slice().sort((a, b) => h[b] - h[a])[0]; c[r] = (c[r] || 0) + 1; h[r]--; } return { t: 'discard', cards: c, wait }; }
    if (s.phase === 'trade') { const tr = s.trade, gain = RES.reduce((a, r) => a + (tr.give[r] | 0), 0), lose = RES.reduce((a, r) => a + (tr.get[r] | 0), 0); const lead = vp(s, tr.from, false) >= 8; const wantsIt = RES.some(r => (tr.give[r] | 0) && H[r] === 0); const ok = !lead && (gain > lose || (gain === lose && wantsIt && level !== 'hard') || (gain >= lose && level === 'easy')); return { t: ok ? 'accept' : 'decline', wait: wait + 400 }; }
    if (seat !== s.turn) return null;
    if (s.phase === 'robber') {
      const leader = [...Array(s.n).keys()].filter(p => p !== seat).sort((a, b) => vp(s, b, false) - vp(s, a, false))[0];
      let best = -1, bv = -1e9; HEX.forEach((h, hi) => { if (hi === s.robber) return; const t = s.hexes[hi]; if (t.res === 'd') return; let v = 0; for (const vi of h.v) { const o = s.vs[vi]; if (!o) continue; const w = (o.city ? 2 : 1) * PIPS[t.num]; v += o.p === seat ? -w * 2 : o.p === leader ? w * 1.5 : w; } v += rand() * (level === 'easy' ? 6 : .5); if (v > bv) { bv = v; best = hi; } });
      const vic = victims(s, best); return { t: 'robber', h: best, from: vic.sort((a, b) => vp(s, b, false) - vp(s, a, false))[0], wait };
    }
    if (s.phase === 'roads') { const e = bestRoad(s, seat); return e != null ? { t: 'build', k: 'road', at: e, wait } : null; }
    const canPlay = k => !s.devPlayed && s.devs[seat].some(d => d.k === k && !d.fresh);
    const robbedMe = HEX[s.robber].v.some(v => vOwner(s, v) === seat);
    if (s.phase === 'roll') { if (canPlay('knight') && (robbedMe || (level === 'hard' && s.knights[seat] >= 2 && s.army !== seat))) return { t: 'play', k: 'knight', wait }; return { t: 'roll', wait }; }
    if (s.phase !== 'main') return null;
    /* build what we can, best first */
    if (has(H, COST.city) && legalCities(s, seat).length && count(s, seat, 'city') < 4) { const v = legalCities(s, seat).sort((a, b) => vScore(s, b) - vScore(s, a))[0]; return { t: 'build', k: 'city', at: v, wait }; }
    if (has(H, COST.set) && count(s, seat, 'set') < 5) { const c = legalSets(s, seat, false); if (c.length) return { t: 'build', k: 'set', at: c.sort((a, b) => vScore(s, b, seat) - vScore(s, a, seat))[0], wait }; }
    const setSpots = legalSets(s, seat, false).length;
    if (has(H, COST.road) && count(s, seat, 'road') < 15 && (!setSpots || (level !== 'easy' && (s.roadLen[seat] >= 4 && s.longest !== seat)) || rand() < .25)) { const e = bestRoad(s, seat); if (e != null) return { t: 'build', k: 'road', at: e, wait }; }
    if (canPlay('road') && !setSpots) return { t: 'play', k: 'road', wait };
    if (canPlay('knight') && level !== 'easy' && (robbedMe || (s.knights[seat] >= 2 && s.army !== seat))) return { t: 'play', k: 'knight', wait };
    if (canPlay('plenty')) { const goal = need(s, seat)[0], c = COST[goal] || COST.dev, miss = RES.filter(r => (c[r] || 0) > H[r]); const a = miss[0] || 'o', b = miss[1] || miss[0] || 'g'; return { t: 'play', k: 'plenty', a, b, wait }; }
    if (canPlay('mono') && level !== 'easy') { const r = RES.slice().sort((a, b) => [...Array(s.n).keys()].reduce((x, p) => x + (p !== seat ? s.hands[p][b] : 0), 0) - [...Array(s.n).keys()].reduce((x, p) => x + (p !== seat ? s.hands[p][a] : 0), 0))[0]; if ([...Array(s.n).keys()].reduce((x, p) => x + (p !== seat ? s.hands[p][r] : 0), 0) >= 3) return { t: 'play', k: 'mono', a: r, wait }; }
    if (has(H, COST.dev) && s.deck.length && level !== 'easy' && (!legalCities(s, seat).length || H.o > 3)) return { t: 'buyDev', wait };
    /* trade with the bank toward the next thing to build */
    for (const goal of need(s, seat)) { const c = COST[goal], miss = RES.filter(r => (c[r] || 0) > H[r]); if (miss.length !== 1 || (c[miss[0]] || 0) - H[miss[0]] !== 1) continue; for (const r of RES) { const spare = H[r] - (c[r] || 0); if (spare >= rateOf(s, seat, r) && s.bank[miss[0]] > 0) return { t: 'bank', give: r, get: miss[0], wait }; } }
    /* offer another player one-for-one for the single missing card */
    if (level !== 'easy') for (const goal of need(s, seat).slice(0, 2)) { const c = COST[goal], miss = RES.filter(r => (c[r] || 0) > H[r]); if (miss.length !== 1) continue; const give = RES.filter(r => H[r] - (c[r] || 0) >= 2).sort((a, b) => H[b] - H[a])[0]; if (!give) continue; const to = [...Array(s.n).keys()].find(p => p !== seat && s.hands[p][miss[0]] > 0 && vp(s, p, false) < 8); const key = seat + goal + miss[0] + give + to; if (to == null || (s.tried || {})[key]) continue; return { t: 'offer', to, give: { [give]: 1 }, get: { [miss[0]]: 1 }, key, wait }; }
    if (canPlay('knight') && level === 'hard') return { t: 'play', k: 'knight', wait };
    return { t: 'end', wait };
  }
  /* ---------------- 3D: the island on a sea, with trees, sheep, wheat, clay, mountains ---------------- */
  const SEATC = ['#d9312b', '#2b6fd6', '#f1f1ec', '#f08a1e'];
  const TERR = { l: ['#2f6b2c', '#1f4a1e'], w: ['#8fd35a', '#5fa83a'], g: ['#e8c552', '#c99a2a'], b: ['#c86a3c', '#8e4424'], o: ['#8a8f96', '#5d6268'], d: ['#e6cf94', '#c9ad6a'] };
  const esc = x => String(x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const EMOJI = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
  function terrTex(t) {
    return E.tex.canvas('ctt2' + t, 512, 512, (x, w, h) => {
      const [a, b] = TERR[t], g = x.createRadialGradient(w / 2, h / 2, 20, w / 2, h / 2, w * .72); g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle = g; x.fillRect(0, 0, w, h);
      let seed = t.charCodeAt(0) * 31; const R = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
      /* soft mottling everywhere so no tile looks flat */
      for (let i = 0; i < 90; i++) { const px = R() * w, py = R() * h, r = 20 + R() * 60, gg = x.createRadialGradient(px, py, 0, px, py, r); gg.addColorStop(0, R() < .5 ? 'rgba(255,255,230,.10)' : 'rgba(0,20,0,.10)'); gg.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gg; x.fillRect(px - r, py - r, r * 2, r * 2); }
      if (t === 'w') { for (let i = 0; i < 1400; i++) { const px = R() * w, py = R() * h; x.strokeStyle = R() < .5 ? 'rgba(40,110,30,.45)' : 'rgba(200,240,140,.35)'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(px, py); x.lineTo(px + (R() - .5) * 5, py - 6 - R() * 8); x.stroke(); } for (let i = 0; i < 40; i++) { x.fillStyle = ['#fff6a0', '#ffffff', '#f7b6d2'][i % 3]; x.beginPath(); x.arc(R() * w, R() * h, 2.5, 0, 7); x.fill(); } }
      else if (t === 'g') { for (let y = 10; y < h; y += 18) { x.strokeStyle = 'rgba(150,100,20,.5)'; x.lineWidth = 4; x.beginPath(); x.moveTo(0, y); for (let px = 0; px <= w; px += 16) x.lineTo(px, y + Math.sin(px * .05 + y) * 3); x.stroke(); x.strokeStyle = 'rgba(255,240,160,.4)'; x.lineWidth = 2; x.beginPath(); x.moveTo(0, y - 5); for (let px = 0; px <= w; px += 16) x.lineTo(px, y - 5 + Math.sin(px * .05 + y) * 3); x.stroke(); } }
      else if (t === 'b') { for (let i = 0; i < 90; i++) { x.strokeStyle = R() < .5 ? 'rgba(90,30,10,.35)' : 'rgba(240,170,120,.25)'; x.lineWidth = 2 + R() * 2; x.beginPath(); x.arc(R() * w, R() * h, 10 + R() * 34, 0, Math.PI * (1 + R())); x.stroke(); } }
      else if (t === 'o') { for (let i = 0; i < 900; i++) { x.fillStyle = R() < .5 ? 'rgba(40,40,48,.35)' : 'rgba(225,228,235,.25)'; x.beginPath(); x.arc(R() * w, R() * h, 1 + R() * 6, 0, 7); x.fill(); } for (let i = 0; i < 30; i++) { x.strokeStyle = 'rgba(30,30,35,.3)'; x.lineWidth = 2; x.beginPath(); const px = R() * w, py = R() * h; x.moveTo(px, py); x.lineTo(px + (R() - .5) * 60, py + (R() - .5) * 60); x.stroke(); } }
      else if (t === 'l') { for (let i = 0; i < 700; i++) { x.fillStyle = R() < .5 ? 'rgba(10,40,10,.35)' : 'rgba(110,170,80,.22)'; x.beginPath(); x.arc(R() * w, R() * h, 2 + R() * 9, 0, 7); x.fill(); } }
      else { for (let y = 10; y < h; y += 26) { x.strokeStyle = 'rgba(160,120,60,.35)'; x.lineWidth = 4; x.beginPath(); x.moveTo(0, y); x.bezierCurveTo(w * .3, y - 14, w * .6, y + 14, w, y - 6); x.stroke(); x.strokeStyle = 'rgba(255,245,215,.35)'; x.lineWidth = 2; x.beginPath(); x.moveTo(0, y - 6); x.bezierCurveTo(w * .3, y - 20, w * .6, y + 8, w, y - 12); x.stroke(); } }
    }, true);
  }
  function tokenTex(num) {
    return E.tex.canvas('ctn2' + num, 256, 256, (x, w) => {
      const g = x.createRadialGradient(w * .42, w * .38, 10, w / 2, w / 2, w / 2); g.addColorStop(0, '#fffdf4'); g.addColorStop(1, '#e6d6b2'); x.fillStyle = g; x.beginPath(); x.arc(w / 2, w / 2, w / 2 - 2, 0, 7); x.fill();
      x.strokeStyle = '#a88f5e'; x.lineWidth = 6; x.beginPath(); x.arc(w / 2, w / 2, w / 2 - 12, 0, 7); x.stroke(); x.strokeStyle = 'rgba(168,143,94,.45)'; x.lineWidth = 2; x.beginPath(); x.arc(w / 2, w / 2, w / 2 - 22, 0, 7); x.stroke();
      const red = num === 6 || num === 8; x.fillStyle = red ? '#c41e1a' : '#2a2016'; x.font = `700 ${num >= 10 ? 112 : 128}px Georgia, "Times New Roman", serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(num), w / 2, w * .45);
      const k = PIPS[num]; for (let i = 0; i < k; i++) { x.beginPath(); x.arc(w / 2 + (i - (k - 1) / 2) * 22, w * .78, 8, 0, 7); x.fill(); }
    }, true);
  }
  const iconTex = (txt, sub) => E.tex.canvas('cti' + txt + sub, 128, 128, (x, w) => { x.fillStyle = 'rgba(255,250,235,.95)'; x.beginPath(); x.arc(w / 2, w / 2, w / 2 - 4, 0, 7); x.fill(); x.lineWidth = 5; x.strokeStyle = '#6b4a2a'; x.stroke(); x.textAlign = 'center'; x.textBaseline = 'middle'; if (txt) { x.font = `48px ${EMOJI}`; x.fillText(txt, w / 2, w * .4); } x.fillStyle = '#3a2612'; x.font = `800 ${txt ? 30 : 44}px Fredoka, sans-serif`; x.fillText(sub, w / 2, txt ? w * .76 : w / 2); }, true);
  let hexGeoC = null; const MAT = {}; const mm = (k, c, o) => MAT[k] || (MAT[k] = E.mat.plastic(c, Object.assign({ roughness: .8, clearcoat: 0, envMapIntensity: .6 }, o || {})));
  const GEO = {}; const gg = (k, f) => GEO[k] || (GEO[k] = f());
  function hexShapeGeo(sz, depth, bevel) { const sh = new T.Shape(); for (let i = 0; i < 6; i++) { const a = Math.PI / 180 * (60 * i - 30), X = Math.cos(a) * sz, Y = Math.sin(a) * sz; i ? sh.lineTo(X, Y) : sh.moveTo(X, Y); } sh.closePath(); const g = new T.ExtrudeGeometry(sh, { depth, bevelEnabled: !!bevel, bevelSize: bevel || 0, bevelThickness: bevel || 0, bevelSegments: 2, curveSegments: 1 }); g.rotateX(-Math.PI / 2); return g; }
  /* ---- organic shapes: smooth value noise to roughen rock and foliage so nothing looks like a plain primitive ---- */
  const hsh = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
  function noise3(x, y, z) { const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), xf = x - xi, yf = y - yi, zf = z - zi, f = t => t * t * (3 - 2 * t), u = f(xf), v = f(yf), w = f(zf);
    const L = (a, b, t) => a + (b - a) * t, c = (i, j, k) => hsh(xi + i, yi + j, zi + k);
    return L(L(L(c(0, 0, 0), c(1, 0, 0), u), L(c(0, 1, 0), c(1, 1, 0), u), v), L(L(c(0, 0, 1), c(1, 0, 1), u), L(c(0, 1, 1), c(1, 1, 1), u), v), w); }
  const fbm = (x, y, z) => noise3(x, y, z) * .6 + noise3(x * 2.1, y * 2.1, z * 2.1) * .3 + noise3(x * 4.3, y * 4.3, z * 4.3) * .1;
  /* push each vertex out along its direction from the centre by noise; welded first so the surface doesn't tear */
  function roughen(geo, amt, freq, seed = 0, yScale = 1) { geo = weld(geo); const p = geo.attributes.position, v = new T.Vector3();
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = fbm(v.x * freq + seed, v.y * freq * yScale + seed * .7, v.z * freq - seed) - .5, len = v.length() || 1; v.multiplyScalar(1 + n * amt / len * 2); p.setXYZ(i, v.x, v.y, v.z); }
    geo.computeVertexNormals(); return geo; }
  function weld(geo) { /* merge vertices that share a position, so displacement keeps the mesh closed */
    const g = geo.index ? geo.toNonIndexed() : geo.clone(), p = g.attributes.position, map = new Map(), pos = [], idx = [];
    for (let i = 0; i < p.count; i++) { const k = `${p.getX(i).toFixed(4)},${p.getY(i).toFixed(4)},${p.getZ(i).toFixed(4)}`; let j = map.get(k); if (j == null) { j = pos.length / 3; map.set(k, j); pos.push(p.getX(i), p.getY(i), p.getZ(i)); } idx.push(j); }
    const out = new T.BufferGeometry(); out.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); out.setIndex(idx); return out; }
  const vcol = (geo, f) => { const p = geo.attributes.position, c = new Float32Array(p.count * 3), col = new T.Color(); for (let i = 0; i < p.count; i++) { f(p.getX(i), p.getY(i), p.getZ(i), col); col.convertSRGBToLinear(); c[i * 3] = col.r; c[i * 3 + 1] = col.g; c[i * 3 + 2] = col.b; } geo.setAttribute('color', new T.BufferAttribute(c, 3)); return geo; };
  const VC = k => MAT['vc' + k] || (MAT['vc' + k] = new T.MeshStandardMaterial({ vertexColors: true, roughness: k === 'rock' ? .92 : .8, flatShading: false }));
  /* a pine: tapered trunk and five soft, slightly drooping tiers of needles, each tier roughened and tinted darker underneath */
  function conifer(P, x, z, s, R) {
    const key = 'pine' + Math.floor(R() * 3);
    const geo = gg(key, () => { const parts = [];
      const tr = new T.CylinderGeometry(.014, .026, .14, 8); tr.translate(0, .07, 0); parts.push(vcol(tr.toNonIndexed(), (x, y, z, c) => c.set(0x5a3a22)));
      for (let k = 0; k < 5; k++) { const r = .13 - k * .022, h = .12 - k * .012, y = .08 + k * .062; const cone = new T.ConeGeometry(r, h, 14, 2, true); cone.translate(0, y + h / 2, 0);
        const rg = roughen(cone, .012, 30, k * 3.1 + key.length, 1); const g2 = rg.toNonIndexed(); vcol(g2, (px, py, pz, c) => { const t = (py - y) / h; c.setRGB(.09 + t * .1 + hsh(px, py, pz) * .03, .26 + t * .2, .12 + t * .06); }); parts.push(g2);
        const und = new T.CircleGeometry(r * .95, 14); und.rotateX(Math.PI / 2); und.translate(0, y + .004, 0); parts.push(vcol(und.toNonIndexed(), (a, b, c2, c) => c.setRGB(.05, .16, .07))); }
      const top = new T.ConeGeometry(.03, .07, 10); top.translate(0, .08 + 5 * .062 + .02, 0); parts.push(vcol(top.toNonIndexed(), (a, b, c2, c) => c.setRGB(.2, .46, .2)));
      return mergeGeos(parts); });
    const m = new T.Mesh(geo, VC('leaf')); m.position.set(x, 0, z); m.scale.setScalar(s * .85); m.rotation.y = R() * 6; P.add(m);
  }
  /* a broadleaf tree: forked trunk carrying a cluster of lumpy, sun-lit crowns */
  function broadleaf(P, x, z, s, R) {
    const key = 'oak' + Math.floor(R() * 3);
    const geo = gg(key, () => { const parts = [], sd = key.length * 1.7;
      const tr = new T.CylinderGeometry(.016, .03, .17, 8); tr.translate(0, .085, 0); parts.push(vcol(tr.toNonIndexed(), (a, b, c2, c) => c.set(0x5c3d24)));
      for (const [bx, by, bz, br] of [[0, .22, 0, .1], [.06, .19, .03, .075], [-.055, .2, -.03, .075], [.01, .27, -.04, .07], [-.02, .18, .06, .065]]) {
        const sp = roughen(new T.IcosahedronGeometry(br, 3), br * .28, 9 / br * .1, bx * 40 + by * 10 + sd); sp.translate(bx, by, bz); const g2 = sp.toNonIndexed();
        vcol(g2, (px, py, pz, c) => { const lit = Math.max(0, Math.min(1, (py - by + br) / (2 * br))); c.setRGB(.16 + lit * .16 + hsh(px, py, pz) * .03, .34 + lit * .22, .12 + lit * .06); }); parts.push(g2); }
      return mergeGeos(parts); });
    const m = new T.Mesh(geo, VC('leaf')); m.position.set(x, 0, z); m.scale.setScalar(s * .85); m.rotation.y = R() * 6; P.add(m);
  }
  function mergeGeos(list) { let n = 0; list.forEach(g => { if (g.index) g = g.toNonIndexed(); n += g.attributes.position.count; }); const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3); let k = 0;
    list.forEach(g => { if (g.index) g = g.toNonIndexed(); if (!g.attributes.normal) g.computeVertexNormals(); const c = g.attributes.position.count; pos.set(g.attributes.position.array, k * 3); nor.set(g.attributes.normal.array, k * 3); if (g.attributes.color) col.set(g.attributes.color.array, k * 3); else col.fill(1, k * 3, (k + c) * 3); k += c; });
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('normal', new T.BufferAttribute(nor, 3)); geo.setAttribute('color', new T.BufferAttribute(col, 3)); return geo; }
  function sheep(P, x, z, r) { const sg = new T.Group(), wool = mm('wool', 0xf6f4ec, { roughness: 1 }), dark = mm('dark', 0x2a2522);
    const body = new T.Mesh(gg('sbody', () => roughen(new T.IcosahedronGeometry(.062, 3), .012, 60, 4)), wool); body.scale.set(1.4, 1, 1.05); body.position.y = .085; sg.add(body);
    const head = new T.Mesh(gg('shead', () => { const g2 = new T.SphereGeometry(.026, 12, 10); g2.scale(1.35, 1, 1); return g2; }), dark); head.position.set(.1, .1, 0); head.rotation.z = -.4; sg.add(head);
    for (const ez of [-.022, .022]) { const e = new T.Mesh(gg('sear', () => { const g2 = new T.SphereGeometry(.011, 8, 6); g2.scale(1.6, .5, .9); return g2; }), dark); e.position.set(.09, .115, ez); sg.add(e); }
    const tuft = new T.Mesh(gg('stuft', () => roughen(new T.IcosahedronGeometry(.022, 2), .005, 90, 7)), wool); tuft.position.set(.088, .125, 0); sg.add(tuft);
    for (const [lx, lz] of [[-.05, -.028], [-.05, .028], [.05, -.028], [.05, .028]]) { const l = new T.Mesh(gg('sl', () => new T.CylinderGeometry(.008, .007, .055, 6)), dark); l.position.set(lx, .028, lz); sg.add(l); }
    sg.position.set(x, 0, z); sg.rotation.y = r; P.add(sg); return sg; }
  /* a farmhouse: whitewashed walls with timber frame, a steep tiled roof with overhang, door, windows and chimney */
  function cottage(P, x, z, rot) {
    const g = new T.Group(), wallM = MAT.fhWall || (MAT.fhWall = new T.MeshStandardMaterial({ map: E.tex.canvas('ctwall', 128, 64, (c, w, h) => { c.fillStyle = '#efe6d2'; c.fillRect(0, 0, w, h); c.fillStyle = '#5a3a22'; c.fillRect(0, 0, w, 5); c.fillRect(0, h - 5, w, 5); for (const xx of [0, 30, 62, 94, 123]) c.fillRect(xx, 0, 5, h); c.strokeStyle = '#5a3a22'; c.lineWidth = 4; c.beginPath(); c.moveTo(5, h - 5); c.lineTo(30, 5); c.moveTo(98, 5); c.lineTo(123, h - 5); c.stroke(); c.fillStyle = '#3a5f8a'; c.fillRect(40, 18, 14, 14); c.fillRect(70, 18, 14, 14); c.fillStyle = '#4a2a16'; c.fillRect(56, 30, 12, 29); }, true), roughness: .85 }));
    const roofM = MAT.fhRoof || (MAT.fhRoof = new T.MeshStandardMaterial({ map: E.tex.canvas('ctroof', 128, 128, (c, w, h) => { c.fillStyle = '#9a3b24'; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 12) { c.fillStyle = 'rgba(60,15,5,.45)'; c.fillRect(0, y, w, 2); for (let xx = (y / 12 % 2) * 8; xx < w; xx += 16) c.fillRect(xx, y, 2, 12); } }, true), roughness: .7 }));
    const w = new T.Mesh(gg('fhw', () => new T.BoxGeometry(.2, .1, .13)), wallM); w.position.y = .05; g.add(w);
    const roof = new T.Mesh(gg('fhr', () => { const sh = new T.Shape(); sh.moveTo(-.085, 0); sh.lineTo(.085, 0); sh.lineTo(0, .085); sh.closePath(); const gr = new T.ExtrudeGeometry(sh, { depth: .24, bevelEnabled: false }); gr.translate(0, 0, -.12); gr.rotateY(Math.PI / 2); return gr; }), roofM); roof.position.y = .1; g.add(roof);
    const gable = new T.Mesh(gg('fhg', () => { const sh = new T.Shape(); sh.moveTo(-.065, 0); sh.lineTo(.065, 0); sh.lineTo(0, .065); sh.closePath(); const gr = new T.ExtrudeGeometry(sh, { depth: .2, bevelEnabled: false }); gr.translate(0, 0, -.1); gr.rotateY(Math.PI / 2); return gr; }), mm('fhgable', 0xe6dcc6)); gable.position.y = .1; g.add(gable);
    const ch = new T.Mesh(gg('fhc', () => new T.BoxGeometry(.03, .08, .03)), mm('stoneC', 0x8a8178)); ch.position.set(.05, .17, .03); g.add(ch);
    g.scale.setScalar(1.35); g.position.set(x, 0, z); g.rotation.y = rot; P.add(g); P.userData.smoke2 = [x + .05, .3, z + .03];
  }
  /* a round hay bale with its spiral face and wrapped body */
  function haybale(P, x, z, rot) { const m = new T.Mesh(gg('bale', () => new T.CylinderGeometry(.045, .045, .07, 20)), MAT.bale || (MAT.bale = [new T.MeshStandardMaterial({ map: E.tex.canvas('ctbale', 128, 64, (c, w, h) => { c.fillStyle = '#d8b25a'; c.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { c.strokeStyle = `rgba(${120 + Math.random() * 80},${90 + Math.random() * 60},30,.6)`; c.lineWidth = 1; const yy = Math.random() * h; c.beginPath(); c.moveTo(Math.random() * w, yy); c.lineTo(Math.random() * w, yy + (Math.random() - .5) * 6); c.stroke(); } }, true), roughness: .95 }), ...[0, 1].map(() => new T.MeshStandardMaterial({ map: E.tex.canvas('ctbaleE', 64, 64, (c, w) => { c.fillStyle = '#d6ae55'; c.fillRect(0, 0, w, w); c.strokeStyle = 'rgba(120,85,25,.75)'; c.lineWidth = 2; c.beginPath(); for (let t = 0; t < 40; t += .1) { const r = t * .75; c.lineTo(w / 2 + Math.cos(t) * r, w / 2 + Math.sin(t) * r); } c.stroke(); }, true), roughness: .95 }))]));
    m.rotation.set(Math.PI / 2, 0, rot); m.position.set(x, .045, z); P.add(m); }
  /* a crop row of ripe wheat: a soft golden ridge topped with a fringe of ears */
  function wheatRow(P, x0, z0, ang, len) { const m = new T.Mesh(gg('wrow' + len.toFixed(2), () => { const parts = []; const ridge = T.CapsuleGeometry ? new T.CapsuleGeometry(.03, len, 4, 10) : new T.CylinderGeometry(.03, .03, len, 10); ridge.rotateZ(Math.PI / 2); ridge.scale(1, 1.25, 1); ridge.translate(0, .035, 0);
      parts.push(vcol(roughen(ridge, .006, 50, len * 9).toNonIndexed(), (x, y, z, c) => { const t = y / .07; c.setRGB(.72 + t * .2, .55 + t * .2, .18 + t * .06); }));
      for (let k = 0; k < Math.round(len / .022); k++) { const ear = new T.ConeGeometry(.007, .04, 5); ear.translate(-len / 2 + k * .022 + hsh(k, len, 1) * .01, .085 + hsh(k, 2, len) * .01, (hsh(len, k, 3) - .5) * .03); parts.push(vcol(ear.toNonIndexed(), (a, b, c2, c) => c.setRGB(.93, .78, .36))); }
      return mergeGeos(parts); }), VC('wheat')); m.position.set(x0, 0, z0); m.rotation.y = ang; P.add(m); }
  /* a craggy mountain: noise-sculpted rock with strata, scree at the foot and snow that settles on the upper slopes */
  function peak(P, x, z, h, r, seed) {
    const geo = gg('peak' + seed, () => { const c = new T.ConeGeometry(1, 1, 24, 10); c.translate(0, .5, 0); const g2 = weld(c), p = g2.attributes.position, v = new T.Vector3();
      for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const t = v.y, ang = Math.atan2(v.z, v.x), rr = Math.hypot(v.x, v.z); const n = fbm(Math.cos(ang) * 2 + seed, t * 3, Math.sin(ang) * 2 - seed), n2 = fbm(v.x * 6 + seed, t * 8, v.z * 6);
        const k = rr * (.75 + n * .55 + n2 * .2); v.x = Math.cos(ang) * k; v.z = Math.sin(ang) * k; v.y = t * (.92 + n2 * .16) + (t > .97 ? -.02 : 0); p.setXYZ(i, v.x, v.y, v.z); }
      g2.computeVertexNormals(); const out = g2.toNonIndexed(); const nrm = out.attributes.normal;
      vcol(out, (px, py, pz, c) => c.setRGB(0, 0, 0)); const col = out.attributes.color;
      for (let i = 0; i < out.attributes.position.count; i++) { const py = out.attributes.position.getY(i), up = nrm.getY(i), px = out.attributes.position.getX(i), pz = out.attributes.position.getZ(i); const strata = Math.sin(py * 38 + fbm(px * 5, py, pz * 5) * 4) * .5 + .5, snow = py > .7 - fbm(px * 4, 0, pz * 4) * .16 && up > .3;
        const cc = new T.Color(); if (snow) cc.setRGB(.93, .95, .98); else { const g0 = .4 + strata * .1 + hsh(px, py, pz) * .05 - (1 - up) * .1; cc.setRGB(g0 + .03, g0 + .01, g0 - .02); } cc.convertSRGBToLinear(); col.setXYZ(i, cc.r, cc.g, cc.b); }
      return out; });
    const m = new T.Mesh(geo, VC('rock')); m.scale.set(r, h, r * (.85 + seed % 3 * .1)); m.position.set(x, 0, z); m.rotation.y = seed; P.add(m);
  }
  /* fold a tile's many little props into one mesh per material, so the island draws fast on phones */
  function mergeProps(P) {
    P.updateMatrixWorld(true); const inv = new T.Matrix4().copy(P.matrixWorld).invert(), buckets = new Map();
    P.traverse(o => { if (!o.isMesh) return; const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv, o.matrixWorld)); (buckets.get(o.material) || buckets.set(o.material, []).get(o.material)).push(g); });
    const merged = new Map(); for (const [mat, list] of buckets) { if (mat.vertexColors) { const geo = mergeGeos(list); const m = new T.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; merged.set(mat, m); } }
    const out = new T.Group(); out.position.copy(P.position); out.userData = P.userData;
    for (const [, m] of merged) out.add(m);
    for (const [mat, list] of buckets) { if (merged.has(mat)) continue; let n = 0; list.forEach(g => { n += g.attributes.position.count; }); const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3); let k = 0; list.forEach(g => { pos.set(g.attributes.position.array, k * 3); if (!g.attributes.normal) g.computeVertexNormals(); nor.set(g.attributes.normal.array, k * 3); k += g.attributes.position.count; g.dispose(); }); const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('normal', new T.BufferAttribute(nor, 3)); const m = new T.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; out.add(m); }
    return out;
  }
  function tile(t, idx = 0) {
    if (!hexGeoC) hexGeoC = hexShapeGeo(SZ * .97, .16, .03);
    let seed = 1234 + idx * 977 + t.charCodeAt(0) * 13; const R = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    const g = new T.Group(), side = new T.Mesh(hexGeoC, mm('side' + t, new T.Color(TERR[t][1]).getHex())); g.add(side);
    const top = new T.Mesh(gg('htop', () => new T.CircleGeometry(SZ * .97, 6)), new T.MeshStandardMaterial({ map: terrTex(t), roughness: .9 })); top.rotation.x = -Math.PI / 2; top.rotation.z = Math.PI / 6; top.position.y = .191; g.add(top);
    const P = new T.Group(); P.position.y = .19; g.add(P);
    /* scatter points on the hex that keep clear of the number token in the centre */
    const spot = (rMin = .46, rMax = .74) => { const a = R() * Math.PI * 2, r = rMin + Math.sqrt(R()) * (rMax - rMin); return [Math.cos(a) * r, Math.sin(a) * r]; };
    if (t === 'l') { /* a thick wood of pines with a few broadleaf trees, thinning towards the clearing round the token */
      const pts = []; for (let k = 0; k < 40 && pts.length < 17; k++) { const [x, z] = spot(.44, .8); if (pts.every(([a, b]) => Math.hypot(a - x, b - z) > .14)) pts.push([x, z]); }
      pts.sort((a, b) => a[1] - b[1]).forEach(([x, z]) => (R() < .72 ? conifer : broadleaf)(P, x, z, .85 + R() * .45, R));
      for (let k = 0; k < 5; k++) { const [x, z] = spot(.45, .78), b = new T.Mesh(gg('shrub', () => roughen(new T.IcosahedronGeometry(.035, 2), .01, 40, 2)), mm('shrub', 0x2f6a2c, { roughness: .9 })); b.scale.y = .7; b.position.set(x, .015, z); P.add(b); }
    }
    else if (t === 'w') { /* open pasture: a grazing flock, a fenced corner, a shade tree and wild flowers */
      const pts = []; for (let k = 0; k < 30 && pts.length < 5; k++) { const [x, z] = spot(.45, .72); if (pts.every(([a, b]) => Math.hypot(a - x, b - z) > .16)) pts.push([x, z]); } pts.forEach(([x, z]) => sheep(P, x, z, R() * 6));
      const post = mm('post', 0x7a5634, { roughness: .9 }); for (let k = 0; k < 7; k++) { const a = -.6 + k * .2, x = Math.cos(a) * .8, z = Math.sin(a) * .8; const pp = new T.Mesh(gg('fp', () => new T.CylinderGeometry(.01, .012, .085, 6)), post); pp.position.set(x, .042, z); P.add(pp); if (k) { const a0 = a - .2, x0 = Math.cos(a0) * .8, z0 = Math.sin(a0) * .8; for (const y of [.035, .068]) { const rl = new T.Mesh(gg('fr', () => new T.BoxGeometry(1, .01, .008)), post); rl.scale.x = Math.hypot(x - x0, z - z0); rl.position.set((x + x0) / 2, y, (z + z0) / 2); rl.rotation.y = -Math.atan2(z - z0, x - x0); P.add(rl); } } }
      const [bx, bz] = spot(.56, .66); broadleaf(P, bx, bz, 1.15, R);
      for (let k = 0; k < 14; k++) { const [x, z] = spot(.44, .8), f = new T.Mesh(gg('flower', () => new T.SphereGeometry(.009, 6, 4)), mm('fl' + k % 3, [0xfff2a0, 0xffffff, 0xf2a6c8][k % 3])); f.position.set(x, .01, z); P.add(f); }
    }
    else if (t === 'g') { /* fields: ridged rows of ripe wheat above and below the token, a timber-framed farmhouse and round bales */
      for (const zr of [-.7, -.6, -.5, .5, .6, .7]) { const half = Math.sqrt(Math.max(0, .78 * .78 - zr * zr)) - .06; if (half > .08) wheatRow(P, 0, zr, 0, half * 2); }
      cottage(P, .56, -.02, Math.PI / 2 + (R() - .5) * .3);
      haybale(P, -.55, .12, .3); haybale(P, -.6, -.06, -.2); haybale(P, -.5, -.18, .9);
    }
    else if (t === 'b') { /* hills of red clay with a brick kiln and stacked bricks */
      const clay = mm('clay', 0xb4532c, { roughness: .9 }), brick = mm('brick', 0x9e3a1e, { roughness: .75 });
      for (let k = 0; k < 4; k++) { const [x, z] = spot(.5, .72), m = new T.Mesh(gg('mound' + k % 2, () => { const g2 = roughen(new T.SphereGeometry(.17, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), .025, 14, k); return g2; }), clay); m.scale.set(1 + R() * .3, .45 + R() * .35, 1); m.position.set(x, -.005, z); P.add(m); }
      const [kx, kz] = spot(.55, .62), kiln = new T.Group(); const kb = new T.Mesh(gg('kb', () => roughen(new T.CylinderGeometry(.08, .1, .12, 16, 3), .006, 40, 5)), mm('kiln', 0x7a3a22)); kb.position.y = .06; kiln.add(kb); const kd = new T.Mesh(gg('kd', () => new T.SphereGeometry(.08, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2)), mm('kiln', 0x7a3a22)); kd.position.y = .12; kiln.add(kd); const kc = new T.Mesh(gg('kc', () => new T.CylinderGeometry(.022, .026, .1, 10)), mm('kilnC', 0x5a2a18)); kc.position.set(0, .22, 0); kiln.add(kc); const door = new T.Mesh(gg('kdoor', () => new T.CircleGeometry(.03, 12, 0, Math.PI)), mm('dark', 0x2a2522)); door.position.set(0, .03, .099); kiln.add(door); kiln.position.set(kx, 0, kz); kiln.rotation.y = Math.atan2(kx, kz); P.add(kiln); P.userData.smoke = [kx, .29, kz];
      const [sx, sz] = spot(.5, .6); for (let k = 0; k < 12; k++) { const m = new T.Mesh(gg('bk', () => E.roundedBox(.06, .028, .03, .006, .002, 2)), brick); m.position.set(sx + (k % 3 - 1) * .064, Math.floor(k / 3) * .03, sz + (Math.floor(k / 3) % 2) * .01); P.add(m); }
    }
    else if (t === 'o') { /* mountains: a ring of sculpted, snow-capped crags with scree */
      for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2 + R() * .45, r = .58 + R() * .1; peak(P, Math.cos(a) * r, Math.sin(a) * r, .34 + R() * .28, .2 + R() * .07, k + Math.floor(R() * 3) * 5); }
      for (let k = 0; k < 7; k++) { const [x, z] = spot(.45, .6), b = new T.Mesh(gg('scree' + k % 3, () => roughen(new T.IcosahedronGeometry(.03, 1), .01, 30, k)), mm('scree', 0x6c6f76, { roughness: .95 })); b.position.set(x, .015, z); b.scale.setScalar(.7 + R() * .8); P.add(b); }
    }
    else { /* desert: wind-shaped dunes, saguaro cacti and weathered rocks */
      const sand = mm('sand', 0xdcc07e, { roughness: .95 }), cac = mm('cactus', 0x3f7f3a, { roughness: .7 }), stone = mm('stoneD', 0xa8916b, { roughness: .95 });
      for (let k = 0; k < 3; k++) { const [x, z] = spot(.5, .7), m = new T.Mesh(gg('dune' + k, () => roughen(new T.SphereGeometry(.25, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2), .02, 8, k)), sand); m.scale.set(1.3, .28 + R() * .12, .8); m.position.set(x, -.01, z); m.rotation.y = R() * 3; P.add(m); }
      for (let k = 0; k < 3; k++) { const [x, z] = spot(.5, .72), s2 = .8 + R() * .5, cg = new T.Group(); const trunk = new T.Mesh(gg('sag', () => T.CapsuleGeometry ? new T.CapsuleGeometry(.024, .2, 6, 12) : new T.CylinderGeometry(.024, .024, .24, 12)), cac); trunk.position.y = .12; cg.add(trunk);
        for (const sd of [1, -1]) { const el = new T.Mesh(gg('sagE', () => T.CapsuleGeometry ? new T.CapsuleGeometry(.016, .05, 4, 10) : new T.CylinderGeometry(.016, .016, .07, 10)), cac); el.rotation.z = Math.PI / 2; el.position.set(sd * .04, .1 + (sd > 0 ? .02 : 0), 0); cg.add(el); const up = new T.Mesh(gg('sagU', () => T.CapsuleGeometry ? new T.CapsuleGeometry(.016, .07, 4, 10) : new T.CylinderGeometry(.016, .016, .09, 10)), cac); up.position.set(sd * .07, .15 + (sd > 0 ? .02 : 0), 0); cg.add(up); }
        cg.position.set(x, 0, z); cg.scale.setScalar(s2); cg.rotation.y = R() * 3; P.add(cg); }
      for (let k = 0; k < 4; k++) { const [x, z] = spot(.45, .75), b = new T.Mesh(gg('drock' + k % 2, () => roughen(new T.IcosahedronGeometry(.04, 1), .012, 25, k + 9)), stone); b.position.set(x, .02, z); b.scale.set(1 + R(), .6 + R() * .4, 1); P.add(b); }
    }
    g.remove(P); const MP = mergeProps(P); g.add(MP);
    E.markShadows(g, {}); return g;
  }
  function houseMesh(col, city) {
    const g = new T.Group(), m = E.mat.plastic(new T.Color(col).getHex(), { roughness: .4, clearcoat: .4 });
    const roofGeo = (w, d, h) => { const geo = new T.BufferGeometry(), hw = w / 2, hd = d / 2; geo.setAttribute('position', new T.Float32BufferAttribute([-hw, 0, -hd, hw, 0, -hd, hw, 0, hd, -hw, 0, hd, -hw, h, 0, hw, h, 0], 3)); geo.setIndex([0, 4, 5, 0, 5, 1, 3, 2, 5, 3, 5, 4, 0, 3, 4, 1, 5, 2]); geo.computeVertexNormals(); return geo; };
    if (!city) { const b = new T.Mesh(new T.BoxGeometry(.22, .15, .18), m); b.position.y = .075; g.add(b); const r = new T.Mesh(roofGeo(.25, .21, .12), m); r.position.y = .15; g.add(r); const ch = new T.Mesh(new T.BoxGeometry(.04, .08, .04), m); ch.position.set(.06, .21, .04); g.add(ch); }
    else { const b = new T.Mesh(new T.BoxGeometry(.34, .16, .2), m); b.position.y = .08; g.add(b); const t2 = new T.Mesh(new T.BoxGeometry(.16, .3, .2), m); t2.position.set(-.09, .15, 0); g.add(t2); const r = new T.Mesh(roofGeo(.18, .22, .12), m); r.position.set(-.09, .3, 0); g.add(r); const r2 = new T.Mesh(roofGeo(.2, .2, .08), m); r2.position.set(.08, .16, 0); r2.rotation.y = Math.PI / 2; g.add(r2);
      /* a little steeple with a gold tip */
      const sp = new T.Mesh(new T.ConeGeometry(.04, .12, 6), m); sp.position.set(-.09, .45, 0); g.add(sp); const tip = new T.Mesh(new T.SphereGeometry(.018, 8, 6), E.mat.plastic(0xffcf3a, { metalness: .6, roughness: .3 })); tip.position.set(-.09, .52, 0); g.add(tip); }
    /* dark windows */
    const win = E.mat.plastic(0x1c1c22, { roughness: .3 }); const wins = city ? [[-.09, .2, .101], [-.09, .08, .101], [.06, .07, .101], [.13, .07, .101]] : [[-.05, .08, .091], [.05, .08, .091]];
    for (const [x, y, z] of wins) for (const sz of [1, -1]) { const w = new T.Mesh(new T.PlaneGeometry(.035, .045), win); w.position.set(x, y, z * sz); if (sz < 0) w.rotation.y = Math.PI; g.add(w); }
    g.traverse(o => { if (o.isMesh && o.geometry.type !== 'PlaneGeometry') { const e = new T.LineSegments(new T.EdgesGeometry(o.geometry, 30), new T.LineBasicMaterial({ color: 0x000000, transparent: true, opacity: .3 })); o.add(e); } });
    E.markShadows(g, {}); return g;
  }
  function roadMesh(col) { const m = new T.Mesh(E.roundedBox(.58, .09, .11, .03, .01, 2), E.mat.plastic(new T.Color(col).getHex(), { roughness: .4, clearcoat: .4 })); m.castShadow = true; return m; }
  function robberMesh() { const g = new T.Group(), mat = E.mat.plastic(0x2e2e34, { roughness: .45, clearcoat: .6 }); const pts = [[0, 0], [.13, 0], [.14, .03], [.1, .06], [.085, .2], [.11, .27], [.1, .31], [.06, .34], [0, .34]].map(([x, y]) => new T.Vector2(x, y)); g.add(new T.Mesh(new T.LatheGeometry(pts, 28), mat)); const head = new T.Mesh(new T.SphereGeometry(.085, 20, 14), mat); head.position.y = .41; g.add(head); const hood = new T.Mesh(new T.ConeGeometry(.07, .1, 20), mat); hood.position.y = .5; g.add(hood); E.markShadows(g, {}); return g; }
  /* a sailing ship: a curved clinker hull with sheer and a pointed bow, deck rails, a stern cabin, two masts with billowing canvas and a pennant */
  function boatMesh(col) {
    const g = new T.Group();
    const hullG = gg('shiphull', () => { const geo = new T.SphereGeometry(1, 32, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2); const p = geo.attributes.position, v = new T.Vector3();
      for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const bow = Math.max(0, v.x); v.z *= 1 - bow * bow * .85; v.y = v.y * (1 - bow * .25); p.setXYZ(i, v.x * .34, v.y * .1, v.z * .1); }
      geo.computeVertexNormals(); return geo; });
    const hullM = MAT.shipHull || (MAT.shipHull = new T.MeshStandardMaterial({ map: E.tex.canvas('cthull', 256, 64, (c, w, h) => { c.fillStyle = '#5a3418'; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 8) { c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(0, y, w, 1.5); c.fillStyle = 'rgba(255,220,170,.08)'; c.fillRect(0, y + 2, w, 2); } c.fillStyle = '#2a1608'; c.fillRect(0, 0, w, 6); c.fillStyle = '#d8c79a'; c.fillRect(0, 6, w, 3); }, true), roughness: .65 }));
    hullM.side = T.DoubleSide; const hull = new T.Mesh(hullG, hullM); hull.position.y = .055; g.add(hull);
    const deck = new T.Mesh(gg('shipdeck', () => { const sh = new T.Shape(); for (let k = 0; k <= 32; k++) { const a = k / 32 * Math.PI * 2, x = Math.cos(a), bow = Math.max(0, x); const px = x * .335, pz = Math.sin(a) * .098 * (1 - bow * bow * .85); k ? sh.lineTo(px, pz) : sh.moveTo(px, pz); } const geo = new T.ShapeGeometry(sh, 32); geo.rotateX(Math.PI / 2); return geo; }), mm('shipdeckM', 0xb8925e)); deck.position.y = .047; deck.scale.set(.95, 1, .86); g.add(deck);
    const rail = new T.Mesh(gg('shiprail', () => { const pts = []; for (let k = 0; k <= 48; k++) { const a = k / 48 * Math.PI * 2, x = Math.cos(a), bow = Math.max(0, x); pts.push(new T.Vector3(x * .33, 0, Math.sin(a) * .095 * (1 - bow * bow * .85))); } return new T.TubeGeometry(new T.CatmullRomCurve3(pts, true), 64, .006, 5, true); }), mm('shiprailM', 0x3a2210)); rail.position.y = .06; g.add(rail);
    const cabin = new T.Mesh(gg('shipcab', () => E.roundedBox(.1, .045, .13, .01, .004, 2)), mm('shipcabM', 0x7a4a26)); cabin.position.set(-.2, .047, 0); g.add(cabin);
    const mastM = mm('shipmast', 0x4a2c14);
    const sailM = MAT.sail || (MAT.sail = new T.MeshStandardMaterial({ color: 0xf6efdc, roughness: .85, side: T.DoubleSide }));
    const sailG = (w, h, key) => gg(key, () => { const geo = new T.PlaneGeometry(w, h, 8, 8), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) / (w / 2), y = p.getY(i) / (h / 2); p.setZ(i, (1 - x * x) * (1 - y * y * .4) * w * .22); p.setX(i, p.getX(i) * (1 - (y + 1) * .08)); } geo.computeVertexNormals(); return geo; });
    for (const [mx, mh, sw, sh2] of [[.06, .48, .2, .15], [-.1, .4, .17, .13]]) {
      const mast = new T.Mesh(gg('mast' + mh, () => new T.CylinderGeometry(.006, .009, mh, 8)), mastM); mast.position.set(mx, .056 + mh / 2, 0); g.add(mast);
      for (const [yy, sc] of [[.15, 1], [.15 + sh2 + .02, .78]]) { const yard = new T.Mesh(gg('yard' + sw, () => new T.CylinderGeometry(.004, .004, sw * 1.08, 6)), mastM); yard.rotation.x = Math.PI / 2; yard.position.set(mx, .056 + yy + sh2 * sc, 0); yard.scale.y = sc; g.add(yard);
        const sail = new T.Mesh(sailG(sw, sh2, 'sail' + sw + sh2), sailM); sail.rotation.y = Math.PI / 2; sail.position.set(mx + .004, .056 + yy + sh2 * sc / 2, 0); sail.scale.set(sc, sc, 1); g.add(sail); }
      const flag = new T.Mesh(gg('pennant', () => { const geo = new T.PlaneGeometry(.09, .025, 6, 1), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) + .045; p.setY(i, p.getY(i) * (1 - x / .09 * .8)); p.setZ(i, Math.sin(x * 50) * .006); } geo.translate(.045, 0, 0); return geo; }), new T.MeshStandardMaterial({ color: new T.Color(col), side: T.DoubleSide, roughness: .7 })); flag.position.set(mx, .056 + mh - .01, 0); flag.rotation.y = Math.PI; g.add(flag);
    }
    const bowsprit = new T.Mesh(gg('bowsprit', () => new T.CylinderGeometry(.004, .006, .14, 6)), mastM); bowsprit.rotation.z = -Math.PI / 2 + .35; bowsprit.position.set(.38, .09, 0); g.add(bowsprit);
    const jib = new T.Mesh(gg('jib', () => { const sh = new T.Shape(); sh.moveTo(0, 0); sh.lineTo(.17, -.02); sh.lineTo(0, .3); sh.closePath(); return new T.ShapeGeometry(sh); }), sailM); jib.position.set(.07, .14, 0); jib.rotation.y = 0; g.add(jib);
    E.markShadows(g, {}); return g;
  }
  /* a lighthouse on a rocky islet: white tower with red bands, gallery rail, glowing lantern and a red cap */
  function lighthouseMesh() {
    const g = new T.Group();
    const rock = new T.Mesh(gg('lhrock', () => { const g2 = roughen(new T.SphereGeometry(.3, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2), .06, 6, 11); g2.scale(1, .45, .85); return g2; }), mm('lhrockM', 0x6e6a64, { roughness: .95 })); g.add(rock);
    const towerM = MAT.lhTower || (MAT.lhTower = new T.MeshStandardMaterial({ map: E.tex.canvas('ctlh', 64, 128, (c, w, h) => { c.fillStyle = '#f4f2ec'; c.fillRect(0, 0, w, h); c.fillStyle = '#c8302a'; c.fillRect(0, 20, w, 22); c.fillRect(0, 72, w, 22); c.fillStyle = '#2a2a30'; c.fillRect(26, 50, 10, 14); c.fillRect(26, 102, 10, 14); }, true), roughness: .55 }));
    const tower = new T.Mesh(gg('lhtower', () => new T.CylinderGeometry(.045, .07, .5, 24)), towerM); tower.position.y = .37; g.add(tower);
    const gal = new T.Mesh(gg('lhgal', () => new T.CylinderGeometry(.07, .07, .02, 24)), mm('lhdark', 0x2a2a30)); gal.position.y = .63; g.add(gal);
    const railM = mm('lhdark', 0x2a2a30); for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2, r2 = new T.Mesh(gg('lhbal', () => new T.CylinderGeometry(.003, .003, .04, 4)), railM); r2.position.set(Math.cos(a) * .066, .66, Math.sin(a) * .066); g.add(r2); }
    const ring = new T.Mesh(gg('lhring', () => new T.TorusGeometry(.066, .003, 4, 24)), railM); ring.rotation.x = Math.PI / 2; ring.position.y = .68; g.add(ring);
    const lamp = new T.Mesh(gg('lhlamp', () => new T.CylinderGeometry(.04, .04, .07, 16)), new T.MeshStandardMaterial({ color: 0xfff4c8, emissive: 0xffd36a, emissiveIntensity: 1.2, roughness: .2 })); lamp.position.y = .675; g.add(lamp);
    const cap = new T.Mesh(gg('lhcap', () => new T.ConeGeometry(.055, .07, 16)), mm('lhcapM', 0xc8302a)); cap.position.y = .745; g.add(cap);
    const ball = new T.Mesh(gg('lhball', () => new T.SphereGeometry(.012, 8, 6)), railM); ball.position.y = .785; g.add(ball);
    E.markShadows(g, {}); return g;
  }
  const eMid = e => { const [a, b] = E2[e].v; return { x: (V[a].x + V[b].x) / 2, z: (V[a].z + V[b].z) / 2, ang: Math.atan2(V[b].z - V[a].z, V[b].x - V[a].x) }; };

  class View extends GN.BaseView {
    build() {
      const r1 = document.documentElement.classList.contains('r1');
      const st = this.stage = new E.Stage({ elev: r1 ? 70 : 62, size: r1 ? [8.8, .6, 7.8] : [9.6, .6, 9], target: [0, 0, r1 ? 0 : .1], margin: .02, maxZoom: 3.4, shadowSize: 8, key: 2, keyPos: [-4, 12, 6] });
      const wood = E.mat.wood(E.tex.wood('ctw', '#6a4426', '#3a2212', '#8a5a34', 17), 0xffffff, { roughness: .45, clearcoat: .4 });
      const tbl = new T.Mesh(new T.CylinderGeometry(6.9, 6.9, .3, 6), wood); tbl.rotation.y = Math.PI / 6; tbl.position.y = -.17; tbl.receiveShadow = true; st.root.add(tbl);
      this.waterTex = E.tex.canvas('ctsea2', 1024, 1024, (x, w) => { const bg = x.createLinearGradient(0, 0, w, w); bg.addColorStop(0, '#1a6aa6'); bg.addColorStop(.5, '#1f7cbc'); bg.addColorStop(1, '#1a6aa6'); x.fillStyle = bg; x.fillRect(0, 0, w, w); let seed = 5; const R = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
        /* soft caustic blotches, then curling wave strokes; drawn wrapped so the texture tiles seamlessly */
        const wrap = f => { for (const dx of [-w, 0, w]) for (const dy of [-w, 0, w]) { x.save(); x.translate(dx, dy); f(); x.restore(); } };
        for (let i = 0; i < 70; i++) { const px = R() * w, py = R() * w, r = 30 + R() * 70; wrap(() => { const g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, R() < .5 ? 'rgba(120,200,240,.16)' : 'rgba(10,40,90,.16)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(px - r, py - r, r * 2, r * 2); }); }
        for (let i = 0; i < 520; i++) { const px = R() * w, py = R() * w, l = 14 + R() * 26, o = .08 + R() * .2; wrap(() => { x.strokeStyle = `rgba(255,255,255,${o})`; x.lineWidth = 2.5; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + l / 2, py - l / 4, px + l, py); x.stroke(); }); } }, true);
      this.waterTex.wrapS = this.waterTex.wrapT = T.RepeatWrapping; this.waterTex.repeat.set(2.4, 2.4); this.waterTex.anisotropy = 4;
      const sea = new T.Mesh(new T.CylinderGeometry(6.35, 6.35, .12, 6), new T.MeshPhysicalMaterial({ map: this.waterTex, roughness: .18, clearcoat: 1, clearcoatRoughness: .1 })); sea.rotation.y = Math.PI / 6; sea.position.y = -.06; sea.receiveShadow = true; st.root.add(sea);
      st.onUpdate(() => { this.waterTex.offset.x = (E.time * .00002) % 1; this.waterTex.offset.y = (E.time * .000013) % 1; if (this.foam) this.foam.material.opacity = .5 + Math.sin(E.time * .0018) * .18; if (this.boats) this.boats.forEach((b, i) => { const a = b.userData.a0 + Math.sin(E.time * .00015 + i * 3) * .025, r = b.userData.r; b.position.set(Math.cos(a) * r, .075 + Math.sin(E.time * .002 + i) * .01, Math.sin(a) * r); if (b.userData.blob) { b.userData.blob.position.set(b.position.x, .012, b.position.z); b.userData.blob.rotation.z = b.rotation.y; } b.rotation.y = -a - Math.PI / 2 + Math.sin(E.time * .0004 + i) * .15; b.rotation.z = Math.sin(E.time * .0016 + i * 2) * .035; b.rotation.x = Math.sin(E.time * .0013 + i) * .03; }); if (this.smoke) this.smoke.forEach(p => { p.userData.t = (p.userData.t + .004) % 1; const t = p.userData.t; p.position.set(p.userData.x + t * .06, p.userData.y + t * .45, p.userData.z); p.scale.setScalar(.06 + t * .16); p.material.opacity = Math.sin(t * Math.PI) * .45; }); });
      /* two sailing ships riding at anchor off the coast */
      this.lighthouse = lighthouseMesh(); this.lighthouse.visible = false; st.root.add(this.lighthouse);
      this.boats = ['#d9312b', '#2b6fd6'].map((c, i) => { const b = boatMesh(c); b.traverse(o => { o.castShadow = false; o.receiveShadow = false; }); /* a soft painted shadow on the water instead of a real one, which shimmered at the edge of the shadow map */ const bl = GN.blob(.9, .32, .35, .012); bl.renderOrder = 3; st.root.add(bl); b.userData = { a0: i * 3, r: 5.05, blob: bl }; b.scale.setScalar(1.15); b.visible = false; bl.visible = false; st.root.add(b); return b; });
      this.tiles = []; this.tokens = []; this.pieces = new Map(); this.ghosts = []; this.mode = null; this.cur = -1; this.pan = null;
      this.ghostM = new T.MeshBasicMaterial({ color: 0x9dffc8, transparent: true, opacity: .7, depthWrite: false, toneMapped: false });
      st.onUpdate(() => { this.ghostM.opacity = .45 + Math.sin(E.time * .007) * .25; });
      this.hit = new T.Mesh(new T.PlaneGeometry(30, 30), new T.MeshBasicMaterial({ visible: false })); this.hit.rotation.x = -Math.PI / 2; this.hit.position.y = .2; st.root.add(this.hit);
      this.robber = robberMesh(); st.root.add(this.robber);
      this.dice = [GN.dieMesh(), GN.dieMesh()]; this.dice.forEach((d, i) => { d.position.set(4.1 + i * .5, 0, 3.4); d.rotation.y = i * .6; st.add(d); });
      return st;
    }
    me() { const m = this.ctx.mySeat(); return m == null ? -1 : m; }
    buildIsland(s) {
      this.tiles.forEach(t => this.stage.root.remove(t)); this.tokens.forEach(t => this.stage.root.remove(t)); this.tiles = []; this.tokens = [];
      (this.beach || []).forEach(b => this.stage.root.remove(b)); this.beach = []; (this.smoke || []).forEach(p => this.stage.root.remove(p)); this.smoke = [];
      /* a sandy shore and a ring of surf that follow the island's own coastline */
      const sandG = gg('beachG', () => hexShapeGeo(SZ * 1.12, .05, .02)), surfG = gg('surfG', () => { const c = new T.CircleGeometry(SZ * 1.28, 6); c.rotateX(-Math.PI / 2); c.rotateY(Math.PI / 6); return c; }), lagG = gg('lagG', () => { const c = new T.CircleGeometry(SZ * 1.6, 6); c.rotateX(-Math.PI / 2); c.rotateY(Math.PI / 6); return c; });
      const sandM = new T.MeshStandardMaterial({ map: E.tex.canvas('ctsand', 256, 256, (x, w) => { x.fillStyle = '#e8d29a'; x.fillRect(0, 0, w, w); let sd = 3; const R = () => { sd = (sd * 9301 + 49297) % 233280; return sd / 233280; }; for (let i = 0; i < 1500; i++) { x.fillStyle = R() < .5 ? 'rgba(170,130,70,.25)' : 'rgba(255,250,230,.35)'; x.fillRect(R() * w, R() * w, 2, 2); } }, true), roughness: .95 });
      this.foam = this.foam || new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .55, depthWrite: false })); const lagM = this.lagM || (this.lagM = new T.MeshBasicMaterial({ color: 0x5fd3d0, transparent: true, opacity: .45, depthWrite: false }));
      HEX.forEach(h => { const b = new T.Mesh(sandG, sandM); b.position.set(h.x, -.02, h.z); b.receiveShadow = true; this.stage.root.add(b); this.beach.push(b); const l = new T.Mesh(lagG, lagM); l.position.set(h.x, .002, h.z); l.renderOrder = 1; this.stage.root.add(l); this.beach.push(l); const f = new T.Mesh(surfG, this.foam.material); f.position.set(h.x, .006, h.z); f.renderOrder = 2; this.stage.root.add(f); this.beach.push(f); });
      HEX.forEach((h, i) => { const t = tile(s.hexes[i].res, i); t.position.set(h.x, 0, h.z); t.rotation.y = (i * 7 % 6) * Math.PI / 3; this.stage.root.add(t); this.tiles.push(t);
        const P = t.children[2]; for (const sk of ['smoke', 'smoke2']) if (P && P.userData && P.userData[sk]) { const [sx, sy, sz] = P.userData[sk], q = new T.Vector3(sx, sy, sz).applyAxisAngle(new T.Vector3(0, 1, 0), t.rotation.y); for (let k = 0; k < 4; k++) { const p = new T.Sprite(new T.SpriteMaterial({ map: this.puffTex || (this.puffTex = E.tex.canvas('ctpuff', 64, 64, (c, w) => { const gr = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); gr.addColorStop(0, 'rgba(235,235,235,1)'); gr.addColorStop(1, 'rgba(235,235,235,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, w); }, true)), transparent: true, depthWrite: false })); p.userData = { x: h.x + q.x, y: q.y + .19, z: h.z + q.z, t: k / 4 }; this.stage.root.add(p); this.smoke.push(p); } }
        if (s.hexes[i].num) { const tok = new T.Group(); const rim = new T.Mesh(gg('tokRim', () => new T.CylinderGeometry(.36, .37, .05, 40)), mm('tokRim', 0xd9c79c, { roughness: .6 })); rim.position.y = .025; tok.add(rim); const face = new T.Mesh(gg('tokFace', () => { const c = new T.CircleGeometry(.355, 40); c.rotateX(-Math.PI / 2); return c; }), new T.MeshStandardMaterial({ map: tokenTex(s.hexes[i].num), roughness: .55 })); face.position.y = .051; tok.add(face); tok.position.set(h.x, .2, h.z); E.markShadows(tok, {}); this.stage.root.add(tok); this.tokens.push(tok); } });
      /* harbors: a plank jetty on posts reaching out to sea from the two corners of the coast, with bollards, cargo, a lantern post and the trade sign */
      const plank = MAT.jetty || (MAT.jetty = new T.MeshStandardMaterial({ map: E.tex.canvas('ctjetty', 128, 128, (c, w, h) => { for (let y = 0; y < h; y += 16) { c.fillStyle = ['#8a6a44', '#7d5e3a', '#94744c'][y / 16 % 3]; c.fillRect(0, y, w, 14); c.fillStyle = '#2a1a0c'; c.fillRect(0, y + 14, w, 2); c.fillStyle = 'rgba(0,0,0,.5)'; c.fillRect(8 + (y * 7) % 90, y + 6, 3, 3); } }, true), roughness: .8 }));
      const postM = mm('jpost', 0x4a3220, { roughness: .9 }), ironM = mm('jiron', 0x2a2a2e, { roughness: .5, metalness: .6 });
      PORT_EDGES.forEach((ei, k) => { const m = eMid(ei), d = Math.hypot(m.x, m.z), ox = m.x / d, oz = m.z / d, ang = Math.atan2(oz, ox), add = o => { this.stage.root.add(o); this.tiles.push(o); };
        /* two short walkways from the settlement corners down to the jetty head */
        for (const vi of E2[ei].v) { const v = V[vi], ex = m.x + ox * .45, ez = m.z + oz * .45, L = Math.hypot(ex - v.x, ez - v.z), w = new T.Mesh(new T.BoxGeometry(L, .025, .07), plank); w.position.set((v.x + ex) / 2, .085, (v.z + ez) / 2); w.rotation.y = -Math.atan2(ez - v.z, ex - v.x); w.castShadow = w.receiveShadow = true; add(w); }
        const head = new T.Mesh(new T.BoxGeometry(.34, .03, .42), plank); head.position.set(m.x + ox * .62, .085, m.z + oz * .62); head.rotation.y = -ang; head.castShadow = head.receiveShadow = true; add(head);
        const tx = -oz, tz = ox, hx = m.x + ox * .62, hz = m.z + oz * .62;
        for (const [a2, b2] of [[-.15, -.19], [-.15, .19], [.15, -.19], [.15, .19], [0, -.19], [0, .19]]) { const pp = new T.Mesh(gg('jp', () => new T.CylinderGeometry(.018, .02, .16, 8)), postM); pp.position.set(hx + ox * a2 + tx * b2, .03, hz + oz * a2 + tz * b2); pp.castShadow = true; add(pp); }
        for (const b2 of [-.14, .14]) { const bo = new T.Mesh(gg('bollard', () => { const g2 = new T.CylinderGeometry(.014, .018, .04, 10); return g2; }), ironM); bo.position.set(hx + ox * .14 + tx * b2, .118, hz + oz * .14 + tz * b2); add(bo); }
        const crate = new T.Mesh(gg('crate', () => E.roundedBox(.07, .07, .07, .006, .002, 2)), mm('crate', 0xa07a48, { roughness: .85 })); crate.position.set(hx - ox * .08 + tx * .12, .1, hz - oz * .08 + tz * .12); crate.rotation.y = k; add(crate);
        const barrel = new T.Mesh(gg('barrel', () => { const g2 = new T.LatheGeometry([[0, 0], [.026, 0], [.033, .03], [.026, .06], [0, .06]].map(([a3, b3]) => new T.Vector2(a3, b3)), 14); return g2; }), mm('barrel', 0x7a5230, { roughness: .8 })); barrel.position.set(hx - ox * .04 - tx * .13, .1, hz - oz * .04 - tz * .13); add(barrel);
        /* lantern post at the jetty end carrying the trade sign */
        const lp = new T.Mesh(gg('lpost', () => new T.CylinderGeometry(.01, .012, .42, 8)), postM); lp.position.set(hx + ox * .1, .3, hz + oz * .1); add(lp);
        const lamp = new T.Mesh(gg('lamp', () => new T.SphereGeometry(.022, 10, 8)), new T.MeshStandardMaterial({ color: 0xffd98a, emissive: 0xffb84a, emissiveIntensity: .9 })); lamp.position.set(hx + ox * .1, .52, hz + oz * .1); add(lamp);
        const p = s.ports[k], sp = new T.Sprite(new T.SpriteMaterial({ map: iconTex(p === '3' ? '' : ICON[p], p === '3' ? '3:1' : '2:1'), transparent: true, depthWrite: false })); sp.position.set(hx + ox * .1, .78, hz + oz * .1); sp.scale.set(.5, .5, 1); add(sp); });
      const docks = PORT_EDGES.map(ei => { const m = eMid(ei), d = Math.hypot(m.x, m.z); return { x: m.x * (1 + .6 / d), z: m.z * (1 + .6 / d) }; }), cand = [];
      for (let k = 0; k < 72; k++) { const a = k / 72 * Math.PI * 2; for (const r of [4.95, 5.1]) { const x = Math.cos(a) * r, z = Math.sin(a) * r; /* the sea is a hexagon: keep inside its flat sides */ const flat = Math.max(...[0, 1, 2].map(j => Math.abs(x * Math.cos(j * Math.PI / 3) + z * Math.sin(j * Math.PI / 3)))); if (flat > 5.25) continue; const dd = Math.min(...docks.map(p => Math.hypot(p.x - x, p.z - z))), dh = Math.min(...HEX.map(h => Math.hypot(h.x - x, h.z - z))); if (dh < 1.45 || dd < .75) continue; cand.push({ a, r, v: dd + dh * .5 }); } }
      cand.sort((p, q) => q.v - p.v); const pickB = []; for (const c of cand) { if (pickB.every(p => Math.abs(((c.a - p.a + Math.PI * 3) % (Math.PI * 2)) - Math.PI) > 1.6)) pickB.push(c); if (pickB.length === 3) break; }
      if (this.lighthouse) { const c = pickB[2]; this.lighthouse.visible = !!c; if (c) this.lighthouse.position.set(Math.cos(c.a) * (c.r - .05), -.02, Math.sin(c.a) * (c.r - .05)); }
      (this.boats || []).forEach((b, i) => { const c = pickB[i]; b.visible = !!c; if (b.userData.blob) b.userData.blob.visible = !!c; if (c) { b.userData.a0 = c.a; b.userData.r = c.r; } });
      this.islandKey = s.hexes.map(h => h.res + h.num).join();
    }
    drawPieces(s, animKey) {
      const want = new Set();
      for (const k in s.vs) { const id = 'v' + k + (s.vs[k].city ? 'c' : 's') + s.vs[k].p; want.add(id); if (!this.pieces.has(id)) { const g = houseMesh(SEATC[s.vs[k].p % 4], s.vs[k].city); g.position.set(V[k].x, .19, V[k].z); g.rotation.y = (k * 1.3) % 6; this.stage.root.add(g); this.pieces.set(id, g); if (animKey) { g.position.y = 1.6; E.tween(g.position, { y: .19 }, { dur: 520, ease: 'outBounce' }); } } }
      for (const k in s.es) { const id = 'e' + k + s.es[k]; want.add(id); if (!this.pieces.has(id)) { const g = roadMesh(SEATC[s.es[k] % 4]), m = eMid(+k); g.position.set(m.x, .24, m.z); g.rotation.y = -m.ang; this.stage.root.add(g); this.pieces.set(id, g); if (animKey) { g.position.y = 1.4; E.tween(g.position, { y: .24 }, { dur: 460, ease: 'outBounce' }); } } }
      for (const [id, g] of this.pieces) if (!want.has(id)) { this.stage.root.remove(g); this.pieces.delete(id); }
      const h = HEX[s.robber]; this.robberTo = { x: h.x + .38, z: h.z - .32 };
    }
    floatIcon(x, z, txt, col) {
      const tex = E.tex.canvas('ctf' + txt + col + Math.random(), 192, 96, (c, w, h) => { c.fillStyle = 'rgba(20,16,30,.8)'; c.beginPath(); c.roundRect ? c.roundRect(4, 8, w - 8, h - 16, 30) : c.rect(4, 8, w - 8, h - 16); c.fill(); c.strokeStyle = col; c.lineWidth = 5; c.stroke(); c.font = `44px ${EMOJI}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText(txt, w / 2, h / 2 + 2); }, true);
      const sp = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: false, toneMapped: false })); sp.renderOrder = 50; sp.scale.set(.9, .45, 1); sp.position.set(x, .5, z); this.stage.root.add(sp);
      E.tween(sp.position, { y: 1.5 }, { dur: 1600, ease: 'outCubic' }).then(() => E.tween(sp.material, { opacity: 0 }, { dur: 300 })).then(() => this.stage.root.remove(sp));
    }
    async rollDice(d) {
      this.ctx.sfx('slide'); this.ctx.buzz && this.ctx.buzz(20);
      await Promise.all(this.dice.map((g, i) => { const r = g.userData.inner.rotation, [rx, rz] = GN.FACE_UP[d[i]], y0 = 0; g.position.y = y0 + 1.6; r.set(Math.random() * 6, 0, Math.random() * 6); E.tween(r, { x: rx + 4 * Math.PI, z: rz + 2 * Math.PI }, { dur: 650, ease: 'outCubic' }).then(() => r.set(rx, 0, rz)); return E.tween(g.position, { y: y0 }, { dur: 650, ease: 'outBounce' }); }));
      this.ctx.sfx('clack');
    }
    async sync(state, ev) {
      const prev = this.state; this.state = state; const t = this.ctx.t, nm = i => this.ctx.name(i), me = this.me();
      if (this.islandKey !== state.hexes.map(h => h.res + h.num).join()) this.buildIsland(state);
      if (prev && ev) {
        for (const e of state.last.ev || []) {
          if (e.t === 'dice') { await this.rollDice(e.d); this.ctx.toast(t('ctRolled', nm(e.seat), e.d[0], e.d[1]), 1400); }
          else if (e.t === 'prod') { const byHex = new Set(); HEX.forEach((h, hi) => { if (state.hexes[hi].num === e.roll && hi !== state.robber) byHex.add(hi); });
            if (e.roll) for (const hi of byHex) { const tl = this.tiles[hi]; if (tl) { E.tween(tl.position, { y: .18 }, { dur: 200 }).then(() => E.tween(tl.position, { y: 0 }, { dur: 380, ease: 'outBounce' })); } for (const vi of HEX[hi].v) { const o = state.vs[vi]; if (o) this.floatIcon(V[vi].x, V[vi].z, `+${o.city ? 2 : 1}${ICON[state.hexes[hi].res]}`, SEATC[o.p % 4]); } }
            else for (const g of e.got) { const v = state.setup ? null : null; this.ctx.toast(`${nm(g.p)}: +${g.k} ${ICON[g.r]}`, 900); }
            const mine = e.got.filter(g => g.p === me); if (mine.length) { this.ctx.sfx('coin'); this.ctx.toast(mine.map(g => `+${g.k} ${ICON[g.r]}`).join('  '), 1600); } await E.wait(e.roll ? 900 : 300); }
          else if (e.t === 'short') this.ctx.toast(`${ICON[e.res]} ✖`, 1200);
          else if (e.t === 'seven') { this.ctx.toast(t('ctSeven'), 1600); this.ctx.sfx('nope'); }
          else if (e.t === 'undo') { this.drawPieces(state, false); this.ctx.sfx('tick'); this.ctx.toast('↶ ' + t('ctUndone', nm(e.seat)), 1100); }
          else if (e.t === 'build') { this.drawPieces(state, true); this.ctx.sfx('clack'); this.ctx.toast(t(e.k === 'road' ? 'ctBuiltRoad' : e.k === 'set' ? 'ctBuiltSet' : 'ctBuiltCity', nm(e.seat)), 1200); await E.wait(420); }
          else if (e.t === 'robber') { const h = HEX[e.h], to = { x: h.x + .38, z: h.z - .32 }, g = this.robber, from = g.position.clone(), o = { t: 0 }; await E.tween(o, { t: 1 }, { dur: 800, ease: 'inOutCubic', onUpdate: () => { g.position.set(from.x + (to.x - from.x) * o.t, .19 + Math.sin(o.t * Math.PI) * 1.4, from.z + (to.z - from.z) * o.t); } }); this.ctx.sfx('clack'); }
          else if (e.t === 'steal') this.ctx.toast(t('ctStole', nm(e.seat), nm(e.from)) + (e.seat === me || e.from === me ? ' ' + ICON[e.res] : ''), 1800);
          else if (e.t === 'buyDev') this.ctx.toast(t('ctBoughtDev', nm(e.seat)), 1300);
          else if (e.t === 'play') { this.ctx.toast(t('ctPlayed', nm(e.seat), t('ctDevK')[e.k]), 1800); this.ctx.sfx('claim'); await E.wait(500); }
          else if (e.t === 'mono') this.ctx.toast(t('ctMonoGot', nm(e.seat), e.k, ICON[e.res]), 1800);
          else if (e.t === 'bank') this.ctx.toast(t('ctBankTrade', nm(e.seat)) + `: ${e.rate}${ICON[e.give]} → 1${ICON[e.get]}`, 1600);
          else if (e.t === 'offer') this.ctx.toast(t('ctOffer', nm(e.seat), nm(e.to)), 1400);
          else if (e.t === 'traded') { this.ctx.toast(t('ctTraded', nm(e.a), nm(e.b)), 1500); this.ctx.sfx('coin'); }
          else if (e.t === 'nodeal') this.ctx.toast(t('ctNoDeal', nm(e.seat)), 1300);
          else if (e.t === 'longest') { this.ctx.toast('🛣️ ' + t('ctLongest', nm(e.seat)), 2200); this.ctx.sfx('win'); }
          else if (e.t === 'army') { this.ctx.toast('⚔️ ' + t('ctArmy', nm(e.seat)), 2200); this.ctx.sfx('win'); }
        }
      }
      this.drawPieces(state, false);
      if (this.robberTo) { const g = this.robber; if (!prev || !ev || Math.hypot(g.position.x - this.robberTo.x, g.position.z - this.robberTo.z) > .01) g.position.set(this.robberTo.x, .19, this.robberTo.z); }
      if (state.phase === 'trade' && state.trade && state.trade.to === me) this.openPan('offer'); else if (this.pan && this.pan.kind === 'offer') this.closePan();
      if (state.phase === 'discard' && state.discardQ[0] === me) { if (!this.pan || this.pan.kind !== 'discard') { this.drop = { b: 0, l: 0, w: 0, g: 0, o: 0 }; this.openPan('discard'); } } else if (this.pan && this.pan.kind === 'discard') this.closePan();
      if (this.pan && (this.pan.kind === 'trade' || this.pan.kind === 'cards') && !(state.turn === me && (state.phase === 'main' || state.phase === 'roll'))) this.closePan();
      if (this.mode && !this.canBuildNow()) this.mode = null;
      this.cur = -1; this.drawGhosts(); this.syncHud();
    }
    canBuildNow() { const s = this.state, me = this.me(); return s && !s.res && s.turn === me && (s.phase === 'main' || s.phase === 'roads'); }
    /* where the current choice can go */
    spots() {
      const s = this.state, me = this.me(); if (!s || s.res || me < 0 || rules.turn(s) !== me || this.ctx.spectator()) return [];
      if (s.phase === 'setup') return s.setup.step === 'S' ? legalSets(s, me, true).map(v => ({ k: 'v', id: v })) : legalRoads(s, me).map(e => ({ k: 'e', id: e }));
      if (s.phase === 'robber') return HEX.map((_, i) => i).filter(i => i !== s.robber).map(i => ({ k: 'h', id: i }));
      if (s.phase === 'roads') return legalRoads(s, me).map(e => ({ k: 'e', id: e }));
      if (s.phase === 'main' && this.mode === 'road') return legalRoads(s, me).map(e => ({ k: 'e', id: e }));
      if (s.phase === 'main' && this.mode === 'set') return legalSets(s, me, false).map(v => ({ k: 'v', id: v }));
      if (s.phase === 'main' && this.mode === 'city') return legalCities(s, me).map(v => ({ k: 'v', id: v }));
      return [];
    }
    drawGhosts() {
      this.ghosts.forEach(g => this.stage.root.remove(g)); this.ghosts = [];
      const sp = this.spots(), focus = this.cur >= 0 ? sp[this.cur % sp.length] : null;
      for (const p of sp) {
        let m; const big = focus && focus.k === p.k && focus.id === p.id;
        if (p.k === 'v') { m = new T.Mesh(new T.SphereGeometry(big ? .14 : .1, 16, 10), this.ghostM); m.position.set(V[p.id].x, .3, V[p.id].z); }
        else if (p.k === 'e') { const mm = eMid(p.id); m = new T.Mesh(new T.BoxGeometry(.5, .05, big ? .14 : .09), this.ghostM); m.position.set(mm.x, .27, mm.z); m.rotation.y = -mm.ang; }
        else { m = new T.Mesh(new T.RingGeometry(.55, big ? .75 : .68, 6), this.ghostM); m.rotation.x = -Math.PI / 2; m.rotation.z = Math.PI / 6; m.position.set(HEX[p.id].x, .26, HEX[p.id].z); }
        this.stage.root.add(m); this.ghosts.push(m);
      }
    }
    choose(p) {
      const s = this.state, me = this.me(); if (!p) return;
      if (s.phase === 'setup') { this.ctx.event && this.ctx.event(p.k === 'v' ? 'settle' : 'road'); return this.ctx.onMove(p.k === 'v' ? { t: 'setS', v: p.id } : { t: 'setR', e: p.id }); }
      if (s.phase === 'robber') { const vic = [...new Set(HEX[p.id].v.map(v => s.vs[v] ? s.vs[v].p : -1).filter(x => x >= 0 && x !== me && total(s.hands[x]) > 0))]; if (vic.length > 1) { this.robHex = p.id; this.openPan('steal'); return; } return this.ctx.onMove({ t: 'robber', h: p.id, from: vic[0] }); }
      if (s.phase === 'roads') return this.ctx.onMove({ t: 'build', k: 'road', at: p.id });
      if (this.mode) { const k = this.mode; this.mode = null; return this.ctx.onMove({ t: 'build', k, at: p.id }); }
    }
    pointer(type, x, y) {
      if (type !== 'tap') return; const h = E.pick(x, y, [this.hit]); if (!h) return; const px = h.point.x, pz = h.point.z, sp = this.spots();
      if (!sp.length) return; let best = null, bd = 1e9;
      for (const p of sp) { const c = p.k === 'v' ? V[p.id] : p.k === 'e' ? eMid(p.id) : HEX[p.id], d = Math.hypot(c.x - px, c.z - pz) * (p.k === 'h' ? 1.6 : 1); if (d < bd) { bd = d; best = p; } }
      if (best && bd < (best.k === 'h' ? 1.4 : .4)) { this.ctx.sfx('tick'); this.choose(best); }
    }
    /* ---------------- the tray ---------------- */
    syncHud() {
      if (!this.ctx.hud) return;
      if (!this.hudEl) { this.hudEl = document.createElement('div'); this.hudEl.className = 'picker ct'; this.ctx.hud.appendChild(this.hudEl); this.hudEl.addEventListener('click', e => { const b = e.target.closest('button'); if (b && !b.disabled) this.act(b.dataset.act, b.dataset.v); }); }
      const s = this.state, t = this.ctx.t, me = this.me(), nm = i => esc(this.ctx.name(i));
      if (!s || s.res) { this.hudEl.hidden = true; this.ctx.refreshHud && this.ctx.refreshHud(); return; }
      const B = (act, label, on = true, go = false, v = '') => `<button class="ta ${go ? 'go' : ''} ${this.mode === v && act === 'mode' ? 'on' : ''}" data-act="${act}" data-v="${v}" ${on ? '' : 'disabled'}>${label}</button>`;
      const hand = me >= 0 ? `<div class="ct-hand">${RES.map(r => `<span title="${t('ctRes')[r]}"><i>${ICON[r]}</i><b>${s.hands[me][r]}</b></span>`).join('')}<span class="ct-vp">⭐ ${vp(s, me)}</span></div>` : '';
      let note = '', row = '', row2 = ''; const mine = rules.turn(s) === me && me >= 0 && !this.ctx.spectator();
      if (!mine) note = s.phase === 'discard' ? t('ctDiscardOther', nm(s.discardQ[0])) : t('ctWait', nm(rules.turn(s)));
      else if (s.phase === 'setup') note = s.setup.step === 'S' ? t('ctSetupS') : t('ctSetupR');
      else if (s.phase === 'roll') { note = t('ctRollQ'); row = B('roll', '🎲 ' + t('ctRoll'), true, true) + B('cards', t('ctCards'), s.devs[me].length > 0); }
      else if (s.phase === 'robber') note = t('ctRobber');
      else if (s.phase === 'roads') note = t('ctFreeRoads', s.freeRoads);
      else if (s.phase === 'discard') note = t('ctDiscard', s.discardNeed[me]);
      else if (s.phase === 'main') {
        const H = s.hands[me], can = k => has(H, COST[k]);
        note = this.mode ? t('ctPickSpot') : t('ctMain');
        row = B('mode', '🛣️ ' + t('ctRoad'), can('road') && legalRoads(s, me).length > 0 && count(s, me, 'road') < 15, false, 'road') + B('mode', '🏠 ' + t('ctSet'), can('set') && legalSets(s, me, false).length > 0 && count(s, me, 'set') < 5, false, 'set') + B('mode', '🏰 ' + t('ctCity'), can('city') && legalCities(s, me).length > 0 && count(s, me, 'city') < 4, false, 'city') + B('buyDev', '🃏 ' + t('ctDev'), can('dev') && s.deck.length > 0);
        row2 = (this.mode ? B('cancel', t('ctCancel')) : '') + B('cards', t('ctCards'), s.devs[me].length > 0) + B('trade', '🤝 ' + t('ctTrade')) + B('end', t('ctEnd'), true, true);
        if (this.mode) { row = ''; row2 = B('cancel', t('ctCancel')); } /* while choosing a spot, keep the tray small so the board stays in view */
      }
      const canUndo = (s.undo || []).length && s.undoSeat === me && s.last && s.last.seat === me && !this.ctx.spectator() && !s.res;
      if (canUndo) { const ub = B('undo', '↶ ' + t('ctUndo')); if (row2) row2 = ub + row2; else if (row) row = ub + row; else row = ub; }
      this.hudEl.innerHTML = `${hand}<p class="hud-note">${note}</p>${row ? `<div class="tray-act mn-row">${row}</div>` : ''}${row2 ? `<div class="tray-act mn-row">${row2}</div>` : ''}`;
      this.hudEl.hidden = false; this.ctx.refreshHud && this.ctx.refreshHud();
    }
    act(a, v) {
      const s = this.state, me = this.me(); if (!s || me < 0) return;
      if (a === 'roll') { this.ctx.event && this.ctx.event('roll'); return this.ctx.onMove({ t: 'roll' }); }
      if (a === 'end') { this.mode = null; return this.ctx.onMove({ t: 'end' }); }
      if (a === 'undo') { this.mode = null; return this.ctx.onMove({ t: 'undo' }); }
      if (a === 'mode') { this.mode = this.mode === v ? null : v; this.cur = -1; this.drawGhosts(); this.syncHud(); return; }
      if (a === 'cancel') { this.mode = null; this.drawGhosts(); this.syncHud(); return; }
      if (a === 'buyDev') return this.ctx.onMove({ t: 'buyDev' });
      if (a === 'cards') return this.openPan('cards');
      if (a === 'trade') { this.draft = { mode: 'bank', give: 'b', get: 'o', to: [...Array(s.n).keys()].find(p => p !== me), g: {}, w: {} }; return this.openPan('trade'); }
      if (a === 'close') return this.closePan();
      if (a === 'accept' || a === 'decline') { this.closePan(); return this.ctx.onMove({ t: a }); }
      if (a === 'steal') { this.closePan(); return this.ctx.onMove({ t: 'robber', h: this.robHex, from: +v }); }
      if (a === 'play') { const k = v; if (k === 'plenty' || k === 'mono') { this.pick = { k, a: null }; return this.openPan('pick'); } this.closePan(); return this.ctx.onMove({ t: 'play', k }); }
      if (a === 'pickRes') { if (this.pick.k === 'mono') { this.closePan(); return this.ctx.onMove({ t: 'play', k: 'mono', a: v }); } if (!this.pick.a) { this.pick.a = v; return this.renderPan(); } this.closePan(); return this.ctx.onMove({ t: 'play', k: 'plenty', a: this.pick.a, b: v }); }
      if (a === 'drop') { const [r, d] = v.split(':'); this.drop[r] = Math.max(0, Math.min(s.hands[me][r], this.drop[r] + +d)); return this.renderPan(); }
      if (a === 'doDrop') { const k = RES.reduce((x, r) => x + this.drop[r], 0); if (k !== s.discardNeed[me]) return; this.closePan(); return this.ctx.onMove({ t: 'discard', cards: this.drop }); }
      const d = this.draft; if (!d) return;
      if (a === 'tmode') d.mode = v; else if (a === 'give') d.give = v; else if (a === 'get') d.get = v; else if (a === 'to') d.to = +v;
      else if (a === 'g' || a === 'w') { const [r, k] = v.split(':'), side = a === 'g' ? d.g : d.w; side[r] = Math.max(0, (side[r] || 0) + +k); if (a === 'g') side[r] = Math.min(side[r], s.hands[me][r]); }
      else if (a === 'doBank') { this.closePan(); return this.ctx.onMove({ t: 'bank', give: d.give, get: d.get }); }
      else if (a === 'doOffer') { this.closePan(); return this.ctx.onMove({ t: 'offer', to: d.to, give: d.g, get: d.w }); }
      this.renderPan();
    }
    openPan(kind) { this.pan = { kind }; this.renderPan(); }
    closePan() { this.pan = null; if (this.panEl) { this.panEl.classList.remove('show'); this.panEl.hidden = true; } }
    renderPan() {
      if (!this.pan) return; const s = this.state, t = this.ctx.t, me = this.me(), nm = i => esc(this.ctx.name(i)), P = this.pan;
      if (!this.panEl) { this.panEl = document.createElement('div'); this.panEl.className = 'uno-board mn-pan'; (this.ctx.hud && this.ctx.hud.parentElement || document.body).appendChild(this.panEl); this.panEl.addEventListener('click', e => { const b = e.target.closest('button'); if (b && !b.disabled) this.act(b.dataset.act, b.dataset.v); }); }
      const B = (act, label, on = true, go = false, v = '', cls = '') => `<button class="ta ${go ? 'go' : ''} ${cls}" data-act="${act}" data-v="${v}" ${on ? '' : 'disabled'}>${label}</button>`;
      const chip = (act, v, label, on) => `<button class="mn-chip ${on ? 'on' : ''}" data-act="${act}" data-v="${v}">${label}</button>`;
      const resChips = (act, sel, rate) => RES.map(r => chip(act, r, `${ICON[r]} ${t('ctRes')[r]}${rate ? ' · ' + t('ctRate', rateOf(s, me, r)) : ''}`, sel === r)).join('');
      const counter = (act, side, r, max) => `<div class="mn-cash">${ICON[r]} ${B(act, '−', (side[r] || 0) > 0, false, r + ':-1')}<b>${side[r] || 0}</b>${B(act, '+', max == null || (side[r] || 0) < max, false, r + ':1')}</div>`;
      let h = '';
      if (P.kind === 'trade') {
        const d = this.draft, H = s.hands[me];
        h = `<h3>🤝 ${t('ctTrade')}</h3><div class="mn-to">${chip('tmode', 'bank', '🏦 ' + t('ctBank'), d.mode === 'bank')}${[...Array(s.n).keys()].filter(p => p !== me).map(p => chip('tmode', 'p' + p, `<i style="background:${SEATC[p % 4]}"></i>${nm(p)}`, d.mode === 'p' + p)).join('')}</div>`;
        if (d.mode === 'bank') { const rate = rateOf(s, me, d.give); h += `<div class="mn-cols"><div><h4>${t('ctGive')} (${rate})</h4>${resChips('give', d.give, true)}</div><div><h4>${t('ctGet')} (1)</h4>${resChips('get', d.get)}</div></div><div class="tray-act">${B('close', t('ctClose'))}${B('doBank', `${rate}${ICON[d.give]} → 1${ICON[d.get]}`, H[d.give] >= rate && d.give !== d.get && s.bank[d.get] > 0, true)}</div>`; }
        else { d.to = +d.mode.slice(1); const okG = RES.some(r => d.g[r]) && RES.some(r => d.w[r]) && RES.every(r => (d.g[r] || 0) <= H[r]); h += `<div class="mn-cols"><div><h4>${t('ctGive')}</h4>${RES.map(r => counter('g', d.g, r, H[r])).join('')}</div><div><h4>${t('ctGet')}</h4>${RES.map(r => counter('w', d.w, r)).join('')}</div></div><div class="tray-act">${B('close', t('ctClose'))}${B('doOffer', t('ctSend'), okG, true)}</div>`; }
      } else if (P.kind === 'offer') {
        const tr = s.trade, show = o => RES.filter(r => o[r]).map(r => `<span class="mn-chip">${ICON[r]} × ${o[r]}</span>`).join('') || `<small>${t('ctNothing')}</small>`;
        h = `<h3>${t('ctOffer', nm(tr.from), nm(tr.to))}</h3><div class="mn-cols"><div><h4>${t('ctGet')}</h4>${show(tr.give)}</div><div><h4>${t('ctGive')}</h4>${show(tr.get)}</div></div><div class="tray-act">${B('decline', t('ctDecline'))}${B('accept', t('ctAccept'), RES.every(r => (tr.get[r] || 0) <= s.hands[me][r]), true)}</div>`;
      } else if (P.kind === 'cards') {
        const list = s.devs[me]; h = `<h3>🃏 ${t('ctCards')}</h3>` + (list.length ? `<div class="mn-list">${list.map(d => `<div class="mn-item"><span>${t('ctDevK')[d.k]}<small>${t('ctDevD')[d.k]}${d.fresh ? ' · ' + t('ctNew') : ''}</small></span><div class="mn-btns">${d.k !== 'vp' ? B('play', t('ctPlay'), !d.fresh && !s.devPlayed && (s.phase === 'main' || s.phase === 'roll'), true, d.k) : ''}</div></div>`).join('')}</div>` : `<p>${t('ctNoCards')}</p>`) + `<div class="tray-act">${B('close', t('ctClose'))}</div>`;
      } else if (P.kind === 'pick') {
        h = `<h3>${t(this.pick.k === 'mono' ? 'ctMono' : 'ctPlenty')}</h3>${this.pick.a ? `<p>${ICON[this.pick.a]} + ?</p>` : ''}<div class="mn-to">${RES.map(r => chip('pickRes', r, `${ICON[r]} ${t('ctRes')[r]}`, false)).join('')}</div><div class="tray-act">${B('close', t('ctClose'))}</div>`;
      } else if (P.kind === 'steal') {
        const vic = [...new Set(HEX[this.robHex].v.map(v => s.vs[v] ? s.vs[v].p : -1).filter(x => x >= 0 && x !== me && total(s.hands[x]) > 0))];
        h = `<h3>${t('ctSteal')}</h3><div class="mn-to">${vic.map(p => chip('steal', p, `<i style="background:${SEATC[p % 4]}"></i>${nm(p)} (${total(s.hands[p])})`, false)).join('')}</div>`;
      } else if (P.kind === 'discard') {
        const k = RES.reduce((x, r) => x + this.drop[r], 0), need = s.discardNeed[me];
        h = `<h3>${t('ctDiscard', need)}</h3><div>${RES.map(r => counter('drop', this.drop, r, s.hands[me][r])).join('')}</div><div class="tray-act">${B('doDrop', `${k} / ${need}`, k === need, true)}</div>`;
      }
      this.panEl.innerHTML = `<div class="uno-b-in mn-in">${h}</div>`; this.panEl.hidden = false; requestAnimationFrame(() => this.panEl && this.pan && this.panEl.classList.add('show'));
    }
    setTurn(seat) { this.my = seat; this.drawGhosts(); this.syncHud(); }
    buttons() { const root = this.pan && this.panEl && !this.panEl.hidden ? this.panEl : this.hudEl; return root ? [...root.querySelectorAll('button:not([disabled])')] : []; }
    hwCycle(d) { const sp = this.spots(); if (sp.length && !this.pan) { this.cur = ((this.cur < 0 ? -1 : this.cur) + d + sp.length) % sp.length; this.drawGhosts(); this.ctx.sfx('tick'); return; } const b = this.buttons(); if (!b.length) return; b.forEach(x => x.classList.remove('mn-focus')); this.bf = (((this.bf ?? -1) + d) % b.length + b.length) % b.length; b[this.bf].classList.add('mn-focus'); }
    hwArrow(dx, dy) { this.hwCycle(dx + dy >= 0 ? 1 : -1); }
    hwOk() { const sp = this.spots(); if (sp.length && !this.pan && this.cur >= 0) { this.choose(sp[this.cur % sp.length]); return; } const b = this.buttons(), f = b.find(x => x.classList.contains('mn-focus')) || b.find(x => x.classList.contains('go')); if (f) f.click(); else if (sp.length) this.hwCycle(1); }
    hwKey(k) { const s = this.state, me = this.me(); if (!s || s.turn !== me) return false; k = String(k).toLowerCase(); if (k === 'r' && s.phase === 'roll') { this.act('roll'); return true; } if (k === 'e' && s.phase === 'main') { this.act('end'); return true; } if (k === 'escape') { this.mode = null; this.closePan(); this.drawGhosts(); this.syncHud(); return true; } return false; }
    win() {}
    dispose() { this.closePan(); if (this.panEl) { this.panEl.remove(); this.panEl = null; } if (super.dispose) super.dispose(); }
    demo() { let s = rules.init({ n: 4, seed: 11 }); while (s.phase === 'setup') { const seat = rules.turn(s); s = rules.apply(s, ai(s, seat, 'normal', () => .5), seat); } this.sync(s, null); }
  }

  GN.register({
    id: 'catan', min: 3, max: 4, soloMax: 3, theme: 'catan', aiPace: 600,
    anytime: (s, m, seat) => m && m.t === 'undo' && s.undoSeat === seat && !!s.last && s.last.seat === seat,
    seatColor: (s, seat) => SEATC[seat % 4],
    chip: (s, seat) => s ? '⭐ ' + vp(s, seat, false) + ' · 🂠 ' + total(s.hands[seat]) : '',
    myStatus: s => s.phase === 'setup' ? 'ctSetupS2' : s.phase === 'discard' ? 'ctDiscardS' : s.phase === 'robber' ? 'ctRobberS' : s.phase === 'trade' ? 'ctTradeS' : 'ctTurnS',
    overDelay: () => 3000,
    hero: () => { const g = new T.Group(); const a = houseMesh(SEATC[0], true), b = houseMesh(SEATC[1], false), r = roadMesh(SEATC[0]); a.position.set(-.2, 0, 0); b.position.set(.3, 0, .1); r.position.set(.05, .05, .32); r.rotation.y = .4; g.add(a, b, r); g.scale.setScalar(2.6); return [g]; },
    ...rules, ai, View, _test: { HEX, V, E2, PORT_EDGES, legalSets, legalRoads, legalCities, longestOf, vp, total, COAST },
  });
})();
