/* Pandemic (Matt Leacock, Z-Man Games), the base game rules (2013 edition). A cooperative game: 2 to 4 players are a team.
   Four diseases spread across 48 cities. On your turn take 4 actions (drive/ferry, direct flight, charter flight, shuttle
   flight, build a research station, treat disease, share knowledge, discover a cure), draw 2 player cards (Epidemics:
   increase, infect, intensify) and then infect cities at the infection rate. A city with 3 cubes of a colour that gets
   another has an outbreak: every connected city gets a cube (chains happen). Cure all 4 diseases to win. You lose at the
   8th outbreak, when a colour runs out of cubes, or when the player deck runs out. 7 roles with special abilities. */
(function () {
  'use strict';
  const T = THREE;
  /* ---------------- the world ---------------- */
  /* name EN | name ES | colour (0 blue, 1 yellow, 2 black, 3 red) | longitude | latitude (nudged where cities crowd) */
  const CITY = `San Francisco|San Francisco|0|-122|38;Chicago|Chicago|0|-89|43;Montréal|Montreal|0|-74|48;New York|Nueva York|0|-69|41;Atlanta|Atlanta|0|-85|33;Washington|Washington|0|-76|36;London|Londres|0|-4|54;Madrid|Madrid|0|-8|40;Paris|París|0|3|47;Essen|Essen|0|12|54;Milan|Milán|0|15|45;St. Petersburg|San Petersburgo|0|32|60;Los Angeles|Los Ángeles|1|-118|30;Mexico City|Ciudad de México|1|-100|19;Miami|Miami|1|-80|24;Bogotá|Bogotá|1|-74|5;Lima|Lima|1|-80|-12;Santiago|Santiago|1|-72|-33;Buenos Aires|Buenos Aires|1|-56|-35;São Paulo|São Paulo|1|-44|-22;Lagos|Lagos|1|4|6;Kinshasa|Kinshasa|1|17|-5;Johannesburg|Johannesburgo|1|28|-27;Khartoum|Jartum|1|33|15;Algiers|Argel|2|4|35;Cairo|El Cairo|2|30|28;Istanbul|Estambul|2|30|41;Moscow|Moscú|2|42|55;Baghdad|Bagdad|2|45|33;Riyadh|Riad|2|47|23;Tehran|Teherán|2|54|37;Karachi|Karachi|2|66|25;Delhi|Delhi|2|77|30;Mumbai|Bombay|2|72|18;Chennai|Chennai|2|80|11;Kolkata|Calcuta|2|89|23;Beijing|Pekín|3|116|41;Seoul|Seúl|3|128|39;Tokyo|Tokio|3|141|37;Shanghai|Shanghái|3|120|31;Hong Kong|Hong Kong|3|113|21;Taipei|Taipéi|3|124|23;Osaka|Osaka|3|136|29;Bangkok|Bangkok|3|100|14;Manila|Manila|3|123|12;Ho Chi Minh City|Ciudad Ho Chi Minh|3|107|9;Jakarta|Yakarta|3|106|-6;Sydney|Sídney|3|151|-34`
    .split(';').map(l => { const [en, es, c, lon, lat] = l.split('|'); return { en, es, c: +c, lon: +lon, lat: +lat }; });
  const LINKS = `San Francisco:Tokyo,Manila,Chicago,Los Angeles;Chicago:Los Angeles,Mexico City,Atlanta,Montréal;Montréal:New York,Washington;New York:Washington,London,Madrid;Atlanta:Washington,Miami;Washington:Miami;London:Madrid,Paris,Essen;Madrid:Paris,Algiers,São Paulo;Paris:Essen,Milan,Algiers;Essen:Milan,St. Petersburg;Milan:Istanbul;St. Petersburg:Istanbul,Moscow;Los Angeles:Mexico City,Sydney;Mexico City:Miami,Bogotá,Lima;Miami:Bogotá;Bogotá:Lima,Buenos Aires,São Paulo;Lima:Santiago;Buenos Aires:São Paulo;São Paulo:Lagos;Lagos:Khartoum,Kinshasa;Kinshasa:Khartoum,Johannesburg;Johannesburg:Khartoum;Khartoum:Cairo;Algiers:Istanbul,Cairo;Cairo:Istanbul,Baghdad,Riyadh;Istanbul:Moscow,Baghdad;Moscow:Tehran;Baghdad:Tehran,Karachi,Riyadh;Riyadh:Karachi;Tehran:Karachi,Delhi;Karachi:Mumbai,Delhi;Delhi:Mumbai,Chennai,Kolkata;Mumbai:Chennai;Chennai:Kolkata,Bangkok,Jakarta;Kolkata:Bangkok,Hong Kong;Beijing:Shanghai,Seoul;Seoul:Shanghai,Tokyo;Tokyo:Shanghai,Osaka;Shanghai:Taipei,Hong Kong;Hong Kong:Taipei,Manila,Ho Chi Minh City,Bangkok;Taipei:Osaka,Manila;Bangkok:Ho Chi Minh City,Jakarta;Manila:Ho Chi Minh City,Sydney;Ho Chi Minh City:Jakarta;Jakarta:Sydney`;
  const IDX = {}; CITY.forEach((c, i) => IDX[c.en] = i);
  const ADJ = CITY.map(() => []);
  LINKS.split(';').forEach(l => { const [a, bs] = l.split(':'); bs.split(',').forEach(b => { const i = IDX[a], j = IDX[b]; if (!ADJ[i].includes(j)) ADJ[i].push(j); if (!ADJ[j].includes(i)) ADJ[j].push(i); }); });
  const ATLANTA = IDX.Atlanta, COLORS = ['#3f86ff', '#ffd23a', '#2b2b30', '#ff3b47'], RATE = [2, 2, 2, 3, 3, 4, 4], EV0 = 100, EPI = 200;
  const ROLES = [
    { k: 'cp', c: '#26c6b8' }, { k: 'disp', c: '#e84fb5' }, { k: 'medic', c: '#ff8a1f' }, { k: 'ops', c: '#8ad640' },
    { k: 'qs', c: '#1f7a3a' }, { k: 'res', c: '#a8763e' }, { k: 'sci', c: '#f2f2f2' },
  ];
  /* distance (drive/ferry steps) between every pair of cities */
  const DIST = CITY.map((_, a) => { const d = Array(48).fill(99); d[a] = 0; const q = [a]; while (q.length) { const x = q.shift(); for (const y of ADJ[x]) if (d[y] > d[x] + 1) { d[y] = d[x] + 1; q.push(y); } } return d; });

  (function () {
    const add = (lang, o) => { const L = I18N[lang]; for (const k in o) { if (L[k] && typeof L[k] === 'object' && !Array.isArray(L[k])) Object.assign(L[k], o[k]); else L[k] = o[k]; } };
    const rulesEN = [
      '<b>2 to 4 players, one team.</b> Everyone wins or loses together. Four diseases (blue, yellow, black, red) spread across 48 cities. Each player has a <b>role</b> with a special ability. Everyone starts in Atlanta, which has a research station.',
      '<b>Take 4 actions</b> on your turn, in any mix: <b>Drive/Ferry</b> to a connected city · <b>Direct Flight</b>: discard a city card to fly to that city · <b>Charter Flight</b>: discard the card of the city you are in to fly anywhere · <b>Shuttle Flight</b> between two research stations · <b>Build a research station</b> by discarding the card of your city · <b>Treat Disease</b>: remove 1 cube (all cubes of a cured disease).',
      '<b>Share Knowledge:</b> in the same city, give or take the card <b>of that city</b>. <b>Discover a Cure:</b> at a research station, discard <b>5 cards of one colour</b>. A cured disease with no cubes left on the map is <b>eradicated</b>: its cubes are never placed again.',
      '<b>Then draw 2 player cards.</b> An <b>Epidemic</b> moves the infection rate up, puts 3 cubes on the bottom city of the infection deck, and shuffles the infection discard pile back on top. Hand limit: <b>7 cards</b> (discard or play events).',
      '<b>Then infect cities:</b> draw as many infection cards as the infection rate and add 1 cube to each city. A city that already has 3 cubes of that colour has an <b>outbreak</b> instead: each connected city gets 1 cube, and outbreaks can chain.',
      '<b>Win</b> by discovering all 4 cures. <b>Lose</b> at the 8th outbreak, when a colour has no cubes left to place, or when there aren\'t 2 player cards to draw. <b>Event cards</b> can be played any time and cost no action.',
      '<b>Roles:</b> Medic removes all cubes of a colour when treating, and cured cubes in his city vanish · Scientist needs only 4 cards for a cure · Researcher may give any city card · Operations Expert builds stations without a card, and once a turn flies from a station anywhere by discarding any city card · Dispatcher moves other pawns as his own, or moves a pawn to a city with another pawn · Quarantine Specialist stops cubes in her city and every connected city · Contingency Planner takes an event back from the discard pile and plays it later.',
    ];
    const rulesES = [
      '<b>De 2 a 4 jugadores, un equipo.</b> Todos ganan o pierden juntos. Cuatro enfermedades (azul, amarilla, negra, roja) se extienden por 48 ciudades. Cada jugador tiene un <b>rol</b> con una habilidad especial. Todos empiezan en Atlanta, que tiene un centro de investigación.',
      '<b>Haz 4 acciones</b> en tu turno, combinadas como quieras: <b>Viajar en coche/barco</b> a una ciudad conectada · <b>Vuelo directo</b>: descarta una carta de ciudad para volar a esa ciudad · <b>Vuelo chárter</b>: descarta la carta de la ciudad donde estás para volar a cualquier sitio · <b>Puente aéreo</b> entre dos centros de investigación · <b>Construir un centro</b> descartando la carta de tu ciudad · <b>Tratar enfermedad</b>: quita 1 cubo (todos si ya tiene cura).',
      '<b>Compartir conocimiento:</b> en la misma ciudad, da o toma la carta <b>de esa ciudad</b>. <b>Descubrir una cura:</b> en un centro de investigación, descarta <b>5 cartas de un color</b>. Una enfermedad curada sin cubos en el mapa queda <b>erradicada</b>: sus cubos ya no se colocan.',
      '<b>Luego roba 2 cartas de jugador.</b> Una <b>Epidemia</b> sube la velocidad de infección, pone 3 cubos en la ciudad del fondo del mazo de infección y baraja el descarte de infección encima del mazo. Límite de mano: <b>7 cartas</b> (descarta o juega eventos).',
      '<b>Luego infecta ciudades:</b> roba tantas cartas de infección como la velocidad de infección y añade 1 cubo a cada ciudad. Si la ciudad ya tiene 3 cubos de ese color hay un <b>brote</b>: cada ciudad conectada recibe 1 cubo, y los brotes pueden encadenarse.',
      '<b>Ganáis</b> al descubrir las 4 curas. <b>Perdéis</b> en el 8.º brote, cuando a un color no le quedan cubos, o cuando no quedan 2 cartas de jugador para robar. Las <b>cartas de evento</b> se juegan en cualquier momento y no gastan acción.',
      '<b>Roles:</b> la Médica quita todos los cubos de un color al tratar, y los cubos curados de su ciudad desaparecen · el Científico necesita solo 4 cartas para una cura · la Investigadora puede dar cualquier carta de ciudad · el Experto en operaciones construye centros sin carta y, una vez por turno, vuela desde un centro a cualquier sitio descartando cualquier carta de ciudad · el Despachador mueve los peones de los demás como si fueran suyos, o mueve un peón a una ciudad con otro peón · la Especialista en cuarentena impide los cubos en su ciudad y en las conectadas · el Planificador recupera un evento del descarte y lo juega más tarde.',
    ];
    const ctlEN = [
      '<b>Phone:</b> tap a city on the map to see what you can do there; tap a card in your hand to fly or play an event. ⏭ ends your turn early. Pinch to zoom, drag to look around the world.',
      '<b>Computer:</b> click cities and cards. The bar shows outbreaks, the infection rate, cubes left and cures.',
      '<b>rabbit r1:</b> scroll through the list of actions you can take and press the side button.',
    ];
    const ctlES = [
      '<b>Móvil:</b> toca una ciudad del mapa para ver qué puedes hacer allí; toca una carta de tu mano para volar o jugar un evento. ⏭ termina tu turno antes. Pellizca para hacer zoom y arrastra para recorrer el mundo.',
      '<b>Ordenador:</b> haz clic en ciudades y cartas. La barra muestra los brotes, la velocidad de infección, los cubos que quedan y las curas.',
      '<b>rabbit r1:</b> desplázate por la lista de acciones posibles y pulsa el botón lateral.',
    ];
    const tutEN = [{ t: 'Tap a city connected to yours (the glowing ones) to drive there. Every action counts: you have 4 per turn.', k: 'Click a glowing connected city to drive there. You have 4 actions per turn.', r: 'Scroll to an action and press the side button. You have 4 actions per turn.' },
      { t: 'Tap your own city to treat cubes, build a research station or discover a cure. Collect 5 cards of one colour for a cure!', k: 'Click your own city to treat, build or cure. Collect 5 cards of one colour for a cure!', r: 'Treat cubes, build stations and collect 5 cards of a colour for a cure.' }];
    const tutES = [{ t: 'Toca una ciudad conectada a la tuya (las brillantes) para viajar allí. Cada acción cuenta: tienes 4 por turno.', k: 'Haz clic en una ciudad conectada brillante para viajar. Tienes 4 acciones por turno.', r: 'Elige una acción y pulsa el botón lateral. Tienes 4 acciones por turno.' },
      { t: 'Toca tu ciudad para tratar cubos, construir un centro o descubrir una cura. ¡Reúne 5 cartas de un color para una cura!', k: 'Haz clic en tu ciudad para tratar, construir o curar. ¡Reúne 5 cartas de un color para una cura!', r: 'Trata cubos, construye centros y reúne 5 cartas de un color para una cura.' }];
    const per = (o) => ({ pandemic: o, pandemic4: o, pandemic6: o });
    add('en', {
      names: per('Pandemic'), tags: per('Team up to stop four diseases'), verNames: { pandemic4: 'Introductory · 4 epidemics', pandemic: 'Standard · 5 epidemics', pandemic6: 'Heroic · 6 epidemics' },
      rules: per(rulesEN), ctl: per(ctlEN), tut: per(tutEN),
      pdRole: { cp: 'Contingency Planner', disp: 'Dispatcher', medic: 'Medic', ops: 'Operations Expert', qs: 'Quarantine Specialist', res: 'Researcher', sci: 'Scientist' },
      pdEvent: ['Airlift', 'Forecast', 'Government Grant', 'One Quiet Night', 'Resilient Population'],
      pdEventTxt: ['Move any pawn to any city.', 'Look at the top 6 infection cards and put them back in any order.', 'Build a research station in any city.', 'Skip the next infect cities step.', 'Remove a card in the infection discard pile from the game.'],
      pdCol: ['Blue', 'Yellow', 'Black', 'Red'], pdActs: n => `${n} action${n === 1 ? '' : 's'} left`, pdActS: 'Your turn: take your actions', pdDiscS: 'Too many cards: discard', pdOtherDisc: n => `${n} must discard down to 7`,
      pdDrive: 'Drive/Ferry here', pdDirect: 'Direct flight (discard this city)', pdCharter: 'Charter flight (discard your city)', pdShuttle: 'Shuttle flight', pdOps: 'Fly from station (discard any city card)', pdBuild: 'Build a research station', pdTreat: c => `Treat ${c}`, pdCure: c => `Discover the ${c} cure`,
      pdGive: (c, n) => `Give ${c} to ${n}`, pdTake: (c, n) => `Take ${c} from ${n}`, pdDispatch: (n, m) => `Move ${n} to ${m}`, pdMovePawn: 'Move pawn:', pdPass: '⏭ End turn', pdTeam: '👥 Team', pdCpTake: e => `Take ${e} from the discards`, pdPlay: e => `Play ${e}`,
      pdOutbreaks: 'Outbreaks', pdRate: 'Infection rate', pdCards: 'Player cards', pdNoAct: 'Nothing to do here', pdPick: 'Choose cards', pdChooseCity: 'Tap a city on the map', pdChoosePawn: 'Whose pawn?', pdCancel: 'Cancel', pdDone: 'Done', pdRemove: 'Remove a research station first',
      pdEpidemic: 'EPIDEMIC!', pdIncrease: r => `Infection rate rises to ${r}`, pdOutbreak: c => `Outbreak in ${c}!`, pdInfect: (c, n) => `${c} +${n}`, pdCured: c => `${c} cure discovered!`, pdEradicated: c => `${c} disease eradicated!`, pdQuiet: 'One quiet night: no infections',
      pdLoseOut: 'The 8th outbreak caused worldwide panic', pdLoseCubes: c => `The ${c} disease ran out of cubes`, pdLoseCards: 'The player deck ran out', pdWin: 'All four cures discovered!', pdDrew: (n, a) => `${n} drew ${a}`, pdInfectStep: 'Infecting cities…',
      pdSteps: ['Take 4 actions', 'Draw 2 cards', 'Infect cities'], pdActName: ['Drive / Ferry', 'Direct Flight', 'Charter Flight', 'Shuttle Flight', 'Build Station', 'Treat Disease', 'Share Knowledge', 'Discover a Cure'],
      pdActDesc: ['Move to a city connected by a line', 'Discard a city card to fly to that city', 'Discard the card of your city to fly anywhere', 'Fly from one research station to another', 'Build a research station in your city', 'Remove a disease cube from your city', 'Give or take the card of the city you are in', 'Turn in 5 cards of one colour at a research station'],
      pdWhy: { direct: 'You have no city card to fly with', charter: c => `Needs the ${c} card (the city you are in)`, shuttle: 'Needs a research station here and in another city', buildHas: 'There is already a station here', build: c => `Needs the ${c} card (the city you are in)`, treat: 'No disease cubes in your city', share: 'A teammate must be in your city, and one of you must hold its card', cureSt: 'Go to a research station (🏥) first', cure: (n, c, h) => `Needs ${n} ${c.toLowerCase()} cards (you have ${h})`, done: 'Already cured' },
      pdRoleTxt: { cp: 'Once per turn, as an action, take an event card back from the discard pile and play it later.', disp: 'Move other players\' pawns as if they were yours, or move any pawn to a city with another pawn.', medic: 'Treat removes ALL cubes of a colour. Cubes of cured diseases vanish wherever you go.', ops: 'Build stations without a card. Once a turn, fly from a station anywhere by discarding any city card.', qs: 'No cubes can be placed in your city or in any city connected to it.', res: 'You can give ANY city card to a teammate in your city, not only that city\'s card.', sci: 'You need only 4 cards of a colour to discover a cure.' },
      pdSuggest: '💡 Suggest', pdDoIt: 'Do it', pdSugg: l => `A good move: ${l}`, pdPickDest: 'Tap a glowing city on the map', pdPickCardFly: 'Choose the city card to fly to', pdPickColor: 'Which colour?', pdWaiting: n => `${n} is playing…`, pdBack: '← Back', pdSpecial: 'Role actions', pdHowTo: 'Choose an action below, or tap a city on the map.', pdLeft: n => `${n} left`,
      pdHand: n => `${n}'s cards`, pdYours: 'Your cards', pdForecastTip: 'Tap the cards in the order they will be drawn (first = drawn first).', pdInfDisc: 'Infection discards', pdStations: 'Research stations', pdUp: '▲', pdEradShort: 'eradicated', pdCuredShort: 'cured',
    });
    add('es', {
      names: per('Pandemic'), tags: per('Formad equipo para frenar cuatro enfermedades'), verNames: { pandemic4: 'Introductoria · 4 epidemias', pandemic: 'Estándar · 5 epidemias', pandemic6: 'Heroica · 6 epidemias' },
      rules: per(rulesES), ctl: per(ctlES), tut: per(tutES),
      pdRole: { cp: 'Planificador de contingencias', disp: 'Despachador', medic: 'Médica', ops: 'Experto en operaciones', qs: 'Especialista en cuarentena', res: 'Investigadora', sci: 'Científico' },
      pdEvent: ['Puente aéreo', 'Previsión', 'Subvención del gobierno', 'Una noche tranquila', 'Población resistente'],
      pdEventTxt: ['Mueve cualquier peón a cualquier ciudad.', 'Mira las 6 primeras cartas de infección y devuélvelas en el orden que quieras.', 'Construye un centro de investigación en cualquier ciudad.', 'Sáltate el próximo paso de infectar ciudades.', 'Retira del juego una carta del descarte de infección.'],
      pdCol: ['Azul', 'Amarilla', 'Negra', 'Roja'], pdActs: n => `Te quedan ${n} acción${n === 1 ? '' : 'es'}`, pdActS: 'Tu turno: haz tus acciones', pdDiscS: 'Demasiadas cartas: descarta', pdOtherDisc: n => `${n} debe descartar hasta 7`,
      pdDrive: 'Viajar aquí', pdDirect: 'Vuelo directo (descarta esta ciudad)', pdCharter: 'Vuelo chárter (descarta tu ciudad)', pdShuttle: 'Puente aéreo entre centros', pdOps: 'Volar desde el centro (descarta cualquier ciudad)', pdBuild: 'Construir un centro de investigación', pdTreat: c => `Tratar ${c.toLowerCase()}`, pdCure: c => `Descubrir la cura ${c.toLowerCase()}`,
      pdGive: (c, n) => `Dar ${c} a ${n}`, pdTake: (c, n) => `Tomar ${c} de ${n}`, pdDispatch: (n, m) => `Mover a ${n} hasta ${m}`, pdMovePawn: 'Mover peón:', pdPass: '⏭ Terminar turno', pdTeam: '👥 Equipo', pdCpTake: e => `Recuperar ${e} del descarte`, pdPlay: e => `Jugar ${e}`,
      pdOutbreaks: 'Brotes', pdRate: 'Infección', pdCards: 'Cartas de jugador', pdNoAct: 'Nada que hacer aquí', pdPick: 'Elige cartas', pdChooseCity: 'Toca una ciudad del mapa', pdChoosePawn: '¿Qué peón?', pdCancel: 'Cancelar', pdDone: 'Listo', pdRemove: 'Primero quita un centro de investigación',
      pdEpidemic: '¡EPIDEMIA!', pdIncrease: r => `La infección sube a ${r}`, pdOutbreak: c => `¡Brote en ${c}!`, pdInfect: (c, n) => `${c} +${n}`, pdCured: c => `¡Cura ${c.toLowerCase()} descubierta!`, pdEradicated: c => `¡Enfermedad ${c.toLowerCase()} erradicada!`, pdQuiet: 'Una noche tranquila: sin infecciones',
      pdLoseOut: 'El 8.º brote provocó el pánico mundial', pdLoseCubes: c => `A la enfermedad ${c.toLowerCase()} se le acabaron los cubos`, pdLoseCards: 'Se acabó el mazo de jugador', pdWin: '¡Las cuatro curas descubiertas!', pdDrew: (n, a) => `${n} robó ${a}`, pdInfectStep: 'Infectando ciudades…',
      pdSteps: ['Haz 4 acciones', 'Roba 2 cartas', 'Infecta ciudades'], pdActName: ['Coche / Barco', 'Vuelo directo', 'Vuelo chárter', 'Puente aéreo', 'Construir centro', 'Tratar enfermedad', 'Compartir conocimiento', 'Descubrir una cura'],
      pdActDesc: ['Muévete a una ciudad unida por una línea', 'Descarta una carta de ciudad para volar a esa ciudad', 'Descarta la carta de tu ciudad para volar a cualquier sitio', 'Vuela de un centro de investigación a otro', 'Construye un centro de investigación en tu ciudad', 'Quita un cubo de enfermedad de tu ciudad', 'Da o toma la carta de la ciudad en la que estás', 'Entrega 5 cartas de un color en un centro de investigación'],
      pdWhy: { direct: 'No tienes cartas de ciudad para volar', charter: c => `Necesita la carta de ${c} (la ciudad en la que estás)`, shuttle: 'Necesita un centro aquí y en otra ciudad', buildHas: 'Ya hay un centro aquí', build: c => `Necesita la carta de ${c} (la ciudad en la que estás)`, treat: 'No hay cubos en tu ciudad', share: 'Un compañero debe estar en tu ciudad, y uno de los dos debe tener su carta', cureSt: 'Ve primero a un centro de investigación (🏥)', cure: (n, c, h) => `Necesita ${n} cartas de color ${c.toLowerCase()} (tienes ${h})`, done: 'Ya está curada' },
      pdRoleTxt: { cp: 'Como acción, recupera una carta de evento del descarte y juégala más tarde.', disp: 'Mueve los peones de los demás como si fueran tuyos, o mueve cualquier peón a una ciudad con otro peón.', medic: 'Al tratar quitas TODOS los cubos de un color. Los cubos de enfermedades curadas desaparecen donde vayas.', ops: 'Construye centros sin carta. Una vez por turno, vuela desde un centro a cualquier sitio descartando cualquier carta de ciudad.', qs: 'No se pueden poner cubos en tu ciudad ni en las ciudades conectadas.', res: 'Puedes dar CUALQUIER carta de ciudad a un compañero de tu ciudad, no solo la de esa ciudad.', sci: 'Solo necesitas 4 cartas de un color para descubrir una cura.' },
      pdSuggest: '💡 Sugerir', pdDoIt: 'Hacerlo', pdSugg: l => `Una buena jugada: ${l}`, pdPickDest: 'Toca una ciudad brillante del mapa', pdPickCardFly: 'Elige la carta de la ciudad a la que volar', pdPickColor: '¿Qué color?', pdWaiting: n => `${n} está jugando…`, pdBack: '← Volver', pdSpecial: 'Acciones del rol', pdHowTo: 'Elige una acción abajo o toca una ciudad del mapa.', pdLeft: n => `quedan ${n}`,
      pdHand: n => `Cartas de ${n}`, pdYours: 'Tus cartas', pdForecastTip: 'Toca las cartas en el orden en que se robarán (la primera se roba primero).', pdInfDisc: 'Descarte de infección', pdStations: 'Centros de investigación', pdUp: '▲', pdEradShort: 'erradicada', pdCuredShort: 'curada',
    });
  })();
  const cname = i => (document.documentElement.lang === 'es' ? CITY[i].es : CITY[i].en);

  /* ---------------- rules ---------------- */
  function rnd(s) { s.rng = (s.rng + 0x6D2B79F5) >>> 0; let t = s.rng; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  const shuffle = (s, a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd(s) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const isCity = c => c >= 0 && c < 48, isEvent = c => c >= EV0 && c < EV0 + 5, role = (s, p) => ROLES[s.roles[p]].k;
  const need = (s, p) => role(s, p) === 'sci' ? 4 : 5;
  const log = (s, e) => s.last.ev.push(e);
  function lose(s, why, c) { if (s.res) return; s.res = { coop: true, won: false, why, c, winners: [] }; s.phase = 'done'; }
  /* can a cube of colour col be placed in city i? */
  function blocked(s, i, col) {
    if (s.cured[col] === 2) return true;
    for (let p = 0; p < s.n; p++) { const r = role(s, p); if (r === 'qs' && (s.pos[p] === i || ADJ[i].includes(s.pos[p]))) return true; if (r === 'medic' && s.pos[p] === i && s.cured[col]) return true; }
    return false;
  }
  function infect(s, i, col, n, chain) {
    for (let k = 0; k < n; k++) {
      if (s.res || blocked(s, i, col)) return;
      if (s.cubes[i][col] >= 3) {
        if (chain.has(i)) return; chain.add(i); s.outbreaks++; log(s, { t: 'out', c: i, col });
        if (s.outbreaks >= 8) return lose(s, 'out');
        for (const j of ADJ[i]) infect(s, j, col, 1, chain); return;
      }
      if (s.supply[col] <= 0) return lose(s, 'cubes', col);
      s.cubes[i][col]++; s.supply[col]--; log(s, { t: 'cube', c: i, col });
    }
  }
  /* the Medic's passive ability: cured cubes vanish where she stands */
  function medicSweep(s) {
    for (let p = 0; p < s.n; p++) if (role(s, p) === 'medic') { const i = s.pos[p]; for (let col = 0; col < 4; col++) if (s.cured[col] && s.cubes[i][col]) { s.supply[col] += s.cubes[i][col]; s.cubes[i][col] = 0; log(s, { t: 'heal', c: i, col }); checkErad(s, col); } }
  }
  function checkErad(s, col) { if (s.cured[col] === 1 && s.supply[col] === 24) { s.cured[col] = 2; log(s, { t: 'erad', col }); } }
  function moveTo(s, p, c) { s.pos[p] = c; medicSweep(s); }
  function discard(s, p, card) { const h = s.hands[p], i = h.indexOf(card); if (i < 0) return false; h.splice(i, 1); s.pdisc.push(card); return true; }
  function epidemic(s) {
    s.rateIdx = Math.min(RATE.length - 1, s.rateIdx + 1); log(s, { t: 'epi', rate: RATE[s.rateIdx] });
    const c = s.ideck.shift(); if (c != null) { const col = CITY[c].c; if (s.cured[col] !== 2) infect(s, c, col, 3, new Set()); log(s, { t: 'inf', c }); s.idisc.push(c); }
    s.soon = s.idisc.slice(); /* public knowledge: these cities are now on top of the infection deck */
    shuffle(s, s.idisc); s.ideck.push(...s.idisc); s.idisc = [];
  }
  function infectStep(s) {
    if (s.oqn) { s.oqn = false; log(s, { t: 'quiet' }); return; }
    for (let k = 0; k < RATE[s.rateIdx] && !s.res; k++) { const c = s.ideck.pop(); if (c == null) break; log(s, { t: 'inf', c }); if (s.soon) s.soon = s.soon.filter(x => x !== c); infect(s, c, CITY[c].c, 1, new Set()); s.idisc.push(c); }
  }
  /* after 4 actions: draw 2, hand limit, infect, next player */
  function endActions(s) {
    const p = s.turn;
    for (let k = 0; k < 2 && !s.res; k++) { if (!s.deck.length) return lose(s, 'cards'); const c = s.deck.pop(); log(s, { t: 'draw', p, card: c }); if (c >= EPI) { epidemic(s); s.pdisc.push(c); } else s.hands[p].push(c); }
    if (s.res) return; s.phase = 'post'; afterLimit(s);
  }
  /* the hand limit can interrupt drawing and Share Knowledge; once the discards are done, carry on */
  function afterLimit(s) {
    const over = s.hands.findIndex(h => h.length > 7); if (over >= 0) { if (s.phase !== 'discard') s.phaseBack = s.phase; s.phase = 'discard'; s.disc = over; return; }
    if (s.phase === 'discard') { s.phase = s.phaseBack; s.disc = -1; if (s.phase === 'act') { if (s.acts <= 0) endActions(s); return; } }
    if (s.phase === 'post') { infectStep(s); if (s.res) return; s.turn = (s.turn + 1) % s.n; s.acts = 4; s.opsUsed = false; s.phase = 'act'; log(s, { t: 'turn', p: s.turn }); }
  }
  function cardColorCount(h, col) { return h.filter(c => isCity(c) && CITY[c].c === col).length; }
  const rules = (EPIS) => ({
    init({ n = 2, first = 0, seed }) {
      const s = { n, rng: (seed == null ? Math.floor(Math.random() * 2e9) : seed) >>> 0, roles: [], pos: Array(n).fill(ATLANTA), hands: [], deck: [], pdisc: [], ideck: [], idisc: [], cubes: CITY.map(() => [0, 0, 0, 0]), supply: [24, 24, 24, 24], cured: [0, 0, 0, 0],
        stations: [ATLANTA], outbreaks: 0, rateIdx: 0, epis: EPIS, turn: first % n, acts: 4, opsUsed: false, cp: null, oqn: false, phase: 'act', disc: -1, res: null, cnt: 0, last: { ev: [] }, removed: [] };
      s.roles = shuffle(s, ROLES.map((_, i) => i)).slice(0, n);
      s.ideck = shuffle(s, CITY.map((_, i) => i));
      const pc = shuffle(s, CITY.map((_, i) => i).concat([0, 1, 2, 3, 4].map(e => EV0 + e))), deal = { 2: 4, 3: 3, 4: 2 }[n] || 2;
      for (let p = 0; p < n; p++) s.hands.push(pc.splice(0, deal));
      /* split into piles, an epidemic in each, bigger piles on top */
      const piles = []; for (let e = 0; e < EPIS; e++) piles.push([]); pc.forEach((c, i) => piles[i % EPIS].push(c));
      piles.forEach((pl, e) => { pl.splice(Math.floor(rnd(s) * (pl.length + 1)), 0, EPI + e); });
      piles.sort((a, b) => a.length - b.length); s.deck = [].concat(...piles); /* the deck is drawn from the end */
      for (const k of [3, 3, 3, 2, 2, 2, 1, 1, 1]) { const c = s.ideck.pop(); s.idisc.push(c); infect(s, c, CITY[c].c, k, new Set()); }
      medicSweep(s); s.last = { ev: [] }; return s;
    },
    turn: s => s.res ? -1 : s.phase === 'discard' ? s.disc : s.turn,
    anytime: (s, m, seat) => !s.res && m && m.t === 'event' && ((s.hands[seat] || []).includes(m.card) || (role(s, seat) === 'cp' && s.cp === m.card)),
    apply(s0, m, seat) {
      if (!m || s0.res) return s0; const s = GN.clone(s0); s.last = { ev: [], t: m.t, seat, m }; const ok = act(s, m, seat); if (!ok) return s0; s.cnt++; return s;
    },
    result: s => s.res,
  });
  /* does the player hold enough cards to cure colour col right now (at a station)? */
  function cureCards(s, p, col) { const h = s.hands[p].filter(c => isCity(c) && CITY[c].c === col); return h.length >= need(s, p) ? h : null; }
  function act(s, m, seat) {
    /* events: any time, any player who holds one */
    if (m.t === 'event') {
      const fromCp = role(s, seat) === 'cp' && s.cp === m.card && !s.hands[seat].includes(m.card);
      if (!fromCp && !s.hands[seat].includes(m.card)) return false; const e = m.card - EV0;
      if (e === 0) { if (!(m.p >= 0 && m.p < s.n && isCity(m.c))) return false; moveTo(s, m.p, m.c); }
      else if (e === 1) { const top = s.ideck.slice(-6).reverse(); if (!Array.isArray(m.order) || m.order.length !== top.length || !top.every(c => m.order.includes(c))) return false; s.ideck.splice(-top.length, top.length, ...m.order.slice().reverse()); }
      else if (e === 2) { if (!isCity(m.c) || s.stations.includes(m.c)) return false; if (s.stations.length >= 6) { if (!s.stations.includes(m.rm)) return false; s.stations = s.stations.filter(x => x !== m.rm); } s.stations.push(m.c); }
      else if (e === 3) s.oqn = true;
      else if (e === 4) { const i = s.idisc.indexOf(m.c); if (i < 0) return false; s.idisc.splice(i, 1); s.removed.push(m.c); }
      if (fromCp) s.cp = null; else discard(s, seat, m.card);
      log(s, { t: 'event', p: seat, e }); return true;
    }
    if (m.t === 'discard') { if (s.phase !== 'discard' || seat !== s.disc || !discard(s, seat, m.card)) return false; afterLimit(s); return true; }
    if (s.phase !== 'act' || seat !== s.turn) return false;
    const me = seat, r = role(s, me), here = s.pos[me];
    const pawn = m.p != null && m.p !== me ? (r === 'disp' ? m.p : -1) : me; if (pawn < 0 || pawn >= s.n) return false;
    const at = s.pos[pawn];
    switch (m.t) {
      case 'drive': if (!ADJ[at].includes(m.c)) return false; moveTo(s, pawn, m.c); break;
      case 'direct': if (!isCity(m.c) || m.c === at || !discard(s, me, m.c)) return false; moveTo(s, pawn, m.c); break;
      case 'charter': if (!isCity(m.c) || m.c === at || !s.hands[me].includes(at)) return false; discard(s, me, at); moveTo(s, pawn, m.c); break;
      case 'shuttle': if (!s.stations.includes(at) || !s.stations.includes(m.c) || m.c === at) return false; moveTo(s, pawn, m.c); break;
      case 'dispatch': { if (r !== 'disp' || !(m.p >= 0 && m.p < s.n) || !(m.to >= 0 && m.to < s.n) || s.pos[m.p] === s.pos[m.to]) return false; moveTo(s, m.p, s.pos[m.to]); break; }
      case 'opsmove': if (r !== 'ops' || s.opsUsed || !s.stations.includes(here) || !isCity(m.card) || !isCity(m.c) || m.c === here || !discard(s, me, m.card)) return false; s.opsUsed = true; moveTo(s, me, m.c); break;
      case 'build': if (s.stations.includes(here)) return false; if (r !== 'ops' && !s.hands[me].includes(here)) return false; if (s.stations.length >= 6) { if (!s.stations.includes(m.rm)) return false; s.stations = s.stations.filter(x => x !== m.rm); } if (r !== 'ops') discard(s, me, here); s.stations.push(here); log(s, { t: 'build', c: here }); break;
      case 'treat': { const col = m.col; if (!(col >= 0 && col < 4) || !s.cubes[here][col]) return false; const k = r === 'medic' || s.cured[col] ? s.cubes[here][col] : 1; s.cubes[here][col] -= k; s.supply[col] += k; log(s, { t: 'treat', c: here, col, k }); checkErad(s, col); break; }
      case 'share': { const other = m.with; if (!(other >= 0 && other < s.n) || other === me || s.pos[other] !== here) return false; const giver = m.give ? me : other, taker = m.give ? other : me;
        if (!isCity(m.card) || !s.hands[giver].includes(m.card)) return false; if (m.card !== here && role(s, giver) !== 'res') return false;
        s.hands[giver].splice(s.hands[giver].indexOf(m.card), 1); s.hands[taker].push(m.card); log(s, { t: 'share', from: giver, to: taker, card: m.card }); break; }
      case 'cure': { const col = m.col; if (!(col >= 0 && col < 4) || s.cured[col] || !s.stations.includes(here) || !Array.isArray(m.cards) || m.cards.length !== need(s, me) || new Set(m.cards).size !== m.cards.length || !m.cards.every(c => isCity(c) && CITY[c].c === col && s.hands[me].includes(c))) return false;
        m.cards.forEach(c => discard(s, me, c)); s.cured[col] = 1; log(s, { t: 'cure', col }); checkErad(s, col); medicSweep(s);
        if (s.cured.every(Boolean)) { s.res = { coop: true, won: true, why: 'win', winners: [...Array(s.n).keys()] }; s.phase = 'done'; return true; } break; }
      case 'cptake': { if (r !== 'cp' || s.cp != null || !isEvent(m.card) || !s.pdisc.includes(m.card)) return false; s.pdisc.splice(s.pdisc.indexOf(m.card), 1); s.cp = m.card; break; }
      case 'pass': s.acts = 0; break;
      default: return false;
    }
    if (m.t !== 'pass') s.acts--;
    const over = s.hands.findIndex(h => h.length > 7);
    if (over >= 0) { s.phaseBack = 'act'; s.phase = 'discard'; s.disc = over; return true; }
    if (s.acts <= 0) endActions(s);
    return true;
  }
  /* every action the player could take now (for the computer, the rabbit r1 list and the action panel) */
  function legalMoves(s, seat) {
    if (s.res) return [];
    if (s.phase === 'discard') return seat === s.disc ? s.hands[seat].map(card => ({ t: 'discard', card })) : [];
    if (s.phase !== 'act' || seat !== s.turn) return [];
    const out = [], me = seat, r = role(s, me), here = s.pos[me], h = s.hands[me];
    const pawns = r === 'disp' ? [...Array(s.n).keys()] : [me];
    for (const p of pawns) { const at = s.pos[p], P = p === me ? {} : { p };
      for (const c of ADJ[at]) out.push(Object.assign({ t: 'drive', c }, P));
      for (const c of h) if (isCity(c) && c !== at) out.push(Object.assign({ t: 'direct', c }, P));
      if (s.stations.includes(at)) for (const c of s.stations) if (c !== at) out.push(Object.assign({ t: 'shuttle', c }, P));
      if (h.includes(at)) for (let c = 0; c < 48; c++) if (c !== at) out.push(Object.assign({ t: 'charter', c }, P));
    }
    if (r === 'disp') for (let p = 0; p < s.n; p++) for (let q = 0; q < s.n; q++) if (p !== q && s.pos[p] !== s.pos[q]) out.push({ t: 'dispatch', p, to: q });
    if (r === 'ops' && !s.opsUsed && s.stations.includes(here)) { const card = h.filter(isCity).sort((a, b) => cardColorCount(h, CITY[a].c) - cardColorCount(h, CITY[b].c))[0]; if (card != null) for (let c = 0; c < 48; c++) if (c !== here) out.push({ t: 'opsmove', c, card }); }
    if (!s.stations.includes(here) && (r === 'ops' || h.includes(here))) { if (s.stations.length < 6) out.push({ t: 'build' }); else s.stations.forEach(rm => out.push({ t: 'build', rm })); }
    for (let col = 0; col < 4; col++) if (s.cubes[here][col]) out.push({ t: 'treat', col });
    for (let o = 0; o < s.n; o++) if (o !== me && s.pos[o] === here) {
      for (const c of h) if (isCity(c) && (c === here || r === 'res')) out.push({ t: 'share', with: o, give: 1, card: c });
      for (const c of s.hands[o]) if (isCity(c) && (c === here || role(s, o) === 'res')) out.push({ t: 'share', with: o, give: 0, card: c });
    }
    if (s.stations.includes(here)) for (let col = 0; col < 4; col++) { const cc = !s.cured[col] && cureCards(s, me, col); if (cc) out.push({ t: 'cure', col, cards: cc.sort((a, b) => a - b).slice(0, need(s, me)) }); }
    if (r === 'cp' && s.cp == null) for (const c of s.pdisc) if (isEvent(c)) out.push({ t: 'cptake', card: c });
    out.push({ t: 'pass' });
    return out;
  }

  /* ---------------- the computer teammates ---------------- */
  function threat(s) { /* how dangerous each city is: 3 cubes is near an outbreak */ return s.cubes.map((cb, i) => cb.reduce((a, n, col) => a + (n >= 3 ? 9 : n === 2 ? 3.5 : n) * (s.cured[col] === 2 ? 0 : 1), 0)); }
  function nearestStation(s, from) { let best = null, bd = 99; for (const c of s.stations) if (DIST[from][c] < bd) { bd = DIST[from][c]; best = c; } return [best, bd]; }
  function stepToward(s, from, to) { let best = null, bd = 99; for (const c of ADJ[from]) if (DIST[c][to] < bd) { bd = DIST[c][to]; best = c; } return best; }
  function aiAct(s, seat, level, rr) {
    const me = seat, r = role(s, me), here = s.pos[me], h = s.hands[me], th = threat(s), L = legalMoves(s, me), has = m => L.find(x => Object.keys(m).every(k => x[k] === m[k]));
    /* 1. cure */
    const cure = L.find(m => m.t === 'cure'); if (cure) return cure;
    /* 2. treat dangerous cubes here */
    const cubesHere = s.cubes[here], worst = [0, 1, 2, 3].sort((a, b) => cubesHere[b] - cubesHere[a])[0];
    if (cubesHere[worst] >= 2 || (cubesHere[worst] >= 1 && (r === 'medic' || s.cured[worst]))) return { t: 'treat', col: worst };
    /* 3. holding a cure: head for a station (or build one) */
    const setCol = [0, 1, 2, 3].find(col => !s.cured[col] && cardColorCount(h, col) >= need(s, me));
    if (setCol != null) {
      const [st, d] = nearestStation(s, here);
      if (d >= 3 && !s.stations.includes(here) && (r === 'ops' || (h.includes(here) && CITY[here].c !== setCol))) { const b = L.find(m => m.t === 'build'); if (b) return b; }
      if (st != null && d > 0) { const sh = L.find(m => m.t === 'shuttle' && m.c === st && m.p == null); if (sh) return sh; const step = stepToward(s, here, st); if (step != null && d <= 4) return { t: 'drive', c: step };
        const fly = h.find(c => isCity(c) && CITY[c].c !== setCol && s.stations.includes(c)); if (fly != null) return { t: 'direct', c: fly }; if (step != null) return { t: 'drive', c: step }; }
    }
    /* 4. share a card that completes someone's set */
    for (const m of L.filter(x => x.t === 'share')) { const taker = m.give ? m.with : me, col = CITY[m.card].c; if (s.cured[col]) continue; const mine = cardColorCount(s.hands[taker], col), theirs = cardColorCount(s.hands[m.give ? me : m.with], col); if (mine + 1 >= theirs && mine >= 2) return m; }
    /* 5. build a station where none are near (early game) */
    if (s.stations.length < 4 && !s.stations.includes(here) && nearestStation(s, here)[1] >= 4) { const b = L.find(m => m.t === 'build' && (r === 'ops' || cardColorCount(h, CITY[here].c) <= 2)); if (b) return b; }
    /* 6. go after the most dangerous city */
    let target = -1, tv = 0; th.forEach((v, i) => { const sc = v * 2.2 - DIST[here][i] * (level === 'easy' ? 1 : 1.6) - s.pos.filter((p, q) => q !== me && DIST[p][i] <= 1).length * 4; if (v > 0 && sc > tv) { tv = sc; target = i; } });
    if (target >= 0 && target !== here) {
      const d = DIST[here][target];
      if (d > 2) { /* a flight that lands close, using a card we don't need for a cure */
        const spare = c => isCity(c) && (s.cured[CITY[c].c] || cardColorCount(h, CITY[c].c) <= 2);
        const fly = h.filter(c => spare(c) && DIST[c][target] < d - 1).sort((a, b) => DIST[a][target] - DIST[b][target])[0]; if (fly != null) return { t: 'direct', c: fly };
        const sh = L.filter(m => m.t === 'shuttle' && m.p == null).sort((a, b) => DIST[a.c][target] - DIST[b.c][target])[0]; if (sh && DIST[sh.c][target] < d - 1) return sh;
      }
      const step = stepToward(s, here, target); if (step != null) return { t: 'drive', c: step };
    }
    if (cubesHere[worst] >= 1) return { t: 'treat', col: worst };
    /* 7. gather: move toward a teammate who could swap cards with us */
    return { t: 'pass' };
  }
  /* how good is this position for the team? (bigger is better) */
  function value(s, me) {
    if (s.res) return s.res.won ? 1e6 : -1e6;
    let v = 0;
    for (let col = 0; col < 4; col++) v += s.cured[col] === 2 ? 1350 : s.cured[col] ? 1200 : 0;
    /* danger on the map */
    const hot = [];
    const soon = new Set(s.soon || []);
    s.cubes.forEach((cb, i) => cb.forEach((n, col) => { if (!n || s.cured[col] === 2) return; const up = soon.has(i); v -= n === 3 ? (up ? 150 : 60) + 15 * ADJ[i].filter(j => s.cubes[j][col] === 3).length : n === 2 ? (up ? 40 : 18) : 6; hot.push([i, up && n === 3 ? 4 : n]); }));
    /* players near the hot spots */
    /* every hot city pulls on the nearest player, so the team spreads out to cover them */
    for (const [i, n] of hot) { let d = 99; for (let p = 0; p < s.n; p++) d = Math.min(d, DIST[s.pos[p]][i] + (role(s, p) === 'medic' ? -1 : 0)); v += (n === 4 ? 16 : n === 3 ? 9 : n === 2 ? 3 : 1) * Math.max(0, 7 - Math.max(0, d)); }
    /* progress toward cures: cards of one colour gathered in one hand */
    for (let col = 0; col < 4; col++) { if (s.cured[col]) continue; let bestP = -1, bc = 0;
      for (let p = 0; p < s.n; p++) { const c = cardColorCount(s.hands[p], col); v += c * c * 7; if (c > bc) { bc = c; bestP = p; } }
      if (bestP >= 0) { const nd = need(s, bestP), d = nearestStation(s, s.pos[bestP])[1]; if (bc >= nd) v += 260 - d * 38; else if (bc === nd - 1) v += 40 - d * 4;
        /* knowledge sharing: the collector and whoever holds a matching card should meet in that card's city */
        if (bc >= 2 && bc < nd) for (let q = 0; q < s.n; q++) if (q !== bestP) for (const x of s.hands[q]) if (isCity(x) && CITY[x].c === col) { const res = role(s, q) === 'res';
          const meet = res ? DIST[s.pos[q]][s.pos[bestP]] : DIST[s.pos[q]][x] + DIST[s.pos[bestP]][x]; v -= Math.min(8, meet) * (bc >= nd - 2 ? 7 : 2); } } }
    /* research stations spread over the world */
    v += Math.min(s.stations.length, 4) * 18 - Math.max(0, s.stations.length - 4) * 25; let far = 0; for (let i = 0; i < 48; i++) far += Math.min(4, nearestStation(s, i)[1]); v -= far * .5;
    return v;
  }
  /* try every action, and the best follow-up action after it (two steps ahead stops the dithering) */
  function candidates(s, seat) {
    const hotOrStation = c => s.stations.includes(c) || s.cubes[c].some(n => n >= 2);
    return legalMoves(s, seat).filter(m => m.t !== 'pass' && !((m.t === 'charter' || m.t === 'opsmove') && !hotOrStation(m.c)));
  }
  function stepped(s, m, seat) { const c = GN.clone(s); c.last = { ev: [] }; c.acts = 99; return act(c, m, seat) ? c : null; }
  function aiPlan(s, seat, level, rr) {
    const L = candidates(s, seat), cure = L.find(m => m.t === 'cure'); if (cure) return cure;
    const deep = level !== 'easy' && s.acts >= 2; let best = null, bv = -1e9;
    for (const m of L) {
      const c = stepped(s, m, seat); if (!c) continue; let v = value(c, seat);
      if (deep && !c.res) { for (const m2 of candidates(c, seat)) { const c2 = stepped(c, m2, seat); if (c2) v = Math.max(v, value(c2, seat) - .5); } }
      if (m.t === 'direct' || m.t === 'charter') v -= 6;
      v += rr() * (level === 'easy' ? 25 : level === 'hard' ? .5 : 4);
      if (v > bv) { bv = v; best = m; }
    }
    return best || { t: 'pass' };
  }
  function aiDiscard(s, seat) {
    const h = s.hands[seat];
    const ev = h.find(isEvent); if (ev != null) { const e = aiEvent(s, seat, ev); if (e) return e; }
    /* drop the card the team will miss least */
    let best = h[0], bv = -1e9;
    for (const c of h) { if (isEvent(c)) continue; const cl = GN.clone(s); cl.hands[seat].splice(cl.hands[seat].indexOf(c), 1); const v = value(cl, seat) + (s.stations.includes(c) ? 1 : 0); if (v > bv) { bv = v; best = c; } }
    return { t: 'discard', card: best };
  }
  function aiEvent(s, seat, card) {
    const e = card - EV0, th = threat(s);
    if (e === 3) return { t: 'event', card };
    if (e === 2) { const c = th.map((v, i) => [v - nearestStation(s, i)[1] * -0.5, i]).filter(([, i]) => !s.stations.includes(i)).sort((a, b) => b[0] - a[0])[0]; if (!c) return null; return Object.assign({ t: 'event', card, c: c[1] }, s.stations.length >= 6 ? { rm: s.stations[1] } : {}); }
    if (e === 4) { if (!s.idisc.length) return null; const c = s.idisc.slice().sort((a, b) => th[b] - th[a])[0]; return { t: 'event', card, c }; }
    if (e === 0) { const target = th.indexOf(Math.max(...th)); return { t: 'event', card, p: seat, c: target }; }
    if (e === 1) { const top = s.ideck.slice(-6).reverse(); return { t: 'event', card, order: top.slice().sort((a, b) => th[a] - th[b]) }; }
    return null;
  }
  function ai(s, seat, level = 'normal', rr = Math.random) {
    if (s.res) return null; const wait = 700 + rr() * 500;
    if (s.phase === 'discard') return s.disc === seat ? Object.assign(aiDiscard(s, seat), { wait }) : null;
    if (s.phase !== 'act' || s.turn !== seat) return null;
    /* play One Quiet Night before the infection step when things are hot */
    const oqn = s.hands[seat].find(c => c === EV0 + 3); if (oqn != null && s.acts === 1 && RATE[s.rateIdx] >= 3) return { t: 'event', card: oqn, wait };
    let m = aiPlan(s, seat, level, rr); const L = legalMoves(s, seat);
    if (level === 'easy' && rr() < .2) { const D = L.filter(x => x.t === 'drive'); if (D.length) m = D[Math.floor(rr() * D.length)]; }
    /* never stall the game: the move must be one of the legal ones */
    const same = x => Object.keys(m).every(k => k === 'cards' || JSON.stringify(x[k]) === JSON.stringify(m[k]));
    if (!L.some(same)) m = L.find(x => x.t === 'treat') || L.find(x => x.t === 'drive') || L[L.length - 1];
    return Object.assign({}, m, { wait });
  }

  /* ---------------- the world map ---------------- */
  const MW = 21, MH = MW * 140 / 360, LON0 = -168;
  const mx = lon => ((lon - LON0 + 360) % 360) / 360 * MW - MW / 2, mz = lat => -(lat - 8) / 140 * MH;
  const cityPos = i => new T.Vector3(mx(CITY[i].lon), 0, mz(CITY[i].lat));
  function mapTex() {
    return E.tex.canvas('pdmap3' + document.documentElement.lang, 3072, 3072 * MH / MW, (x, w, h) => {
      const X = lon => ((lon - LON0 + 360) % 360) / 360 * w, Y = lat => (78 - lat) / 140 * h;
      let g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0a2848'); g.addColorStop(.5, '#0d3460'); g.addColorStop(1, '#081f3a'); x.fillStyle = g; x.fillRect(0, 0, w, h);
      g = x.createRadialGradient(w / 2, h / 2, h * .2, w / 2, h / 2, w * .7); g.addColorStop(0, 'rgba(70,160,255,.10)'); g.addColorStop(1, 'rgba(0,0,0,.35)'); x.fillStyle = g; x.fillRect(0, 0, w, h);
      x.strokeStyle = 'rgba(120,190,255,.10)'; x.lineWidth = 1.5; for (let lo = -180; lo <= 180; lo += 15) { x.beginPath(); x.moveTo(X(lo), 0); x.lineTo(X(lo), h); x.stroke(); } for (let la = -60; la <= 80; la += 15) { x.beginPath(); x.moveTo(0, Y(la)); x.lineTo(w, Y(la)); x.stroke(); }
      /* the land, from Natural Earth outlines */
      const polys = (GN.PD_MAP || '').split('|').map(r => { let px = 0, py = 0; return r.split(' ').map(d => { const [a, b] = d.split(',').map(Number); px += a; py += b; return [px / 5, py / 5]; }); });
      const draw = (shift) => polys.forEach(p => { x.beginPath(); let prev = null; p.forEach(([lo, la], i) => { let xx = ((lo - LON0) % 360 + 360) % 360 / 360 * w + shift; if (prev != null && Math.abs(xx - prev) > w / 2) xx += xx > prev ? -w : w; prev = xx; i ? x.lineTo(xx, Y(la)) : x.moveTo(xx, Y(la)); }); x.closePath(); x.fill(); x.stroke(); });
      x.lineJoin = 'round';
      x.fillStyle = 'rgba(60,170,255,.10)'; x.strokeStyle = 'rgba(90,200,255,.35)'; x.lineWidth = 9; [0, -w, w].forEach(draw);
      g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2f7d8f'); g.addColorStop(.5, '#27677a'); g.addColorStop(1, '#215566'); x.fillStyle = g; x.strokeStyle = '#7fe0ff'; x.lineWidth = 2.2; [0, -w, w].forEach(draw);
      /* connections (the Pacific ones leave the map edge) */
      x.strokeStyle = 'rgba(235,245,255,.55)'; x.lineWidth = 3;
      ADJ.forEach((l, i) => l.forEach(j => { if (j < i) return; const a = [X(CITY[i].lon), Y(CITY[i].lat)], b = [X(CITY[j].lon), Y(CITY[j].lat)];
        if (Math.abs(a[0] - b[0]) > w / 2) { const [L2, R2] = a[0] < b[0] ? [a, b] : [b, a]; const t = L2[0] / (L2[0] + w - R2[0]), ym = L2[1] + (R2[1] - L2[1]) * (1 - t);
          x.beginPath(); x.moveTo(L2[0], L2[1]); x.lineTo(0, ym); x.stroke(); x.beginPath(); x.moveTo(R2[0], R2[1]); x.lineTo(w, ym); x.stroke(); }
        else { x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); } }));
      /* city names */
      x.textAlign = 'center'; x.textBaseline = 'top'; x.font = '700 30px Fredoka, sans-serif';
      CITY.forEach((c, i) => { const px = X(c.lon), py = Y(c.lat) + 26, nm = document.documentElement.lang === 'es' ? c.es : c.en; x.lineWidth = 7; x.strokeStyle = 'rgba(3,14,30,.92)'; x.strokeText(nm, px, py); x.fillStyle = '#f2f8ff'; x.fillText(nm, px, py); });
    }, true);
  }
  const CUBEC = [0x2f7cf6, 0xf7cf2a, 0x2a2a30, 0xe8323f];
  class View extends GN.BaseView {
    build() {
      const st = this.stage = new E.Stage({ elev: 62, size: [MW, 1, MH], target: [0, 0, 0], margin: .01, maxZoom: 6, shadowSize: 14, key: 2, keyPos: [-4, 14, 8] });
      const desk = new T.Mesh(new T.PlaneGeometry(80, 60), new T.MeshStandardMaterial({ color: 0x0a1424, roughness: .9 })); desk.rotation.x = -Math.PI / 2; desk.position.y = -.15; desk.receiveShadow = true; st.root.add(desk);
      const frame = new T.Mesh(E.roundedBox(MW + .5, .14, MH + .5, .2, .04, 3), E.mat.plastic(0x15263f, { roughness: .4, clearcoat: .6 })); frame.position.y = -.14; frame.receiveShadow = true; st.root.add(frame);
      this.lang = document.documentElement.lang;
      this.map = new T.Mesh(new T.PlaneGeometry(MW, MH), new T.MeshStandardMaterial({ map: mapTex(), roughness: .55, metalness: .05, emissive: 0x0a2040, emissiveIntensity: .25 })); this.map.rotation.x = -Math.PI / 2; this.map.position.y = .001; this.map.receiveShadow = true; st.root.add(this.map);
      /* cities: glowing discs */
      this.cityG = new T.Group(); st.root.add(this.cityG); this.hits = [];
      const discG = new T.CylinderGeometry(.14, .15, .05, 28), ringG = new T.TorusGeometry(.17, .018, 8, 32);
      CITY.forEach((c, i) => { const p = cityPos(i), col = CUBEC[c.c], g = new T.Group(); g.position.copy(p);
        const d = new T.Mesh(discG, E.mat.plastic(c.c === 2 ? 0x34343c : col, { roughness: .3, emissive: c.c === 2 ? 0x000000 : col, emissiveIntensity: .12 })); d.position.y = .025; d.castShadow = true; g.add(d);
        const ring = new T.Mesh(ringG, new T.MeshBasicMaterial({ color: c.c === 2 ? 0xc8c8d8 : 0xffffff, transparent: true, opacity: .6, toneMapped: false })); ring.rotation.x = Math.PI / 2; ring.position.y = .03; g.add(ring); g.userData.ring = ring;
        const hit = new T.Mesh(new T.CylinderGeometry(.28, .28, .3, 12), new T.MeshBasicMaterial({ visible: false })); hit.userData.i = i; g.add(hit); this.hits.push(hit);
        this.cityG.add(g); });
      this.cubesG = new T.Group(); st.root.add(this.cubesG); this.pawnsG = new T.Group(); st.root.add(this.pawnsG); this.stationsG = new T.Group(); st.root.add(this.stationsG); this.fx = new T.Group(); st.root.add(this.fx);
      this.cubeG = E.roundedBox(.13, .13, .13, .02, .01, 1); this.cubeM = CUBEC.map(c => E.mat.plastic(c, { roughness: .2, emissive: c === 0x2a2a30 ? 0x000000 : c, emissiveIntensity: .1 }));
      this.ui = { mode: null }; this.hk = -1; this.selCity = -1; this.pawnSel = null;
      st.onUpdate(() => { const tt = E.time * .006; this.cityG.children.forEach((g, i) => { const r = g.userData.ring, hot = this.glow && this.glow.has(i); r.material.opacity = hot ? .65 + Math.sin(tt * 1.6) * .35 : .45; r.material.color.setHex(hot ? 0x7dffb0 : (i === this.selCity ? 0xffd34d : (CITY[i].c === 2 ? 0xc8c8d8 : 0xffffff))); r.scale.setScalar(hot || i === this.selCity ? 1.25 : 1); }); });
      return st;
    }
    me() { const m = this.ctx.mySeat(); return m == null ? -1 : m; }
    pawnMesh(p) {
      const s = this.state, c = new T.Color(ROLES[s.roles[p]].c), pts = [];
      [[0, 0], [.11, 0], [.11, .02], [.07, .05], [.05, .14], [.08, .17], [.04, .2], [.075, .25], [.0, .32]].forEach(([a, b]) => pts.push(new T.Vector2(a, b)));
      const m = new T.Mesh(new T.LatheGeometry(pts, 24), E.mat.plastic(c.getHex(), { roughness: .25 })); m.castShadow = true;
      const g = new T.Group(); g.add(m); g.scale.setScalar(1.6); return g;
    }
    layoutPieces() { this.layoutCubes(this.state.cubes); this.layoutStations(); }
    layoutCubes(cubes) {
      this.cubesG.clear();
      cubes.forEach((cb, i) => { const p = cityPos(i); let k = 0; cb.forEach((n, col) => { for (let j = 0; j < n; j++) { const m = new T.Mesh(this.cubeG, this.cubeM[col]); const a = k * 1.05 + 2.2; m.position.set(p.x + Math.cos(a) * .3, .0, p.z + Math.sin(a) * .3); if (k >= 6) m.position.y = .13; m.rotation.y = k * .7; m.castShadow = true; this.cubesG.add(m); k++; } }); });
    }
    layoutStations() {
      const s = this.state; this.stationsG.clear();
      const stG = this.stationGeo || (this.stationGeo = (() => { const g = new T.Group(); const b = new T.Mesh(new T.BoxGeometry(.13, .09, .11), E.mat.plastic(0xf6f8ff, { roughness: .3 })); b.position.y = .045; b.castShadow = true; g.add(b); const rf = new T.Mesh(new T.CylinderGeometry(.075, .075, .15, 3), E.mat.plastic(0xffffff, { roughness: .3 })); rf.rotation.z = Math.PI / 2; rf.scale.set(1, .8, 1); rf.position.y = .11; rf.castShadow = true; g.add(rf); const cr = new T.Mesh(new T.BoxGeometry(.05, .012, .014), new T.MeshBasicMaterial({ color: 0xe8323f })); cr.position.set(0, .05, .057); g.add(cr); const cr2 = cr.clone(); cr2.scale.set(.25, 4, 1); g.add(cr2); return g; })());
      s.stations.forEach(i => { const g = stG.clone(); g.scale.setScalar(1.5); const p = cityPos(i); g.position.set(p.x - .26, 0, p.z - .2); this.stationsG.add(g); });
    }
    layoutPawns(animate) {
      const s = this.state; if (!this.pawns) { this.pawns = []; for (let p = 0; p < s.n; p++) { const m = this.pawnMesh(p); this.pawnsG.add(m); this.pawns.push(m); } }
      const at = {}; s.pos.forEach((c, p) => (at[c] = at[c] || []).push(p));
      const jobs = [];
      s.pos.forEach((c, p) => { const list = at[c], k = list.indexOf(p), n = list.length, base = cityPos(c), to = new T.Vector3(base.x + (k - (n - 1) / 2) * .2, .05, base.z + .02), m = this.pawns[p];
        if (!animate || m.position.distanceTo(to) < .01) { m.position.copy(to); return; }
        const from = m.position.clone(), o = { t: 0 }, far = from.distanceTo(to); jobs.push(E.tween(o, { t: 1 }, { dur: Math.min(900, 320 + far * 70), ease: 'inOutCubic', onUpdate: () => { m.position.lerpVectors(from, to, o.t); m.position.y = .05 + Math.sin(o.t * Math.PI) * Math.min(1.6, .25 + far * .18); } })); });
      return Promise.all(jobs);
    }
    framePlay() {
      const tall = innerHeight > innerWidth * 1.1, s = this.state; if (tall === this.tallNow && !this.refocus) return; this.tallNow = tall; this.refocus = false;
      if (!tall) return this.stage.frame({ size: [MW, 1, MH], target: new T.Vector3(0, 0, 0) });
      const me = this.me() >= 0 ? this.me() : s.turn, p = cityPos(s.pos[me]); this.stage.frame({ size: [7.5, 1, 5], target: new T.Vector3(Math.max(-MW / 2 + 3.7, Math.min(MW / 2 - 3.7, p.x)), 0, p.z) });
    }
    async sync(state, ev) {
      const prev = this.state; this.state = state; const t = this.ctx.t;
      if (this.lang !== document.documentElement.lang) { this.lang = document.documentElement.lang; this.map.material.map = mapTex(); }
      if (!prev || !ev) { this.layoutPieces(); this.layoutPawns(false); this.refocus = true; this.framePlay(); this.resetUi(); this.syncHud(); return; }
      this.resetUi(true); const L = state.last || { ev: [] };
      if (L.t && L.t !== 'discard' && L.t !== 'treat' && L.t !== 'share' && L.t !== 'cure' && L.t !== 'build' && L.t !== 'pass') { this.ctx.sfx('slide'); }
      await this.layoutPawns(true);
      /* replay what happened, step by step */
      let showInf = false; const run = prev.cubes.map(c => c.slice());
      for (const e of L.ev) {
        if (e.t === 'cube') run[e.c][e.col]++; else if (e.t === 'treat') run[e.c][e.col] -= e.k; else if (e.t === 'heal') run[e.c][e.col] = 0;
        if (e.t === 'cube' || e.t === 'treat' || e.t === 'heal') this.layoutCubes(run);
        if (e.t === 'build') this.layoutStations();
        if (e.t === 'treat' || e.t === 'heal') { this.ctx.sfx('pop'); this.burst(cityPos(e.c), CUBEC[e.col]); }
        else if (e.t === 'build') { this.ctx.sfx('wood'); }
        else if (e.t === 'cure') { this.ctx.sfx('win'); this.ctx.toast('💉 ' + t('pdCured', t('pdCol')[e.col]), 2400); }
        else if (e.t === 'erad') { this.ctx.toast('✨ ' + t('pdEradicated', t('pdCol')[e.col]), 2400); }
        else if (e.t === 'share') { this.ctx.sfx('slide'); this.ctx.toast(`🤝 ${this.ctx.name(e.from)} → ${this.ctx.name(e.to)}: ${cname(e.card)}`, 1600); }
        else if (e.t === 'event') { this.ctx.sfx('claim'); this.ctx.toast('⚡ ' + this.ctx.name(e.p) + ': ' + t('pdEvent')[e.e], 2000); }
        else if (e.t === 'draw') { this.ctx.sfx('lift'); if (e.card < EPI) this.ctx.toast('🃏 ' + t('pdDrew', this.ctx.name(e.p), this.cardName(e.card)), 1500); await E.wait(300); }
        else if (e.t === 'epi') { this.ctx.sfx('boom'); this.ctx.buzz && this.ctx.buzz([60, 40, 120]); this.flash('#3cff6a'); this.ctx.toast('☣️ ' + t('pdEpidemic') + ' ' + t('pdIncrease', e.rate), 2600); await E.wait(900); }
        else if (e.t === 'inf') { if (!showInf) { showInf = true; } this.ping(cityPos(e.c), CUBEC[CITY[e.c].c]); this.ctx.sfx('tock'); await E.wait(280); }
        else if (e.t === 'cube') { await E.wait(90); }
        else if (e.t === 'out') { this.ctx.sfx('boom'); this.flash('#ff3b30'); this.ctx.toast('💥 ' + t('pdOutbreak', cname(e.c)), 2000); this.shock(cityPos(e.c), CUBEC[e.col]); await E.wait(500); }
        else if (e.t === 'quiet') { this.ctx.toast('🌙 ' + t('pdQuiet'), 1800); }
      }
      this.layoutPieces();
      if (state.res) { this.ctx.toast(state.res.won ? '🏆 ' + t('pdWin') : '☣️ ' + (state.res.why === 'out' ? t('pdLoseOut') : state.res.why === 'cubes' ? t('pdLoseCubes', t('pdCol')[state.res.c]) : t('pdLoseCards')), 3200); }
      if (L.ev.some(e => e.t === 'turn')) { this.refocus = true; }
      this.framePlay(); this.syncHud();
    }
    layoutPiecesPartial() {}
    cardName(c) { const t = this.ctx.t; return isCity(c) ? cname(c) : isEvent(c) ? t('pdEvent')[c - EV0] : t('pdEpidemic'); }
    burst(p, col) { this.stage.particles && this.stage.particles.emit({ pos: p.clone().setY(.2), count: 18, color: col, speed: 1.5 }); }
    ping(p, col) { const m = new T.Mesh(new T.RingGeometry(.15, .22, 32), new T.MeshBasicMaterial({ color: col === 0x2a2a30 ? 0xffffff : col, transparent: true, opacity: .9, toneMapped: false, side: T.DoubleSide })); m.rotation.x = -Math.PI / 2; m.position.copy(p).setY(.06); this.fx.add(m); E.tween(m.scale, { x: 4, y: 4, z: 4 }, { dur: 700, ease: 'outCubic' }); E.tween(m.material, { opacity: 0 }, { dur: 700 }).then(() => this.fx.remove(m)); }
    shock(p, col) { for (let k = 0; k < 3; k++) setTimeout(() => this.ping(p, 0xff3b30), k * 150); }
    flash(color) { const el = document.createElement('div'); el.className = 'pd-flash'; el.style.background = `radial-gradient(circle, transparent 40%, ${color}66)`; document.body.appendChild(el); setTimeout(() => el.remove(), 900); }
    /* ---------------- my turn ---------------- */
    myTurn() { const s = this.state; return s && !s.res && this.me() >= 0 && !this.ctx.spectator() && ((s.phase === 'act' && s.turn === this.me()) || (s.phase === 'discard' && s.disc === this.me())); }
    moves() { return this.myTurn() ? legalMoves(this.state, this.me()) : []; }
    resetUi(keep) { this.ui = { mode: null }; this.selCity = -1; this.sugg = null; if (!keep) this.pawnSel = null; this.glowRefresh(); }
    glowRefresh() {
      const s = this.state, me = this.me(); this.glow = new Set();
      if (!this.myTurn() || s.phase !== 'act') return; const pawn = this.pawnSel != null ? this.pawnSel : me;
      if (this.ui.mode === 'city') { if (this.ui.glow) this.glow = new Set(this.ui.glow); else for (let i = 0; i < 48; i++) this.glow.add(i); return; }
      this.moves().forEach(m => { if ((m.t === 'drive' || m.t === 'shuttle' || m.t === 'direct') && (m.p == null ? pawn === me : m.p === pawn)) this.glow.add(m.c); });
    }
    /* actions available at city i (for the chosen pawn) */
    cityActions(i) {
      const s = this.state, t = this.ctx.t, me = this.me(), pawn = this.pawnSel != null ? this.pawnSel : me, L = this.moves(), out = [], P = m => (m.p == null ? pawn === me : m.p === pawn);
      const f = (pred, label, m) => { const x = L.find(q => pred(q) && P(q)); if (x) out.push({ label, m: x }); };
      f(m => m.t === 'drive' && m.c === i, t('pdDrive'));
      f(m => m.t === 'shuttle' && m.c === i, t('pdShuttle'));
      f(m => m.t === 'direct' && m.c === i, t('pdDirect'));
      f(m => m.t === 'charter' && m.c === i, t('pdCharter'));
      if (pawn === me) { const op = L.find(m => m.t === 'opsmove' && m.c === i); if (op) out.push({ label: t('pdOps'), m: op, pickCard: 'ops' }); }
      L.filter(m => m.t === 'dispatch' && m.p === pawn && s.pos[m.to] === i).slice(0, 1).forEach(m => out.push({ label: t('pdDispatch', this.ctx.name(m.p), cname(i)), m }));
      if (i === s.pos[me]) {
        L.filter(m => m.t === 'treat').forEach(m => out.push({ label: '💊 ' + t('pdTreat', t('pdCol')[m.col]), m, col: m.col }));
        const b = L.filter(m => m.t === 'build'); if (b.length === 1) out.push({ label: '🏥 ' + t('pdBuild'), m: b[0] }); else if (b.length) out.push({ label: '🏥 ' + t('pdBuild'), m: b[0], pickStation: true });
        L.filter(m => m.t === 'cure').forEach(m => out.push({ label: '💉 ' + t('pdCure', t('pdCol')[m.col]), m, pickCure: true, col: m.col }));
        L.filter(m => m.t === 'share').forEach(m => out.push({ label: '🤝 ' + (m.give ? t('pdGive', cname(m.card), this.ctx.name(m.with)) : t('pdTake', cname(m.card), this.ctx.name(m.with))), m }));
      }
      return out;
    }
    pointer(type, x, y) {
      if (type === 'move') { const h = E.pick(x, y, this.hits); document.body.style.cursor = h && this.myTurn() ? 'pointer' : ''; return; }
      if (type !== 'tap') return; const h = E.pick(x, y, this.hits); if (!h) return; const i = h.object.userData.i;
      if (this.ui.mode === 'city' && this.ui.cb) { if (this.ui.glow && !this.ui.glow.includes(i)) { this.ctx.sfx('nope'); return; } const cb = this.ui.cb; this.ui = { mode: null }; cb(i); return; }
      this.selCity = i; this.ctx.sfx('tick'); if (this.myTurn()) this.ctx.event && this.ctx.event('city'); this.syncHud(true);
    }
    send(m) { if (!m) return; this.sugg = null; this.ctx.onMove(m); this.selCity = -1; this.ui = { mode: null }; this.glow = new Set(); this.syncHud(); }
    /* ---------------- the panel ---------------- */
    cardHtml(c, extra = '') {
      const t = this.ctx.t;
      if (isCity(c)) { const C2 = CITY[c]; return `<button class="pd-card pd-c${C2.c}" data-card="${c}" ${extra}><b>${cname(c)}</b><i></i></button>`; }
      if (isEvent(c)) return `<button class="pd-card pd-ev" data-card="${c}" ${extra}><b>⚡ ${t('pdEvent')[c - EV0]}</b><i>${t('pdEventTxt')[c - EV0]}</i></button>`;
      return `<span class="pd-card pd-epi"><b>☣️</b></span>`;
    }
    syncHud(fromTap) {
      if (!this.ctx.hud) return; const s = this.state, t = this.ctx.t, me = this.me(); if (!s) return;
      if (!this.hudEl) { this.hudEl = document.createElement('div'); this.hudEl.className = 'picker pd-panel'; this.ctx.hud.appendChild(this.hudEl); this.hudEl.addEventListener('click', e => this.click(e)); }
      if (s.res) { this.hudEl.hidden = true; return; } this.hudEl.hidden = false; this.glowRefresh();
      const vials = [0, 1, 2, 3].map(c => `<span class="pd-vial pd-v${c} ${s.cured[c] === 2 ? 'erad' : s.cured[c] ? 'cured' : ''}" title="${t('pdCol')[c]}">${s.cured[c] === 2 ? '✦' : s.cured[c] ? '✓' : ''}<em>${s.supply[c]}</em></span>`).join('');
      const track = `<div class="pd-track"><span class="pd-out ${s.outbreaks >= 6 ? 'hot' : ''}">💥 ${s.outbreaks}/8</span><span class="pd-rate">☣️ ${RATE[s.rateIdx]}<small>${RATE.map((r, i) => `<i class="${i === s.rateIdx ? 'on' : ''}">${r}</i>`).join('')}</small></span>${vials}<span class="pd-deck">🃏 ${s.deck.length}</span></div>`;
      let body = '';
      const myRole = me >= 0 ? ROLES[s.roles[me]] : null;
      const whoTurn = s.phase === 'discard' ? s.disc : s.turn;
      const head = `<div class="pd-head"><span class="pd-role" style="--c:${ROLES[s.roles[whoTurn]].c}">${this.ctx.name(whoTurn)} · ${t('pdRole')[ROLES[s.roles[whoTurn]].k]}</span>${s.phase === 'act' ? `<span class="pd-acts">${'●'.repeat(s.acts)}<i>${'●'.repeat(4 - s.acts)}</i></span>` : ''}${this.myTurn() && s.phase === 'act' ? `<button class="ta" data-act="pass">${t('pdPass')}</button>` : ''}<button class="ta pd-teamb" data-act="team">${t('pdTeam')}</button></div>`;
      if (this.ui.mode === 'pick') {
        const u = this.ui; body = `<p class="hud-note">${u.tip}</p><div class="pd-hand">${u.cards.map(c => this.cardHtml(c, `data-pick="${c}" aria-pressed="${u.chosen.includes(c)}"`)).join('')}</div><div class="tray-act"><button class="ta" data-act="cancel">${t('pdCancel')}</button>${u.need ? `<button class="ta go" data-act="pickok" ${u.chosen.length === u.need ? '' : 'disabled'}>${t('pdDone')} (${u.chosen.length}/${u.need})</button>` : ''}</div>`;
      } else if (this.ui.mode === 'city') body = `<p class="hud-note">${this.ui.tip || t('pdChooseCity')}</p><div class="tray-act"><button class="ta" data-act="cancel">${t('pdCancel')}</button></div>`;
      else if (this.ui.mode === 'pawn') body = `<p class="hud-note">${t('pdChoosePawn')}</p><div class="tray-act">${[...Array(s.n).keys()].map(p => `<button class="ta" data-pawn="${p}" style="border-left:5px solid ${ROLES[s.roles[p]].c}">${this.ctx.name(p)}</button>`).join('')}<button class="ta" data-act="cancel">${t('pdCancel')}</button></div>`;
      else if (this.ui.mode === 'team') body = `<div class="pd-team">${[...Array(s.n).keys()].map(p => `<div class="pd-mate"><b style="--c:${ROLES[s.roles[p]].c}">${this.ctx.name(p)} · ${t('pdRole')[ROLES[s.roles[p]].k]} · ${cname(s.pos[p])}</b><div class="pd-hand sm">${s.hands[p].map(c => this.cardHtml(c, 'disabled')).join('') || '—'}${ROLES[s.roles[p]].k === 'cp' && s.cp != null ? this.cardHtml(s.cp, 'disabled') : ''}</div></div>`).join('')}<p class="hud-note">${t('pdInfDisc')}: ${s.idisc.slice(-12).reverse().map(c => `<span class="pd-dot pd-c${CITY[c].c}">${cname(c)}</span>`).join(' ')}</p></div><div class="tray-act"><button class="ta" data-act="cancel">${t('pdDone')}</button></div>`;
      else if (this.ui.mode === 'list') { const L = this.flatList(); body = `<div class="pd-list">${L.map((x, i) => `<button class="pd-li ${i === this.hk ? 'on' : ''}" data-li="${i}">${x.label}</button>`).join('')}</div>`; }
      else {
        const steps = `<div class="pd-steps">${t('pdSteps').map((x, i) => `<span class="${(s.phase === 'act' ? 0 : s.phase === 'discard' ? 1 : 2) === i ? 'on' : ''}">${i + 1}. ${x}${i === 0 && s.phase === 'act' ? ' · ' + t('pdLeft', s.acts) : ''}</span>`).join('<b>→</b>')}</div>`;
        if (this.selCity < 0) body += steps;
        if (this.selCity < 0 && this.myTurn() && s.phase === 'act') body += this.menuHtml();
        else if (this.selCity < 0 && s.phase === 'act' && me !== s.turn) body += `<p class="hud-note">⏳ ${t('pdWaiting', this.ctx.name(s.turn))}</p>`;
        if (this.selCity >= 0) body += `<div class="tray-act"><button class="ta" data-act="back">${t('pdBack')}</button></div>`;
        if (this.selCity >= 0) { const acts = this.myTurn() && s.phase === 'act' ? this.cityActions(this.selCity) : [];
          const cubes = s.cubes[this.selCity].map((n, c) => n ? `<span class="pd-dot pd-c${c}">${'■'.repeat(n)}</span>` : '').join('');
          body += `<div class="pd-city"><b class="pd-c${CITY[this.selCity].c}">${cname(this.selCity)}</b> ${cubes}${s.stations.includes(this.selCity) ? ' 🏥' : ''}</div>${acts.length ? `<div class="pd-acts-list">${acts.map((a, k) => `<button class="ta go" data-ca="${k}">${a.label}</button>`).join('')}</div>` : (this.myTurn() ? `<p class="hud-note">${t('pdNoAct')}</p>` : '')}`;
          this.cityActs = acts; }
        if (me >= 0 && s.phase === 'act' && myRole && myRole.k === 'disp' && this.myTurn()) body += `<div class="tray-act pd-pawns"><span>${t('pdMovePawn')}</span>${[...Array(s.n).keys()].map(p => `<button class="ta ${((this.pawnSel ?? me) === p) ? 'go' : ''}" data-mp="${p}">${this.ctx.name(p)}</button>`).join('')}</div>`;
        if (me >= 0) { const disc = s.phase === 'discard' && s.disc === me;
          body += `<p class="hud-note">${disc ? '🗑 ' + t('pdDiscS') : s.phase === 'discard' ? t('pdOtherDisc', this.ctx.name(s.disc)) : t('pdYours')}</p><div class="pd-hand">${s.hands[me].map(c => this.cardHtml(c)).join('')}${myRole.k === 'cp' && s.cp != null ? this.cardHtml(s.cp, 'data-cp="1"') : ''}</div>`;
          if (myRole.k === 'cp' && this.myTurn()) { const L = this.moves().filter(m => m.t === 'cptake'); if (L.length) body += `<div class="tray-act">${L.map(m => `<button class="ta" data-cpt="${m.card}">${t('pdCpTake', t('pdEvent')[m.card - EV0])}</button>`).join('')}</div>`; } }
      }
      this.hudEl.innerHTML = track + head + body;
      this.ctx.refreshHud && this.ctx.refreshHud();
    }
    /* the action menu: every action, what it does, and why it can't be used right now */
    menuHtml() {
      const s = this.state, t = this.ctx.t, me = this.me(), L = this.moves(), here = s.pos[me], h = s.hands[me], r = role(s, me), D = t('pdActDesc'), N = t('pdActName'), W = t('pdWhy');
      const pawn = this.pawnSel != null ? this.pawnSel : me, mine = m => (m.p == null ? pawn === me : m.p === pawn), has = k => L.some(m => m.t === k && mine(m));
      const curable = [0, 1, 2, 3].filter(c => !s.cured[c]).map(c => [c, cardColorCount(h, c)]).sort((a, b) => b[1] - a[1])[0];
      const why = [null,
        has('direct') ? null : W.direct,
        has('charter') ? null : W.charter(cname(s.pos[pawn])),
        has('shuttle') ? null : W.shuttle,
        L.some(m => m.t === 'build') ? null : s.stations.includes(here) ? W.buildHas : W.build(cname(here)),
        L.some(m => m.t === 'treat') ? null : W.treat,
        L.some(m => m.t === 'share') ? null : W.share,
        L.some(m => m.t === 'cure') ? null : !s.stations.includes(here) ? W.cureSt : curable ? W.cure(need(s, me), t('pdCol')[curable[0]], curable[1]) : W.done];
      const ICON = ['🚗', '✈️', '🛩️', '🏥✈️', '🏗️', '💊', '🤝', '💉'];
      let html = `<div class="pd-roletip" style="--c:${ROLES[s.roles[me]].c}"><b>${t('pdRole')[r]}:</b> ${t('pdRoleTxt')[r]}</div>`;
      html += `<div class="pd-sugg">${this.sugg ? `<span>💡 ${t('pdSugg', this.sugg.label)}</span><button class="ta go" data-act="doit">${t('pdDoIt')}</button>` : `<span>${t('pdHowTo')}</span><button class="ta" data-act="suggest">${t('pdSuggest')}</button>`}</div>`;
      html += `<div class="pd-menu">${N.map((n, i) => `<button class="pd-ab" data-ga="${i}" ${why[i] ? 'disabled' : ''}><b>${ICON[i]} ${n}</b><i>${why[i] || D[i]}</i></button>`).join('')}</div>`;
      const special = []; L.filter(m => m.t === 'cptake').forEach(m => special.push(`<button class="ta" data-cpt="${m.card}">📥 ${t('pdCpTake', t('pdEvent')[m.card - EV0])}</button>`));
      if (L.some(m => m.t === 'opsmove')) special.push(`<button class="ta" data-ga="ops">🏥🛩️ ${t('pdOps')}</button>`);
      if (L.some(m => m.t === 'dispatch' && m.p === pawn)) special.push(`<button class="ta" data-ga="dispatch">📣 ${t('pdDispatch', this.ctx.name(pawn), '…')}</button>`);
      if (special.length) html += `<p class="hud-note">${t('pdSpecial')}</p><div class="tray-act">${special.join('')}</div>`;
      return html;
    }
    /* start a guided action: show exactly what to tap next */
    guided(k) {
      const s = this.state, t = this.ctx.t, me = this.me(), L = this.moves(), pawn = this.pawnSel != null ? this.pawnSel : me, mine = m => (m.p == null ? pawn === me : m.p === pawn), P = pawn === me ? {} : { p: pawn };
      const pickCity = (list, make) => { this.ui = { mode: 'city', tip: t('pdPickDest'), glow: list, cb: c => this.send(make(c)) }; this.syncHud(); };
      if (k === '0') return pickCity(L.filter(m => m.t === 'drive' && mine(m)).map(m => m.c), c => Object.assign({ t: 'drive', c }, P));
      if (k === '1') { const cards = L.filter(m => m.t === 'direct' && mine(m)).map(m => m.c); this.ui = { mode: 'pick', tip: t('pdPickCardFly'), cards, chosen: [], need: 1, done: ch => this.send(Object.assign({ t: 'direct', c: ch[0] }, P)) }; return this.syncHud(); }
      if (k === '2') return pickCity(L.filter(m => m.t === 'charter' && mine(m)).map(m => m.c), c => Object.assign({ t: 'charter', c }, P));
      if (k === '3') return pickCity(L.filter(m => m.t === 'shuttle' && mine(m)).map(m => m.c), c => Object.assign({ t: 'shuttle', c }, P));
      if (k === '4') { const b = L.filter(m => m.t === 'build'); if (b.length === 1) return this.send(b[0]); return pickCity(s.stations.slice(), rm => ({ t: 'build', rm })); }
      if (k === '5' || k === '6' || k === '7') { this.selCity = s.pos[me]; return this.syncHud(); }
      if (k === 'ops') return pickCity(L.filter(m => m.t === 'opsmove').map(m => m.c), c => { const cards = s.hands[me].filter(isCity); this.ui = { mode: 'pick', tip: t('pdPick'), cards, chosen: [], need: 1, done: ch => this.send({ t: 'opsmove', c, card: ch[0] }) }; this.syncHud(); return null; });
      if (k === 'dispatch') { const to = L.filter(m => m.t === 'dispatch' && m.p === pawn); return pickCity(to.map(m => s.pos[m.to]), c => to.find(m => s.pos[m.to] === c)); }
    }
    labelOf(m) {
      const s = this.state, t = this.ctx.t, me = this.me(); let label = '';
      if (m.t === 'drive') label = '🚗 ' + cname(m.c); else if (m.t === 'direct') label = '✈️ ' + cname(m.c); else if (m.t === 'charter') label = '🛩️ ' + cname(m.c);
      else if (m.t === 'shuttle') label = '🏥✈️ ' + cname(m.c); else if (m.t === 'treat') label = '💊 ' + t('pdTreat', t('pdCol')[m.col]); else if (m.t === 'build') label = '🏗️ ' + t('pdBuild');
      else if (m.t === 'cure') label = '💉 ' + t('pdCure', t('pdCol')[m.col]); else if (m.t === 'share') label = '🤝 ' + (m.give ? t('pdGive', cname(m.card), this.ctx.name(m.with)) : t('pdTake', cname(m.card), this.ctx.name(m.with)));
      else if (m.t === 'dispatch') label = '📣 ' + t('pdDispatch', this.ctx.name(m.p), cname(s.pos[m.to])); else if (m.t === 'opsmove') label = '🏥🛩️ ' + cname(m.c); else if (m.t === 'pass') label = t('pdPass');
      else if (m.t === 'event') label = '⚡ ' + t('pdEvent')[m.card - EV0]; else if (m.t === 'cptake') label = '📥 ' + t('pdEvent')[m.card - EV0];
      if (m.p != null && m.p !== me && m.t !== 'dispatch') label = this.ctx.name(m.p) + ': ' + label; return label;
    }
    flatList() {
      const s = this.state, t = this.ctx.t, me = this.me(), out = [];
      for (const m of this.moves()) { let label = '';
        if (m.t === 'drive') label = '🚗 ' + cname(m.c); else if (m.t === 'direct') label = '✈️ ' + cname(m.c); else if (m.t === 'charter') { if (out.filter(o => o.m.t === 'charter').length > 12) continue; label = '🛩 ' + cname(m.c); }
        else if (m.t === 'shuttle') label = '🏥✈️ ' + cname(m.c); else if (m.t === 'treat') label = '💊 ' + t('pdTreat', t('pdCol')[m.col]); else if (m.t === 'build') label = '🏥 ' + t('pdBuild') + (m.rm != null ? ' (−' + cname(m.rm) + ')' : '');
        else if (m.t === 'cure') label = '💉 ' + t('pdCure', t('pdCol')[m.col]); else if (m.t === 'share') label = '🤝 ' + (m.give ? t('pdGive', cname(m.card), this.ctx.name(m.with)) : t('pdTake', cname(m.card), this.ctx.name(m.with)));
        else if (m.t === 'dispatch') label = '📣 ' + t('pdDispatch', this.ctx.name(m.p), cname(s.pos[m.to])); else if (m.t === 'opsmove') { if (out.filter(o => o.m.t === 'opsmove').length > 8) continue; label = '🏥🛩 ' + cname(m.c); }
        else if (m.t === 'cptake') label = '📥 ' + t('pdEvent')[m.card - EV0]; else if (m.t === 'pass') label = t('pdPass'); else if (m.t === 'discard') label = '🗑 ' + this.cardName(m.card);
        if (m.p != null && m.p !== me) label = this.ctx.name(m.p) + ': ' + label; out.push({ label, m }); }
      if (me >= 0) for (const c of s.hands[me]) if (isEvent(c)) { const e = aiEvent(s, me, c); if (e) out.push({ label: '⚡ ' + t('pdPlay', t('pdEvent')[c - EV0]), m: e }); }
      return out;
    }
    click(e) {
      const b = e.target.closest('button'); if (!b || b.disabled) return; const s = this.state, t = this.ctx.t, me = this.me(), d = b.dataset;
      if (d.act === 'pass') return this.send({ t: 'pass' });
      if (d.act === 'back') { this.selCity = -1; return this.syncHud(); }
      if (d.act === 'suggest') { const m = aiPlan(s, me, 'hard', Math.random); this.sugg = m ? { m, label: this.labelOf(m) } : null; if (m && m.c != null) { this.selCity = -1; this.glow = new Set([m.c]); } return this.syncHud(); }
      if (d.act === 'doit' && this.sugg) { const m = this.sugg.m; this.sugg = null; return this.send(m); }
      if (d.ga != null) { this.sugg = null; return this.guided(d.ga); }
      if (d.act === 'team') { this.ui = this.ui.mode === 'team' ? { mode: null } : { mode: 'team' }; return this.syncHud(); }
      if (d.act === 'cancel') { this.ui = { mode: null }; return this.syncHud(); }
      if (d.li != null) { const L = this.flatList(); const x = L[+d.li]; if (x) this.send(x.m); return; }
      if (d.mp != null) { this.pawnSel = +d.mp === me ? null : +d.mp; this.selCity = -1; return this.syncHud(); }
      if (d.cpt != null) return this.send({ t: 'cptake', card: +d.cpt });
      if (d.ca != null) { const a = this.cityActs[+d.ca]; if (!a) return;
        if (a.pickCure) { const cards = s.hands[me].filter(c => isCity(c) && CITY[c].c === a.col); if (cards.length === need(s, me)) return this.send({ t: 'cure', col: a.col, cards });
          this.ui = { mode: 'pick', tip: t('pdPick'), cards, chosen: [], need: need(s, me), done: ch => this.send({ t: 'cure', col: a.col, cards: ch }) }; return this.syncHud(); }
        if (a.pickCard === 'ops') { const cards = s.hands[me].filter(isCity); this.ui = { mode: 'pick', tip: t('pdPick'), cards, chosen: [], need: 1, done: ch => this.send({ t: 'opsmove', c: a.m.c, card: ch[0] }) }; return this.syncHud(); }
        if (a.pickStation) { this.ui = { mode: 'city', tip: t('pdRemove'), cb: i => { if (s.stations.includes(i)) this.send({ t: 'build', rm: i }); else this.syncHud(); } }; this.glow = new Set(s.stations); return this.syncHud(); }
        return this.send(a.m); }
      if (d.pick != null) { const u = this.ui, c = +d.pick, i = u.chosen.indexOf(c); if (i >= 0) u.chosen.splice(i, 1); else if (u.chosen.length < (u.need || 6)) u.chosen.push(c); if (u.forecast && u.chosen.length === u.cards.length) { const ch = u.chosen.slice(); this.ui = { mode: null }; return u.done(ch); } if (u.need === 1 && u.chosen.length === 1) { const ch = u.chosen.slice(); this.ui = { mode: null }; return u.done(ch); } return this.syncHud(); }
      if (d.act === 'pickok') { const u = this.ui; this.ui = { mode: null }; return u.done(u.chosen.slice()); }
      if (d.pawn != null) { const cb = this.ui.cb; this.ui = { mode: null }; return cb(+d.pawn); }
      if (d.card != null) { const c = +d.card;
        if (s.phase === 'discard' && s.disc === me && !isEvent(c)) return this.send({ t: 'discard', card: c });
        if (isEvent(c)) return this.playEvent(c);
        if (isCity(c) && this.myTurn() && s.phase === 'act') { this.selCity = c; this.syncHud(); const p = cityPos(c); this.stage.frame({ target: p }); }
      }
    }
    playEvent(card) {
      const s = this.state, t = this.ctx.t, e = card - EV0, go = m => this.ctx.onMove(Object.assign({ t: 'event', card }, m));
      if (e === 3) return go({});
      if (e === 0) { this.ui = { mode: 'pawn', cb: p => { this.ui = { mode: 'city', cb: c => go({ p, c }) }; this.syncHud(); } }; return this.syncHud(); }
      if (e === 2) { this.ui = { mode: 'city', cb: c => { if (s.stations.includes(c)) return this.syncHud(); if (s.stations.length >= 6) { this.ui = { mode: 'city', tip: t('pdRemove'), cb: rm => s.stations.includes(rm) ? go({ c, rm }) : this.syncHud() }; return this.syncHud(); } go({ c }); } }; return this.syncHud(); }
      if (e === 4) { if (!s.idisc.length) return; this.ui = { mode: 'pick', tip: t('pdInfDisc'), cards: s.idisc.slice(), chosen: [], need: 1, done: ch => go({ c: ch[0] }) }; return this.syncHud(); }
      if (e === 1) { const top = s.ideck.slice(-6).reverse(); this.ui = { mode: 'pick', tip: t('pdForecastTip'), cards: top, chosen: [], forecast: true, done: ch => go({ order: ch }) }; return this.syncHud(); }
    }
    hwCycle(d) { if (!this.myTurn()) return; this.ui = { mode: 'list' }; const L = this.flatList(); if (!L.length) return; this.hk = ((this.hk < 0 ? (d > 0 ? -1 : 0) : this.hk) + d + L.length) % L.length; this.ctx.sfx('tick'); const m = L[this.hk].m; if (m.c != null) { this.selCity = m.c; } this.syncHud(); const el = this.hudEl && this.hudEl.querySelector('.pd-li.on'); if (el) el.scrollIntoView({ block: 'nearest' }); }
    hwArrow(dx, dy) { this.hwCycle(dx || dy || 1); }
    hwOk() { if (!this.myTurn()) return; if (this.ui.mode !== 'list' || this.hk < 0) return this.hwCycle(1); const L = this.flatList(), x = L[this.hk]; this.hk = -1; if (x) this.send(x.m); }
    setTurn(seat) { super.setTurn(seat); this.syncHud(); }
    win() { this.pawns && this.pawns.forEach((m, j) => GN.hop(m, j * 80, .5)); }
    demo() { const s = rules(5).init({ n: 3, seed: 3 }); this.sync(s, null); }
  }
  const VERS = { pandemic4: 4, pandemic: 5, pandemic6: 6 };
  Object.keys(VERS).forEach(id => { const R = rules(VERS[id]); GN.register(Object.assign({
    id, family: 'pandemic', min: 2, max: 4, soloMax: 3, theme: 'pandemic', aiPace: 700,
    seatColor: (s, seat) => s ? ROLES[s.roles[seat]].c : '#4fd1ff',
    chip: (s, seat) => s ? (s.phase === 'act' && s.turn === seat ? '⚡' + s.acts + ' ' : '') + '🃏' + s.hands[seat].length : '',
    myStatus: s => s.phase === 'discard' ? 'pdDiscS' : 'pdActS', overDelay: () => 3400,
    overSub: (res, t) => res.won ? t('pdWin') : res.why === 'out' ? t('pdLoseOut') : res.why === 'cubes' ? t('pdLoseCubes', t('pdCol')[res.c]) : t('pdLoseCards'),
    hero: () => { const g = new T.Group(); CUBEC.forEach((c, k) => { const m = new T.Mesh(E.roundedBox(.3, .3, .3, .05, .02, 1), new T.MeshPhysicalMaterial({ color: c, roughness: .15, clearcoat: 1, emissive: c, emissiveIntensity: .2 })); m.position.set((k % 2 - .5) * .4, Math.floor(k / 2) * .32 - .2, 0); m.rotation.y = k * .4; g.add(m); }); return [g]; },
  }, R, { legal: s => legalMoves(s, s.phase === 'discard' ? s.disc : s.turn), ai, View, _test: { legalMoves, CITY, ADJ, DIST, infect, ROLES, EV0, EPI, RATE } })); });
})();
