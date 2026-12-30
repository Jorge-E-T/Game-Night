/* Life Road: an original "road of life" game played by the classic rules. First turn: college (pay 100K, better jobs
   later) or a career now. Spin 1-10 and drive. Passing a Payday pays your salary; landing on one adds a 100K bonus.
   Action and Pet cards are kept (100K each at the end). Houses can be bought and later sold on a spin.
   STOP spaces: Graduation, Wedding, Night School, the Family fork, the Baby STOP and the Risky fork. Baby spaces give the
   babies printed on them (1, or twins); at the Baby STOP you spin: 1-3 none, 4-6 one, 7-8 twins, 9-10 triplets. Retire in order for 400K / 300K /
   200K / 100K. At the end sell your houses, add cards (100K) and kids (50K), repay loans (60K each). Most money wins.
   Every spin comes from a random generator stored in the game, so all screens see the same result. */
(function () {
  'use strict';
  const T = THREE;
  const SEAT = ['#ff5c6c', '#3f8cff', '#ffc94a', '#3ddc97'];
  const K = 1000;
  /* ---- cards (all original) ---- */
  const CAREERS = [['Chef', 70], ['Mechanic', 60], ['Hairstylist', 50], ['Mail carrier', 50], ['Firefighter', 70], ['Salesperson', 60], ['Pro gamer', 80], ['Baker', 50], ['Bus driver', 50], ['Photographer', 60]];
  const COLLEGE = [['Doctor', 130], ['Engineer', 110], ['Lawyer', 120], ['Veterinarian', 110], ['Architect', 100], ['Pilot', 120], ['Scientist', 100], ['Teacher', 80], ['Accountant', 90], ['Game designer', 100]];
  const ACTIONS = [['Win a baking contest', 100], ['Your song goes viral', 150], ['Roof repairs', -60], ['Buy a sailboat', -80], ['Find a lost wallet: reward', 20], ['Car breaks down', -40], ['Sell your old comics', 60], ['Surprise tax bill', -50], ['Win a science fair prize', 80], ['Treat everyone to dinner', -30], ['Start a lemonade empire', 120], ['Fix a broken phone', -20], ['Rent out your garage', 50], ['Take a dream vacation', -100], ['Lucky scratch card', 40], ['Help a friend move: gift', 30]];
  const PETS = [['Adopt a puppy: supplies', -20], ['Your cat stars in an ad', 50], ['The parrot learns to sing: talent show prize', 40], ['Vet visit', -30], ['Your dog wins a frisbee contest', 60], ['A goldfish! Tiny cost', -10], ['Pet-sitting side job', 30], ['The hamster escapes: new cage', -20]];
  const HOUSES = [['Tiny cabin', 100, 80, 140], ['Beach shack', 160, 120, 220], ['Farmhouse', 200, 150, 280], ['Treehouse villa', 240, 180, 320], ['City loft', 300, 240, 400], ['Lake cottage', 340, 260, 460], ['Modern glass house', 420, 320, 560], ['Mountain lodge', 480, 380, 620], ['Seaside mansion', 650, 500, 850], ['Castle', 800, 600, 1100]];
  /* ---- card pictures (Microsoft Fluent Emoji art, games/lrart.js): a main picture and a smaller one beside it ---- */
  const ART = {
    act: [['birthday-cake', 'trophy'], ['microphone', 'musical-notes'], ['house', 'hammer-and-wrench'], ['sailboat', 'water-wave'], ['purse', 'money-bag'], ['automobile', 'collision'], ['books', 'money-with-wings'], ['receipt', 'money-with-wings'], ['test-tube', 'sports-medal'], ['spaghetti', 'clinking-glasses'], ['lemon', 'cup-with-straw'], ['mobile-phone', 'collision'], ['house-with-garden', 'key'], ['desert-island', 'airplane'], ['ticket', 'four-leaf-clover'], ['package', 'handshake']],
    pet: [['dog-face', 'bone'], ['cat-face', 'movie-camera'], ['parrot', 'musical-note'], ['cat', 'stethoscope'], ['dog', 'flying-disc'], ['tropical-fish', 'droplet'], ['poodle', 'cat'], ['hamster', 'cheese-wedge']],
    house: [['hut', 'deciduous-tree'], ['beach-with-umbrella', 'hut'], ['house-with-garden', 'tractor'], ['deciduous-tree', 'house'], ['cityscape', 'sparkles'], ['house', 'canoe'], ['house-with-garden', 'sun'], ['snow-capped-mountain', 'hut'], ['classical-building', 'water-wave'], ['castle', 'crown']],
    job: [['cook', 'spaghetti'], ['mechanic', 'automobile'], ['barber-pole', 'sparkles'], ['postbox', 'envelope'], ['firefighter', 'collision'], ['shopping-bags', 'money-bag'], ['video-game', 'trophy'], ['croissant', 'baguette-bread'], ['bus', 'sun'], ['camera-with-flash', 'sparkles']],
    cjob: [['health-worker', 'stethoscope'], ['technologist', 'gear'], ['balance-scale', 'briefcase'], ['dog', 'stethoscope'], ['building-construction', 'triangular-ruler'], ['pilot', 'airplane'], ['scientist', 'test-tube'], ['teacher', 'books'], ['abacus', 'chart-increasing'], ['joystick', 'video-game']],
    pay: ['money-bag', 'dollar-banknote'], baby0: ['baby-bottle', 'droplet'], baby1: ['baby', 'baby-bottle'], baby2: [['baby', 'baby'], 'baby-bottle'], baby3: [['baby', 'baby', 'baby'], 'party-popper'],
    riskW: ['slot-machine', 'money-bag'], riskL: ['game-die', 'chart-decreasing'], marry: ['wedding', 'ring'], grad: ['graduation-cap', 'party-popper'], retire: ['older-person', 'sunrise'],
    stw: ['glowing-star', 'confetti-ball'], college: ['school', 'graduation-cap'], night: ['night-with-stars', 'books'], sell: ['house-with-garden', 'money-bag'],
  };
  // the pictures are a big file, so they load only once Life Road is opened
  function loadArt(done) { if (GN.LR_ART) return; if (!loadArt.on) { loadArt.on = []; const sc = document.createElement('script'); sc.src = 'games/lrart.js'; sc.async = true; sc.onload = () => loadArt.on.splice(0).forEach(f => f()); document.head.appendChild(sc); } if (done) loadArt.on.push(done); }
  const artURL = {}, pic = n => artURL[n] || (artURL[n] = GN.LR_ART && GN.LR_ART[n] ? 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(GN.LR_ART[n]) : '');
  /* an illustrated panel: sunburst, a little hill, the main picture (or a row of them) and a smaller one tucked beside it */
  function art(key, i) {
    let a = ART[key]; if (i != null) a = a[i]; if (!a || !GN.LR_ART) return '';
    const main = Array.isArray(a[0]) ? a[0] : [a[0]], cls = main.length > 1 ? ' multi' : '';
    return `<div class="lr-art${cls}"><i class="lr-sun"></i><i class="lr-hill"></i>${main.map((n, k) => `<img class="lr-main" style="--k:${k - (main.length - 1) / 2}" src="${pic(n)}" alt="">`).join('')}<img class="lr-side" src="${pic(a[1])}" alt=""><i class="lr-spark"></i></div>`;
  }
  const jobArt = o => art(o[0] === 'c' ? 'cjob' : 'job', +o.slice(1));
  /* ---- the road: forks of equal length so lanes run side by side ---- */
  const N = []; const add = (k, sub, p, lane) => { N.push({ k, sub, p, lane, next: [] }); return N.length - 1; };
  function lane(types, p0, ln, prev) { let last = prev, first = -1; types.forEach((ty, i) => { const [k, sub] = ty.split(':'); const id = add(k, sub, p0 + i, ln); if (first < 0) first = id; if (last != null) N[last].next.push(id); last = id; }); return { first, last }; }
  const START = add('start', null, 0, 0);
  // 175 spaces in the order of the classic board; each fork sits on a straight stretch of road
  const coll = lane(['act', 'pet', 'act', 'stw', 'act', 'pet', 'act', 'act', 'pet', 'act', 'stop:grad'], 1, -1, START);
  const car = lane(['pay', 'act', 'house', 'pay', 'act', 'pet', 'act', 'pay', 'act', 'house', 'act'], 1, 1, START);
  const m1 = lane(['pay', 'act', 'house', 'act', 'stop:marry', 'act', 'pet', 'baby', 'pay', 'act', 'stw', 'house', 'act', 'pay', 'pet', 'baby', 'act', 'house', 'act', 'pay',
    'act', 'pet', 'house', 'stop:night', 'act', 'pay', 'house', 'act', 'pet', 'baby', 'pay', 'act', 'house', 'act', 'stw', 'pay', 'act', 'pet', 'house', 'act', 'pay', 'act', 'stop:family'], 12, 0, null);
  N[coll.last].next.push(m1.first); N[car.last].next.push(m1.first);
  const fam = lane(['stop:baby', 'act', 'baby:2', 'pay', 'pet', 'baby', 'house', 'act', 'baby:2', 'pay', 'baby', 'pet'], 55, -1, m1.last);
  const lif = lane(['act', 'pay', 'house', 'act', 'stw', 'pet', 'act', 'pay', 'act', 'house', 'pet', 'stw'], 55, 1, m1.last);
  const m2 = lane(['pay', 'act', 'house', 'pet', 'act', 'pay', 'act', 'baby', 'house', 'act', 'pay', 'pet', 'act', 'stw', 'house', 'pay', 'act', 'pet', 'act', 'pay',
    'house', 'act', 'baby', 'pet', 'pay', 'act', 'house', 'act', 'stw', 'pay', 'act', 'pet', 'house', 'act', 'pay', 'act', 'pet', 'act', 'house', 'act', 'stop:risky'], 67, 0, null);
  N[fam.last].next.push(m2.first); N[lif.last].next.push(m2.first);
  // Risky Road: the same 3 Paydays as the Safe Route, plus big win-or-lose spaces and two Spin to Win chances
  const risk = lane(['risk', 'pay', 'risk', 'stw', 'act', 'pay', 'risk', 'act', 'risk', 'pay', 'risk', 'stw'], 108, -1, m2.last);
  const safe = lane(['act', 'pay', 'pet', 'act', 'house', 'pay', 'act', 'pet', 'act', 'pay', 'act', 'pet'], 108, 1, m2.last);
  const m3 = lane(['pay', 'act', 'pet', 'house', 'act', 'pay', 'act', 'stw', 'pet', 'act', 'pay', 'act', 'house', 'pet', 'act', 'pay', 'act', 'stw', 'pet', 'act',
    'pay', 'act', 'pet', 'house', 'act', 'pay', 'baby', 'act', 'pet', 'stw', 'pay', 'act', 'house', 'pet', 'act', 'pay', 'act', 'pet', 'house', 'act',
    'pay', 'act', 'stw', 'pet', 'act', 'house', 'pay', 'act', 'pet', 'act', 'pay', 'act', 'house', 'act', 'retire'], 120, 0, null);
  N[risk.last].next.push(m3.first); N[safe.last].next.push(m3.first);
  const FORK = { [START]: 'A', [m1.last]: 'B', [m2.last]: 'C' };

  function rnd(s) { s.rng = (s.rng + 0x6D2B79F5) >>> 0; let t = s.rng; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  function shuffle(s, a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd(s) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  const spin = s => 1 + Math.floor(rnd(s) * 10);
  const deal = (s, key, len) => { if (!s.decks[key].length) s.decks[key] = shuffle(s, [...Array(len).keys()]); return s.decks[key].pop(); };
  const salary = (s, seat) => s.career[seat] ? (s.career[seat][0] === 'c' ? COLLEGE : CAREERS)[+s.career[seat].slice(1)][1] * K : 0;
  function pay(s, seat, amt) { s.cash[seat] += amt; while (s.cash[seat] < 0) { s.cash[seat] += 50 * K; s.loans[seat]++; } }
  const nextNode = (s, seat, id) => { const f = FORK[id]; if (!f) return N[id].next[0]; const c = s.choice[seat][f]; return N[id].next[c === 'b' ? 1 : 0]; };

  const rules = {
    init({ n = 2, first = 0, seed }) {
      const s = { n, rng: (seed == null ? Math.floor(Math.random() * 2e9) : seed) >>> 0, pos: Array(n).fill(START), cash: Array(n).fill(200 * K), loans: Array(n).fill(0), career: Array(n).fill(null), houses: Array.from({ length: n }, () => []), acts: Array(n).fill(0), pets: Array(n).fill(0), kids: Array(n).fill(0), spouse: Array(n).fill(false), choice: Array.from({ length: n }, () => ({})), retired: Array(n).fill(0), turn: first, first, phase: 'start', offer: null, decks: { a: [], p: [], h: [], c: [], cc: [] }, last: null, res: null, mv: 0, final: null };
      return s;
    },
    turn: s => s.res ? -1 : s.turn,
    legal(s) {
      if (s.res) return [];
      const seat = s.turn, ph = s.phase, out = [];
      if (ph === 'start') return [{ t: 'go', c: 'college' }, { t: 'go', c: 'career' }];
      if (ph === 'pick') return s.offer.map(o => ({ t: 'pick', o }));
      if (ph === 'house') { s.offer.forEach(h => { if (s.cash[seat] + 1e9 > 0) out.push({ t: 'buy', h }); }); s.houses[seat].forEach(h => out.push({ t: 'sell', h })); out.push({ t: 'skip' }); return out; }
      if (ph === 'night') return [{ t: 'night', yes: true }, { t: 'night', yes: false }];
      if (ph === 'fork') return [{ t: 'path', c: 'a' }, { t: 'path', c: 'b' }];
      if (ph === 'retireAt') return [{ t: 'retireAt', at: 'mansion' }, { t: 'retireAt', at: 'acres' }];
      if (ph === 'xspin') { out.push({ t: 'spin' }); return out; }
      if (ph === 'stw') { for (let a = 1; a <= 10; a++) for (let b = a + 1; b <= 10; b++) out.push({ t: 'stw', nums: [a, b] }); return out; }
      out.push({ t: 'spin' }); if (s.loans[seat] && s.cash[seat] >= 60 * K) out.push({ t: 'repay' });
      return out;
    },
    apply(s, m, seat) {
      if (s.res || seat !== s.turn || !m || !rules.legal(s).some(x => JSON.stringify(x) === JSON.stringify(m))) return s; /* a move that doesn't fit right now changes nothing */
      s = GN.clone(s); s.mv++;
      const L = s.last = { t: m.t, seat, ev: [] }, ev = (k, a, b, c) => L.ev.push([k, a, b, c]);
      const endTurn = () => {
        s.offer = null; s.xspin = null;
        if (s.retired.every(Boolean)) return finish();
        let nx = s.turn; do nx = (nx + 1) % s.n; while (s.retired[nx]);
        s.turn = nx; s.phase = s.pos[nx] === START && !s.choice[nx].A ? 'start' : 'spin';
      };
      const finish = () => { // sell houses, count cards and kids, repay loans
        s.final = s.cash.map((c, i) => {
          let sold = 0; const sales = []; for (const h of s.houses[i]) { const v = spin(s), amt = (v % 2 ? HOUSES[h][2] : HOUSES[h][3]) * K; sold += amt; sales.push({ h, v, amt }); }
          return { cash: c, sold, sales, nCards: s.acts[i] + s.pets[i], nKids: s.kids[i], nLoans: s.loans[i], cards: (s.acts[i] + s.pets[i]) * 100 * K, kids: s.kids[i] * 50 * K, loans: s.loans[i] * 60 * K, total: c + sold + (s.acts[i] + s.pets[i]) * 100 * K + s.kids[i] * 50 * K - s.loans[i] * 60 * K };
        });
        const best = Math.max(...s.final.map(f => f.total));
        s.res = { winners: s.final.map((f, i) => f.total === best ? i : -1).filter(i => i >= 0), totals: s.final.map(f => f.total) };
      };
      const offerCareers = (college, k) => { s.offer = []; for (let i = 0; i < k; i++) s.offer.push((college ? 'c' : 'k') + deal(s, college ? 'cc' : 'c', 10)); s.phase = 'pick'; };
      const land = id => {
        const nd = N[id];
        if (nd.k === 'pay') { const v = salary(s, seat) + 100 * K; pay(s, seat, v); ev('pay', v, true); }
        else if (nd.k === 'act') { const c = deal(s, 'a', ACTIONS.length); s.acts[seat]++; pay(s, seat, ACTIONS[c][1] * K); ev('act', c); }
        else if (nd.k === 'pet') { const c = deal(s, 'p', PETS.length); s.pets[seat]++; pay(s, seat, PETS[c][1] * K); ev('pet', c); }
        else if (nd.k === 'baby') { const b = nd.sub === '2' ? 2 : 1; s.kids[seat] += b; ev('baby', b); } // the space shows how many
        else if (nd.k === 'risk') { s.phase = 'xspin'; s.xspin = { k: 'risk' }; return 'wait'; } /* the player spins: 1-3 lose 200K, 4-6 win 150K, 7-9 win 300K, 10 win 500K */
        else if (nd.k === 'house') { s.offer = [deal(s, 'h', HOUSES.length), deal(s, 'h', HOUSES.length)]; if (s.offer[0] === s.offer[1]) s.offer.pop(); s.phase = 'house'; return 'wait'; }
        else if (nd.k === 'stw') { s.phase = 'stw'; return 'wait'; }
        else if (nd.k === 'stop') {
          if (nd.sub === 'grad') { offerCareers(true, 2); ev('grad'); return 'again'; }
          if (nd.sub === 'marry') { s.spouse[seat] = true; s.phase = 'xspin'; s.xspin = { k: 'marry' }; return 'wait'; } /* the player spins for wedding gifts */
          if (nd.sub === 'night') { s.phase = 'night'; return 'wait'; }
          if (nd.sub === 'baby') { s.phase = 'xspin'; s.xspin = { k: 'baby' }; return 'wait'; } /* Baby STOP: the player spins for babies */
          if (nd.sub === 'family' || nd.sub === 'risky') { s.phase = 'fork'; s.forkKind = nd.sub; return 'wait'; }
        } else if (nd.k === 'retire') { s.phase = 'retireAt'; return 'wait'; } // choose Millionaire Mansion or Countryside Acres
        return 'end';
      };
      if (m.t === 'repay') { if (s.loans[seat] && s.cash[seat] >= 60 * K) { s.loans[seat]--; s.cash[seat] -= 60 * K; } return s; }
      if (m.t === 'go') {
        s.choice[seat].A = m.c === 'college' ? 'a' : 'b';
        if (m.c === 'college') { pay(s, seat, -100 * K); ev('college'); s.phase = 'spin'; } else offerCareers(false, 2);
        return s;
      }
      if (m.t === 'pick') { if (m.o !== 'keep') s.career[seat] = m.o; ev('career', m.o); s.phase = 'spin'; s.offer = null; return s; }
      if (m.t === 'night') {
        if (!m.yes) { s.phase = 'spin'; return s; }
        pay(s, seat, -100 * K); s.offer = ['c' + deal(s, 'cc', 10), 'keep']; s.phase = 'pick'; ev('night'); return s;
      }
      if (m.t === 'path') { const f = s.forkKind === 'family' ? 'B' : 'C'; s.choice[seat][f] = m.c; s.phase = 'spin'; ev('path', s.forkKind, m.c); return s; }
      if (m.t === 'buy') { const h = HOUSES[m.h]; pay(s, seat, -h[1] * K); s.houses[seat].push(m.h); ev('buy', m.h, h[1] * K); endTurn(); return s; }
      if (m.t === 'sell') { if (s.houses[seat].includes(m.h)) { s.phase = 'xspin'; s.xspin = { k: 'sell', h: m.h }; s.offer = null; ev('selling', m.h); } else endTurn(); return s; } /* the player spins for the sale price */
      if (m.t === 'skip') { endTurn(); return s; }
      if (m.t === 'retireAt') { if (s.phase !== 'retireAt') return s; // retire to Millionaire Mansion or Countryside Acres, in finishing order
        const order = s.retired.filter(Boolean).length + 1; s.retired[seat] = order; s.home = s.home || []; s.home[seat] = m.at === 'acres' ? 'acres' : 'mansion';
        const bonus = [400, 300, 200, 100][Math.min(order, 4) - 1] * K; pay(s, seat, bonus); ev('retire', order, bonus, s.home[seat]); endTurn(); return s; }
      if (m.t === 'stw') { /* everyone else gets a number too; then the player spins until a chosen number comes up */
        const owner = {}; m.nums.forEach(x => { owner[x] = seat; }); let free = [...Array(10).keys()].map(x => x + 1).filter(x => owner[x] == null);
        for (let k = 1; k < s.n; k++) { const o = (seat + k) % s.n; const x = free.splice(Math.floor(rnd(s) * free.length), 1)[0]; owner[x] = o; }
        s.phase = 'xspin'; s.xspin = { k: 'stw', owner }; ev('stwPick', owner); return s;
      }
      if (m.t === 'spin' && s.phase === 'xspin') { /* a spin that settles something: the wheel turns, then the result */
        const x = s.xspin; s.xspin = null; L.path = []; let v = spin(s); L.v = v; L.xk = x.k;
        if (x.k === 'risk') { const amt = (v <= 3 ? -200 : v <= 6 ? 150 : v <= 9 ? 300 : 500) * K; pay(s, seat, amt); ev('risk', amt, v); endTurn(); }
        else if (x.k === 'marry') { const g = (v % 2 ? 50 : 100) * K; let got = 0; for (let o = 0; o < s.n; o++) if (o !== seat) { pay(s, o, -g); got += g; } pay(s, seat, got); ev('marry', got, v); s.phase = 'spin'; } /* odd 50K, even 100K from every other player */
        else if (x.k === 'baby') { const b = v <= 3 ? 0 : v <= 6 ? 1 : v <= 8 ? 2 : 3; s.kids[seat] += b; ev('baby', b, v); s.phase = 'spin'; }
        else if (x.k === 'sell') { const i = s.houses[seat].indexOf(x.h); if (i >= 0) s.houses[seat].splice(i, 1); const amt = (v % 2 ? HOUSES[x.h][2] : HOUSES[x.h][3]) * K; pay(s, seat, amt); ev('sell', x.h, amt, v); endTurn(); }
        else if (x.k === 'stw') { const tries = [v]; while (x.owner[v] == null && tries.length < 60) { v = spin(s); tries.push(v); } L.tries = tries; L.v = v; const w = x.owner[v]; pay(s, w, 200 * K); ev('stw', w, v); endTurn(); }
        return s;
      }
      if (m.t === 'spin') {
        const v = spin(s); L.v = v; L.path = [];
        let id = s.pos[seat], left = v;
        while (left > 0) {
          id = nextNode(s, seat, id); L.path.push(id); left--;
          const nd = N[id];
          if (nd.k === 'stop' || nd.k === 'retire') break;
          if (nd.k === 'pay' && left > 0) { const sal = salary(s, seat); if (sal) { pay(s, seat, sal); ev('pay', sal, false); } }
        }
        s.pos[seat] = id;
        const r = land(id);
        if (r === 'end') endTurn();
        else if (r === 'spinAgain') s.phase = 'spin';
        return s;
      }
      return s;
    },
    result: s => s.res,
  };
  /* ---------------- computer ---------------- */
  function ai(s, seat, level, rand = Math.random) {
    const ph = s.phase;
    if (ph === 'start') return { t: 'go', c: level === 'easy' ? (rand() < .5 ? 'college' : 'career') : (rand() < .65 ? 'college' : 'career') };
    if (ph === 'pick') { if (level === 'easy') return { t: 'pick', o: GN.pick(s.offer, rand) }; let b = s.offer[0], bv = -1; for (const o of s.offer) { const v = o === 'keep' ? salary(s, seat) : (o[0] === 'c' ? COLLEGE : CAREERS)[+o.slice(1)][1] * K; if (v > bv) { bv = v; b = o; } } return { t: 'pick', o: b }; }
    if (ph === 'house') { const afford = s.offer.filter(h => HOUSES[h][1] * K <= s.cash[seat] - (level === 'hard' ? 50 * K : 0)); if (afford.length && rand() < (level === 'easy' ? .5 : .85)) { afford.sort((a, b) => (HOUSES[b][2] + HOUSES[b][3]) / HOUSES[b][1] - (HOUSES[a][2] + HOUSES[a][3]) / HOUSES[a][1]); return { t: 'buy', h: afford[0] }; } return { t: 'skip' }; }
    if (ph === 'night') return { t: 'night', yes: level !== 'easy' && salary(s, seat) < 90 * K && s.cash[seat] >= 100 * K };
    if (ph === 'fork') { if (s.forkKind === 'risky') { const lead = s.cash[seat] - Math.max(...s.cash.filter((_, i) => i !== seat)); return { t: 'path', c: level === 'hard' ? (lead < 0 ? 'a' : 'b') : (rand() < .5 ? 'a' : 'b') }; } return { t: 'path', c: rand() < .5 ? 'a' : 'b' }; }
    if (ph === 'retireAt') return { t: 'retireAt', at: rand() < .5 ? 'mansion' : 'acres' };
    if (ph === 'stw') { const a = 1 + Math.floor(rand() * 10); let b = 1 + Math.floor(rand() * 10); if (b === a) b = a % 10 + 1; return { t: 'stw', nums: [Math.min(a, b), Math.max(a, b)] }; }
    if (ph === 'spin' && s.loans[seat] && s.cash[seat] >= 260 * K && level !== 'easy') return { t: 'repay' };
    return { t: 'spin' };
  }

  /* ---------------- 3D: a long road across rolling hills, with a big spinner ---------------- */
  /* ---- the road: one smooth curve through every space; forks run as two lanes side by side ---- */
  const W = 15.0, H = 15.0, PLEN = 175;
  const CURVE = (() => { const ctrl = [], rows = 10, sp = H / (rows - 1); for (let r = 0; r < rows; r++) { const z = -H / 2 + r * sp, dir = r % 2 ? -1 : 1; for (let k = 0; k <= 4; k++) { const u = k / 4; ctrl.push(new T.Vector3((dir > 0 ? -W / 2 + u * W : W / 2 - u * W), .4, z + Math.sin(u * Math.PI + r) * .25 * Math.sin(u * Math.PI))); } if (r < rows - 1) ctrl.push(new T.Vector3(dir * (W / 2 + sp * .5), .4, z + sp / 2)); /* a round U-turn */ } return new T.CatmullRomCurve3(ctrl, false, 'centripetal', .5); })();
  const SAMP = CURVE.getSpacedPoints(PLEN - 1), DENSE = CURVE.getSpacedPoints(719); // DENSE: for keeping buildings off the road
  const tanAt = p => CURVE.getTangentAt(Math.min(1, Math.max(0, p / (PLEN - 1))));
  function nodePos(id) { const nd = N[id], b = SAMP[nd.p], t = tanAt(nd.p); return new T.Vector3(b.x - t.z * nd.lane * .42, .44, b.z + t.x * nd.lane * .42); }
  const FORKS = [[.6, 11.4], [54.6, 66.4], [107.6, 119.4]], inFork = p => FORKS.some(([a, b]) => p >= a && p <= b);
  const TYPE_COL = { pay: 0x22b45a, act: 0xff8a1f, pet: 0x9b5cff, house: 0x2f7cf6, baby: 0xff5f9e, baby2: 0xff5f9e, stw: 0xf5b800, risk: 0xd82e2e, stop: 0xd8202f, start: 0x6a6a7a, retire: 0xc79a1a };
  function spaceTex(k) {
    return E.tex.canvas('lr2' + k, 128, 128, (x, w, h) => {
      const c = '#' + TYPE_COL[k].toString(16).padStart(6, '0');
      x.fillStyle = c; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(255,255,255,.18)'; x.fillRect(0, 0, w, h * .45);
      x.fillStyle = '#fff'; x.beginPath(); x.arc(w / 2, h / 2, 46, 0, 7); x.fill();
      x.fillStyle = c; x.strokeStyle = c; x.lineWidth = 8; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '400 62px "Lilita One", Fredoka, sans-serif';
      const sym = { pay: '$', act: '!', stw: '★', risk: '?', start: 'GO', retire: '♛' }[k];
      if (k === 'start') x.font = '400 40px "Lilita One", Fredoka, sans-serif';
      if (sym) x.fillText(sym, w / 2, h / 2 + 4);
      if (k === 'stop') { x.beginPath(); for (let i = 0; i < 8; i++) { const a = Math.PI / 8 + i * Math.PI / 4; x.lineTo(w / 2 + Math.cos(a) * 40, h / 2 + Math.sin(a) * 40); } x.fill(); x.fillStyle = '#fff'; x.font = '400 26px "Lilita One", Fredoka, sans-serif'; x.fillText('STOP', w / 2, h / 2 + 2); }
      if (k === 'house') { x.beginPath(); x.moveTo(34, 64); x.lineTo(64, 36); x.lineTo(94, 64); x.fill(); x.fillRect(42, 62, 44, 30); x.fillStyle = '#fff'; x.fillRect(58, 72, 12, 20); }
      if (k === 'pet') { x.beginPath(); x.arc(64, 74, 16, 0, 7); x.fill(); for (const [a, b] of [[42, 52], [55, 42], [73, 42], [86, 52]]) { x.beginPath(); x.arc(a, b, 8, 0, 7); x.fill(); } }
      if (k === 'baby') { x.beginPath(); x.arc(64, 54, 17, 0, 7); x.fill(); x.beginPath(); x.arc(64, 92, 24, Math.PI, 0); x.fill(); }
      if (k === 'baby2') { for (const dx of [-17, 17]) { x.beginPath(); x.arc(64 + dx, 58, 12, 0, 7); x.fill(); x.beginPath(); x.arc(64 + dx, 90, 17, Math.PI, 0); x.fill(); } }
    }, true);
  }
  function carMesh(seat) { // a little convertible with headlights
    const g = new T.Group(), col = parseInt(SEAT[seat].slice(1), 16), m = new T.MeshPhysicalMaterial({ color: E.col(col), roughness: .2, clearcoat: 1, clearcoatRoughness: .05, metalness: .1 });
    const body = new T.Mesh(E.roundedBox(.24, .08, .44, .06, .03, 3), m); body.position.y = .03; g.add(body);
    const hood = new T.Mesh(E.roundedBox(.22, .05, .14, .04, .02, 2), m); hood.position.set(0, .1, .13); g.add(hood);
    const glass = new T.Mesh(new T.BoxGeometry(.2, .07, .015), new T.MeshPhysicalMaterial({ color: 0xbfe6ff, roughness: .05, transparent: true, opacity: .7 })); glass.position.set(0, .16, .05); glass.rotation.x = -.5; g.add(glass);
    const seatM = E.mat.plastic(0x3a2a24); const st = new T.Mesh(new T.BoxGeometry(.18, .04, .16), seatM); st.position.set(0, .12, -.07); g.add(st);
    const wh = new T.CylinderGeometry(.05, .05, .04, 14); wh.rotateZ(Math.PI / 2); const wm = E.mat.plastic(0x1e1e22, { roughness: .6 }), hub = E.mat.plastic(0xdddddd, { metalness: .6 });
    for (const [x, z] of [[-.125, .14], [.125, .14], [-.125, -.14], [.125, -.14]]) { const w = new T.Mesh(wh, wm); w.position.set(x, .05, z); g.add(w); const hb = new T.Mesh(new T.CylinderGeometry(.022, .022, .045, 10), hub); hb.rotation.z = Math.PI / 2; hb.position.set(x, .05, z); g.add(hb); }
    for (const sx of [-1, 1]) { const l = new T.Mesh(new T.SphereGeometry(.022, 10, 8), new T.MeshBasicMaterial({ color: 0xfff6c2 })); l.position.set(sx * .08, .08, .225); g.add(l); }
    g.userData.pegs = new T.Group(); g.add(g.userData.pegs); E.markShadows(g, {}); return g;
  }
  const PL = (c, o) => E.mat.plastic(c, Object.assign({ roughness: .4 }, o));
  function tree(k) { const g = new T.Group(), tr = new T.Mesh(new T.CylinderGeometry(.04, .06, .3, 8), PL(0x7a4a2a)); tr.position.y = .15; g.add(tr); const c = [0x3cae5a, 0x2f9e55, 0x5cc46a, 0x48b86a][k % 4]; for (const [x, y, z, r] of [[0, .42, 0, .22], [.1, .34, .06, .15], [-.1, .36, -.04, .16], [0, .56, 0, .14]]) { const s = new T.Mesh(new T.SphereGeometry(r, 16, 12), PL(c, { roughness: .7 })); s.position.set(x, y, z); g.add(s); } return g; }
  function pine() { const g = new T.Group(); for (let i = 0; i < 3; i++) { const c = new T.Mesh(new T.ConeGeometry(.24 - i * .06, .3, 12), PL(0x1f7a44, { roughness: .7 })); c.position.y = .3 + i * .17; g.add(c); } const t = new T.Mesh(new T.CylinderGeometry(.04, .05, .2, 6), PL(0x6a3a1a)); t.position.y = .1; g.add(t); return g; }
  function house(c, r) { const g = new T.Group(), b = new T.Mesh(E.roundedBox(.42, .3, .36, .03, .015, 2), PL(c)); g.add(b); const roof = new T.Mesh(new T.ConeGeometry(.34, .24, 4), PL(r, { roughness: .5 })); roof.rotation.y = Math.PI / 4; roof.position.y = .42; roof.scale.set(1, 1, .85); g.add(roof); const d = new T.Mesh(new T.PlaneGeometry(.08, .14), PL(0x6a3a1a)); d.position.set(0, .07, .181); g.add(d); for (const sx of [-1, 1]) { const w = new T.Mesh(new T.PlaneGeometry(.08, .08), new T.MeshBasicMaterial({ color: 0xfff1a8 })); w.position.set(sx * .13, .17, .181); g.add(w); } return g; }
  function landmark(kind) {
    const g = new T.Group();
    if (kind === 'grad') { // a university with columns and a dome
      const b = new T.Mesh(E.roundedBox(1.1, .5, .55, .03, .015, 2), PL(0xf3ead8)); g.add(b); for (let i = 0; i < 6; i++) { const c = new T.Mesh(new T.CylinderGeometry(.035, .035, .45, 10), PL(0xffffff)); c.position.set(-.4 + i * .16, .25, .32); g.add(c); }
      const ped = new T.Mesh(new T.CylinderGeometry(.62, .62, .14, 3, 1), PL(0xf3ead8)); ped.rotation.set(Math.PI / 2, 0, Math.PI / 6); ped.scale.set(1, .5, 1); ped.position.set(0, .58, .2); g.add(ped);
      const dome = new T.Mesh(new T.SphereGeometry(.2, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), PL(0x4a7ad8, { metalness: .3 })); dome.position.set(0, .5, -.05); g.add(dome);
    } else if (kind === 'marry') { // a white chapel with a steeple and a bell
      const b = new T.Mesh(E.roundedBox(.5, .45, .7, .03, .015, 2), PL(0xffffff)); g.add(b); const roof = new T.Mesh(new T.CylinderGeometry(.01, .4, .3, 4), PL(0xd8506a)); roof.rotation.y = Math.PI / 4; roof.scale.z = 1.6; roof.position.y = .6; g.add(roof);
      const tw = new T.Mesh(new T.BoxGeometry(.18, .5, .18), PL(0xffffff)); tw.position.set(0, .7, .32); g.add(tw); const sp = new T.Mesh(new T.ConeGeometry(.14, .35, 4), PL(0xd8506a)); sp.position.set(0, 1.12, .32); sp.rotation.y = Math.PI / 4; g.add(sp);
      const heart = new T.Mesh(new T.SphereGeometry(.06, 12, 8), new T.MeshBasicMaterial({ color: 0xff5f9e })); heart.position.set(0, .3, .36); g.add(heart);
    } else if (kind === 'night') { // a schoolhouse with glowing windows
      const b = new T.Mesh(E.roundedBox(.7, .4, .45, .03, .015, 2), PL(0xc8483a)); g.add(b); const roof = new T.Mesh(new T.CylinderGeometry(.01, .45, .25, 4), PL(0x3a3a4a)); roof.rotation.y = Math.PI / 4; roof.scale.x = 1.4; roof.position.y = .52; g.add(roof);
      for (const sx of [-1, 0, 1]) { const w = new T.Mesh(new T.PlaneGeometry(.12, .12), new T.MeshBasicMaterial({ color: 0xffe27a })); w.position.set(sx * .2, .22, .231); g.add(w); }
      const moon = new T.Mesh(new T.SphereGeometry(.08, 12, 8), new T.MeshBasicMaterial({ color: 0xfff6c2 })); moon.position.set(.35, 1.0, 0); g.add(moon);
    } else if (kind === 'fork') { // a signpost with two arrows
      const post = new T.Mesh(new T.CylinderGeometry(.03, .03, .7, 8), PL(0x7a4a2a)); post.position.y = .35; g.add(post);
      for (const [y, a, c] of [[.6, .5, 0xffd23f], [.45, -.5, 0x3f8cff]]) { const s = new T.Mesh(new T.BoxGeometry(.4, .1, .03), PL(c)); s.position.set(0, y, 0); s.rotation.y = a; g.add(s); }
    } else if (kind === 'baby') { // the Baby STOP: a pink nursery with a big pram out front
      const h = new T.Mesh(E.roundedBox(.5, .34, .42, .03, .015, 2), PL(0xffc2da)); g.add(h);
      const roof = new T.Mesh(new T.ConeGeometry(.42, .26, 4), PL(0xff5f9e)); roof.position.y = .47; roof.rotation.y = Math.PI / 4; g.add(roof);
      const door = new T.Mesh(E.roundedBox(.12, .2, .02, .02, .01, 2), PL(0xffffff)); door.position.set(0, 0, .215); g.add(door);
      const heart = new T.Mesh(new T.SphereGeometry(.05, 12, 10), PL(0xff3d7f)); heart.scale.set(1.3, 1, .5); heart.position.set(0, .27, .22); g.add(heart);
      const pram = new T.Group(); pram.position.set(.42, 0, .18); g.add(pram);
      const tub = new T.Mesh(new T.SphereGeometry(.12, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), PL(0x8fd3ff)); tub.rotation.x = Math.PI; tub.position.y = .2; pram.add(tub);
      const hood = new T.Mesh(new T.SphereGeometry(.12, 16, 10, 0, Math.PI, 0, Math.PI / 2), PL(0x3f8cff)); hood.position.set(0, .2, 0); hood.rotation.y = Math.PI / 2; pram.add(hood);
      for (const [x, z] of [[-.08, -.08], [.08, -.08], [-.08, .08], [.08, .08]]) { const w = new T.Mesh(new T.TorusGeometry(.04, .012, 6, 14), PL(0x333344)); w.position.set(x, .045, z); w.rotation.y = Math.PI / 2; pram.add(w); }
    } else if (kind === 'retire') { // the retirement mansion
      const b = new T.Mesh(E.roundedBox(1.2, .55, .6, .03, .015, 2), PL(0xfff4dc)); g.add(b); const r = new T.Mesh(new T.CylinderGeometry(.01, .75, .35, 4), PL(0xc79a1a, { metalness: .5, roughness: .3 })); r.rotation.y = Math.PI / 4; r.scale.z = .6; r.position.y = .73; g.add(r);
      for (let i = 0; i < 4; i++) { const c = new T.Mesh(new T.CylinderGeometry(.04, .04, .5, 10), PL(0xffffff)); c.position.set(-.3 + i * .2, .25, .34); g.add(c); } for (const sx of [-1, 1]) { const w = new T.Mesh(new T.PlaneGeometry(.12, .14), new T.MeshBasicMaterial({ color: 0xfff1a8 })); w.position.set(sx * .45, .3, .301); g.add(w); }
    } else if (kind === 'start') { // a starting arch
      for (const sx of [-1, 1]) { const p = new T.Mesh(new T.CylinderGeometry(.04, .04, .8, 8), PL(0xffffff)); p.position.set(sx * .55, .4, 0); g.add(p); }
      const sign = new T.Mesh(new T.PlaneGeometry(1.2, .26), new T.MeshBasicMaterial({ map: E.tex.canvas('lrstart', 256, 56, (x) => { x.fillStyle = '#d8202f'; x.beginPath(); x.roundRect(0, 0, 256, 56, 14); x.fill(); x.fillStyle = '#fff'; x.font = '400 38px "Lilita One", Fredoka, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('LIFE ROAD', 128, 30); }, true), side: T.DoubleSide })); sign.position.y = .85; g.add(sign);
    }
    E.markShadows(g, {}); return g;
  }
  function roadGeometry() { // a ribbon of asphalt following the curve, wider where the road forks
    const CLEN = CURVE.getLength();
    const n = 500, pos = [], uv = [], idx = []; let len = 0, prev = null;
    for (let i = 0; i <= n; i++) {
      const u = i / n, p = CURVE.getPointAt(u), t = CURVE.getTangentAt(u), pp = u * (PLEN - 1);
      // widen smoothly into each fork and back out again (a sudden step makes a jagged, flickering edge)
      const sm = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
      const fk = Math.max(...FORKS.map(([a, b]) => Math.min(sm((pp - a + .45) / .7), sm((b + .45 - pp) / .7))));
      const half = .36 + .4 * fk; // wide enough for two lanes, never so wide that side-by-side rows touch
      if (prev) len += p.distanceTo(prev); prev = p;
      // in a bend the inside edge must stay within the curve's radius, or the strip folds back over itself and flickers
      const du = 1 / n, ta = CURVE.getTangentAt(Math.max(0, u - du)), tb = CURVE.getTangentAt(Math.min(1, u + du));
      const ang = Math.abs(Math.atan2(ta.x * tb.z - ta.z * tb.x, ta.x * tb.x + ta.z * tb.z)), R = ang > 1e-4 ? (CLEN * 2 * du) / ang : 1e9;
      const leftIn = (-t.z) * (tb.x - ta.x) + t.x * (tb.z - ta.z) > 0, cap = Math.max(.36, R * .45);
      const hl = leftIn ? Math.min(half, cap) : half, hr = leftIn ? half : Math.min(half, cap);
      // three points across: left edge, the true centre line (where the yellow dashes run) and right edge
      const ry = .366 + u * .006; pos.push(p.x - t.z * hl, ry, p.z + t.x * hl, p.x, ry, p.z, p.x + t.z * hr, ry, p.z - t.x * hr); uv.push(0, len / .9, .5, len / .9, 1, len / .9);
      if (i) { const a = (i - 1) * 3; idx.push(a, a + 1, a + 3, a + 1, a + 4, a + 3, a + 1, a + 2, a + 4, a + 2, a + 5, a + 4); }
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
  }
  class View extends GN.BaseView {
    build() { loadArt(() => { if (this.state) this.syncHud(); });
      const BW = W + 7.0, BD = H + 5.2; // the board: the road plus a scenic border all round
      const st = this.stage = new E.Stage({ elev: 54, size: [W + 3.4, 2, H + 2.2], target: [0, .2, .2], margin: .02, shadowSize: 12, key: 2.4, keyPos: [-5, 14, 8], maxZoom: 3.6 });
      st.root.add(GN.softRect(BW + 3, BD + 3, .7));
      st.add(new T.Mesh(E.roundedBox(BW + .2, .3, BD + .2, .6, .1, 4), PL(0x6a4a2a, { roughness: .8 })));
      const grass = new T.Mesh(E.roundedBox(BW, .06, BD, .55, .03, 3), new T.MeshStandardMaterial({ map: E.tex.speckle('lrgrass3', '#86d470', '#6cbf5a', '#a8e690', 10), roughness: .9 })); grass.position.y = .3; st.add(grass);
      // the road itself
      const roadTex = E.tex.canvas('lrroad', 128, 128, (x, w, h) => { x.fillStyle = '#4a4a55'; x.fillRect(0, 0, w, h); for (let i = 0; i < 300; i++) { x.fillStyle = `rgba(255,255,255,${Math.random() * .06})`; x.fillRect(Math.random() * w, Math.random() * h, 2, 2); } x.fillStyle = '#f4f4f4'; x.fillRect(4, 0, 5, h); x.fillRect(w - 9, 0, 5, h); x.fillStyle = '#ffd23f'; x.fillRect(w / 2 - 3, 0, 6, h * .5); }, true);
      roadTex.wrapS = roadTex.wrapT = T.RepeatWrapping;
      const road = new T.Mesh(roadGeometry(), new T.MeshStandardMaterial({ map: roadTex, roughness: .85, side: T.DoubleSide })); road.receiveShadow = true; st.root.add(road);
      // spaces: coloured plates with an icon
      const plate = E.roundedBox(.5, .05, .4, .08, .02, 2), plateM = {}, plateAt = {};
      N.forEach((nd, id) => {
        const p = nodePos(id), t = tanAt(nd.p), pk = nd.k === 'baby' && nd.sub === '2' ? 'baby2' : nd.k;
        plateM[pk] || (plateM[pk] = new T.MeshStandardMaterial({ map: spaceTex(pk), roughness: .45, toneMapped: false }));
        const d = new T.Object3D(); d.position.set(p.x, .378, p.z); d.rotation.y = Math.atan2(t.x, t.z) + Math.PI / 2; d.updateMatrix(); (plateAt[pk] = plateAt[pk] || []).push(d.matrix.clone());
        if (nd.k === 'stop' || nd.k === 'retire' || nd.k === 'start') {
          const kind = nd.k === 'stop' ? (nd.sub === 'family' || nd.sub === 'risky' ? 'fork' : nd.sub) : nd.k, lm = landmark(kind);
          // put the building on open grass beside its space: try both sides and a few distances, keep the spot farthest from any road
          const side0 = (SAMP[nd.p].z > 0 ? 1 : -1) * (nd.p % 2 ? 1 : -1); let best = null, bestC = -1e9;
          for (const sd of [side0, -side0]) for (const d of [1.0, 1.15, .9, 1.3]) for (const al of [0, .45, -.45, .9, -.9]) {
            const x = Math.max(-W / 2 - 1.1, Math.min(W / 2 + 1.1, p.x - t.z * sd * d + t.x * al)), z = Math.max(-H / 2 - .5, Math.min(H / 2 + .5, p.z + t.x * sd * d + t.z * al));
            let c = 1e9; for (let k = 0; k < DENSE.length; k++) { const q = DENSE[k]; c = Math.min(c, Math.hypot(q.x - x, q.z - z) - (inFork(k * (PLEN - 1) / (DENSE.length - 1)) ? .78 : .38)); }
            c -= d * .05 + Math.abs(al) * .08; // prefer close to its own space
            if (c > bestC) { bestC = c; best = [x, z]; }
          }
          lm.position.set(best[0], .33, best[1]); lm.rotation.y = Math.atan2(p.x - lm.position.x, p.z - lm.position.z); st.root.add(lm);
          if (nd.k === 'stop') { const pole = new T.Mesh(new T.CylinderGeometry(.015, .015, .4, 6), PL(0xdddddd)); pole.position.set(p.x + t.z * .3, .53, p.z - t.x * .3); const sg = new T.Mesh(new T.CylinderGeometry(.13, .13, .025, 8), new T.MeshStandardMaterial({ map: spaceTex('stop'), roughness: .4 })); sg.rotation.x = Math.PI / 2; sg.position.set(p.x + t.z * .3, .78, p.z - t.x * .3); st.root.add(pole, sg); }
        }
      });
      /* one instanced mesh per kind of space: same look, far fewer draw calls on phones */
      for (const pk in plateAt) { const im = new T.InstancedMesh(plate, plateM[pk], plateAt[pk].length); plateAt[pk].forEach((mx, i) => im.setMatrixAt(i, mx)); im.castShadow = true; im.frustumCulled = false; st.root.add(im); }
      this.scenery(st, BW, BD);
      // a playground near the family road, with children playing
      { const p0 = nodePos(fam.first + 6), t0 = tanAt(N[fam.first + 6].p), pg = new T.Group(); const side = 1.25;
        const frame = PL(0xff5f9e, { roughness: .3 }), seatM = PL(0x2f7cf6);
        for (const sx of [-1, 1]) { const leg = new T.Mesh(new T.CylinderGeometry(.02, .02, .5, 6), frame); leg.position.set(sx * .3, .25, 0); leg.rotation.z = sx * .15; pg.add(leg); }
        const bar = new T.Mesh(new T.CylinderGeometry(.02, .02, .7, 6), frame); bar.rotation.z = Math.PI / 2; bar.position.y = .5; pg.add(bar);
        for (const sx of [-1, 1]) { const sw = new T.Mesh(new T.BoxGeometry(.1, .015, .06), seatM); sw.position.set(sx * .14, .2, 0); pg.add(sw); }
        const slide = new T.Mesh(new T.BoxGeometry(.14, .02, .6), PL(0xffd23f)); slide.position.set(.55, .2, .1); slide.rotation.x = .6; pg.add(slide);
        const kid = (c, x, z) => { const f = new T.Group(); const b = new T.Mesh(new T.CylinderGeometry(.03, .04, .09, 10), PL(c)); b.position.y = .045; const h = new T.Mesh(new T.SphereGeometry(.035, 12, 10), PL(0xf2c7a5)); h.position.y = .12; f.add(b, h); f.position.set(x, 0, z); f.scale.setScalar(1.3); pg.add(f); };
        kid(0xffd23f, -.14, .02); kid(0x3ddc97, .55, .4); kid(0xff9a3c, -.5, .3); kid(0xc07bff, .2, .35);
        pg.position.set(p0.x - t0.z * side, .33, p0.z + t0.x * side); E.markShadows(pg, {}); st.root.add(pg); }
      // the spinner on its pedestal
      this.spinner = new T.Group(); const wheelTex = E.tex.canvas('lrwheel2', 512, 512, (x) => { const c = 256; for (let k = 0; k < 10; k++) { const g = x.createRadialGradient(c, c, 20, c, c, 250); g.addColorStop(0, k % 2 ? '#3a3a46' : '#ff4a4a'); g.addColorStop(1, k % 2 ? '#15151c' : '#b81a24'); x.fillStyle = g; x.beginPath(); x.moveTo(c, c); x.arc(c, c, 252, -Math.PI / 2 + k * Math.PI / 5, -Math.PI / 2 + (k + 1) * Math.PI / 5); x.fill(); x.strokeStyle = '#ffd45c'; x.lineWidth = 4; x.stroke(); x.save(); x.translate(c, c); x.rotate(k * Math.PI / 5 + Math.PI / 10); x.fillStyle = '#fff'; x.font = '400 64px "Lilita One", Fredoka, sans-serif'; x.textAlign = 'center'; x.fillText(String(k + 1), 0, -170); x.restore(); } x.fillStyle = '#ffd45c'; x.beginPath(); x.arc(c, c, 40, 0, 7); x.fill(); }, true);
      this.wheel = new T.Mesh(new T.CylinderGeometry(.9, .9, .08, 64), [PL(0xffd45c, { metalness: .5, roughness: .3 }), new T.MeshPhysicalMaterial({ map: wheelTex, roughness: .25, clearcoat: 1, toneMapped: false }), PL(0xffd45c)]); this.wheel.position.y = .62; this.spinner.add(this.wheel);
      const rim = new T.Mesh(new T.TorusGeometry(.93, .05, 12, 64), PL(0xffd45c, { metalness: .6, roughness: .25 })); rim.rotation.x = Math.PI / 2; rim.position.y = .64; this.spinner.add(rim);
      const base = new T.Mesh(new T.CylinderGeometry(1.0, 1.12, .3, 48), PL(0x5a3a8a, { roughness: .3, clearcoat: 1 })); base.position.y = .45; this.spinner.add(base);
      const ptr = new T.Mesh(new T.ConeGeometry(.1, .3, 8), PL(0xffffff)); ptr.rotation.x = Math.PI / 2; ptr.position.set(0, .72, -1.02); this.spinner.add(ptr);
      this.spinner.position.set(W / 2 + 2.3, 0, -H / 2 - .4); /* out on the border, clear of the road */ E.markShadows(this.spinner, {}); st.add(this.spinner);
      this.cars = []; return st;
    }
    /* ---- the countryside: flowers and bushes between the roads; forests, a town, a lake, mountains, a windmill,
       a Ferris wheel and hot-air balloons around the edge. Repeated things are instanced, so phones stay smooth. ---- */
    scenery(st, BW, BD) {
      const clear = (x, z) => { let c = 1e9; for (let k = 0; k < DENSE.length; k += 2) { const q = DENSE[k]; c = Math.min(c, Math.hypot(q.x - x, q.z - z) - (inFork(k * (PLEN - 1) / (DENSE.length - 1)) ? .78 : .38)); } return c; };
      const hx = BW / 2 - .35, hz = BD / 2 - .35, inBoard = (x, z) => Math.abs(x) < hx && Math.abs(z) < hz;
      const rr = k => { const v = Math.sin(k * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
      const m4 = new T.Matrix4(), q = new T.Quaternion(), one = new T.Vector3(1, 1, 1), col = new T.Color();
      const inst = (geo, mat, list) => { if (!list.length) return; const im = new T.InstancedMesh(geo, mat, list.length); list.forEach(([x, y, z, sx, sy, sz, c, ry], i) => { q.setFromAxisAngle(new T.Vector3(0, 1, 0), ry || 0); m4.compose(new T.Vector3(x, y, z), q, new T.Vector3(sx, sy ?? sx, sz ?? sx)); im.setMatrixAt(i, m4); if (c != null) im.setColorAt(i, col.copy(E.col(c))); }); im.castShadow = true; im.receiveShadow = true; st.root.add(im); return im; };
      const flowers = [], bushes = [], crowns = [], trunks = [], cones = [], homes = [], lamps = [];
      const FL = [0xff5f9e, 0xffd23f, 0xffffff, 0xc07bff, 0xff7a3c, 0x5cc8ff], GR = [0x3cae5a, 0x2f9e55, 0x5cc46a, 0x48b86a, 0x6cc860];
      const roadX = W / 2 + H / 18 + .5, roadZ = H / 2 + .5; // the road's own rectangle; outside it is the border
      const lx = -BW / 2 + 1.9, lz = BD / 2 - 1.5;
      const KEEP = [[lx, lz, 2.0], [-BW / 2 + 1.1, -1.2, .8], [BW / 2 - 1.3, 1.6, 1.1], [W / 2 + 2.3, -H / 2 - .4, 1.5]]; // lake, windmill, Ferris wheel, spinner
      const kept = (x, z) => KEEP.some(([a, b, r]) => Math.hypot(x - a, (z - b) * (a === lx ? 1.5 : 1)) < r);
      let k = 0;
      for (let x = -hx; x <= hx; x += .36) for (let z = -hz; z <= hz; z += .36) {
        k++; const jx = x + (rr(k) - .5) * .25, jz = z + (rr(k + 9) - .5) * .25, c = clear(jx, jz), r = rr(k + 3);
        const border = Math.abs(jx) > roadX || Math.abs(jz) > roadZ;
        if (c < .14) continue;
        if (!border) { // between the rows of road: flowers, bushes and the odd lamp post
          if (r < .5) flowers.push([jx, .375, jz, .035 + rr(k + 5) * .02, null, null, FL[k % FL.length]]);
          else if (r < .62 && c > .26) bushes.push([jx, .39, jz, .11 + rr(k) * .05, .07, .11, GR[k % GR.length]]);
          else if (r < .64 && c > .22) lamps.push([jx, jz]);
          continue;
        }
        if (kept(jx, jz)) continue;
        if (c < .5) { if (r < .6) flowers.push([jx, .375, jz, .04, null, null, FL[k % FL.length]]); continue; }
        if (jz > roadZ && Math.abs(jx) < roadX - .5) { // the near edge stays low, so nothing hides the road
          if (r < .25 && c > .3) bushes.push([jx, .39, jz, .14, .09, .14, GR[k % GR.length]]); else if (r < .7) flowers.push([jx, .375, jz, .045, null, null, FL[k % FL.length]]); continue; }
        if (jz < -roadZ - 1.4) continue; // the back edge belongs to the mountains
        if (r < .3) { const s = .8 + rr(k + 1) * .6, g = GR[k % GR.length]; trunks.push([jx, .33, jz, s, s, s]); crowns.push([jx, .33 + .42 * s, jz, .22 * s, null, null, g], [jx + .1 * s, .33 + .34 * s, jz + .06 * s, .15 * s, null, null, g], [jx, .33 + .56 * s, jz, .14 * s, null, null, g]); }
        else if (r < .45) { const s = .8 + rr(k + 2) * .7; for (let i = 0; i < 3; i++) cones.push([jx, .33 + (.3 + i * .17) * s, jz, (.24 - i * .06) * s, .3 * s, (.24 - i * .06) * s, 0x1f7a44]); }
        else if (r < .52 && homes.length < 14 && jz > 0) homes.push([jx, jz, k]);
        else if (r < .75) flowers.push([jx, .375, jz, .045, null, null, FL[k % FL.length]]);
      }
      const ball = new T.SphereGeometry(1, 10, 8), crownG = new T.SphereGeometry(1, 16, 12), trunkG = new T.CylinderGeometry(.04, .06, .3, 8); trunkG.translate(0, .15, 0);
      inst(ball, PL(0xffffff, { roughness: .5 }), flowers);
      inst(crownG, PL(0xffffff, { roughness: .8 }), bushes);
      inst(trunkG, PL(0x7a4a2a), trunks);
      inst(crownG, PL(0xffffff, { roughness: .7 }), crowns);
      inst(new T.ConeGeometry(1, 1, 12), PL(0xffffff, { roughness: .7 }), cones);
      const HC = [[0xffd9a8, 0xd8503a], [0xcfe6ff, 0x3a5a8a], [0xfff0c8, 0x6a3a8a], [0xffe0ec, 0x2f7a5a], [0xe8f0d8, 0xc0602a]];
      homes.forEach(([x, z, k]) => { const c = HC[k % HC.length], o = house(c[0], c[1]); o.rotation.y = k; o.scale.setScalar(1.25); o.position.set(x, .33, z); E.markShadows(o, {}); st.root.add(o); });
      lamps.forEach(([x, z]) => { const g = new T.Group(), pole = new T.Mesh(new T.CylinderGeometry(.012, .016, .32, 6), PL(0x333344)); pole.position.y = .16; const bulb = new T.Mesh(new T.SphereGeometry(.035, 10, 8), new T.MeshBasicMaterial({ color: 0xfff2b0 })); bulb.position.y = .34; g.add(pole, bulb); g.position.set(x, .33, z); st.root.add(g); });
      // snowy mountains along the back
      for (let i = 0; i < 8; i++) { const x = -BW / 2 + 1.2 + i * (BW - 4.4) / 7 + (rr(i + 40) - .5) * .6, /* stop short of the spinner corner */ h = 1.1 + rr(i + 50) * 1.1, r = .9 + rr(i + 60) * .5, m = new T.Group();
        const rock = new T.Mesh(new T.ConeGeometry(r, h, 7), PL(i % 2 ? 0x7d8aa6 : 0x8f9bb8, { roughness: .9, flatShading: true })); rock.position.y = h / 2; m.add(rock);
        const snow = new T.Mesh(new T.ConeGeometry(r * .42, h * .42, 7), PL(0xffffff, { roughness: .6, flatShading: true })); snow.position.y = h - h * .21 + .01; m.add(snow);
        m.position.set(x, .33, -BD / 2 + .9 + rr(i + 70) * .4); E.markShadows(m, {}); st.root.add(m); }
      // a lake with a dock and ducks, front left
      const lake = new T.Group();
      const water = new T.Mesh(new T.CircleGeometry(1, 40), new T.MeshPhysicalMaterial({ color: E.col(0x3aa8e8), roughness: .15, clearcoat: 1, transparent: true, opacity: .92 })); water.rotation.x = -Math.PI / 2; water.scale.set(1.5, .95, 1); water.position.y = .368; lake.add(water); // just above the grass
      const shore = new T.Mesh(new T.RingGeometry(1, 1.12, 40), PL(0xe8d9a8)); shore.rotation.x = -Math.PI / 2; shore.scale.set(1.5, .95, 1); shore.position.y = .366; lake.add(shore);
      const dock = new T.Mesh(new T.BoxGeometry(.7, .04, .18), PL(0x9a6a3a)); dock.position.set(1.1, .39, -.2); lake.add(dock);
      const ducks = []; for (let i = 0; i < 3; i++) { const d = new T.Group(), b = new T.Mesh(new T.SphereGeometry(.07, 12, 10), PL(0xffd23f)); b.scale.set(1.2, .8, 1); const h = new T.Mesh(new T.SphereGeometry(.04, 10, 8), PL(0xffd23f)); h.position.set(.07, .06, 0); const bk = new T.Mesh(new T.ConeGeometry(.018, .05, 6), PL(0xff8a1f)); bk.rotation.z = -Math.PI / 2; bk.position.set(.12, .06, 0); d.add(b, h, bk); lake.add(d); ducks.push(d); }
      lake.position.set(lx, 0, lz); E.markShadows(lake, {}); st.root.add(lake);
      // a windmill on the left and a Ferris wheel on the right, both turning
      const mill = new T.Group(); { const tower = new T.Mesh(new T.CylinderGeometry(.18, .3, 1.1, 10), PL(0xf3ead8)); tower.position.y = .55; const cap = new T.Mesh(new T.ConeGeometry(.24, .3, 10), PL(0xc0503a)); cap.position.y = 1.25; mill.add(tower, cap);
        const blades = new T.Group(); for (let i = 0; i < 4; i++) { const b = new T.Mesh(new T.BoxGeometry(.08, .62, .02), PL(0xffffff)); b.position.y = .33; const arm = new T.Group(); arm.add(b); arm.rotation.z = i * Math.PI / 2; blades.add(arm); }
        blades.position.set(0, 1.05, .22); mill.add(blades); mill.userData.blades = blades; }
      mill.position.set(-BW / 2 + 1.1, .33, -1.2); mill.rotation.y = .6; E.markShadows(mill, {}); st.root.add(mill);
      const fw = new T.Group(); { const wheel = new T.Group(); const rim = new T.Mesh(new T.TorusGeometry(.7, .025, 8, 40), PL(0xff5f9e)); wheel.add(rim);
        for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, sp = new T.Mesh(new T.CylinderGeometry(.008, .008, .7, 4), PL(0xffffff)); sp.position.set(Math.cos(a) * .35, Math.sin(a) * .35, 0); sp.rotation.z = a - Math.PI / 2; wheel.add(sp);
          const cab = new T.Mesh(new T.BoxGeometry(.11, .1, .1), PL([0xffd23f, 0x3f8cff, 0x3ddc97, 0xff7a3c, 0xc07bff][i % 5])); cab.position.set(Math.cos(a) * .7, Math.sin(a) * .7 - .06, 0); cab.userData.cab = 1; wheel.add(cab); }
        wheel.position.y = .95; fw.add(wheel); fw.userData.wheel = wheel;
        for (const sx of [-1, 1]) { const leg = new T.Mesh(new T.CylinderGeometry(.025, .025, 1.0, 6), PL(0xffffff)); leg.position.set(sx * .3, .48, 0); leg.rotation.z = sx * .32; fw.add(leg); } }
      fw.position.set(BW / 2 - 1.3, .33, 1.6); fw.rotation.y = -.5; E.markShadows(fw, {}); st.root.add(fw);
      // hot-air balloons and clouds drifting above
      const balloons = []; [[-4, 2.8, -3, 0xff5f9e], [3.5, 3.2, -5, 0xffd23f], [7, 2.6, 4, 0x3f8cff]].forEach(([x, y, z, c], i) => { const b = new T.Group(), env = new T.Mesh(new T.SphereGeometry(.36, 20, 16), PL(c, { roughness: .35 })); env.scale.y = 1.15;
        const band = new T.Mesh(new T.TorusGeometry(.33, .03, 8, 24), PL(0xffffff)); band.rotation.x = Math.PI / 2; band.position.y = -.1; const bask = new T.Mesh(new T.BoxGeometry(.13, .1, .13), PL(0x9a6a3a)); bask.position.y = -.62; b.add(env, band, bask);
        for (const [dx, dz] of [[-.05, -.05], [.05, -.05], [-.05, .05], [.05, .05]]) { const r = new T.Mesh(new T.CylinderGeometry(.004, .004, .24, 3), PL(0x553322)); r.position.set(dx, -.46, dz); b.add(r); }
        b.position.set(x, y, z); b.userData.base = [x, y, z, i]; st.root.add(b); balloons.push(b); });
      const clouds = []; for (let i = 0; i < 5; i++) { const c = new T.Group(); for (let j = 0; j < 4; j++) { const p = new T.Mesh(new T.SphereGeometry(.3 + rr(i * 7 + j) * .2, 14, 10), new T.MeshStandardMaterial({ color: 0xffffff, roughness: 1, transparent: true, opacity: .9 })); p.position.set(j * .32 - .5, rr(i + j) * .12, rr(j * 3 + i) * .2); c.add(p); } c.position.set(-BW / 2 + i * BW / 4.5, 3.6 + rr(i + 80) * .8, -BD / 2 + 1 + rr(i + 90) * 4); st.root.add(c); clouds.push(c); }
      st.onUpdate(dt => { const t = E.time * .001;
        mill.userData.blades.rotation.z += dt * .0012;
        const wh = fw.userData.wheel; wh.rotation.z += dt * .00035; wh.children.forEach(o => { if (o.userData.cab) o.rotation.z = -wh.rotation.z; });
        balloons.forEach(b => { const [x, y, z, i] = b.userData.base; b.position.set(x + Math.sin(t * .2 + i) * .4, y + Math.sin(t * .7 + i * 2) * .12, z + Math.cos(t * .15 + i) * .3); });
        clouds.forEach((c, i) => { c.position.x += dt * .00012 * (1 + i * .2); if (c.position.x > BW / 2 + 1.5) c.position.x = -BW / 2 - 1.5; });
        ducks.forEach((d, i) => { const a = t * .25 + i * 2.1; d.position.set(Math.cos(a) * .9, .39, Math.sin(a) * .5); d.rotation.y = -a - Math.PI / 2; });
      });
    }
    me() { const m = this.ctx.mySeat(); return m == null ? 0 : m; }
    carSpot(seat, id) { const p = nodePos(id), o = [[-.12, -.07], [.12, -.07], [-.12, .08], [.12, .08]][seat]; return new T.Vector3(p.x + o[0], .41, p.z + o[1]); }
    placeCars() {
      const s = this.state;
      while (this.cars.length < s.n) { const c = carMesh(this.cars.length); c.scale.setScalar(1.25); this.stage.add(c); this.cars.push(c); }
      s.pos.forEach((id, seat) => { this.cars[seat].position.copy(this.carSpot(seat, id)); this.pegs(seat); });
    }
    pegs(seat) { // you and a spouse up front, the kids in the back seat, more kids in a trailer
      const s = this.state, car = this.cars[seat], g = car.userData.pegs, kids = s.kids[seat], key = (s.spouse[seat] ? 1 : 0) + ':' + kids;
      if (g.userData.key === key) return; g.userData.key = key; g.clear();
      const person = (col, kid) => { const f = new T.Group(), sc = kid ? .7 : 1; const b = new T.Mesh(new T.CylinderGeometry(.026, .034, .07, 12), E.mat.plastic(col, { roughness: .3, clearcoat: .6 })); b.position.y = .035; const hd = new T.Mesh(new T.SphereGeometry(.03, 14, 10), E.mat.plastic(0xf2c7a5, { roughness: .4 })); hd.position.y = .1; const hair = new T.Mesh(new T.SphereGeometry(.031, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), E.mat.plastic(kid ? 0x8a5530 : 0x3a2a24)); hair.position.y = .104; f.add(b, hd, hair); f.scale.setScalar(sc * 1.25); return f; };
      const add = (f, x, z) => { f.position.set(x, .12, z); g.add(f); };
      add(person(0x3f8cff), -.055, -.02); if (s.spouse[seat]) add(person(0xff5f9e), .055, -.02);
      const kc = [0xffd23f, 0x3ddc97, 0xff9a3c, 0xc07bff, 0x4fe0e8, 0xff7ac8];
      for (let k = 0; k < Math.min(kids, 2); k++) add(person(kc[k], true), k ? .055 : -.055, -.12);
      if (kids > 2) { // a trailer for the rest of the family
        const tr = new T.Group(), body = new T.Mesh(E.roundedBox(.2, .07, .2, .04, .02, 2), E.mat.plastic(0xf3ead8, { roughness: .4 })); body.position.y = .03; tr.add(body);
        const wh = new T.CylinderGeometry(.035, .035, .03, 12); wh.rotateZ(Math.PI / 2); for (const x of [-.11, .11]) { const w = new T.Mesh(wh, E.mat.plastic(0x1e1e22)); w.position.set(x, .035, 0); tr.add(w); }
        for (let k = 2; k < Math.min(kids, 6); k++) { const f = person(kc[k], true); f.position.set(((k - 2) % 2 ? .05 : -.05), .07, ((k - 2) < 2 ? .04 : -.05)); tr.add(f); }
        tr.position.set(0, 0, -.38); g.add(tr);
      }
    }
    async spinTo(v) { // turn the wheel at least three times and stop with number v exactly under the pointer
      const r = this.wheel.rotation, base = (v - 1) * Math.PI / 5 + Math.PI / 10 + Math.PI / 2, T2 = Math.PI * 2;
      const target = base + T2 * Math.ceil((r.y + 3 * T2 - base) / T2);
      this.ctx.sfx('dice'); await E.tween(r, { y: target }, { dur: 1100, ease: 'outCubic' }); }
    showCard(kind, title, line, amt, wait, pict) { // an illustrated card that pops up over the board
      if (!this.cardEl) { this.cardEl = document.createElement('div'); this.cardEl.className = 'lr-card'; (this.ctx.hud && this.ctx.hud.parentElement || document.body).appendChild(this.cardEl); this.cardEl.addEventListener('click', () => this.cardDone && this.cardDone()); }
      const col = '#' + (TYPE_COL[kind] || 0x6a6a7a).toString(16).padStart(6, '0'), icon = { pay: '$', act: '!', pet: '🐾', baby: '👶', house: '🏠', risk: '?', stop: '🛑', retire: '♛', stw: '★', start: '🎓' }[kind] || '★';
      this.cardEl.innerHTML = `<div class="lr-card-in" style="--c:${col}">${pict || ''}<div class="lr-card-top"><span class="lr-ic">${icon}</span><b>${esc(title)}</b></div><p>${esc(line || '')}</p>${amt != null ? `<div class="lr-amt ${amt < 0 ? 'neg' : 'pos'}">${GN.money(amt, true)}</div>` : ''}<small>${this.my != null ? this.ctx.t('lrTapGo') : ''}</small></div>`;
      this.cardEl.hidden = false; this.cardEl.classList.remove('show'); void this.cardEl.offsetWidth; this.cardEl.classList.add('show');
      this.ctx.sfx(amt != null && amt < 0 ? 'tick' : 'claim');
      return new Promise(r => { const done = () => { clearTimeout(tm); this.cardDone = null; this.cardEl.classList.remove('show'); setTimeout(() => { if (!this.cardEl.classList.contains('show')) this.cardEl.hidden = true; r(); }, 160); }; /* hide it fully so it never blocks taps */ this.cardDone = done; const tm = setTimeout(done, (wait || 2100) / (E.speed || 1)); });
    }
    async sync(state, ev) {
      const prev = this.state; this.state = state; const L = state.last, t = this.ctx.t, nm = i => this.ctx.name(i), money = v => GN.money(v);
      if (!prev || !ev || !L) { this.placeCars(); this.syncHud(); return; }
      if (!GN.LR_ART) await Promise.race([new Promise(r => loadArt(r)), E.wait(2000)]); // the card pictures are still arriving
      if (L.t === 'spin') {
        this.ctx.toast(t('lrSpun', nm(L.seat), L.v), 1200);
        if (L.tries) for (const v of L.tries.slice(0, -1)) { await this.spinTo(v); this.ctx.toast(t('lrStwMiss', v), 1000); await E.wait(700); } /* Spin to Win: spin until a chosen number comes up */
        await this.spinTo(L.v); await E.wait(250);
        const g = this.cars[L.seat];
        for (const id of L.path) {
          const to = this.carSpot(L.seat, id), a = g.position.clone(), o = { t: 0 }, ry = Math.atan2(to.x - a.x, to.z - a.z), r0 = g.rotation.y; let dr = ry - r0; while (dr > Math.PI) dr -= Math.PI * 2; while (dr < -Math.PI) dr += Math.PI * 2;
          await E.tween(o, { t: 1 }, { dur: 260, ease: 'inOutSine', onUpdate: () => { g.position.lerpVectors(a, to, o.t); g.position.y += Math.sin(o.t * Math.PI) * .06; g.rotation.y = r0 + dr * Math.min(1, o.t * 2); } });
          this.ctx.sfx('tick');
          const nd = N[id]; if (nd.k === 'pay' && id !== L.path[L.path.length - 1]) { const e = (L.ev || []).find(x => x[0] === 'pay' && !x[2] && !x.used); if (e) { e.used = true; this.ctx.toast(t('lrPassPay', money(e[1])), 900); this.ctx.sfx('claim'); } }
        }
        await E.wait(200);
      }
      const who = nm(L.seat);
      for (const [k, a, b, c] of L.ev || []) {
        if (k === 'pay' && !b) continue;
        if (k === 'stwPick') { this.ctx.toast(t('lrStwNums', this.stwList(a)), 2200); continue; }
        if (k === 'pay') await this.showCard('pay', t('lrCardPay'), t('lrCardPayLine', who), a, null, art('pay'));
        if (k === 'act') await this.showCard('act', t('lrCardAct'), t('lrActions')[a], ACTIONS[a][1] * K, null, art('act', a));
        if (k === 'pet') await this.showCard('pet', t('lrCardPet'), t('lrPets')[a], PETS[a][1] * K, null, art('pet', a));
        if (k === 'baby') { await this.showCard('baby', t(b != null ? 'lrCardBabyStop' : 'lrCardBaby'), t('lrBaby', who, a) + (b != null ? ' · ' + t('lrSpunN', b) : ''), null, null, art('baby' + a)); }
        if (k === 'risk') await this.showCard('risk', t('lrCardRisk'), t('lrSpunN', b), a, null, art(a > 0 ? 'riskW' : 'riskL'));
        if (k === 'marry') await this.showCard('stop', t('lrCardMarry'), t('lrMarry', who, money(a)), a, null, art('marry'));
        if (k === 'grad') await this.showCard('stop', t('lrCardGrad'), t('lrGrad', who), null, null, art('grad'));
        if (k === 'retire') await this.showCard('retire', t('lrCardRetire'), t('lrRetire', who, a, money(b)) + (c ? ' · ' + t(c === 'acres' ? 'lrAcres' : 'lrMansion') : ''), b, 2600, art('retire'));
        if (k === 'buy') await this.showCard('house', t('lrCardBuy'), t('lrBought', who, t('lrHouses')[a]), -b, null, art('house', a));
        if (k === 'sell') await this.showCard('house', t('lrCardSell'), t('lrSold', who, t('lrHouses')[a], money(b)) + ' · ' + t('lrSpunN', c), b, null, art('house', a));
        if (k === 'stw') await this.showCard('stw', t('lrCardStw'), t('lrStw', b, nm(a)), 200 * K, null, art('stw'));
        if (k === 'career' && a !== 'keep') await this.showCard('start', t('lrCardJob'), t('lrCareer', who, this.jobName(a)) + ' · ' + money((a[0] === 'c' ? COLLEGE : CAREERS)[+a.slice(1)][1] * K), null, 1900, jobArt(a));
        if (k === 'college') await this.showCard('start', t('lrCardCollege'), t('lrCollege', who), -100 * K, 1900, art('college'));
        if (k === 'night') await this.showCard('stop', t('lrCardNight'), t('lrNightPaid', who), -100 * K, 1900, art('night'));
      }
      this.placeCars(); this.syncHud();
    }
    stwList(owner) { const by = {}; for (const v in owner) (by[owner[v]] = by[owner[v]] || []).push(+v); return Object.keys(by).map(seat => `${this.ctx.name(+seat)} ${by[seat].sort((a, b) => a - b).join(' & ')}`).join(' · '); }
    jobName(o) { return o[0] === 'c' ? this.ctx.t('lrCollegeJobs')[+o.slice(1)] : this.ctx.t('lrJobs')[+o.slice(1)]; }
    setTurn(seat) { this.my = seat; this.cur = -1; this.syncHud(); }
    syncHud() {
      if (!this.ctx.hud) return;
      if (!this.hudEl) { this.hudEl = document.createElement('div'); this.hudEl.className = 'picker lr'; this.ctx.hud.appendChild(this.hudEl); this.hudEl.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || this.my == null) return; this.send(JSON.parse(b.dataset.m)); }); this.hudEl.addEventListener('change', () => {}); }
      const s = this.state, t = this.ctx.t, me = this.ctx.mySeat(), money = v => GN.money(v);
      if (!s || s.res || this.my == null) { this.hudEl.hidden = true; this.ctx.refreshHud && this.ctx.refreshHud(); return; }
      const B = (m, label, go, sub) => `<button class="ta ${go ? 'go' : ''} ${this.cur >= 0 && this.opts()[this.cur] && JSON.stringify(this.opts()[this.cur]) === JSON.stringify(m) ? 'on' : ''}" data-m='${JSON.stringify(m)}'>${label}${sub ? `<small>${sub}</small>` : ''}</button>`;
      const info = `<p class="hud-note">${t('lrStatus', money(s.cash[me]), s.career[me] ? this.jobName(s.career[me]) + ' · ' + money(salary(s, me)) : t('lrNoJob'), s.loans[me])}</p>`;
      const P = (n, i) => { let a = ART[n]; if (i != null) a = a[i]; const m = Array.isArray(a[0]) ? a[0][0] : a[0]; return pic(m) ? `<img class="lr-bi" src="${pic(m)}" alt="">` : ''; };
      let h = '';
      if (s.phase === 'start') h = `<p class="hud-note">${t('lrStartQ')}</p><div class="tray-act lr-opts">${B({ t: 'go', c: 'college' }, P('college') + t('lrCollegeBtn'), false, t('lrCollegeSub'))}${B({ t: 'go', c: 'career' }, P('job', 1) + t('lrCareerBtn'), true, t('lrCareerSub'))}</div>`;
      else if (s.phase === 'pick') h = `<p class="hud-note">${t('lrPickJob')}</p><div class="tray-act lr-opts">${s.offer.map(o => B({ t: 'pick', o }, o === 'keep' ? t('lrKeepJob') : P(o[0] === 'c' ? 'cjob' : 'job', +o.slice(1)) + this.jobName(o), true, o === 'keep' ? money(salary(s, me)) : money((o[0] === 'c' ? COLLEGE : CAREERS)[+o.slice(1)][1] * K))).join('')}</div>`;
      else if (s.phase === 'house') h = `<p class="hud-note">${t('lrHouseQ')}</p><div class="tray-act lr-opts">${s.offer.map(hh => B({ t: 'buy', h: hh }, P('house', hh) + t('lrBuy', t('lrHouses')[hh]), true, t('lrHouseSub', money(HOUSES[hh][1] * K), money(HOUSES[hh][2] * K), money(HOUSES[hh][3] * K)))).join('')}${s.houses[me].map(hh => B({ t: 'sell', h: hh }, P('house', hh) + t('lrSell', t('lrHouses')[hh]), false, t('lrSellSub', money(HOUSES[hh][2] * K), money(HOUSES[hh][3] * K)))).join('')}${B({ t: 'skip' }, t('lrSkip'))}</div>`;
      else if (s.phase === 'night') h = `<p class="hud-note">${t('lrNightQ')}</p><div class="tray-act">${B({ t: 'night', yes: false }, t('lrNightNo'))}${B({ t: 'night', yes: true }, P('night') + t('lrNightYes'), true)}</div>`;
      else if (s.phase === 'fork') h = `<p class="hud-note">${t(s.forkKind === 'family' ? 'lrFamilyQ' : 'lrRiskyQ')}</p><div class="tray-act">${B({ t: 'path', c: 'a' }, P(s.forkKind === 'family' ? 'baby1' : 'riskW') + t(s.forkKind === 'family' ? 'lrFamilyPath' : 'lrRiskyPath'), true)}${B({ t: 'path', c: 'b' }, P(s.forkKind === 'family' ? 'stw' : 'pay') + t(s.forkKind === 'family' ? 'lrLifePath' : 'lrSafePath'))}</div>`;
      else if (s.phase === 'retireAt') h = `<p class="hud-note">${t('lrRetireQ')}</p><div class="tray-act lr-opts">${B({ t: 'retireAt', at: 'mansion' }, P('house', 9) + t('lrMansion'), true, t('lrMansionSub'))}${B({ t: 'retireAt', at: 'acres' }, P('house', 2) + t('lrAcres'), true, t('lrAcresSub'))}</div>`;
      else if (s.phase === 'xspin' && s.xspin) h = `<p class="hud-note">${t('lrXspinQ')[s.xspin.k]}${s.xspin.k === 'stw' ? '<br>' + t('lrStwNums', this.stwList(s.xspin.owner)) : ''}</p><div class="tray-act">${B({ t: 'spin' }, t('lrSpinGo'), true)}</div>`;
      else if (s.phase === 'stw') { this.stwPick = this.stwPick || []; h = `<p class="hud-note">${t('lrStwQ')}</p><div class="tray-act lr-nums">${[...Array(10).keys()].map(k => `<button class="ta ${this.stwPick.includes(k + 1) ? 'go' : ''}" data-m='{"t":"num","v":${k + 1}}'>${k + 1}</button>`).join('')}</div>`; }
      else h = `${info}<div class="tray-act">${s.loans[me] && s.cash[me] >= 60 * K ? B({ t: 'repay' }, t('lrRepay')) : ''}${B({ t: 'spin' }, t('lrSpin'), true)}</div>`;
      this.hudEl.hidden = false; this.hudEl.innerHTML = h; this.ctx.refreshHud && this.ctx.refreshHud();
    }
    send(m) {
      if (m.t === 'num') { const p = this.stwPick = this.stwPick || []; const i = p.indexOf(m.v); if (i >= 0) p.splice(i, 1); else p.push(m.v); this.ctx.sfx('tick'); if (p.length === 2) { const nums = p.slice().sort((a, b) => a - b); this.stwPick = []; this.ctx.onMove({ t: 'stw', nums }); } else this.syncHud(); return; }
      if (m.t === 'buy' && HOUSES[m.h][1] * K > this.state.cash[this.my]) this.ctx.toast(this.ctx.t('lrLoanNote'), 1600);
      this.cur = -1; this.ctx.event && this.ctx.event(m.t === 'spin' ? 'spin' : 'choose'); this.ctx.onMove(m);
    }
    opts() { const s = this.state; if (s.phase === 'stw') return [...Array(10).keys()].map(k => ({ t: 'num', v: k + 1 })); return rules.legal(s); }
    pointer(type, x, y) { if (type === 'tap' && this.my != null && this.state.phase === 'spin') { const h = E.pick(x, y, [this.spinner]); if (h) this.send({ t: 'spin' }); } }
    hwCycle(d) { if (this.my == null) return; const o = this.opts(); if (!o.length) return; this.cur = ((this.cur < 0 ? -1 : this.cur) + d + o.length) % o.length; this.ctx.sfx('tick'); this.syncHud(); }
    hwArrow(dx, dy) { this.hwCycle(dx + dy >= 0 ? 1 : -1); }
    hwOk() { if (this.my == null) return; const o = this.opts(); if (this.state.phase === 'spin' && this.cur < 0) return this.send({ t: 'spin' }); if (this.cur < 0) return this.hwCycle(1); const m = o[this.cur]; this.cur = -1; this.send(m); }
    win(res) { if (res && this.state.final) this.finale(); }
    async finale() {
      const s = this.state, t = this.ctx.t, money = v => GN.money(v);
      const el = document.createElement('div'); el.className = 'lr-final'; (this.ctx.hud && this.ctx.hud.parentElement || document.body).appendChild(el); this.finalEl = el;
      el.innerHTML = `<div class="lr-final-in"><h3>${t('lrFinalTitle')}</h3><div class="lr-cols">${s.final.map((f, i) => `<div class="lr-col" data-i="${i}"><h4 style="--c:${SEAT[i]}">${esc(this.ctx.name(i))}</h4><ul></ul><div class="lr-tot">—</div></div>`).join('')}</div></div>`;
      const step = 420 / (E.speed || 1), best = Math.max(...s.final.map(f => f.total));
      for (let i = 0; i < s.final.length; i++) {
        const f = s.final[i], ul = el.querySelector(`[data-i="${i}"] ul`), tot = el.querySelector(`[data-i="${i}"] .lr-tot`); let run = 0;
        const row = (label, v) => { run += v; const li = document.createElement('li'); li.innerHTML = `<span>${esc(label)}</span><b class="${v < 0 ? 'neg' : ''}">${v ? money(v, true) : '0'}</b>`; ul.appendChild(li); tot.textContent = money(run); this.ctx.sfx(v < 0 ? 'tick' : 'pop'); };
        row(t('lrFCash'), f.cash); await E.wait(step);
        for (const sale of f.sales) { row(t('lrFHouse', t('lrHouses')[sale.h], sale.v), sale.amt); await E.wait(step); }
        row(t('lrFCards', f.nCards), f.cards); await E.wait(step);
        row(t('lrFKids', f.nKids), f.kids); await E.wait(step);
        if (f.nLoans) { row(t('lrFLoans', f.nLoans), -f.loans); await E.wait(step); }
        if (f.total === best) tot.classList.add('best');
      }
    }
    dispose() { if (this.cardEl) this.cardEl.remove(); if (this.finalEl) this.finalEl.remove(); super.dispose(); }
    demo() { const s = rules.init({ n: 3, first: 0, seed: 4 }); s.pos = [12, 20, 40]; s.kids = [1, 0, 2]; s.spouse = [true, false, true]; this.sync(s, null); }
  }
  const esc = x => String(x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  GN.money = (v, sign) => { const k = Math.round(v / 1000); const a = Math.abs(k); const txt = a >= 1000 ? (a / 1000).toFixed(a % 1000 ? 2 : 0).replace(/\.?0+$/, '') + 'M' : a + 'K'; return (k < 0 ? '−' : sign ? '+' : '') + txt; };
  GN.register({
    id: 'life', youLabel: 'player', min: 2, max: 4, soloMax: 3, theme: 'life', aiPace: 700,
    seatColor: (s, seat) => SEAT[seat],
    chip: (s, seat) => s ? GN.money(s.cash[seat]) + (s.kids[seat] ? ' · 👶' + s.kids[seat] : '') : '',
    myStatus: s => ({ start: 'lrStartS', pick: 'lrPickS', house: 'lrHouseS', night: 'lrNightS', fork: 'lrForkS', stw: 'lrStwS' }[s.phase] || 'lrSpinS'),
    overDelay: (res, s) => 3500 + (s && s.final ? s.final.reduce((a, f) => a + 4 + f.sales.length + (f.nLoans ? 1 : 0), 0) * 420 / (E.speed || 1) : 0),
    hero: () => { const g = new T.Group(); const c = carMesh(0); c.scale.setScalar(2.2); c.rotation.y = .6; g.add(c); return [g]; },
    ...rules, ai, View, art, NODES: N, CAREERS, COLLEGE, ACTIONS, PETS, HOUSES,
  });
})();
