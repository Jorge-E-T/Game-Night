/* Dominoes, two versions. Double 9 (as played in Cuba): a double-nine set of 55 tiles, 10 tiles each, the rest out of play (no drawing).
   2-4 players; with 4 the host chooses partners (opposite players are a team, as in Cuba) or every player for
   themselves. Play goes counter-clockwise. The first hand is opened by whoever holds the highest double, with it;
   after that the winner of each hand leads with any tile. You must play if you can, otherwise pass. A hand ends
   when someone plays their last tile, or when nobody can play (blocked): then the fewest pips wins, and a tie
   between opponents scores nothing. The winner's side scores all pips left in opponents' hands. First to the
   target (100 usual; 150 or 200 for a longer game) wins. A player dealt 5 or more doubles may ask for a redeal.
   Sources: pagat.com (Cuban Dominoes), dominorules.com. */
(function () {
  'use strict';
  const T = THREE;
  /* ---------------- words ---------------- */
  (function () {
    const add = (lang, o) => { const L = I18N[lang]; for (const k in o) { if (L[k] && typeof L[k] === 'object' && !Array.isArray(L[k])) Object.assign(L[k], o[k]); else L[k] = o[k]; } };
    add('en', {
      names: { domino: 'Dominoes' }, tags: { domino: 'Double nines, partners and points' },
      rules: { domino: [
        'A <b>double-nine set</b>: 55 tiles, one for every pair of numbers from 0 to 9. 2 to 4 players each take <b>10 tiles</b>. The rest stay face down, out of play: nobody draws more.',
        'The host chooses <b>partners</b> (with 4 players: players sitting opposite are a team, as played in Cuba) or <b>free for all</b> (every player for themselves). Play goes <b>counter-clockwise</b>, to the right.',
        'In a free-for-all game the host also chooses: <b>no draw</b> (the traditional game: if you can\'t play, you pass) or <b>draw</b> (if you can\'t play, you draw from the tiles set aside until one fits; when they are gone, you pass).',
        '<b>Who starts:</b> free for all, every player draws a face-down tile and the <b>highest total starts</b> (ties draw again). With partners, the teams are <b>Evens</b> and <b>Odds</b>: one player of each team draws a tile, and the team whose tile matches (an even total for Evens, an odd total for Odds) wins the start; the player who drew it chooses to start or to let their partner start. If both or neither match, they draw again. The tiles go back before the deal. After the first hand, the winner of each hand starts the next with any tile.',
        'On your turn add one tile to either open end of the line so the touching numbers match. Doubles are laid crosswise. <b>If you can play, you must.</b> If you can\'t, you <b>pass</b> (or, in a draw game, draw until you can).',
        'The hand ends when someone plays their last tile (<b>domino!</b>) or when nobody can play (a <b>blocked</b> game, <i>tranque</i>). In a blocked game the player with the <b>fewest pips</b> left wins the hand; if opponents tie for fewest, nobody scores.',
        'The winner, or the winning team, scores <b>all the pips left in the opponents\' hands</b>. The first to the target wins the game: <b>100</b> is the usual game; 150 and 200 make longer games (the host picks).',
        'A player dealt <b>5 or more doubles</b> may show them and have all the tiles shuffled and dealt again.',
      ] },
      ctl: { domino: [
        '<b>Phone:</b> tap a raised tile to play it. If it fits both ends, tap the glowing end you want (or Left / Right). Tap Pass (or Draw, in a draw game) when nothing fits.',
        '<b>Computer:</b> click the same way, or use the arrow keys to choose a tile and end, then Enter. P passes.',
        '<b>rabbit r1:</b> scroll through the tiles you can play (and which end), press the side button to play it.',
      ] },
      tut: { domino: [
        { t: 'Choose the winning score and how to play, tap Start, then draw a face-down tile to see who starts.', k: 'Choose the winning score and how to play, click Start, then draw a face-down tile to see who starts.', r: 'Choose the game and Start; then press to draw a tile.' },
        { t: 'Your raised tiles fit the line. Tap one to play it: the numbers that touch must match.', k: 'Your raised tiles fit the line. Click one to play it: the numbers that touch must match.', r: 'Scroll to a raised tile and press to play it: touching numbers must match.' },
        { t: 'Keep matching! Play heavy tiles early so you are not caught holding many pips.', k: 'Keep matching! Play heavy tiles early so you are not caught holding many pips.', r: 'Keep matching, and get rid of heavy tiles early.' },
      ] },
      dmPlayTo: 'Play to how many points?', dmPlayToSub: 'The first player or team to reach it wins', dmUsual: '★ 100 is the usual game',
      dmHowQ: 'How do you play?', dmTeams: 'Partners', dmTeamsSub: 'opposite players are a team', dmSolo: 'Every player', dmSoloSub: 'for themselves', dmStart: 'Start',
      dmChoosing: n => `${n} is choosing the game…`, dmPass: 'Pass', dmPasses: n => n === 'You' ? 'You pass' : `${n} passes`, dmLeft: 'Left end', dmRight: 'Right end', dmWhich: 'Which end?',
      dmOpens: (n, t) => n === 'You' ? `You hold the highest double: open with ${t}` : `${n} opens with the highest double, ${t}`, dmNoDouble: 'Nobody had a double: new deal',
      dmDomino: n => n === 'You' ? 'Domino! You went out' : `Domino! ${n} went out`, dmBlocked: 'Blocked! Nobody can play', dmTie: 'A tie for fewest pips: no points this hand',
      dmHandOver: (h, w) => `Hand ${h}: ${w}`, dmHandWon: (n, p, pl) => n === 'You' ? `You win the hand: +${p}` : `${n} ${pl ? 'win' : 'wins'} the hand: +${p}`, dmTeamOf: (a, b) => `${a} & ${b}`,
      dmTo: n => `First to ${n} points`, dmLeftPips: n => n === 1 ? '1 pip left' : `${n} pips left`, dmThisHand: 'This hand', dmTotal: 'Total', dmNext: 'Next hand', dmNextBy: n => `${n} starts the next hand…`,
      dmGameWon: (n, p, pl) => n === 'You' ? `You reached ${p} points and win the game!` : `${n} reached ${p} points and ${pl ? 'win' : 'wins'} the game!`, dmDbl5Q: n => `You were dealt ${n} doubles. Show them and redeal?`, dmRedeal: 'Redeal', dmKeep: 'Keep my tiles', dmRedealt: n => `${n} showed 5 doubles: new deal`,
      dmMustPlay: 'A tile in your hand fits, so you must play it', dmNoFit: 'That tile doesn\'t fit either end', dmPlayS: 'Play a tile', dmPassS: 'Nothing fits: pass', dmSetupS: 'Choose the game', dmNextS: 'Start the next hand', dmDblS: 'Redeal?', dmPollona: 'Pollona! The other side never scored',
      dmTeamWins: (a, b) => `${a} & ${b} win the game`, dmWhy: { domino: 'Domino', blocked: 'Blocked game' },
      dmFFA: 'Free for all', dmFFASub: 'every player for themselves', dmTeamsSub4: 'opposite players are a team', dmDrawQ: 'If you can\'t play…', dmNoDraw: 'Pass', dmNoDrawSub: 'no draw: the traditional game', dmDrawYes: 'Draw', dmDrawSub: 'from the tiles set aside until one fits',
      dmEvens: 'Evens', dmOdds: 'Odds', dmTeamLine: (a, b) => `${a} & ${b}`, dmPickHint: 'Tap a face-down tile to draw it', dmPickWait: n => `${n} is drawing a tile…`, dmPickTitleFFA: 'Highest tile starts', dmPickTitleTeams: 'Evens vs Odds: who starts?',
      dmDrew: (n, tl, p) => n === 'You' ? `You drew ${tl} (${p})` : `${n} drew ${tl} (${p})`, dmStarts: n => n === 'You' ? 'You start!' : `${n} starts!`, dmTieAgain: 'A tie: they draw again', dmNoMatch: 'No team matched: draw again',
      dmChooseQ: n => `You drew the winning tile. Start, or let ${n} start?`, dmIStart: 'I start', dmLetPartner: n => `${n} starts`, dmChooseWait: n => `${n} is deciding who starts…`, dmWonStart: (n, team) => `${team} win the start: ${n === 'You' ? 'you decide' : n + ' decides'}`,
      dmDrawBtn: 'Draw', dmDraws: n => n === 'You' ? 'You draw a tile' : `${n} draws a tile`, dmPileLeft: n => `${n} left`, dmDrawS: 'Nothing fits: draw', dmPickS: 'Draw a tile', dmChooseS: 'Choose who starts',
    });
    add('es', {
      names: { domino: 'Dominó' }, tags: { domino: 'Doble nueve, parejas y puntos' },
      rules: { domino: [
        'Un juego de <b>doble nueve</b>: 55 fichas, una por cada par de números del 0 al 9. De 2 a 4 jugadores toman <b>10 fichas</b> cada uno. El resto queda boca abajo, fuera del juego: nadie roba más.',
        'El anfitrión elige <b>parejas</b> (con 4 jugadores: los que se sientan enfrente forman equipo, como se juega en Cuba) o <b>cada uno por su cuenta</b>. Se juega <b>en sentido contrario a las agujas del reloj</b>, hacia la derecha.',
        'Si es cada uno por su cuenta, el anfitrión también elige: <b>sin robar</b> (el juego tradicional: si no puedes jugar, pasas) o <b>robando</b> (si no puedes jugar, robas de las fichas apartadas hasta que una sirva; cuando se acaban, pasas).',
        '<b>Quién sale:</b> cada uno por su cuenta, cada jugador saca una ficha boca abajo y <b>sale quien saque más puntos</b> (si empatan, vuelven a sacar). En parejas, los equipos son <b>Pares</b> y <b>Nones</b>: un jugador de cada equipo saca una ficha y gana la salida el equipo cuya ficha coincide (total par para Pares, impar para Nones); quien la sacó decide si sale él o su compañero. Si coinciden las dos o ninguna, se vuelve a sacar. Las fichas se devuelven antes de repartir. Después de la primera mano, el ganador de cada mano sale en la siguiente con cualquier ficha.',
        'En tu turno pon una ficha en uno de los extremos abiertos para que los números que se tocan coincidan. Los dobles se ponen atravesados. <b>Si puedes jugar, debes hacerlo.</b> Si no, <b>pasas</b> (o, si se juega robando, robas hasta que puedas).',
        'La mano termina cuando alguien juega su última ficha (<b>¡dominó!</b>) o cuando nadie puede jugar (<b>tranque</b>). En un tranque gana la mano quien tenga <b>menos puntos</b>; si dos rivales empatan, nadie anota.',
        'El ganador, o la pareja ganadora, anota <b>todos los puntos que quedan en las manos de los rivales</b>. Gana el primero en llegar a la meta: <b>100</b> es la partida usual; 150 y 200 son partidas más largas (el anfitrión elige).',
        'Quien reciba <b>5 o más dobles</b> puede mostrarlos y pedir que se revuelvan y repartan de nuevo.',
      ] },
      ctl: { domino: [
        '<b>Teléfono:</b> toca una ficha levantada para jugarla. Si sirve en ambos extremos, toca el extremo brillante que quieras (o Izquierda / Derecha). Toca Pasar (o Robar, si se juega robando) si nada sirve.',
        '<b>Computadora:</b> haz clic igual, o usa las flechas para elegir ficha y extremo y luego Enter. P pasa.',
        '<b>rabbit r1:</b> gira para recorrer las fichas que puedes jugar (y el extremo) y pulsa el botón lateral para jugarla.',
      ] },
      tut: { domino: [
        { t: 'Elige los puntos y cómo jugar, toca Empezar y saca una ficha boca abajo para ver quién sale.', k: 'Elige los puntos y cómo jugar, haz clic en Empezar y saca una ficha boca abajo para ver quién sale.', r: 'Elige la partida y Empezar; luego pulsa para sacar una ficha.' },
        { t: 'Tus fichas levantadas sirven. Toca una para jugarla: los números que se tocan deben coincidir.', k: 'Tus fichas levantadas sirven. Haz clic en una para jugarla: los números que se tocan deben coincidir.', r: 'Gira hasta una ficha levantada y pulsa: los números deben coincidir.' },
        { t: '¡Sigue combinando! Juega pronto las fichas pesadas para no quedarte con muchos puntos.', k: '¡Sigue combinando! Juega pronto las fichas pesadas para no quedarte con muchos puntos.', r: 'Sigue combinando y suelta pronto las fichas pesadas.' },
      ] },
      dmPlayTo: '¿A cuántos puntos?', dmPlayToSub: 'Gana el primer jugador o pareja en llegar', dmUsual: '★ 100 es la partida usual',
      dmHowQ: '¿Cómo se juega?', dmTeams: 'Parejas', dmTeamsSub: 'los de enfrente son equipo', dmSolo: 'Cada uno', dmSoloSub: 'por su cuenta', dmStart: 'Empezar',
      dmChoosing: n => `${n} está eligiendo la partida…`, dmPass: 'Pasar', dmPasses: n => n === 'Tú' || n === 'You' ? 'Pasas' : `${n} pasa`, dmLeft: 'Izquierda', dmRight: 'Derecha', dmWhich: '¿En qué extremo?',
      dmOpens: (n, t) => n === 'Tú' || n === 'You' ? `Tienes el doble más alto: sal con ${t}` : `${n} sale con el doble más alto, ${t}`, dmNoDouble: 'Nadie tenía un doble: se reparte de nuevo',
      dmDomino: n => n === 'Tú' || n === 'You' ? '¡Dominó! Te pegaste' : `¡Dominó! ${n} se pegó`, dmBlocked: '¡Tranque! Nadie puede jugar', dmTie: 'Empate en menos puntos: nadie anota',
      dmHandOver: (h, w) => `Mano ${h}: ${w}`, dmHandWon: (n, p, pl) => n === 'Tú' || n === 'You' ? `Ganas la mano: +${p}` : `${n} ${pl ? 'ganan' : 'gana'} la mano: +${p}`, dmTeamOf: (a, b) => `${a} y ${b}`,
      dmTo: n => `Gana quien llegue a ${n}`, dmLeftPips: n => `quedan ${n}`, dmThisHand: 'Esta mano', dmTotal: 'Total', dmNext: 'Siguiente mano', dmNextBy: n => `${n} empieza la siguiente mano…`,
      dmGameWon: (n, p, pl) => n === 'Tú' || n === 'You' ? `¡Llegaste a ${p} puntos y ganas la partida!` : pl ? `¡${n} llegaron a ${p} puntos y ganan la partida!` : `¡${n} llegó a ${p} puntos y gana la partida!`, dmDbl5Q: n => `Te salieron ${n} dobles. ¿Mostrarlos y repartir de nuevo?`, dmRedeal: 'Repartir', dmKeep: 'Quedarme las fichas', dmRedealt: n => `${n} mostró 5 dobles: se reparte de nuevo`,
      dmMustPlay: 'Tienes una ficha que encaja: debes jugarla', dmNoFit: 'Esa ficha no encaja en ningún extremo', dmPlayS: 'Juega una ficha', dmPassS: 'Nada sirve: pasa', dmSetupS: 'Elige la partida', dmNextS: 'Empieza la siguiente mano', dmDblS: '¿Repartir?', dmPollona: '¡Pollona! Los otros no anotaron',
      dmTeamWins: (a, b) => `${a} y ${b} ganan la partida`, dmWhy: { domino: 'Dominó', blocked: 'Tranque' },
      dmFFA: 'Cada uno', dmFFASub: 'por su cuenta', dmTeamsSub4: 'los de enfrente son equipo', dmDrawQ: 'Si no puedes jugar…', dmNoDraw: 'Pasar', dmNoDrawSub: 'sin robar: el juego tradicional', dmDrawYes: 'Robar', dmDrawSub: 'de las fichas apartadas hasta que una sirva',
      dmEvens: 'Pares', dmOdds: 'Nones', dmTeamLine: (a, b) => `${a} y ${b}`, dmPickHint: 'Toca una ficha boca abajo para sacarla', dmPickWait: n => `${n} está sacando una ficha…`, dmPickTitleFFA: 'Sale la ficha más alta', dmPickTitleTeams: 'Pares o nones: ¿quién sale?',
      dmDrew: (n, tl, p) => n === 'Tú' || n === 'You' ? `Sacaste ${tl} (${p})` : `${n} sacó ${tl} (${p})`, dmStarts: n => n === 'Tú' || n === 'You' ? '¡Sales tú!' : `¡Sale ${n}!`, dmTieAgain: 'Empate: vuelven a sacar', dmNoMatch: 'Ningún equipo coincidió: se vuelve a sacar',
      dmChooseQ: n => `Sacaste la ficha ganadora. ¿Sales tú o sale ${n}?`, dmIStart: 'Salgo yo', dmLetPartner: n => `Sale ${n}`, dmChooseWait: n => `${n} decide quién sale…`, dmWonStart: (n, team) => `Ganan la salida los ${team}: ${(n === 'Tú' || n === 'You') ? 'decides tú' : 'decide ' + n}`,
      dmDrawBtn: 'Robar', dmDraws: n => n === 'Tú' || n === 'You' ? 'Robas una ficha' : `${n} roba una ficha`, dmPileLeft: n => `quedan ${n}`, dmDrawS: 'Nada sirve: roba', dmPickS: 'Saca una ficha', dmChooseS: 'Elige quién sale',
    });
    add('en', {
      tags: { domino: 'Double nine or double six, partners and points' },
      verNames: { domino: 'Double 9', domino6: 'Double 6' },
      names: { domino6: 'Dominoes (Double 6)' },
      rules: { domino6: [
        'A <b>double-six set</b>: 28 tiles, one for every pair of numbers from 0 to 6. 2 to 4 players each take <b>7 tiles</b>.',
        'With <b>4 players</b> every tile is dealt. The host chooses <b>partners</b> (players sitting opposite are a team) or <b>free for all</b>. Play goes <b>counter-clockwise</b>, to the right.',
        'With <b>2 or 3 players</b> the tiles left over are the <b>boneyard</b>, and the host chooses: <b>block</b> (if you can\'t play, you pass) or <b>draw</b> (if you can\'t play, you draw from the boneyard until a tile fits). In the draw game the <b>last two tiles are never drawn</b>: when only two are left, you pass.',
        '<b>Who starts:</b> free for all, every player draws a face-down tile and the <b>highest total starts</b> (ties draw again). With partners, the teams are <b>Evens</b> and <b>Odds</b>: one player of each team draws, and the team whose tile matches (even total for Evens, odd for Odds) wins the start; the player who drew it chooses to start or to let their partner start. If both or neither match, they draw again. After the first hand, the winner of each hand starts the next.',
        'On your turn add one tile to either open end so the touching numbers match. Doubles are laid crosswise. <b>If you can play, you must.</b>',
        'The hand ends when someone plays their last tile (<b>domino!</b>) or when nobody can play (<b>blocked</b>). In a blocked game the <b>fewest pips</b> left wins the hand; if opponents tie for fewest, nobody scores.',
        'The winner, or the winning team, scores <b>all the pips left in the opponents\' hands</b>. The first to the target wins: <b>100</b> is the usual game; 150 and 200 make longer games.',
      ] },
      ctl: { domino6: [
        '<b>Phone:</b> tap a raised tile to play it. If it fits both ends, tap the glowing end you want (or Left / Right). Tap Pass (or Draw) when nothing fits.',
        '<b>Computer:</b> click the same way, or use the arrow keys to choose a tile and end, then Enter. P passes or draws.',
        '<b>rabbit r1:</b> scroll through the tiles you can play (and which end), press the side button to play it.',
      ] },
      tut: { domino6: [
        { t: 'Choose the winning score and how to play, tap Start, then draw a face-down tile to see who starts.', k: 'Choose the winning score and how to play, click Start, then draw a face-down tile to see who starts.', r: 'Choose the game and Start; then press to draw a tile.' },
        { t: 'Your raised tiles fit the line. Tap one to play it: the numbers that touch must match.', k: 'Your raised tiles fit the line. Click one to play it: the numbers that touch must match.', r: 'Scroll to a raised tile and press to play it: touching numbers must match.' },
        { t: 'Keep matching! With only 7 tiles each, every heavy tile you hold counts against you.', k: 'Keep matching! With only 7 tiles each, every heavy tile you hold counts against you.', r: 'Keep matching, and get rid of heavy tiles early.' },
      ] },
      dmBlock: 'Pass', dmBlockSub: 'block game: no drawing', dmDraw6Sub: 'from the boneyard; the last two stay',
    });
    add('es', {
      tags: { domino: 'Doble nueve o doble seis, parejas y puntos' },
      verNames: { domino: 'Doble 9', domino6: 'Doble 6' },
      names: { domino6: 'Dominó (doble 6)' },
      rules: { domino6: [
        'Un juego de <b>doble seis</b>: 28 fichas, una por cada par de números del 0 al 6. De 2 a 4 jugadores toman <b>7 fichas</b> cada uno.',
        'Con <b>4 jugadores</b> se reparten todas las fichas. El anfitrión elige <b>parejas</b> (los que se sientan enfrente forman equipo) o <b>cada uno por su cuenta</b>. Se juega <b>en sentido contrario a las agujas del reloj</b>, hacia la derecha.',
        'Con <b>2 o 3 jugadores</b> las fichas que sobran forman el <b>pozo</b> y el anfitrión elige: <b>sin robar</b> (si no puedes jugar, pasas) o <b>robando</b> (si no puedes jugar, robas del pozo hasta que una sirva). Al robar, <b>las dos últimas fichas nunca se roban</b>: cuando solo quedan dos, pasas.',
        '<b>Quién sale:</b> cada uno por su cuenta, cada jugador saca una ficha boca abajo y <b>sale quien saque más puntos</b> (si empatan, vuelven a sacar). En parejas, los equipos son <b>Pares</b> y <b>Nones</b>: un jugador de cada equipo saca una ficha y gana la salida el equipo cuya ficha coincide (total par para Pares, impar para Nones); quien la sacó decide si sale él o su compañero. Si coinciden las dos o ninguna, se vuelve a sacar. Después de la primera mano, el ganador de cada mano sale en la siguiente.',
        'En tu turno pon una ficha en uno de los extremos abiertos para que los números que se tocan coincidan. Los dobles se ponen atravesados. <b>Si puedes jugar, debes hacerlo.</b>',
        'La mano termina cuando alguien juega su última ficha (<b>¡dominó!</b>) o cuando nadie puede jugar (<b>tranque</b>). En un tranque gana quien tenga <b>menos puntos</b>; si dos rivales empatan, nadie anota.',
        'El ganador, o la pareja ganadora, anota <b>todos los puntos que quedan en las manos de los rivales</b>. Gana el primero en llegar a la meta: <b>100</b> es la partida usual; 150 y 200 son partidas más largas.',
      ] },
      ctl: { domino6: [
        '<b>Teléfono:</b> toca una ficha levantada para jugarla. Si sirve en ambos extremos, toca el extremo brillante que quieras (o Izquierda / Derecha). Toca Pasar (o Robar) si nada sirve.',
        '<b>Computadora:</b> haz clic igual, o usa las flechas para elegir ficha y extremo y luego Enter. P pasa o roba.',
        '<b>rabbit r1:</b> gira para recorrer las fichas que puedes jugar (y el extremo) y pulsa el botón lateral para jugarla.',
      ] },
      tut: { domino6: [
        { t: 'Elige los puntos y cómo jugar, toca Empezar y saca una ficha boca abajo para ver quién sale.', k: 'Elige los puntos y cómo jugar, haz clic en Empezar y saca una ficha boca abajo para ver quién sale.', r: 'Elige la partida y Empezar; luego pulsa para sacar una ficha.' },
        { t: 'Tus fichas levantadas sirven. Toca una para jugarla: los números que se tocan deben coincidir.', k: 'Tus fichas levantadas sirven. Haz clic en una para jugarla: los números que se tocan deben coincidir.', r: 'Gira hasta una ficha levantada y pulsa: los números deben coincidir.' },
        { t: '¡Sigue combinando! Con solo 7 fichas, cada ficha pesada que guardes cuenta en tu contra.', k: '¡Sigue combinando! Con solo 7 fichas, cada ficha pesada que guardes cuenta en tu contra.', r: 'Sigue combinando y suelta pronto las fichas pesadas.' },
      ] },
      dmBlock: 'Pasar', dmBlockSub: 'sin robar', dmDraw6Sub: 'del pozo; las dos últimas se quedan',
    });
  })();

  /* ---------------- the set ---------------- */
  const TILES = []; for (let a = 0; a <= 9; a++) for (let b = a; b <= 9; b++) TILES.push([a, b]);
  const pips = id => TILES[id][0] + TILES[id][1], isDbl = id => TILES[id][0] === TILES[id][1];
  const fits = (id, v) => TILES[id][0] === v || TILES[id][1] === v;
  const other = (id, v) => TILES[id][0] === v ? TILES[id][1] : TILES[id][0];
  const TARGETS = [100, 150, 200], TARGET = 100;
  function rnd(s) { s.rng = (s.rng + 0x6D2B79F5) >>> 0; let t = s.rng; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  const teamOf = (s, seat) => s.teams ? seat % 2 : seat;
  const nTeams = s => s.teams ? 2 : s.n;
  const members = (s, team) => [...Array(s.n).keys()].filter(i => teamOf(s, i) === team);
  const handPips = (s, seat) => s.hands[seat].reduce((a, id) => a + pips(id), 0);

  /* every way a seat can play: {id, end} (end 0 = left, 1 = right; both offered only when they differ) */
  function plays(s, seat) {
    const h = s.hands[seat], out = [];
    if (!s.line) { for (const id of h) out.push({ id, end: 1 }); return out; } // the starter may open with any tile
    const [l, r] = s.ends;
    for (const id of h) { if (fits(id, l)) out.push({ id, end: 0 }); if (fits(id, r) && !(l === r && fits(id, l))) out.push({ id, end: 1 }); }
    return out;
  }
  const hasPile = s => setOf(s).length - s.n * (s.per || 10) > (s.keep || 0);
  const canDraw = s => !!s.drawMode && s.pile.length > (s.keep || 0); /* double six: the last two tiles are never drawn */
  const canAnyone = s => [...Array(s.n).keys()].some(i => plays(s, i).length > 0);
  /* the set in play: double nine (55 tiles, 10 each) or double six (28 tiles, 7 each) */
  const SET6 = TILES.map((t, i) => t[1] <= 6 ? i : -1).filter(i => i >= 0), setOf = s => s.max === 6 ? SET6 : TILES.map((_, i) => i);
  const shuffled = s => { const ids = setOf(s).slice(); for (let i = ids.length - 1; i > 0; i--) { const j = Math.floor(rnd(s) * (i + 1)); [ids[i], ids[j]] = [ids[j], ids[i]]; } return ids; };
  /* deal 10 each (7 with double six); the rest is the pile you draw from (draw game) or is set aside, out of play */
  function deal(s, lead) {
    const ids = shuffled(s);
    const per = s.per || 10; s.hands = Array.from({ length: s.n }, (_, k) => ids.slice(k * per, k * per + per)); s.pile = s.drawMode ? ids.slice(s.n * per) : []; s.aside = s.drawMode ? 0 : ids.length - s.n * per;
    s.line = null; s.ends = [-1, -1]; s.passes = 0; s.lacks = Array.from({ length: s.n }, () => []); s.must = null;
    s.lead = lead; s.turn = lead; s.phase = 'play';
    const d5 = s.max === 6 ? null : [...Array(s.n).keys()].map(k => (lead + k) % s.n).find(k => s.hands[k].filter(isDbl).length >= 5);
    if (d5 != null) { s.phase = 'dbl'; s.turn = d5; }
    return s;
  }
  /* who starts the first hand: free for all, everyone draws a tile and the highest starts (ties draw again);
     partners, one player of each team draws: Evens (your team) need an even total, Odds an odd one, and the drawer of the
     tile that matches decides whether they or their partner start (if both or neither match, they draw again) */
  function startLeadDraw(s, drawers) {
    s.phase = 'lead'; s.pool = shuffled(s); s.taken = []; s.drawers = drawers; s.picks = {}; s.turn = drawers[0]; s.leadRound = (s.leadRound || 0) + 1;
  }
  function finishLeadDraw(s) {
    const L = s.last; const picks = s.drawers.map(k => ({ seat: k, id: s.picks[k], p: pips(s.picks[k]) })); L.picks = picks;
    if (!s.teams) {
      const top = Math.max(...picks.map(x => x.p)), best = picks.filter(x => x.p === top);
      if (best.length > 1) { L.tie = best.map(x => x.seat); startLeadDraw(s, best.map(x => x.seat)); return; }
      L.starter = best[0].seat; deal(s, best[0].seat); return;
    }
    const ok = picks.filter(x => (teamOf(s, x.seat) === 0) === (x.p % 2 === 0)); // Evens want even, Odds want odd
    if (ok.length !== 1) { L.redraw = true; startLeadDraw(s, s.drawers); return; }
    L.chooser = ok[0].seat; s.phase = 'choose'; s.turn = ok[0].seat;
  }
  function endHand(s, why, out) {
    const left = s.hands.map((_, i) => handPips(s, i)); let win = out, tie = false;
    if (why === 'blocked') {
      const min = Math.min(...left), low = left.map((p, i) => p === min ? i : -1).filter(i => i >= 0);
      if (new Set(low.map(i => teamOf(s, i))).size > 1) tie = true; else win = low[0];
    }
    let pts = 0, team = -1;
    if (!tie) { team = teamOf(s, win); pts = left.reduce((a, p, i) => a + (teamOf(s, i) === team ? 0 : p), 0); s.score[team] += pts; }
    s.round = { hand: s.hand, why, win: tie ? -1 : win, team, pts, tie, left, hands: s.hands.map(h => h.slice()) };
    if (!tie && s.score[team] >= s.target) {
      const pollona = s.score.every((v, k) => k === team || v === 0);
      s.res = { winners: members(s, team), team, score: s.score.slice(), pollona, why };
      s.phase = 'hand'; return;
    }
    s.phase = 'hand';
    s.nextLead = tie ? (s.lead + 1) % s.n : win; // after a tie the other side leads
    s.turn = s.nextLead;
  }
  function validMove(s, m, seat) {
    if (!m || s.res || seat !== s.turn) return false;
    if (s.phase === 'setup') return m.t === 'setup' && TARGETS.includes(m.target);
    if (s.phase === 'lead') return m.t === 'pick' && m.i >= 0 && m.i < s.pool.length && !s.taken.includes(m.i);
    if (s.phase === 'choose') return m.t === 'start' || m.t === 'partner';
    if (s.phase === 'dbl') return m.t === 'redeal' || m.t === 'keep';
    if (s.phase === 'hand') return m.t === 'next';
    if (s.phase !== 'play') return false;
    const ps = plays(s, seat);
    if (m.t === 'draw') return !ps.length && canDraw(s); /* draw game: no match, so draw from the pile */
    if (m.t === 'pass') return !ps.length && !canDraw(s);
    return m.t === 'play' && ps.some(p => p.id === m.id && (!s.line || p.end === m.end || (s.ends[0] === s.ends[1])));
  }
  const rules = {
    init({ n = 2, first = 0, seed }) {
      return { n, max: 9, per: 10, keep: 0, rng: (seed == null ? Math.floor(Math.random() * 2e9) : seed) >>> 0, teams: false, target: TARGET, score: Array(n).fill(0), hand: 1, phase: 'setup', turn: 0, first,
        hands: Array.from({ length: n }, () => []), line: null, ends: [-1, -1], passes: 0, lacks: Array.from({ length: n }, () => []), must: null, lead: 0, last: null, res: null, round: null, mv: 0, drawMode: false, pile: [], aside: 0, pool: [], taken: [], picks: {}, drawers: [] };
    },
    turn: s => s.res ? -1 : s.turn,
    legal(s) {
      if (s.res) return [];
      if (s.phase === 'setup') { const out = []; for (const target of TARGETS) { out.push({ t: 'setup', target, teams: false, draw: false }); if (hasPile(s)) out.push({ t: 'setup', target, teams: false, draw: true }); if (s.n === 4) out.push({ t: 'setup', target, teams: true, draw: false }); } return out; }
      if (s.phase === 'lead') return s.pool.map((_, i) => i).filter(i => !s.taken.includes(i)).map(i => ({ t: 'pick', i }));
      if (s.phase === 'choose') return [{ t: 'start' }, { t: 'partner' }];
      if (s.phase === 'dbl') return [{ t: 'redeal' }, { t: 'keep' }];
      if (s.phase === 'hand') return [{ t: 'next' }];
      const ps = plays(s, s.turn); return ps.length ? ps.map(p => ({ t: 'play', id: p.id, end: p.end })) : [{ t: canDraw(s) ? 'draw' : 'pass' }];
    },
    apply(s, m, seat) {
      if (!validMove(s, m, seat)) return s;
      s = GN.clone(s); s.mv++; const L = s.last = { t: m.t, seat };
      if (m.t === 'setup') { s.target = m.target; s.teams = s.n === 4 && !!m.teams; s.drawMode = !s.teams && !!m.draw && hasPile(s); s.score = Array(nTeams(s)).fill(0); L.target = s.target; L.teams = s.teams; L.draw = s.drawMode;
        const order = [...Array(s.n).keys()].map(k => (s.first + k) % s.n); // partners: the first player of each team (in turn order) draws for the team
        startLeadDraw(s, s.teams ? order.filter((k, i) => order.findIndex(x => teamOf(s, x) === teamOf(s, k)) === i) : order); return s; }
      if (m.t === 'pick') { s.taken.push(m.i); s.picks[seat] = s.pool[m.i]; L.i = m.i; L.id = s.pool[m.i];
        const left = s.drawers.filter(k => s.picks[k] == null); if (left.length) { s.turn = left[0]; return s; }
        finishLeadDraw(s); L.opener = s.phase === 'play' ? s.turn : null; return s; }
      if (m.t === 'start' || m.t === 'partner') { const who = m.t === 'start' ? seat : (seat + 2) % 4; L.starter = who; deal(s, who); return s; }
      if (m.t === 'redeal') { L.redeal = true; deal(s, s.lead); L.opener = s.turn; return s; }
      if (m.t === 'keep') { s.phase = 'play'; s.turn = s.lead; return s; }
      if (m.t === 'next') { s.hand++; s.round = null; deal(s, s.nextLead, false); L.opener = s.turn; return s; }
      if (m.t === 'draw') { // draw game: take one from the pile; keep drawing until something fits or the pile is gone
        for (const v of s.ends) if (!s.lacks[seat].includes(v)) s.lacks[seat].push(v);
        const id = s.pile.pop(); s.hands[seat].push(id); L.id = id;
        if (!canDraw(s) && !canAnyone(s)) { L.blocked = true; endHand(s, 'blocked', -1); }
        return s;
      }
      if (m.t === 'pass') {
        for (const v of s.ends) if (!s.lacks[seat].includes(v)) s.lacks[seat].push(v); // everyone now knows this player has neither number
        s.passes++; s.turn = (seat + 1) % s.n; return s;
      }
      /* play a tile */
      const id = m.id; s.hands[seat] = s.hands[seat].filter(x => x !== id); s.passes = 0; s.must = null;
      if (!s.line) { s.line = { c: id, L: [], R: [] }; s.ends = [TILES[id][0], TILES[id][1]]; L.end = -1; }
      else {
        const end = s.ends[0] === s.ends[1] ? (m.end === 0 ? 0 : 1) : m.end, v = s.ends[end], o = other(id, v);
        (end === 0 ? s.line.L : s.line.R).push({ id, i: v, o }); s.ends[end] = o; L.end = end;
      }
      L.id = id;
      if (!s.hands[seat].length) { L.domino = true; endHand(s, 'domino', seat); return s; }
      if (!canAnyone(s) && !canDraw(s)) { L.blocked = true; endHand(s, 'blocked', -1); return s; }
      s.turn = (seat + 1) % s.n; return s;
    },
    result: s => s.res,
  };

  /* ---------------- computer ---------------- */
  function ai(s, seat, level, rand = Math.random) {
    if (s.phase === 'setup') return { t: 'setup', target: TARGET, teams: s.n === 4, draw: false };
    if (s.phase === 'lead') { const free = s.pool.map((_, i) => i).filter(i => !s.taken.includes(i)); return { t: 'pick', i: free[Math.floor(rand() * free.length)] }; }
    if (s.phase === 'choose') return { t: rand() < .6 ? 'start' : 'partner' };
    if (s.phase === 'dbl') return { t: s.hands[seat].filter(isDbl).length >= 5 ? 'redeal' : 'keep' };
    if (s.phase === 'hand') return { t: 'next' };
    const ps = plays(s, seat); if (!ps.length) return { t: canDraw(s) ? 'draw' : 'pass' };
    if (level === 'easy' && rand() < .6) { const p = GN.pick(ps, rand); return { t: 'play', id: p.id, end: p.end }; }
    const mine = s.hands[seat], myTeam = teamOf(s, seat);
    const seen = new Set(mine); if (s.line) { seen.add(s.line.c); for (const e of s.line.L.concat(s.line.R)) seen.add(e.id); }
    let best = null, bv = -1e9;
    for (const p of ps) {
      const rest = mine.filter(x => x !== p.id); let v = pips(p.id) * 1.2 + (isDbl(p.id) ? 7 : 0) + rand() * (level === 'hard' ? .5 : 3);
      if (!rest.length) v += 1000; // domino!
      const ends = !s.line ? [TILES[p.id][0], TILES[p.id][1]] : s.ends.map((e, k) => k === p.end ? other(p.id, e) : e);
      for (const e of ends) v += rest.filter(x => fits(x, e)).length * (level === 'hard' ? 3.5 : 2.5); // keep numbers I can follow
      if (level === 'hard') {
        for (let k = 1; k < s.n; k++) { const o = (seat + k) % s.n, friend = teamOf(s, o) === myTeam; for (const e of new Set(ends)) if (s.lacks[o].includes(e)) v += friend ? -5 : (k === 1 ? 6 : 3); } // starve the next opponent, feed my partner
        const unseen = e => setOf(s).filter(i => !seen.has(i) && i !== p.id && fits(i, e)).length;
        if (rest.length) for (const e of new Set(ends)) if (!unseen(e) && !rest.some(x => fits(x, e))) v += 2; // a number nobody else can follow
        /* would this block the game? only if my side has fewer pips */
        const sim = GN.clone(s); sim.hands[seat] = rest; sim.ends = ends; sim.line = sim.line || { c: p.id, L: [], R: [] };
        if (rest.length && !canAnyone(sim) && !canDraw(s)) { const left = sim.hands.map((h, i) => h.reduce((a, id) => a + pips(id), 0)), min = Math.min(...left); const lows = left.map((x, i) => x === min ? i : -1).filter(i => i >= 0); v += lows.every(i => teamOf(s, i) === myTeam) ? 120 : -120; }
      }
      if (v > bv) { bv = v; best = p; }
    }
    return { t: 'play', id: best.id, end: best.end };
  }

  /* ---------------- 3D: a walnut table with teal felt, ivory tiles with coloured pips ---------------- */
  const TL = 1.0, TW = .5, TH = .16, TY = .3;
  /* two table shapes: wide screens get a wide table, tall phone screens a tall one where the line snakes down the screen */
  const DIMS = { wide: { fw: 8.6, fd: 6.6, xb: 3.7, hz: 4.15, side: 5.1, top: -4.05, size: [11.2, 1.2, 9.4] }, tall: { fw: 5.6, fd: 9.0, xb: 2.25, hz: 5.35, side: 3.55, top: -5.25, size: [7.9, 1.2, 12.0] } };
  const PIPC = ['#000', '#1565c0', '#2e9d3a', '#d32f2f', '#7b2cbf', '#ef6c00', '#00838f', '#c2185b', '#6d4c41', '#1b1b1b'];
  const LAYOUT = { 1: [[.5, .5]], 2: [[.25, .25], [.75, .75]], 3: [[.25, .25], [.5, .5], [.75, .75]], 4: [[.25, .25], [.75, .25], [.25, .75], [.75, .75]], 5: [[.25, .25], [.75, .25], [.5, .5], [.25, .75], [.75, .75]],
    6: [[.25, .2], [.75, .2], [.25, .5], [.75, .5], [.25, .8], [.75, .8]], 7: [[.25, .2], [.75, .2], [.25, .5], [.5, .5], [.75, .5], [.25, .8], [.75, .8]], 8: [[.2, .2], [.5, .2], [.8, .2], [.2, .5], [.8, .5], [.2, .8], [.5, .8], [.8, .8]], 9: [[.2, .2], [.5, .2], [.8, .2], [.2, .5], [.5, .5], [.8, .5], [.2, .8], [.5, .8], [.8, .8]] };
  function faceTex(id) {
    const [a, b] = TILES[id];
    return E.tex.canvas('dmface2-' + id, 160, 320, (x, w, h) => {
      const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#fffdf6'); g.addColorStop(1, '#f1eadb'); x.fillStyle = g; x.fillRect(0, 0, w, h);
      x.fillStyle = '#2a2622'; x.fillRect(w * .12, h / 2 - 3, w * .76, 6); // the divider
      const half = (v, y0) => { for (const [px, py] of LAYOUT[v] || []) { const cx = w * (.1 + px * .8), cy = y0 + h / 2 * (.1 + py * .8), r = w * .085;
        const rg = x.createRadialGradient(cx - r * .3, cy - r * .3, r * .1, cx, cy, r); rg.addColorStop(0, PIPC[v]); rg.addColorStop(1, PIPC[v]); x.fillStyle = rg; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill();
        x.fillStyle = 'rgba(0,0,0,.35)'; x.beginPath(); x.arc(cx + r * .15, cy + r * .2, r * .92, 0, 7); x.globalCompositeOperation = 'destination-over'; x.fill(); x.globalCompositeOperation = 'source-over'; } };
      half(a, 0); half(b, h / 2);
    }, true);
  }
  const mats = {}; let geo = null;
  function G() { if (geo) return geo; geo = { body: E.roundedBox(TW, TH, TL, .05, .02, 3), face: new T.PlaneGeometry(TW * .9, TL * .94), pin: new T.CylinderGeometry(.026, .026, .012, 16) }; geo.face.rotateX(-Math.PI / 2); for (const k in geo) geo[k].userData.shared = true; return geo; }
  const bodyM = () => mats.body || (mats.body = E.mat.plastic(0xfbf6ea, { roughness: .32, clearcoat: .9, emissive: 0xffd34d, emissiveIntensity: 0 }));
  const faceM = id => mats['f' + id] || (mats['f' + id] = new T.MeshBasicMaterial({ map: faceTex(id), toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -6 }));
  const pinM = () => mats.pin || (mats.pin = E.mat.metal(0xd9b04a, { roughness: .25 }));
  /* a tile lying flat: number a towards -z, b towards +z (turn it 180° to swap) */
  function tileMesh(id, faceUp = true) {
    const g = new T.Group(), b = new T.Mesh(G().body, bodyM()); g.add(b);
    if (faceUp && id != null) { const f = new T.Mesh(G().face, faceM(id)); f.position.y = TH + .002; g.add(f); const p = new T.Mesh(G().pin, pinM()); p.position.y = TH + .006; g.add(p); }
    g.userData.id = id; return g;
  }
  /* where every tile of the line lies: the line snakes to the right across the far half and to the left across the near half */
  function chainLayout(line, XB = DIMS.wide.xb) {
    const out = []; if (!line) return out;
    const c = line.c, cd = isDbl(c);
    out.push({ id: c, x: 0, z: 0, ry: cd ? 0 : Math.PI / 2 }); // the first tile: its low number on the left, a double lies crosswise
    for (const [arm, sx, perp] of [[line.R, 1, -1], [line.L, -1, 1]]) {
      let px = sx * (cd ? TW / 2 : TL / 2), pz = 0, dx = sx, dz = 0, mode = 'run', back = null;
      for (const e of arm) {
        const dbl = isDbl(e.id); let cx, cz, along;
        /* a corner: the next tile turns 90 degrees, its side flush with the end of the line */
        const turnTo = (nx, nz) => { const ox = dx, oz = dz; dx = nx; dz = nz; cx = px + ox * TW / 2 + dx * (TL / 2 - TW / 2); cz = pz + oz * TW / 2 + dz * (TL / 2 - TW / 2); px = px + ox * TW / 2 + dx * (TL - TW / 2); pz = pz + oz * TW / 2 + dz * (TL - TW / 2); along = true; };
        if (mode === 'turn1') { turnTo(back[0], back[1]); mode = 'run'; }
        else if (dz === 0 && Math.abs(px + dx * (dbl ? TW : TL)) > XB) { back = [-dx, -dz]; turnTo(0, perp); mode = 'turn1'; }
        else { const len = dbl ? TW : TL; cx = px + dx * len / 2; cz = pz + dz * len / 2; px += dx * len; pz += dz * len; along = !dbl; }
        const ry0 = Math.atan2(dx, dz); // turns the tile's +z end (its high number) to face the way the line is going
        const ry = !along ? ry0 + Math.PI / 2 : TILES[e.id][1] === e.o ? ry0 : ry0 + Math.PI;
        out.push({ id: e.id, x: cx, z: cz, ry, arm: sx, endX: px, endZ: pz });
      }
    }
    return out;
  }
  const armHead = (line, end, xb) => { const L = chainLayout(line, xb); const arm = end === 0 ? -1 : 1, mine = L.filter(p => p.arm === arm); if (mine.length) { const p = mine[mine.length - 1]; return { x: p.endX, z: p.endZ }; } const cd = isDbl(line.c); return { x: arm * (cd ? TW / 2 : TL / 2), z: 0 }; };
  const SEATC = ['#ff5c6c', '#5aa0ff', '#3ddc97', '#ffc94a'], TEAMC = ['#ff5c6c', '#5aa0ff'];

  class View extends GN.BaseView {
    build() {
      const st = this.stage = new E.Stage({ elev: 60, size: DIMS.wide.size, target: [0, .3, .2], margin: .02, maxZoom: 3.4, shadowSize: 8, key: 2.2, keyPos: [-3, 10, 5] });
      this.tableG = new T.Group(); st.root.add(this.tableG); this.D = DIMS.wide; this.makeTable();
      this.lineG = new T.Group(); this.lineG.position.y = TY + .012; st.root.add(this.lineG); /* the line sits on the felt, and shrinks from there */ this.handG = new T.Group(); st.root.add(this.handG); this.oppG = new T.Group(); st.root.add(this.oppG); this.endG = new T.Group(); st.root.add(this.endG);
      this.mine = new Map(); this.placed = new Map(); this.opp = []; this.hi = -1; this.pend = null; this.setupSel = { target: TARGET, teams: true, draw: false };
      this.poolG = new T.Group(); st.root.add(this.poolG); this.pileG = new T.Group(); st.root.add(this.pileG); this.poolM = new Map();
      st.onUpdate(() => {
        const { W, H } = E.size(), tall = W / Math.max(1, H - E.inset.top - E.inset.bottom) < .95;
        if (this.tall !== tall) { this.tall = tall; this.D = tall ? DIMS.tall : DIMS.wide; this.makeTable(); st.frame({ size: this.D.size }); if (this.state) { this.lineLook(false); this.layoutHand(false); this.opp.forEach(o => { o.label = null; }); this.layoutOpps(); this.showEnds(); } }
        const p = .55 + Math.sin(E.time * .008) * .25; for (const m of this.endG.children) m.material.opacity = p;
        /* safety net: a tile of your hand that is not moving and not where it belongs slides back into its place */
        if (E.time - (this.heal || 0) > 500) { this.heal = E.time; for (const g of this.mine.values()) { const to = g.userData.to; if (to && !E.isTweening(g.position) && Math.hypot(g.position.x - to.x, g.position.y - to.y, g.position.z - to.z) > .01) E.tween(g.position, to, { dur: 240, ease: 'outCubic' }); } } });
      return st;
    }
    makeTable() {
      const D = this.D; this.tableG.clear();
      const frame = new T.Mesh(E.roundedBox(D.fw + .8, .3, D.fd + .8, .4, .1, 4), E.mat.wood(E.tex.wood('dmwood', '#5a2c18', '#2a120a', '#7a4428', 29), 0xffffff, { roughness: .3, clearcoat: 1 })); frame.receiveShadow = true; this.tableG.add(frame);
      const felt = new T.Mesh(new T.PlaneGeometry(D.fw, D.fd), new T.MeshStandardMaterial({ map: E.tex.speckle('dmfelt', '#1f7a6e', '#0e4a44', '#3aa896', 5), roughness: .95, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }));
      felt.rotation.x = -Math.PI / 2; felt.position.y = TY + .012; felt.receiveShadow = true; this.tableG.add(felt);
      this.tableG.add(GN.softRect(D.fw + 5, D.fd + 5, .7));
    }
    me() { const m = this.ctx.mySeat(); return m == null ? 0 : m; }
    /* seats round the table, counter-clockwise from you: next player on your right, then across, then on your left */
    seatSpot(seat) { const s = this.state, k = ((seat - this.me()) % s.n + s.n) % s.n; const spots = s.n === 2 ? [0, 2] : s.n === 3 ? [0, 1, 2] : [0, 1, 2, 3]; const a = spots[k]; const D = this.D; return [{ x: 0, z: D.hz, ry: 0 }, { x: D.side, z: 0, ry: Math.PI / 2 }, { x: 0, z: D.top, ry: Math.PI }, { x: -D.side, z: 0, ry: -Math.PI / 2 }][a]; }
    handWidth() {
      const st = this.stage, v = st.view, g = st.goal || st.computeCam(), { W, H } = E.size(), availH = Math.max(40, H - E.inset.top - E.inset.bottom);
      const el = v.elev * Math.PI / 180, az = v.azim * Math.PI / 180, dir = new T.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
      const cam = g.tgt.clone().sub(v.pan || new T.Vector3()).addScaledVector(dir, g.fitDist), p = new T.Vector3(0, TY + .5, this.D.hz);
      const depth = p.sub(cam).dot(dir.clone().negate()), fov = (st.camera.userData.fov0 || st.camera.fov) * Math.PI / 360;
      return Math.min(this.D.fw - .2, 2 * depth * Math.tan(fov) * (W / availH) * .92);
    }
    canPlay() { const s = this.state, out = new Map(); if (this.my == null || !s || s.res || s.phase !== 'play') return out; for (const p of plays(s, this.my)) { if (!out.has(p.id)) out.set(p.id, []); out.get(p.id).push(p.end); } return out; }
    layoutHand(anim = true) {
      const s = this.state, h = (s.hands[this.me()] || []).slice().sort((a, b) => TILES[a][0] - TILES[b][0] || TILES[a][1] - TILES[b][1]), n = h.length, sc = this.tall ? 1.12 : 1.25;
      for (const [id, g] of this.mine) if (!h.includes(id)) { this.handG.remove(g); this.mine.delete(id); }
      const can = this.canPlay(), sp = Math.min(TW * sc * 1.18, n > 1 ? (this.handWidth() - TW * sc) / (n - 1) : 0);
      h.forEach((id, i) => {
        let g = this.mine.get(id); if (!g) { g = tileMesh(id); E.markShadows(g, {}); this.handG.add(g); this.mine.set(id, g); if (anim) { if (this.spawnFrom) g.position.copy(this.spawnFrom); else g.position.set(0, TY + 2, 0); } }
        const lift = (this.hints() && can.has(id) ? .3 : 0) + (this.cursorOn && this.hl() && this.hl().id === id ? .18 : 0);
        const to = { x: (i - (n - 1) / 2) * sp, y: TY + .55 + lift * .8, z: this.D.hz - lift * .55 + i * .004 }; g.userData.to = to;
        g.scale.setScalar(sc); GN.setTint(g, 0xffd34d, this.hints() && can.has(id) && this.my != null ? .06 : 0);
        if (anim) { E.tween(g.position, to, { dur: 320, ease: 'outCubic' }); E.tween(g.rotation, { x: 1.05, y: 0, z: 0 }, { dur: 320, ease: 'outCubic' }); } else { E.stopTweens(g.position); E.stopTweens(g.rotation); g.position.set(to.x, to.y, to.z); g.rotation.set(1.05, 0, 0); }
      });
    }
    label(name, n, col) {
      const tex = E.tex.canvas('dmlab' + name + n + col + Math.random(), 340, 96, (x, w, h) => {
        x.fillStyle = 'rgba(14,10,30,.78)'; x.beginPath(); x.roundRect ? x.roundRect(4, 8, w - 8, h - 16, 36) : x.rect(4, 8, w - 8, h - 16); x.fill();
        x.fillStyle = col; x.beginPath(); x.arc(42, h / 2, 16, 0, 7); x.fill();
        x.fillStyle = '#fff'; x.font = '600 30px Fredoka, sans-serif'; x.textBaseline = 'middle'; x.fillText(name.length > 12 ? name.slice(0, 11) + '…' : name, 68, h / 2 + 1);
        x.font = '400 34px "Lilita One", Fredoka, sans-serif'; x.textAlign = 'right'; x.fillText(String(n), w - 22, h / 2 + 2);
      }, true);
      const sp = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false })); sp.scale.set(2.1, .6, 1); sp.renderOrder = 40; return sp;
    }
    layoutOpps() {
      const s = this.state, me = this.me();
      if (this.opp.length !== s.n) { this.oppG.clear(); this.opp = []; for (let i = 0; i < s.n; i++) { const g = new T.Group(); this.oppG.add(g); this.opp.push({ g, tiles: [], label: null }); } }
      for (let seat = 0; seat < s.n; seat++) {
        const o = this.opp[seat]; o.g.visible = seat !== me; if (seat === me) continue;
        const p = this.seatSpot(seat), cnt = s.hands[seat].length; o.g.position.set(p.x, TY, p.z); o.g.rotation.y = p.ry;
        while (o.tiles.length > cnt) o.g.remove(o.tiles.pop());
        while (o.tiles.length < cnt) { const t = tileMesh(null, false); E.markShadows(t, {}); o.g.add(t); o.tiles.push(t); }
        o.tiles.forEach((t, i) => { t.position.set((i - (cnt - 1) / 2) * (TW + .04), .02, 0); t.rotation.set(Math.PI / 2 - .18, 0, 0); });
        const nm = this.ctx.name(seat) || 'P' + (seat + 1), col = s.teams ? TEAMC[teamOf(s, seat)] : SEATC[seat % 4];
        if (!o.label || o.label.userData.k !== nm + cnt + col) { if (o.label) o.g.remove(o.label); o.label = this.label(nm, cnt, col); o.label.position.set(0, 1.25, .1); o.g.add(o.label); o.label.userData.k = nm + cnt + col; }
      }
    }
    /* before the first hand: the face-down tiles players draw to decide who starts */
    poolLook(s, force = false) { /* force: keep the drawn tiles on show while the result is announced */
      if (!force && s.phase !== 'lead' && s.phase !== 'choose') { this.poolG.clear(); this.poolM.clear(); return; }
      const cols = this.tall ? 7 : 11, sc = .78, gx = (TW + .1) * sc, gz = (TL + .12) * sc, rows = Math.ceil(s.pool.length / cols);
      const picked = new Map(Object.entries(s.picks || {}).map(([seat, id]) => [id, +seat]));
      if (this.poolKey !== s.leadRound) { this.poolG.clear(); this.poolM.clear(); this.poolKey = s.leadRound; }
      s.pool.forEach((id, i) => {
        let g = this.poolM.get(i); const seat = picked.get(id), taken = s.taken.includes(i);
        if (!g) { g = new T.Group(); const back = tileMesh(null, false); back.rotation.z = Math.PI; back.position.y = TH; g.add(back); const face = tileMesh(id); face.visible = false; g.add(face); g.userData = { i, back, face }; E.markShadows(g, {}); this.poolG.add(g); this.poolM.set(i, g);
          g.position.set(((i % cols) - (cols - 1) / 2) * gx, TY + .012, (Math.floor(i / cols) - (rows - 1) / 2) * gz); g.scale.setScalar(sc); }
        if (taken && seat != null && !g.userData.shown) this.revealPick(g, id, seat, s);
      });
    }
    revealPick(g, id, seat, s) { /* turn a drawn tile over in front of the player who drew it, with their name and its pips */
          g.userData.shown = true; const sp = this.seatSpot(seat), to = { x: sp.x * .55, y: TY + .012, z: sp.z * .55 };
          const lb = this.label(this.ctx.name(seat), pips(id), s.teams ? TEAMC[seat % 2] : SEATC[seat % 4]); lb.scale.set(1.9, .54, 1); lb.position.set(to.x, TY + 1.15, to.z - .2); lb.visible = false; this.poolG.add(lb); /* who drew it, and its pips */
          E.tween(g.position, { y: TY + 1 }, { dur: 200, ease: 'outCubic' }).then(() => { lb.visible = true; g.userData.back.visible = false; g.userData.face.visible = true; g.rotation.y = sp.ry; E.tween(g.position, to, { dur: 380, ease: 'outCubic' }); E.tween(g.scale, { x: 1.2, y: 1.2, z: 1.2 }, { dur: 380, ease: 'outCubic' }); });
          this.ctx.sfx('clack');
        }
    /* the tiles set aside, in a neat stack beside your hand (draw games) */
    pileAnchor() { return new T.Vector3(this.D.fw / 2 + .75, TY + .2, this.D.hz); }
    pileLook(s) {
      this.pileG.clear(); if (!s.drawMode || !s.pile || !s.pile.length || s.phase === 'lead' || s.phase === 'choose') return;
      const a = this.pileAnchor(), n = s.pile.length, sc = .62;
      for (let k = 0; k < n; k++) { const t = tileMesh(null, false); t.rotation.z = Math.PI; t.scale.setScalar(sc); const layer = Math.floor(k / 6), c = k % 6; t.position.set(a.x + ((c % 2) - .5) * (TW + .05) * sc, TY + .012 + (layer + 1) * TH * sc, a.z + (Math.floor(c / 2) - 1) * (TL + .05) * sc); t.castShadow = true; this.pileG.add(t); }
      const lab = this.label(this.ctx.t('dmPileLeft', n), '', '#ffd45c'); lab.scale.set(2.3, .66, 1); lab.position.set(a.x, TY + .55 + Math.ceil(n / 6) * TH * sc, a.z - 1.1); this.pileG.add(lab);
    }
    /* a very long line shrinks a little so it always stays on the felt */
    fitScale(L) { let mx = .01, mz = .01; for (const q of L) { const c = Math.abs(Math.cos(q.ry)), sn = Math.abs(Math.sin(q.ry)); mx = Math.max(mx, Math.abs(q.x) + (TW * c + TL * sn) / 2); mz = Math.max(mz, Math.abs(q.z) + (TW * sn + TL * c) / 2); } return Math.min(1, (this.D.fw / 2 - .12) / mx, (this.D.fd / 2 - .12) / mz); }
    lineLook(anim) {
      const s = this.state, L = chainLayout(s.line, this.D.xb), sc = this.fitScale(L); E.tween(this.lineG.scale, { x: sc, y: sc, z: sc }, { dur: anim === false ? 1 : 500, ease: 'inOutCubic' }); this.lineSc = sc;
      const keep = new Set(L.map(p => p.id));
      for (const [id, g] of this.placed) if (!keep.has(id)) { this.lineG.remove(g); this.placed.delete(id); }
      for (const p of L) { let g = this.placed.get(p.id); if (!g) { g = tileMesh(p.id); E.markShadows(g, {}); this.lineG.add(g); this.placed.set(p.id, g); } if (!anim || !g.userData.flying) { g.position.set(p.x, 0, p.z); g.rotation.set(0, p.ry, 0); } }
    }
    async flyIn(id, seat) {
      const L = chainLayout(this.state.line, this.D.xb), p = L.find(q => q.id === id); if (!p) return;
      const sc = this.fitScale(L); if (Math.abs(sc - this.lineG.scale.x) > .001) await E.tween(this.lineG.scale, { x: sc, y: sc, z: sc }, { dur: 360, ease: 'inOutCubic' }); this.lineSc = sc;
      const mineG = this.mine.get(id), from = mineG ? mineG.position.clone() : (() => { const sp = this.seatSpot(seat); return new T.Vector3(sp.x, TY + .5, sp.z); })();
      if (mineG) { this.handG.remove(mineG); this.mine.delete(id); }
      const g = tileMesh(id); E.markShadows(g, {}); g.userData.flying = true; this.lineG.add(g); this.placed.set(id, g); this.lineG.updateMatrixWorld(true); from.copy(this.lineG.worldToLocal(from.clone())); g.position.copy(from);
      const to = new T.Vector3(p.x, 0, p.z), o = { t: 0 }, r0 = mineG ? 1.05 : .6, s0 = mineG ? mineG.scale.x : 1; this.ctx.sfx('slide');
      await E.tween(o, { t: 1 }, { dur: 420, ease: 'outCubic', onUpdate: () => { g.position.lerpVectors(from, to, o.t); g.position.y += Math.sin(o.t * Math.PI) * .9; g.rotation.set(r0 * (1 - o.t), p.ry * o.t, 0); g.scale.setScalar(s0 / this.lineSc + (1 - s0 / this.lineSc) * o.t); } });
      g.userData.flying = false; g.position.copy(to); g.rotation.set(0, p.ry, 0); g.scale.setScalar(1); this.ctx.sfx('clack');
      this.stage.particles.emit({ pos: this.lineG.localToWorld(to.clone()).setY(TY + .2), count: 10, color: 0xffffff, color2: 0xffe08a, speed: 1.4, size: .1, life: 450, gravity: -1 });
    }
    async sync(state, ev) {
      const prev = this.state, fresh = !prev || !ev; this.state = state; const t = this.ctx.t, nm = i => this.ctx.name(i), L = state.last;
      if (fresh || !L) { this.lineLook(false); this.layoutHand(false); this.layoutOpps(); }
      else if (L.t === 'play') { this.layoutOpps(); await this.flyIn(L.id, L.seat); this.lineLook(false); this.layoutHand(true); if (L.domino) { this.ctx.toast(t('dmDomino', nm(L.seat)), 2200); this.ctx.sfx('win'); } else if (L.blocked) { this.ctx.toast(t('dmBlocked'), 2200); this.ctx.sfx('claim'); } }
      else if (L.t === 'pass') { this.ctx.toast(t('dmPasses', nm(L.seat)), 1200); this.ctx.sfx('nope'); this.layoutHand(true); }
      else if (L.t === 'draw') { this.ctx.toast(t('dmDraws', nm(L.seat)), 900); this.ctx.sfx('slide'); this.spawnFrom = this.pileAnchor(); this.layoutHand(true); this.spawnFrom = null; this.layoutOpps(); if (L.blocked) this.ctx.toast(t('dmBlocked'), 2200); }
      else if (L.t === 'pick') {
        const tl = id => TILES[id][0] + '|' + TILES[id][1];
        if (L.picks) { const g = this.poolM.get(L.i); if (g && !g.userData.shown) this.revealPick(g, L.id, L.seat, state); } else this.poolLook(state); /* the last tile drawn is turned over from the table as it was */
        if (L.picks) { await E.wait(1100); /* everyone has drawn: both tiles stay face up while the result is shown */
          for (const p of L.picks) this.ctx.toast(t('dmDrew', nm(p.seat), tl(p.id), p.p), 1400);
          if (L.tie) this.ctx.toast(t('dmTieAgain'), 1800); else if (L.redraw) this.ctx.toast(t('dmNoMatch'), 1800);
          else if (L.chooser != null) this.ctx.toast(t('dmWonStart', nm(L.chooser), t(teamOf(state, L.chooser) === 0 ? 'dmEvens' : 'dmOdds')), 2200);
          else if (L.starter != null) { this.ctx.toast(t('dmStarts', nm(L.starter)), 2400); this.ctx.sfx('claim'); }
          await E.wait(2800); }
        if (L.picks && (state.phase === 'lead' || state.phase === 'choose')) this.poolLook(state); /* a tie: a fresh set of tiles to draw from */
        if (state.phase === 'play' || state.phase === 'dbl') { this.poolLook(state); this.lineG.clear(); this.placed.clear(); this.lineLook(false); this.layoutHand(true); this.layoutOpps(); this.ctx.sfx('shuffle'); }
      }
      else { this.lineG.clear(); this.placed.clear(); this.lineLook(false); this.layoutHand(true); this.layoutOpps(); this.ctx.sfx('shuffle');
        if (L.redeal) this.ctx.toast(t('dmRedealt', nm(L.seat)), 2000);
        if (L.starter != null && (L.t === 'start' || L.t === 'partner')) { this.ctx.toast(t('dmStarts', nm(L.starter)), 2000); this.ctx.sfx('claim'); } }
      this.poolLook(state); this.pileLook(state);
      if (state.phase === 'setup') this.showSetup(state); else if (state.round && (state.phase === 'hand' || state.res)) this.showBoard(state); else this.hideBoard();
      this.pend = null; this.showEnds(); this.syncHud();
    }
    setTurn(seat) { this.my = seat; this.hi = -1; this.cursorOn = false; this.pend = null; if (this.state) { this.layoutHand(true); if (this.state.phase === 'setup') this.showSetup(this.state); else if (this.state.round && this.state.phase === 'hand') this.showBoard(this.state); } this.showEnds(); this.syncHud(); }
    /* glowing markers on the two open ends when a tile fits both */
    showEnds() {
      this.endG.clear(); const s = this.state; if (!this.pend || !s || !s.line) return;
      for (const end of this.pend.ends) { const hd = armHead(s.line, end, this.D.xb), m = new T.Mesh(new T.CircleGeometry(.32, 32), new T.MeshBasicMaterial({ color: E.col(0xffd34d), transparent: true, opacity: .7, depthWrite: false, toneMapped: false })); m.rotation.x = -Math.PI / 2; m.position.set(hd.x * (this.lineSc || 1), TY + .06, hd.z * (this.lineSc || 1)); m.userData.end = end; m.renderOrder = 8; this.endG.add(m); }
    }
    choose(id) {
      const can = this.canPlay(); if (!can.has(id)) { this.ctx.sfx('nope'); if (!this.hints()) this.ctx.toast(this.ctx.t('dmNoFit'), 1400); return; }
      const ends = can.get(id), s = this.state;
      if (ends.length === 1 || !s.line) { this.ctx.onMove({ t: 'play', id, end: ends[0] }); this.ctx.event && this.ctx.event('play'); return; }
      this.pend = { id, ends }; this.ctx.sfx('tick'); this.showEnds(); this.syncHud();
    }
    pointer(type, x, y) {
      if (type !== 'tap' || this.my == null) return; const s = this.state;
      if (s.phase === 'lead') { const h = E.pick(x, y, [...this.poolM.values()].filter(g => !s.taken.includes(g.userData.i))); if (h) { let o = h.object; while (o && o.userData.i == null && o.parent) o = o.parent; if (o && o.userData.i != null) { this.ctx.onMove({ t: 'pick', i: o.userData.i }); this.ctx.event && this.ctx.event('setup'); } } return; }
      if (s.phase !== 'play') return;
      if (this.pend) { const h = E.pick(x, y, this.endG.children); if (h) { const id = this.pend.id; this.pend = null; this.ctx.onMove({ t: 'play', id, end: h.object.userData.end }); this.ctx.event && this.ctx.event('play'); return; } }
      const h = E.pick(x, y, [...this.mine.values()]); if (!h) { if (this.pend) { this.pend = null; this.showEnds(); this.syncHud(); } return; }
      let o = h.object; while (o && o.userData.id == null && o.parent) o = o.parent; if (o) this.choose(o.userData.id);
    }
    /* keyboard / r1: one entry per tile and end */
    hints() { return !GN.hintsOn || GN.hintsOn('domino'); } /* the player can switch off the raised playable tiles */
    hwList() { const s = this.state; if (this.my == null || !s || s.phase !== 'play') return []; const ps = plays(s, this.my); if (this.hints()) return ps;
      /* hints off: step through every tile in your hand, then Pass / Draw */
      const h = (s.hands[this.my] || []).slice().sort((a, b) => TILES[a][0] - TILES[b][0] || TILES[a][1] - TILES[b][1]), out = []; h.forEach(id => { const mine = ps.filter(p => p.id === id); if (mine.length) out.push(...mine); else out.push({ id, end: null }); }); out.push({ act: 1 }); return out; }
    hl() { const l = this.hwList(); return this.hi >= 0 && l.length ? l[this.hi % l.length] : null; }
    hwCycle(d) {
      const s = this.state; if (s && (s.phase === 'setup' || s.phase === 'hand' || s.phase === 'dbl' || s.phase === 'lead' || s.phase === 'choose')) return;
      const l = this.hwList(); if (!l.length) return; this.cursorOn = true; this.hi = ((this.hi < 0 ? -1 : this.hi) + d + l.length) % l.length;
      const p = l[this.hi]; this.pend = s.line && s.ends[0] !== s.ends[1] && l.filter(q => q.id === p.id).length > 1 ? { id: p.id, ends: [p.end] } : null; this.ctx.sfx('tick'); this.layoutHand(true); this.showEnds();
    }
    hwArrow(dx, dy) { this.hwCycle(dx + dy >= 0 ? 1 : -1); }
    hwOk() {
      const s = this.state; if (!s || this.my == null) return;
      if (s.phase === 'setup') { this.ctx.onMove({ t: 'setup', target: this.setupSel.target, teams: this.setupSel.teams && s.n === 4, draw: this.setupSel.draw }); return; }
      if (s.phase === 'lead') { const free = s.pool.map((_, i) => i).filter(i => !s.taken.includes(i)); this.ctx.onMove({ t: 'pick', i: free[Math.floor(Math.random() * free.length)] }); this.ctx.event && this.ctx.event('setup'); return; }
      if (s.phase === 'choose') { this.ctx.onMove({ t: 'start' }); return; }
      if (s.phase === 'hand') { this.ctx.onMove({ t: 'next' }); return; }
      if (s.phase === 'dbl') { this.ctx.onMove({ t: 'redeal' }); return; }
      const l = this.hwList(); if (!l.length) { this.ctx.onMove({ t: canDraw(s) ? 'draw' : 'pass' }); this.ctx.event && this.ctx.event('play'); return; }
      if (!this.cursorOn || this.hi < 0) return this.hwCycle(1);
      const p = this.hl(); if (p.act) { this.hi = -1; this.cursorOn = false; this.pend = null; if (plays(s, this.my).length) { this.ctx.sfx('nope'); this.ctx.toast(this.ctx.t('dmMustPlay'), 1600); return; } this.ctx.onMove({ t: canDraw(s) ? 'draw' : 'pass' }); this.ctx.event && this.ctx.event('play'); return; }
      if (p.end == null) { this.ctx.sfx('nope'); this.ctx.toast(this.ctx.t('dmNoFit'), 1400); return; }
      this.hi = -1; this.cursorOn = false; this.pend = null; this.ctx.onMove({ t: 'play', id: p.id, end: p.end }); this.ctx.event && this.ctx.event('play');
    }
    hwKey(k) { const s = this.state; if ((k === 'p' || k === 'P' || k === 'd' || k === 'D') && this.my != null && s.phase === 'play' && !plays(s, this.my).length) { this.ctx.onMove({ t: canDraw(s) ? 'draw' : 'pass' }); return true; } return false; }
    syncHud() {
      if (!this.ctx.hud) return;
      if (!this.hudEl) { this.hudEl = document.createElement('div'); this.hudEl.className = 'picker domino'; this.ctx.hud.appendChild(this.hudEl); this.hudEl.addEventListener('click', e => { const b = e.target.closest('button'); if (b) this.act(b.dataset.act, b.dataset.v); }); }
      const s = this.state, t = this.ctx.t, me = this.ctx.mySeat();
      if (!s || s.res || me == null || this.ctx.spectator() || s.phase === 'setup' || s.phase === 'hand' || this.my == null) { this.hudEl.hidden = true; this.ctx.refreshHud && this.ctx.refreshHud(); return; }
      let h = '';
      if (s.phase === 'lead') h = `<p class="hud-note"><b>${t(s.teams ? 'dmPickTitleTeams' : 'dmPickTitleFFA')}</b> · ${t('dmPickHint')}</p>`;
      else if (s.phase === 'choose') { const p = (this.my + 2) % 4; h = `<p class="hud-note">${t('dmChooseQ', this.ctx.name(p))}</p><div class="tray-act"><button class="ta go" data-act="start">${t('dmIStart')}</button><button class="ta" data-act="partner">${t('dmLetPartner', this.ctx.name(p))}</button></div>`; }
      else if (s.phase === 'dbl') h = `<p class="hud-note">${t('dmDbl5Q', s.hands[me].filter(isDbl).length)}</p><div class="tray-act"><button class="ta go" data-act="redeal">${t('dmRedeal')}</button><button class="ta" data-act="keep">${t('dmKeep')}</button></div>`;
      else if (this.pend && this.pend.ends.length > 1) h = `<p class="hud-note">${t('dmWhich')}</p><div class="tray-act"><button class="ta go" data-act="end" data-v="0">◀ ${t('dmLeft')} · ${s.ends[0]}</button><button class="ta go" data-act="end" data-v="1">${t('dmRight')} · ${s.ends[1]} ▶</button></div>`;
      else if (!plays(s, this.my).length || !this.hints()) { const go = this.hints() ? 'go ' : ''; /* hints off: the button is always there, so it gives nothing away */ h = canDraw(s) ? `<div class="tray-act"><button class="ta ${go}big" data-act="draw">${t('dmDrawBtn')} · ${t('dmPileLeft', s.pile.length)}</button></div>` : `<div class="tray-act"><button class="ta ${go}big" data-act="pass">${t('dmPass')}</button></div>`; }
      else { this.hudEl.hidden = true; this.ctx.refreshHud && this.ctx.refreshHud(); return; }
      this.hudEl.innerHTML = h; this.hudEl.hidden = false; this.ctx.refreshHud && this.ctx.refreshHud();
    }
    act(a, v) {
      if (this.my == null) return;
      if ((a === 'pass' || a === 'draw') && this.state && this.state.phase === 'play' && plays(this.state, this.my).length) { this.ctx.sfx('nope'); this.ctx.toast(this.ctx.t('dmMustPlay'), 1600); return; }
      if (a === 'pass') { this.ctx.onMove({ t: 'pass' }); this.ctx.event && this.ctx.event('play'); } // a forced pass still counts for the lesson
      if (a === 'redeal' || a === 'keep' || a === 'start' || a === 'partner') this.ctx.onMove({ t: a });
      if (a === 'draw') { this.ctx.onMove({ t: 'draw' }); this.ctx.event && this.ctx.event('play'); }
      if (a === 'end' && this.pend) { const id = this.pend.id; this.pend = null; this.ctx.onMove({ t: 'play', id, end: +v }); this.ctx.event && this.ctx.event('play'); }
    }
    /* overlays: the host's choices before the first deal, and the scores after each hand */
    boardBox() {
      if (!this.boardEl) { const host = this.ctx.hud && this.ctx.hud.parentElement || document.body; this.boardEl = document.createElement('div'); this.boardEl.className = 'uno-board'; host.appendChild(this.boardEl);
        this.boardEl.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || this.my == null) return; const a = b.dataset.act; this.ctx.sfx('tick');
          if (a === 'target') { this.setupSel.target = +b.dataset.v; this.showSetup(this.state); }
          if (a === 'teams') { this.setupSel.teams = b.dataset.v === '1'; this.showSetup(this.state); }
          if (a === 'draw') { this.setupSel.draw = b.dataset.v === '1'; this.showSetup(this.state); }
          if (a === 'start') { const sel = this.setupSel, four = this.state.n === 4; this.ctx.onMove({ t: 'setup', target: sel.target, teams: four && sel.teams, draw: !(four && sel.teams) && sel.draw }); }
          if (a === 'next') this.ctx.onMove({ t: 'next' }); }); }
      return this.boardEl;
    }
    showSetup(s) {
      const t = this.ctx.t, el = this.boardBox(), mine = this.my != null && s.turn === this.ctx.mySeat(), sel = this.setupSel, four = s.n === 4, teams = four && sel.teams;
      const esc = x => String(x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), nm = i => esc(this.ctx.name(i) || 'P' + (i + 1));
      const tb = TARGETS.map(v => `<button class="ta ${sel.target === v ? 'go' : ''}" data-act="target" data-v="${v}">${v}${v === TARGET ? ' ★' : ''}</button>`).join('');
      const mb = `<h3 style="margin-top:14px">${t('dmHowQ')}</h3><div class="uno-targets dm-modes">${four ? `<button class="ta ${teams ? 'go' : ''}" data-act="teams" data-v="1"><b>${t('dmTeams')}</b><small>${t('dmTeamsSub4')}</small></button>` : ''}<button class="ta ${!teams ? 'go' : ''}" data-act="teams" data-v="0"><b>${t('dmFFA')}</b><small>${t('dmFFASub')}</small></button></div>`;
      const tm = teams ? `<p class="uno-b-note">${t('dmEvens')}: ${t('dmTeamLine', nm(0), nm(2))} · ${t('dmOdds')}: ${t('dmTeamLine', nm(1), nm(3))}</p>` : '';
      const db = !teams && hasPile(s) ? `<h3 style="margin-top:14px">${t('dmDrawQ')}</h3><div class="uno-targets dm-modes"><button class="ta ${!sel.draw ? 'go' : ''}" data-act="draw" data-v="0"><b>${t('dmNoDraw')}</b><small>${t(s.max === 6 ? 'dmBlockSub' : 'dmNoDrawSub')}</small></button><button class="ta ${sel.draw ? 'go' : ''}" data-act="draw" data-v="1"><b>${t('dmDrawYes')}</b><small>${t(s.max === 6 ? 'dmDraw6Sub' : 'dmDrawSub')}</small></button></div>` : '';
      el.innerHTML = `<div class="uno-b-in"><h3>${t('dmPlayTo')}</h3><p class="uno-b-sub">${t('dmPlayToSub')}</p>${mine ? `<div class="uno-targets">${tb}</div><p class="uno-b-note">${t('dmUsual')}</p>${mb}${tm}${db}<button class="ta go big" style="margin-top:14px" data-act="start">${t('dmStart')}</button>` : `<p class="uno-b-note">${t('dmChoosing', this.ctx.name(s.turn))}</p>`}</div>`;
      el.hidden = false; requestAnimationFrame(() => this.boardEl && this.boardEl.classList.add('show'));
    }
    sideName(s, team) { const m = members(s, team).map(i => this.ctx.name(i) || 'P' + (i + 1)); return m.length > 1 ? this.ctx.t('dmTeamOf', m[0], m[1]) : m[0]; }
    showBoard(s) {
      const t = this.ctx.t, r = s.round, el = this.boardBox(), me = this.ctx.mySeat(), esc = x => String(x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
      const teams = [...Array(nTeams(s)).keys()].sort((a, b) => s.score[b] - s.score[a]);
      const rows = teams.map(k => { const ms = members(s, k), col = s.teams ? TEAMC[k] : SEATC[k % 4], left = ms.reduce((a, i) => a + r.left[i], 0);
        return `<tr class="${k === r.team ? 'won' : ''}"><td><i style="background:${col}"></i>${esc(this.sideName(s, k))}</td><td>${k === r.team ? '+' + r.pts : '<span>' + t('dmLeftPips', left) + '</span>'}</td><td><b>${s.score[k]}</b></td></tr>`; }).join('');
      const title = r.tie ? t('dmTie') : t('dmHandWon', this.sideName(s, r.team), r.pts, members(s, r.team).length > 1), over = !!s.res, mine = !over && this.my != null && s.turn === me;
      const foot = over ? `<p class="uno-b-note">${t('dmGameWon', esc(this.sideName(s, s.res.team)), s.score[s.res.team], members(s, s.res.team).length > 1)}${s.res.pollona ? '<br>' + t('dmPollona') : ''}</p>` : mine ? `<button class="ta go big" data-act="next">${t('dmNext')}</button>` : `<p class="uno-b-note">${t('dmNextBy', esc(this.ctx.name(s.turn)))}</p>`;
      el.innerHTML = `<div class="uno-b-in"><h3>${t('dmHandOver', r.hand, r.why === 'blocked' ? t('dmBlocked') : t('dmWhy').domino)}</h3><p class="uno-b-sub">${esc(title)} · ${t('dmTo', s.target)}</p><table><tr><th></th><th>${t('dmThisHand')}</th><th>${t('dmTotal')}</th></tr>${rows}</table>${foot}</div>`;
      el.hidden = false; requestAnimationFrame(() => this.boardEl && this.boardEl.classList.add('show'));
    }
    hideBoard() { if (this.boardEl) { this.boardEl.classList.remove('show'); this.boardEl.hidden = true; } }
    dispose() { if (this.boardEl) { this.boardEl.remove(); this.boardEl = null; } if (super.dispose) super.dispose(); }
    win(res) { if (!res) return; let k = 0; for (const g of this.placed.values()) GN.hop(g, (k++) * 25, .25); }
    demo() {
      let s = rules.init({ n: 4, first: 0, seed: 7 }); s = rules.apply(s, { t: 'setup', target: 100, teams: true }, 0); for (let k = 0; k < 6 && s.phase !== 'play'; k++) { const seat = s.turn; s = rules.apply(s, ai(s, seat, 'normal', () => .3), seat); }
      for (let k = 0; k < 14 && !s.round; k++) { const seat = s.turn; s = rules.apply(s, ai(s, seat, 'normal', () => .5), seat); }
      this.sync(s, null);
    }
  }
  GN.register({
    id: 'domino', family: 'domino', hintsOption: true, min: 2, max: 4, soloMax: 3, theme: 'domino',
    seatColor: (s, seat) => s && s.teams ? TEAMC[seat % 2] : SEATC[seat % 4],
    chip: (s, seat) => s && s.hands ? '▮ ' + s.hands[seat].length + ' · ★ ' + (s.score ? s.score[teamOf(s, seat)] || 0 : 0) : '',
    myStatus: s => ({ setup: 'dmSetupS', hand: 'dmNextS', dbl: 'dmDblS', lead: 'dmPickS', choose: 'dmChooseS' }[s.phase] || (plays(s, s.turn).length || (GN.hintsOn && !GN.hintsOn('domino')) ? 'dmPlayS' : canDraw(s) ? 'dmDrawS' : 'dmPassS')),
    overSub: (res, t, nm) => res && res.winners && res.winners.length > 1 ? t('dmTeamWins', nm(res.winners[0]), nm(res.winners[1])) + (res.pollona ? ' · ' + t('dmPollona') : '') : res && res.pollona ? t('dmPollona') : '',
    aiPace: s => s.phase === 'hand' ? 5200 : s.phase === 'lead' ? 900 : 700, overDelay: () => 4200,
    hero: () => { const a = tileMesh(54), b = tileMesh(TILES.findIndex(([x, y]) => x === 3 && y === 5)); a.rotation.set(-1.1, 0, .3); b.rotation.set(-1.1, 0, -.25); b.position.x = .6; return [a, b]; },
    ...rules, ai, View, _test: { TILES, chainLayout, plays },
  });
  /* Double six: the classic 28-tile set, 7 tiles each (pagat.com, Draw and Block Dominoes, Partnership Dominoes) */
  GN.register({
    id: 'domino6', family: 'domino', hintsOption: true, min: 2, max: 4, soloMax: 3, theme: 'domino',
    seatColor: (s, seat) => s && s.teams ? TEAMC[seat % 2] : SEATC[seat % 4],
    chip: (s, seat) => s && s.hands ? '▮ ' + s.hands[seat].length + ' · ★ ' + (s.score ? s.score[teamOf(s, seat)] || 0 : 0) : '',
    myStatus: s => ({ setup: 'dmSetupS', hand: 'dmNextS', dbl: 'dmDblS', lead: 'dmPickS', choose: 'dmChooseS' }[s.phase] || (plays(s, s.turn).length || (GN.hintsOn && !GN.hintsOn('domino')) ? 'dmPlayS' : canDraw(s) ? 'dmDrawS' : 'dmPassS')),
    overSub: (res, t, nm) => res && res.winners && res.winners.length > 1 ? t('dmTeamWins', nm(res.winners[0]), nm(res.winners[1])) + (res.pollona ? ' · ' + t('dmPollona') : '') : res && res.pollona ? t('dmPollona') : '',
    aiPace: s => s.phase === 'hand' ? 5200 : s.phase === 'lead' ? 900 : 700, overDelay: () => 4200,
    hero: () => { const a = tileMesh(TILES.findIndex(([x, y]) => x === 6 && y === 6)), b = tileMesh(TILES.findIndex(([x, y]) => x === 3 && y === 5)); a.rotation.set(-1.1, 0, .3); b.rotation.set(-1.1, 0, -.25); b.position.x = .6; return [a, b]; },
    ...rules, init: o => Object.assign(rules.init(o), { max: 6, per: 7, keep: 2 }), ai, View, _test: { TILES, chainLayout, plays },
  });
})();
