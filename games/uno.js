/* UNO, classic rules (108 cards, 2 to 10 players). Match the top card by colour, number or symbol, or play a Wild.
   No match: draw one, and play it if it fits. Wild Draw Four only without a card of the current colour (the next
   player may challenge). Say UNO when you're down to one card, or draw 2 if you're caught before the next player
   starts. First player out of cards wins the hand and scores what everyone else still holds; hands go on until
   someone reaches the target (500, as in Mattel's official rules).
   The deck is shuffled from a seed shared by every screen. */
(function () {
  'use strict';
  const T = THREE;
  /* ---------------- words for the UNO versions (the classic game's words are in i18n.js) ---------------- */
  (() => {
    const add = (lang, o) => { const L = I18N[lang]; for (const k in o) { if (L[k] && typeof L[k] === 'object' && !Array.isArray(L[k])) Object.assign(L[k], o[k]); else L[k] = o[k]; } };
    const Y = n => n === 'You', TU = n => n === 'Tú' || n === 'You';
    add('en', {
      names: { unoflip: 'UNO Flip!', unonm: "UNO Show 'Em No Mercy", unowild: 'UNO All Wild!', unoattack: 'UNO Attack!', unoflex: 'UNO Flex!' },
      verNames: { uno: 'Classic', unoflip: 'Flip!', unonm: 'No Mercy', unowild: 'All Wild', unoattack: 'Attack!', unoflex: 'Flex' },
      rules: {
        unoflip: [
          '<b>112 two-sided cards.</b> The <b>Light side</b> (red, yellow, green, blue) has two each of 1–9, Draw One, Reverse, Skip and Flip in every colour, plus 4 Wild and 4 Wild Draw Two. The <b>Dark side</b> (pink, teal, orange, purple) has two each of 1–9, Draw Five, Reverse, Skip Everyone and Flip, plus 4 Wild and 4 Wild Draw Color.',
          'Everyone gets 7 cards, Light side towards them. You can see the <b>Dark side</b> of everyone else\'s cards, and of the top of the draw pile. Play starts on the Light side.',
          'Match the top card by colour, number or symbol, or play a Wild. Can\'t play? Draw 1: if it fits you may play it, otherwise your turn ends.',
          '<b>Flip</b> turns everything over: the discard pile, the draw pile and every hand. The game stays on the new side until another Flip. If a Wild turns up on top, the next player names the colour.',
          '<b>Light side:</b> Draw One (next player draws 1 and loses their turn), Reverse, Skip, Wild, and <b>Wild Draw Two</b> (next player draws 2 and loses their turn).',
          '<b>Dark side:</b> Draw Five (next player draws 5 and loses their turn), Reverse, <b>Skip Everyone</b> (everyone is skipped: you play again), Wild, and <b>Wild Draw Color</b> (next player draws until they get the colour you name, and loses their turn).',
          'Wild Draw Two and Wild Draw Color may only be played if you have no card of the colour in play. The next player may <b>challenge</b>: if you broke the rule, you take the penalty; if not, they take it plus 2 more cards.',
          'Say <b>UNO!</b> when you have one card left, or draw 2 if you are caught. Go out and score the cards left in other hands, counted on the side in play: numbers face value, Draw One 10, Draw Five / Reverse / Skip / Flip 20, Skip Everyone 30, Wild 40, Wild Draw Two 50, Wild Draw Color 60. First to <b>500</b> wins.',
        ],
        unonm: [
          '<b>168 cards.</b> Each colour: two each of 0–9, 3 Skip, 3 Reverse, 3 Draw Two, 2 Draw Four, 3 Discard All and 2 Skip Everyone. Plus 8 Wild Reverse Draw 4, 4 Wild Draw 6, 4 Wild Draw 10 and 8 Wild Color Roulette.',
          'Everyone gets 7 cards. Match by colour, number or symbol, or play a Wild. <b>Can\'t play? Keep drawing until you can, then play that card.</b>',
          '<b>Stacking is official:</b> when a draw card is played on you, play a draw card of <b>equal or higher</b> value (any colour) to pass the total on. The first player who can\'t (or won\'t) draws the whole pile.',
          '<b>Discard All:</b> drop every card of that colour from your hand. <b>Skip Everyone:</b> you play again. <b>Wild Reverse Draw 4:</b> reverse, then the next player draws 4 (with two players it comes back to you, unless you stack). <b>Wild Draw 6 / Draw 10:</b> the next player draws 6 or 10. <b>Wild Color Roulette:</b> the next player names a colour and turns cards over until it appears, keeping them all, and loses their turn.',
          '<b>7:</b> swap hands with a player you choose. <b>0:</b> everyone passes their hand to the next player in the direction of play.',
          '<b>Mercy rule:</b> anyone holding <b>25 or more cards is knocked out</b>; their cards are set aside until the deck is reshuffled.',
          'Win by playing your last card, or by being the last player standing. Call <b>UNO!</b> with one card left, or draw 2 if caught.',
          'One hand is the official game. For a longer game, score the cards left in other hands (numbers face value, colour action cards 20, wild cards 50, plus <b>250 for each player knocked out</b>): first to <b>1,000</b> wins.',
        ],
        unowild: [
          '<b>Every card is wild:</b> 112 cards with no colours to match. 54 Wild, 10 Wild Draw Two, 6 Wild Draw Four, 14 Wild Reverse, 14 Wild Skip, 6 Wild Skip Two, 4 Wild Forced Swap and 4 Wild Targeted Draw Two.',
          'Everyone gets 7 cards. On your turn play <b>any card</b> on any card. You may also draw a card instead; if you do, you may play it or keep it.',
          '<b>Wild Draw Two / Draw Four:</b> the next player draws 2 or 4 and loses their turn. <b>Wild Reverse:</b> play changes direction. <b>Wild Skip:</b> the next player loses their turn. <b>Wild Skip Two:</b> the next two players lose their turns.',
          '<b>Wild Targeted Draw Two:</b> a player you choose draws 2 (they keep their turn). <b>Wild Forced Swap:</b> you must swap hands with a player you choose.',
          'The first card\'s action is ignored. Call <b>UNO!</b> with one card left, or draw 2 if caught.',
          'Go out and score the cards left in other hands: plain Wild 20, every action card 50. First to <b>500</b> wins.',
        ],
        unoattack: [
          'The draw pile sits in the <b>card launcher</b>. When you have to take cards, you <b>press its button</b>: sometimes nothing comes out, sometimes a few cards, sometimes a burst. (The real launcher\'s odds aren\'t published; here about 1 card a press on average, up to 10.)',
          '<b>112 cards:</b> each colour has two each of 1–9, 1 Reverse, 2 Skip, 2 Discard All, 1 Hit 1 and 2 Hit 2; plus 4 Wild and 4 Wild Attack-Attack.',
          'Everyone gets 7 cards. Match by colour, number or symbol, or play a Wild. <b>Can\'t play? Press the launcher once</b> and your turn is over (cards that shoot out can\'t be played this turn). You may press even if you could play.',
          '<b>Hit 1 / Hit 2:</b> the next player presses once or twice. <b>Wild Attack-Attack:</b> name a colour and choose a player, who presses twice; play goes on after them. <b>Discard All:</b> drop every card of that colour.',
          '<b>Mega Hit:</b> when a Hit is played on you, you may play any Hit card (any colour) to pass on the total. The player who can\'t presses for all of it; if cards shoot out, the remaining presses are cancelled.',
          'With two players, Reverse and Skip let you play again. Forget to say <b>UNO!</b> and get caught: press twice.',
          'Go out and score the cards left in other hands: numbers face value, Reverse / Skip / Hit 1 20, Discard All 30, Hit 2 40, Wild / Wild Attack-Attack 50. First to <b>500</b> wins.',
        ],
        unoflex: [
          'Plays like UNO with numbers 1–8, plus <b>Flex cards</b>: their corner shows a second colour and a stronger action. Everyone also has a <b>Power Card</b>, starting <b>on</b> (green).',
          'Match by colour, number or symbol, or play a Wild. Can\'t play? Draw 1: if it fits you may play it.',
          'While your Power Card is on, you may play a Flex card <b>by its Flex side</b>, matching its corner colour. Play then continues in the card\'s main colour, and your Power Card turns <b>off</b> (red). When everyone\'s is off, they all turn back on.',
          'Number cards with the <b>flip symbol</b> flip your own Power Card. <b>Wild All Flip</b> flips everyone\'s, and you name the colour.',
          '<b>Flex Draw Two:</b> normally the next player draws 2 and loses their turn; flexed, every other player draws 1. <b>Flex Skip:</b> normally a Skip; flexed, everyone is skipped and you play again. <b>Flex Reverse:</b> normally a Reverse; flexed, reverse and skip the next player.',
          '<b>Flex Wild Target Draw 2</b> and <b>Flex Wild All Draw:</b> normally plain Wilds; flexed, a player you choose draws 2, or every other player draws 2. <b>Flex Wild Draw Four:</b> normally a Wild Draw Four (only when you have no card of the colour in play, and it can be challenged); flexed, a player you choose draws 4.',
          'Mattel doesn\'t publish the exact card mix, so this deck has every card type from the rules: per colour two each of 1–8 (one of each a Flex card, two with the flip symbol), a Skip, Reverse and Draw Two, a Flex Skip, Flex Reverse and Flex Draw Two; plus 4 each of the four Wilds.',
          'Call <b>UNO!</b> with one card left, or draw 2. Score the cards left in other hands: numbers face value, action cards 20, Wilds 50. First to <b>500</b> wins.',
        ],
      },
      ctl: {
        unoflip: ['<b>Phone:</b> tap a raised card to play it. Tap the deck or Draw to draw. With two cards left, tap UNO! before you play. Pinch or use + and − to zoom.', '<b>Computer:</b> click a card, or use the arrow keys and Enter. D draws, U calls UNO, C catches.', '<b>rabbit r1:</b> scroll through your playable cards and Draw; press the side button to choose.'],
        unonm: ['<b>Phone:</b> tap a raised card to play it. When a draw card is played on you, tap a raised draw card to stack it, or Take. A 7 or a Wild Forced card asks you to pick a player.', '<b>Computer:</b> click a card, or arrow keys and Enter. D draws, T takes the stack, U calls UNO, C catches.', '<b>rabbit r1:</b> scroll through your choices; press the side button to choose.'],
        unowild: ['<b>Phone:</b> tap any card to play it; some ask you to pick a player. Tap Draw to draw instead.', '<b>Computer:</b> click a card, or arrow keys and Enter. D draws, U calls UNO, C catches.', '<b>rabbit r1:</b> scroll through your cards and Draw; press the side button to choose.'],
        unoattack: ['<b>Phone:</b> tap a raised card to play it, or tap the launcher (or Press) to press its button. When Hit, stack a Hit card or tap Press.', '<b>Computer:</b> click, or arrow keys and Enter. D presses the launcher, T takes the Hits, U calls UNO, C catches.', '<b>rabbit r1:</b> scroll through your choices; press the side button to choose.'],
        unoflex: ['<b>Phone:</b> tap a raised card to play it. If it can be played both ways, choose Normal or Flex. Your Power Card shows next to the colour.', '<b>Computer:</b> click, or arrow keys and Enter. D draws, U calls UNO, C catches.', '<b>rabbit r1:</b> scroll through your choices; press the side button to choose.'],
      },
      tut: {
        unoflip: [{ t: 'Choose the winning score.', k: 'Choose the winning score.', r: 'Choose the winning score.' }, { t: 'Tap a raised card to play it. You can see the other side of everyone\'s cards!', k: 'Click a raised card to play it. You can see the other side of everyone\'s cards!', r: 'Scroll to a raised card and press to play it.' }, { t: 'A Flip card turns the whole game over to the Dark side, with harsher cards.', k: 'A Flip card turns the whole game over to the Dark side, with harsher cards.', r: 'Flip cards turn the game to the Dark side.' }],
        unonm: [{ t: 'One hand is the official game. Choose, then play!', k: 'One hand is the official game. Choose, then play!', r: 'Choose one hand or a score.' }, { t: 'Tap a raised card to play it. No match? Draw: you keep drawing until you can play.', k: 'Click a raised card to play it. No match? Draw: you keep drawing until you can play.', r: 'Play a raised card, or draw until you can.' }, { t: 'Stack draw cards to pass the pain on, and keep under 25 cards!', k: 'Stack draw cards to pass the pain on, and keep under 25 cards!', r: 'Stack draw cards; stay under 25.' }],
        unowild: [{ t: 'Choose the winning score.', k: 'Choose the winning score.', r: 'Choose the winning score.' }, { t: 'Every card is wild: tap any card to play it.', k: 'Every card is wild: click any card to play it.', r: 'Every card is wild: press to play.' }, { t: 'Action cards make others draw, skip or even swap hands with you.', k: 'Action cards make others draw, skip or even swap hands with you.', r: 'Use the action cards!' }],
        unoattack: [{ t: 'Choose the winning score.', k: 'Choose the winning score.', r: 'Choose the winning score.' }, { t: 'Play a raised card. No match? Tap the launcher and hope nothing comes out!', k: 'Play a raised card. No match? Click the launcher and hope nothing comes out!', r: 'Play a card, or press the launcher.' }, { t: 'Hit cards make the next player press the launcher. Stack Hits to pass them on.', k: 'Hit cards make the next player press the launcher. Stack Hits to pass them on.', r: 'Hit cards make others press.' }],
        unoflex: [{ t: 'Choose the winning score.', k: 'Choose the winning score.', r: 'Choose the winning score.' }, { t: 'Tap a raised card. Flex cards can also be played by their corner colour while your Power is on.', k: 'Click a raised card. Flex cards can also be played by their corner colour while your Power is on.', r: 'Play a raised card; Flex cards have a second side.' }, { t: 'Flexing turns your Power off until everyone has used theirs.', k: 'Flexing turns your Power off until everyone has used theirs.', r: 'Flexing uses your Power.' }],
      },
      unoColorsDark: ['Pink', 'Teal', 'Orange', 'Purple'],
      unoFlipDark: 'Flip! Over to the Dark side', unoFlipLight: 'Flip! Back to the Light side',
      unoDiscAll: (n, k) => Y(n) ? `You discard ${k} more of that colour` : `${n} discards ${k} more of that colour`,
      unoSwapped: (a, b) => Y(a) ? `You swap hands with ${b}` : Y(b) ? `${a} swaps hands with you` : `${a} swaps hands with ${b}`,
      unoPassed: 'Everyone passes their hand on!', unoAgain: n => Y(n) ? 'You play again' : `${n} plays again`,
      unoSkipped2: (a, b) => `${a} and ${b} are skipped`, unoSkipTwice: a => `${a} misses two turns`, unoOwed: (a, b) => `${a} misses a second turn: ${b} plays again`,
      unoStackQ: (n, k) => Y(n) ? `+${k} on you: stack or take it` : `+${k} on ${n}`,
      unoHitsQ: (n, k) => Y(n) ? `Hit! Stack a Hit or press ${k}×` : `${n} is hit: ${k} press${k === 1 ? '' : 'es'}`,
      unoRoulQ: n => Y(n) ? 'Color Roulette! Name a colour' : `Color Roulette for ${n}`,
      unoRoulGot: (n, c, k) => Y(n) ? `${c} came up after ${k} card${k === 1 ? '' : 's'}: you keep them all` : `${c} came up: ${n} keeps ${k} card${k === 1 ? '' : 's'}`,
      unoFlexed: n => Y(n) ? 'Flexed! Your Power is used' : `${n} flexed`, unoPowFlip: 'Power Cards flip', unoAllDraw: 'Everyone else draws!',
      unoLaunched: (n, k) => Y(n) ? `The launcher shoots ${k} card${k === 1 ? '' : 's'} at you!` : `The launcher shoots ${k} at ${n}!`, unoPhew: n => Y(n) ? 'Phew! Nothing came out' : `Nothing came out for ${n}`,
      unoKnocked: n => Y(n) ? 'Mercy! You have 25 cards: you are out' : `Mercy! ${n} has 25 cards and is out`,
      unoKoBonus: p => `+${p} for players knocked out`, unoOneHand: 'One hand: the winner takes the game', unoOneHandB: 'One hand', unoOneHandGo: 'One hand: win it all!', unoOneHandWon: n => Y(n) ? 'You win the game!' : `${n} wins the game!`,
      unoTargetSubNm: 'The official game is one hand. Or score points: the winner of each hand scores the cards left in other hands, plus 250 for each player knocked out.', unoOfficialNm: '★ One hand is the official game',
      unoStartDraw: (n, k) => Y(n) ? `The first card makes you draw ${k} and miss your turn` : `The first card: ${n} draws ${k} and misses a turn`,
      unoFlexQ: 'Play it normally, or flex it?', unoPlayNormal: 'Normal', unoFlexIt: 'Flex', unoSwapQ: 'Swap hands with:', unoAimQ: 'Choose the player:',
      unoRoulPick: 'Name a colour: you turn cards over until it shows up', unoWxQ: (n, k) => `${n} played ${k}. Challenge it?`,
      unoKind: { w4: 'Wild Draw Four', wd2: 'Wild Draw Two', wdc: 'Wild Draw Color', fw4: 'Wild Draw Four' },
      unoTakeColor: 'Draw', unoTakeN: k => `Take ${k}`, unoTake: 'Take', unoStackMe: (n, m) => `+${n} on you! Stack +${m} or more, or take them`, unoHitsMe: n => `Hit! Stack a Hit card, or press ${n}×`, unoPressN: k => `Press ${k}×`,
      unoDrawnMust: 'It fits: play it!', unoPowOn: 'Power on', unoPowOff: 'Power used', unoPress: 'Press', unoStackOnly: 'Only a draw card that big or bigger', unoHitsOnly: 'Only a Hit card can be stacked',
      unoStackS: 'Stack or take', unoHitsS: 'Stack a Hit or press', unoRoulS: 'Name a colour',
    });
    add('es', {
      names: { unoflip: 'UNO Flip!', unonm: "UNO Show 'Em No Mercy", unowild: 'UNO All Wild!', unoattack: 'UNO Attack!', unoflex: 'UNO Flex!' },
      verNames: { uno: 'Clásico', unoflip: 'Flip!', unonm: 'No Mercy', unowild: 'All Wild', unoattack: 'Attack!', unoflex: 'Flex' },
      rules: {
        unoflip: [
          '<b>112 cartas de dos caras.</b> La <b>cara Clara</b> (rojo, amarillo, verde, azul) tiene dos de cada 1–9, Roba Una, Reversa, Salta y Flip en cada color, más 4 Comodines y 4 Comodín Roba Dos. La <b>cara Oscura</b> (rosa, turquesa, naranja, morado) tiene dos de cada 1–9, Roba Cinco, Reversa, Salta a Todos y Flip, más 4 Comodines y 4 Comodín Roba Color.',
          'Cada jugador recibe 7 cartas con la cara Clara hacia sí. Ves la <b>cara Oscura</b> de las cartas de los demás y de la parte de arriba del mazo. Se empieza por la cara Clara.',
          'Combina la carta de arriba por color, número o símbolo, o juega un Comodín. ¿No puedes? Roba 1: si sirve puedes jugarla; si no, termina tu turno.',
          '<b>Flip</b> lo voltea todo: la pila de descarte, el mazo y todas las manos. El juego sigue en la nueva cara hasta otro Flip. Si arriba queda un Comodín, el siguiente jugador elige el color.',
          '<b>Cara Clara:</b> Roba Una (el siguiente roba 1 y pierde su turno), Reversa, Salta, Comodín y <b>Comodín Roba Dos</b> (el siguiente roba 2 y pierde su turno).',
          '<b>Cara Oscura:</b> Roba Cinco (el siguiente roba 5 y pierde su turno), Reversa, <b>Salta a Todos</b> (todos pierden el turno: vuelves a jugar), Comodín y <b>Comodín Roba Color</b> (el siguiente roba hasta sacar el color que digas y pierde su turno).',
          'El Comodín Roba Dos y el Roba Color solo se pueden jugar si no tienes cartas del color en juego. El siguiente puede <b>desafiar</b>: si rompiste la regla, tú te llevas el castigo; si no, él se lo lleva más 2 cartas.',
          'Di <b>¡UNO!</b> con una carta, o roba 2 si te atrapan. Al quedarte sin cartas sumas las de los demás, en la cara en juego: números su valor, Roba Una 10, Roba Cinco / Reversa / Salta / Flip 20, Salta a Todos 30, Comodín 40, Comodín Roba Dos 50, Comodín Roba Color 60. Gana el primero en llegar a <b>500</b>.',
        ],
        unonm: [
          '<b>168 cartas.</b> Cada color: dos de cada 0–9, 3 Salta, 3 Reversa, 3 Roba Dos, 2 Roba Cuatro, 3 Descarta Todo y 2 Salta a Todos. Más 8 Comodín Reversa Roba 4, 4 Comodín Roba 6, 4 Comodín Roba 10 y 8 Comodín Ruleta de Color.',
          'Cada jugador recibe 7 cartas. Combina por color, número o símbolo, o juega un Comodín. <b>¿No puedes? Roba hasta que puedas, y juega esa carta.</b>',
          '<b>Acumular es oficial:</b> si te juegan una carta de robar, juega otra de <b>igual o mayor</b> valor (de cualquier color) para pasar el total. El primero que no pueda (o no quiera) se lleva todo.',
          '<b>Descarta Todo:</b> suelta todas las cartas de ese color. <b>Salta a Todos:</b> vuelves a jugar. <b>Comodín Reversa Roba 4:</b> cambia el sentido y el siguiente roba 4 (con dos jugadores te vuelve a ti, salvo que acumules). <b>Comodín Roba 6 / Roba 10:</b> el siguiente roba 6 o 10. <b>Comodín Ruleta de Color:</b> el siguiente elige un color y voltea cartas hasta que salga, se las queda todas y pierde su turno.',
          '<b>7:</b> intercambia tu mano con el jugador que elijas. <b>0:</b> todos pasan su mano al siguiente en el sentido del juego.',
          '<b>Regla de la piedad:</b> quien tenga <b>25 cartas o más queda eliminado</b>; sus cartas se apartan hasta que se baraje el mazo.',
          'Gana quien juegue su última carta, o el último que quede en pie. Di <b>¡UNO!</b> con una carta, o roba 2 si te atrapan.',
          'Una mano es la partida oficial. Para una partida más larga, se suman las cartas de los demás (números su valor, cartas de acción de color 20, comodines 50, más <b>250 por cada jugador eliminado</b>): gana el primero en llegar a <b>1000</b>.',
        ],
        unowild: [
          '<b>Todas las cartas son comodines:</b> 112 cartas sin colores que combinar. 54 Comodines, 10 Comodín Roba Dos, 6 Comodín Roba Cuatro, 14 Comodín Reversa, 14 Comodín Salta, 6 Comodín Salta Dos, 4 Comodín Intercambio Forzado y 4 Comodín Roba Dos Dirigido.',
          'Cada jugador recibe 7 cartas. En tu turno juega <b>cualquier carta</b> sobre cualquier carta. También puedes robar una; si lo haces, puedes jugarla o quedártela.',
          '<b>Comodín Roba Dos / Roba Cuatro:</b> el siguiente roba 2 o 4 y pierde su turno. <b>Comodín Reversa:</b> cambia el sentido. <b>Comodín Salta:</b> el siguiente pierde su turno. <b>Comodín Salta Dos:</b> los dos siguientes pierden su turno.',
          '<b>Comodín Roba Dos Dirigido:</b> el jugador que elijas roba 2 (no pierde su turno). <b>Comodín Intercambio Forzado:</b> debes intercambiar tu mano con el jugador que elijas.',
          'La acción de la primera carta no cuenta. Di <b>¡UNO!</b> con una carta, o roba 2 si te atrapan.',
          'Al quedarte sin cartas sumas las de los demás: Comodín simple 20, cada carta de acción 50. Gana el primero en llegar a <b>500</b>.',
        ],
        unoattack: [
          'El mazo está dentro del <b>lanzador de cartas</b>. Cuando tienes que llevarte cartas, <b>pulsas su botón</b>: a veces no sale nada, a veces unas pocas, a veces una ráfaga. (Las probabilidades del lanzador real no se publican; aquí sale 1 carta por pulsación de media, hasta 10.)',
          '<b>112 cartas:</b> cada color tiene dos de cada 1–9, 1 Reversa, 2 Salta, 2 Descarta Todo, 1 Golpe 1 y 2 Golpe 2; más 4 Comodines y 4 Comodín Ataque-Ataque.',
          'Cada jugador recibe 7 cartas. Combina por color, número o símbolo, o juega un Comodín. <b>¿No puedes? Pulsa el lanzador una vez</b> y termina tu turno (las cartas que salen no se pueden jugar ese turno). Puedes pulsar aunque pudieras jugar.',
          '<b>Golpe 1 / Golpe 2:</b> el siguiente pulsa una o dos veces. <b>Comodín Ataque-Ataque:</b> elige un color y un jugador, que pulsa dos veces; el juego sigue después de él. <b>Descarta Todo:</b> suelta todas las cartas de ese color.',
          '<b>Mega Golpe:</b> si te juegan un Golpe, puedes jugar cualquier carta de Golpe (de cualquier color) para pasar el total. Quien no pueda pulsa por todo; si salen cartas, las pulsaciones que faltan se cancelan.',
          'Con dos jugadores, Reversa y Salta te dejan volver a jugar. Si olvidas decir <b>¡UNO!</b> y te atrapan: pulsa dos veces.',
          'Al quedarte sin cartas sumas las de los demás: números su valor, Reversa / Salta / Golpe 1 20, Descarta Todo 30, Golpe 2 40, Comodín / Ataque-Ataque 50. Gana el primero en llegar a <b>500</b>.',
        ],
        unoflex: [
          'Se juega como UNO con números del 1 al 8, más <b>cartas Flex</b>: su esquina muestra un segundo color y una acción más fuerte. Cada jugador tiene además una <b>Carta de Poder</b>, que empieza <b>encendida</b> (verde).',
          'Combina por color, número o símbolo, o juega un Comodín. ¿No puedes? Roba 1: si sirve puedes jugarla.',
          'Mientras tu Poder esté encendido, puedes jugar una carta Flex <b>por su lado Flex</b>, combinando el color de su esquina. El juego sigue en el color principal de la carta y tu Poder se <b>apaga</b> (rojo). Cuando todos lo tengan apagado, se vuelven a encender.',
          'Los números con el <b>símbolo de giro</b> voltean tu propia Carta de Poder. El <b>Comodín Voltea Todo</b> voltea la de todos, y tú eliges el color.',
          '<b>Flex Roba Dos:</b> normal, el siguiente roba 2 y pierde su turno; flexeada, cada uno de los demás roba 1. <b>Flex Salta:</b> normal, un Salta; flexeada, todos pierden el turno y vuelves a jugar. <b>Flex Reversa:</b> normal, una Reversa; flexeada, cambia el sentido y salta al siguiente.',
          '<b>Flex Comodín Roba 2 Dirigido</b> y <b>Flex Comodín Todos Roban:</b> normalmente son Comodines simples; flexeados, el jugador que elijas roba 2, o todos los demás roban 2. <b>Flex Comodín Roba Cuatro:</b> normal, un Comodín Roba Cuatro (solo sin cartas del color en juego, y se puede desafiar); flexeado, el jugador que elijas roba 4.',
          'Mattel no publica la mezcla exacta de cartas, así que este mazo tiene todos los tipos de las reglas: por color dos de cada 1–8 (una de cada número es Flex, dos con el símbolo de giro), un Salta, Reversa y Roba Dos, un Flex Salta, Flex Reversa y Flex Roba Dos; más 4 de cada uno de los cuatro Comodines.',
          'Di <b>¡UNO!</b> con una carta, o roba 2. Sumas las cartas de los demás: números su valor, cartas de acción 20, Comodines 50. Gana el primero en llegar a <b>500</b>.',
        ],
      },
      ctl: {
        unoflip: ['<b>Teléfono:</b> toca una carta levantada para jugarla. Toca el mazo o Robar para robar. Con dos cartas, toca ¡UNO! antes de jugar. Pellizca o usa + y − para el zoom.', '<b>Computadora:</b> haz clic en una carta, o usa las flechas y Enter. D roba, U dice UNO, C atrapa.', '<b>rabbit r1:</b> gira para recorrer tus cartas jugables y Robar; pulsa el botón lateral para elegir.'],
        unonm: ['<b>Teléfono:</b> toca una carta levantada para jugarla. Si te juegan una carta de robar, toca una carta de robar levantada para acumular, o Llevarse. Un 7 o un Comodín de intercambio te pide elegir un jugador.', '<b>Computadora:</b> haz clic en una carta, o flechas y Enter. D roba, T se lleva el montón, U dice UNO, C atrapa.', '<b>rabbit r1:</b> gira para recorrer tus opciones; pulsa el botón lateral para elegir.'],
        unowild: ['<b>Teléfono:</b> toca cualquier carta para jugarla; algunas te piden elegir un jugador. Toca Robar para robar en su lugar.', '<b>Computadora:</b> haz clic en una carta, o flechas y Enter. D roba, U dice UNO, C atrapa.', '<b>rabbit r1:</b> gira para recorrer tus cartas y Robar; pulsa el botón lateral para elegir.'],
        unoattack: ['<b>Teléfono:</b> toca una carta levantada para jugarla, o toca el lanzador (o Pulsar) para pulsar su botón. Si te golpean, acumula un Golpe o toca Pulsar.', '<b>Computadora:</b> haz clic, o flechas y Enter. D pulsa el lanzador, T acepta los Golpes, U dice UNO, C atrapa.', '<b>rabbit r1:</b> gira para recorrer tus opciones; pulsa el botón lateral para elegir.'],
        unoflex: ['<b>Teléfono:</b> toca una carta levantada para jugarla. Si se puede jugar de dos formas, elige Normal o Flex. Tu Carta de Poder aparece junto al color.', '<b>Computadora:</b> haz clic, o flechas y Enter. D roba, U dice UNO, C atrapa.', '<b>rabbit r1:</b> gira para recorrer tus opciones; pulsa el botón lateral para elegir.'],
      },
      tut: {
        unoflip: [{ t: 'Elige los puntos para ganar.', k: 'Elige los puntos para ganar.', r: 'Elige los puntos.' }, { t: 'Toca una carta levantada para jugarla. ¡Ves la otra cara de las cartas de todos!', k: 'Haz clic en una carta levantada. ¡Ves la otra cara de las cartas de todos!', r: 'Gira hasta una carta levantada y pulsa.' }, { t: 'Una carta Flip voltea todo el juego a la cara Oscura, con cartas más duras.', k: 'Una carta Flip voltea todo el juego a la cara Oscura, con cartas más duras.', r: 'Flip pasa a la cara Oscura.' }],
        unonm: [{ t: 'Una mano es la partida oficial. ¡Elige y a jugar!', k: 'Una mano es la partida oficial. ¡Elige y a jugar!', r: 'Elige una mano o puntos.' }, { t: 'Toca una carta levantada. ¿Ninguna sirve? Roba: robas hasta poder jugar.', k: 'Haz clic en una carta levantada. ¿Ninguna sirve? Roba: robas hasta poder jugar.', r: 'Juega o roba hasta poder.' }, { t: 'Acumula cartas de robar para pasar el castigo, ¡y no llegues a 25 cartas!', k: 'Acumula cartas de robar para pasar el castigo, ¡y no llegues a 25 cartas!', r: 'Acumula; no llegues a 25.' }],
        unowild: [{ t: 'Elige los puntos para ganar.', k: 'Elige los puntos para ganar.', r: 'Elige los puntos.' }, { t: 'Todas son comodines: toca cualquier carta para jugarla.', k: 'Todas son comodines: haz clic en cualquier carta.', r: 'Todas son comodines: pulsa para jugar.' }, { t: 'Las cartas de acción hacen robar, saltar o incluso intercambiar manos.', k: 'Las cartas de acción hacen robar, saltar o incluso intercambiar manos.', r: '¡Usa las cartas de acción!' }],
        unoattack: [{ t: 'Elige los puntos para ganar.', k: 'Elige los puntos para ganar.', r: 'Elige los puntos.' }, { t: 'Juega una carta levantada. ¿Ninguna? ¡Toca el lanzador y que no salga nada!', k: 'Juega una carta levantada. ¿Ninguna? ¡Haz clic en el lanzador y que no salga nada!', r: 'Juega o pulsa el lanzador.' }, { t: 'Los Golpes hacen pulsar al siguiente. Acumula Golpes para pasarlos.', k: 'Los Golpes hacen pulsar al siguiente. Acumula Golpes para pasarlos.', r: 'Los Golpes hacen pulsar a otros.' }],
        unoflex: [{ t: 'Elige los puntos para ganar.', k: 'Elige los puntos para ganar.', r: 'Elige los puntos.' }, { t: 'Toca una carta levantada. Las Flex también se juegan por el color de su esquina si tu Poder está encendido.', k: 'Haz clic en una carta levantada. Las Flex también se juegan por el color de su esquina si tu Poder está encendido.', r: 'Juega una carta; las Flex tienen otro lado.' }, { t: 'Flexear apaga tu Poder hasta que todos hayan usado el suyo.', k: 'Flexear apaga tu Poder hasta que todos hayan usado el suyo.', r: 'Flexear gasta tu Poder.' }],
      },
      unoColorsDark: ['Rosa', 'Turquesa', 'Naranja', 'Morado'],
      unoFlipDark: '¡Flip! A la cara Oscura', unoFlipLight: '¡Flip! De vuelta a la cara Clara',
      unoDiscAll: (n, k) => TU(n) ? `Descartas ${k} más de ese color` : `${n} descarta ${k} más de ese color`,
      unoSwapped: (a, b) => TU(a) ? `Intercambias tu mano con ${b}` : TU(b) ? `${a} intercambia su mano contigo` : `${a} intercambia su mano con ${b}`,
      unoPassed: '¡Todos pasan su mano!', unoAgain: n => TU(n) ? 'Vuelves a jugar' : `${n} vuelve a jugar`,
      unoSkipped2: (a, b) => `${a} y ${b} pierden su turno`, unoSkipTwice: a => `${a} pierde dos turnos`, unoOwed: (a, b) => `${a} pierde otro turno: ${b} vuelve a jugar`,
      unoStackQ: (n, k) => TU(n) ? `+${k} para ti: acumula o llévatelas` : `+${k} para ${n}`,
      unoHitsQ: (n, k) => TU(n) ? `¡Golpe! Acumula un Golpe o pulsa ${k}×` : `${n} recibe un golpe: ${k} pulsación${k === 1 ? '' : 'es'}`,
      unoRoulQ: n => TU(n) ? '¡Ruleta de Color! Elige un color' : `Ruleta de Color para ${n}`,
      unoRoulGot: (n, c, k) => TU(n) ? `Salió ${c} tras ${k} carta${k === 1 ? '' : 's'}: te las quedas todas` : `Salió ${c}: ${n} se queda ${k} carta${k === 1 ? '' : 's'}`,
      unoFlexed: n => TU(n) ? '¡Flexeada! Gastaste tu Poder' : `${n} flexeó`, unoPowFlip: 'Las Cartas de Poder se voltean', unoAllDraw: '¡Todos los demás roban!',
      unoLaunched: (n, k) => TU(n) ? `¡El lanzador te dispara ${k} carta${k === 1 ? '' : 's'}!` : `¡El lanzador dispara ${k} a ${n}!`, unoPhew: n => TU(n) ? '¡Uf! No salió nada' : `No salió nada para ${n}`,
      unoKnocked: n => TU(n) ? '¡Piedad! Tienes 25 cartas: quedas eliminado' : `¡Piedad! ${n} tiene 25 cartas y queda eliminado`,
      unoKoBonus: p => `+${p} por jugadores eliminados`, unoOneHand: 'Una mano: el ganador se lleva la partida', unoOneHandB: 'Una mano', unoOneHandGo: 'Una mano: ¡a por todas!', unoOneHandWon: n => TU(n) ? '¡Ganas la partida!' : `¡${n} gana la partida!`,
      unoTargetSubNm: 'La partida oficial es una mano. O suma puntos: el ganador de cada mano suma las cartas de los demás, más 250 por cada jugador eliminado.', unoOfficialNm: '★ Una mano es la partida oficial',
      unoStartDraw: (n, k) => TU(n) ? `La primera carta te hace robar ${k} y perder tu turno` : `La primera carta: ${n} roba ${k} y pierde su turno`,
      unoFlexQ: '¿La juegas normal o la flexeas?', unoPlayNormal: 'Normal', unoFlexIt: 'Flex', unoSwapQ: 'Intercambiar mano con:', unoAimQ: 'Elige al jugador:',
      unoRoulPick: 'Elige un color: volteas cartas hasta que salga', unoWxQ: (n, k) => `${n} jugó ${k}. ¿Lo desafías?`,
      unoKind: { w4: 'Comodín Roba Cuatro', wd2: 'Comodín Roba Dos', wdc: 'Comodín Roba Color', fw4: 'Comodín Roba Cuatro' },
      unoTakeColor: 'Robar', unoTakeN: k => `Llevarse ${k}`, unoTake: 'Llevarse', unoStackMe: (n, m) => `¡+${n} para ti! Acumula +${m} o más, o llévatelas`, unoHitsMe: n => `¡Golpe! Acumula un Golpe o pulsa ${n}×`, unoPressN: k => `Pulsar ${k}×`,
      unoDrawnMust: '¡Sirve: juégala!', unoPowOn: 'Poder encendido', unoPowOff: 'Poder gastado', unoPress: 'Pulsar', unoStackOnly: 'Solo una carta de robar igual o mayor', unoHitsOnly: 'Solo se puede acumular un Golpe',
      unoStackS: 'Acumula o llévatelas', unoHitsS: 'Acumula un Golpe o pulsa', unoRoulS: 'Elige un color',
    });
  })();

  /* ============ YOUR CARD BACK: change these and save ============
     name      the word printed in the oval (short names look best, up to about 10 letters)
     card      colour of the card
     border    colour of the thin edge around the card
     oval      colour of the oval
     text      colour of the letters
     outline   colour of the outline around the letters
     tilt      how far the oval leans, in degrees (0 = straight, UNO leans about -20)
     Colours can be names ('red', 'black', 'gold') or codes ('#d4202c'). */
  const BACK = {
    name: 'UNO',
    card: '#0b0b0d',
    border: '#ffffff',
    oval: '#d81f2a',
    text: '#ffcc2e',
    outline: '#000000',
    tilt: -20,
  };
  /* ============================================================== */
  /* ---------------- the versions ----------------
     Every version is UNO with its own deck and a few rules of its own (all from Mattel's official instructions):
       uno        classic 108 cards
       unoflip    UNO Flip!: double-sided cards, a Light side and a Dark side; Flip cards turn the whole game over
       unonm      UNO Show 'Em No Mercy: 168 cards, official stacking, 7 swaps, 0 passes, knocked out at 25 cards
       unowild    UNO All Wild!: every card is wild, so any card can be played on any card
       unoattack  UNO Attack!: the deck sits in a card launcher that shoots out a random number of cards
       unoflex    UNO Flex!: Flex cards with a second colour and stronger action, unlocked by your Power Card */
  const PAL = { light: ['#e3202c', '#f6c200', '#11a650', '#1a64d6'], dark: ['#e6458f', '#0fb3a8', '#ff7a12', '#7c3fd6'] };
  let CC = PAL.light, CHEX = CC.map(h => parseInt(h.slice(1), 16));
  const SEAT = ['#ff5c6c', '#ffc94a', '#3ddc97', '#5aa0ff', '#c07bff', '#ff9a4d', '#4fe0e8', '#ff7ac8', '#b6e05a', '#e8e8f0'];
  const rep = (k, o) => Array.from({ length: k }, () => Object.assign({}, o));
  function seeded(seed) { let r = seed >>> 0; return () => { r = (r + 0x6D2B79F5) >>> 0; let t = r; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const BUILD = {
    /* per colour one 0, two each of 1-9, Skip, Reverse, Draw Two; then 4 Wild and 4 Wild Draw Four */
    uno() { const D = []; for (let c = 0; c < 4; c++) { D.push({ c, k: 'n', v: 0 }); for (let v = 1; v <= 9; v++) D.push({ c, k: 'n', v }, { c, k: 'n', v }); for (const k of ['skip', 'rev', 'd2']) D.push({ c, k }, { c, k }); } D.push(...rep(4, { c: 4, k: 'w' }), ...rep(4, { c: 4, k: 'w4' })); return D; },
    /* 112 two-sided cards. Light: two each of 1-9, Draw One, Reverse, Skip, Flip per colour, 4 Wild, 4 Wild Draw Two.
       Dark: two each of 1-9, Draw Five, Reverse, Skip Everyone, Flip per colour, 4 Wild, 4 Wild Draw Color. */
    unoflip() {
      const side = acts => { const D = []; for (let c = 0; c < 4; c++) { for (let v = 1; v <= 9; v++) D.push({ c, k: 'n', v }, { c, k: 'n', v }); for (const k of acts) D.push({ c, k }, { c, k }); } return D; };
      const L = side(['d1', 'rev', 'skip', 'flip']).concat(rep(4, { c: 4, k: 'w' }), rep(4, { c: 4, k: 'wd2' }));
      const Dk = side(['d5', 'rev', 'skipall', 'flip']).concat(rep(4, { c: 4, k: 'w' }), rep(4, { c: 4, k: 'wdc' }));
      const r = seeded(1971); for (let i = Dk.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [Dk[i], Dk[j]] = [Dk[j], Dk[i]]; } /* which dark face is printed behind which light face: fixed, like a printed deck */
      return L.map((l, i) => ({ L: l, D: Dk[i] }));
    },
    /* 168 cards: per colour two each of 0-9, 3 Skip, 3 Reverse, 3 Draw Two, 2 Draw Four, 3 Discard All, 2 Skip Everyone;
       8 Wild Reverse Draw 4, 4 Wild Draw 6, 4 Wild Draw 10, 8 Wild Color Roulette */
    unonm() { const D = []; for (let c = 0; c < 4; c++) { for (let v = 0; v <= 9; v++) D.push({ c, k: 'n', v }, { c, k: 'n', v }); for (const [k, m] of [['skip', 3], ['rev', 3], ['d2', 3], ['d4', 2], ['disc', 3], ['skipall', 2]]) D.push(...rep(m, { c, k })); } D.push(...rep(8, { c: 4, k: 'wr4' }), ...rep(4, { c: 4, k: 'wd6' }), ...rep(4, { c: 4, k: 'wd10' }), ...rep(8, { c: 4, k: 'wroul' })); return D; },
    /* 112 wild cards: 54 Wild, 10 Wild Draw Two, 6 Wild Draw Four, 14 Wild Reverse, 14 Wild Skip, 6 Wild Skip Two, 4 Wild Forced Swap, 4 Wild Targeted Draw Two */
    unowild() { return [['w', 54], ['wd2u', 10], ['w4u', 6], ['wrev', 14], ['wskip', 14], ['wskip2', 6], ['wswap', 4], ['wtd2', 4]].flatMap(([k, m]) => rep(m, { c: 4, k })); },
    /* 112 cards: per colour two each of 1-9, 1 Reverse, 2 Skip, 2 Discard All, 1 Hit 1, 2 Hit 2; 4 Wild, 4 Wild Attack-Attack */
    unoattack() { const D = []; for (let c = 0; c < 4; c++) { for (let v = 1; v <= 9; v++) D.push({ c, k: 'n', v }, { c, k: 'n', v }); for (const [k, m] of [['rev', 1], ['skip', 2], ['disc', 2], ['hit1', 1], ['hit2', 2]]) D.push(...rep(m, { c, k })); } D.push(...rep(4, { c: 4, k: 'w' }), ...rep(4, { c: 4, k: 'waa' })); return D; },
    /* 104 playing cards (+ a Power Card for each player). Mattel doesn't print the exact mix, so this deck uses every card type in the rules:
       per colour two each of 1-8 (one of each number is a Flex card with a second colour, and two numbers carry the flip symbol),
       a Skip, Reverse and Draw Two, and a Flex Skip, Flex Reverse and Flex Draw Two; then 4 each of Wild All Flip,
       Flex Wild Target Draw 2, Flex Wild All Draw and Flex Wild Draw Four */
    unoflex() {
      const D = [];
      for (let c = 0; c < 4; c++) {
        for (let v = 1; v <= 8; v++) { D.push({ c, k: 'n', v, fc: (c + 1 + v % 3) % 4 }); D.push(v === 3 || v === 7 ? { c, k: 'n', v, fl: 1 } : { c, k: 'n', v }); }
        D.push({ c, k: 'skip' }, { c, k: 'rev' }, { c, k: 'd2' }, { c, k: 'fskip', fc: (c + 2) % 4 }, { c, k: 'frev', fc: (c + 3) % 4 }, { c, k: 'fd2', fc: (c + 1) % 4 });
      }
      D.push(...rep(4, { c: 4, k: 'wflip' }), ...rep(4, { c: 4, k: 'fwtd2' }), ...rep(4, { c: 4, k: 'fwad' }), ...rep(4, { c: 4, k: 'fw4' }));
      return D;
    },
  };
  const DRAWV = { d1: 1, d2: 2, d4: 4, d5: 5, wr4: 4, wd6: 6, wd10: 10, w4: 4, wd2: 2, wd2u: 2, w4u: 4, fw4: 4 }; /* how many cards a draw card gives */
  const HITV = { hit1: 1, hit2: 2, waa: 2 }; /* UNO Attack: presses of the launcher */
  const FLEXW = { fwtd2: 1, fwad: 1, fw4: 1 }; /* UNO Flex: wild cards with a Flex side */
  const RESTRICT = { w4: 1, wd2: 1, wdc: 1, fw4: 1 }; /* only when you hold no card of the colour in play (the next player may challenge) */
  const PTS = {
    uno: d => d.k === 'n' ? d.v : d.c === 4 ? 50 : 20,
    unoflip: (d, side) => d.k === 'n' ? d.v : ({ d1: 10, d5: 20, skip: 20, rev: 20, flip: 20, skipall: 30, w: 40, wd2: 50, wdc: 60 })[d.k] || 20,
    unonm: d => d.k === 'n' ? d.v : d.c === 4 ? 50 : 20,
    unowild: d => d.k === 'w' ? 20 : 50,
    unoattack: d => d.k === 'n' ? d.v : ({ rev: 20, skip: 20, hit1: 20, disc: 30, hit2: 40, w: 50, waa: 50 })[d.k] || 20,
    unoflex: d => d.k === 'n' ? d.v : d.c === 4 ? 50 : 20,
  };
  const VARS = {};
  for (const id in BUILD) VARS[id] = { id, deck: BUILD[id](), pts: PTS[id],
    flip: id === 'unoflip', nm: id === 'unonm', all: id === 'unowild', attack: id === 'unoattack', flex: id === 'unoflex',
    targets: id === 'unonm' ? [1, 1000, 500] : [500, 300, 200, 100], target: id === 'unonm' ? 1 : 500 };
  let VR = VARS.uno, DK = VR.deck, SIDE = 0;
  /* every rule below reads the version and side of the game it is given */
  function use(s) { VR = VARS[(s && s.v) || 'uno'] || VARS.uno; DK = VR.deck; SIDE = (s && s.side) || 0; CC = SIDE ? PAL.dark : PAL.light; CHEX = CC.map(h => parseInt(h.slice(1), 16)); return s; }
  const cd = (id, side = SIDE) => { const x = DK[id]; return x && x.L ? (side ? x.D : x.L) : x; };
  const card = id => cd(id);
  const points = id => VR.pts(cd(id), SIDE);
  const faceKey = (id, side = SIDE) => { const d = cd(id, side); return VR.id + ':' + (VR.flip ? side : 0) + ':' + d.c + d.k + (d.v ?? '') + (d.fc ?? '') + (d.fl ? 'f' : ''); };
  const isWild = d => d.c === 4;

  /* seeded random numbers kept inside the game state, so every screen reshuffles the same way */
  function rnd(s) { s.rng = (s.rng + 0x6D2B79F5) >>> 0; let t = s.rng; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  function shuffle(s, a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd(s) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  const alive = (s, i) => !(s.out && s.out[i]);
  const nAlive = s => s.out ? s.out.filter(x => !x).length : s.n;
  /* the k-th player after `from` in the direction of play, passing over anyone knocked out */
  const nxt = (s, from, k = 1) => { let p = from; for (let i = 0; i < k; i++) { let g = 0; do { p = ((p + s.dir) % s.n + s.n) % s.n; } while (!alive(s, p) && ++g <= s.n); } return p; };
  function refill(s) { /* the discard pile (all but its top card) is shuffled into a new draw pile; No Mercy adds the hands of knocked-out players back in */
    if (s.disc.length < 2 && !(s.aside && s.aside.length)) return false;
    const top = s.disc.pop(); s.deck = shuffle(s, s.disc.concat(s.aside || [])); s.disc = [top]; if (s.aside) s.aside = []; s.reshuf = (s.reshuf || 0) + 1; return s.deck.length > 0;
  }
  function draw(s, seat, k) {
    const got = [];
    for (let i = 0; i < k; i++) { if (!s.deck.length && !refill(s)) break; const id = s.deck.pop(); s.hands[seat].push(id); got.push(id); }
    mercy(s, seat); return got;
  }
  /* draw one card at a time until one of colour col turns up (Wild Draw Color, Wild Color Roulette) */
  function drawUntil(s, seat, col) {
    const got = [];
    for (let g = 0; g < 200; g++) { if (!s.deck.length && !refill(s)) break; const id = s.deck.pop(); s.hands[seat].push(id); got.push(id); if (cd(id).c === col) break; }
    mercy(s, seat); return got;
  }
  /* UNO Attack: one press of the launcher. Usually nothing comes out; now and then a few cards, once in a while a burst
     (the real launcher's odds aren't published, so these are a fair guess: about 1 card a press on average, up to 10) */
  function shot(s) { if (rnd(s) < .5) return 0; let k = 1; while (k < 10 && rnd(s) < .55) k++; return k; }
  function presses(s, seat, times) { for (let i = 0; i < times; i++) { const k = shot(s); if (k) { const got = draw(s, seat, k); return { pressed: i + 1, got: got.length }; } } return { pressed: times, got: 0 }; }
  /* No Mercy: 25 or more cards and you are out of the game; your cards wait to be shuffled back in */
  function mercy(s, seat) {
    if (!VR.nm || !alive(s, seat) || s.hands[seat].length < 25) return;
    s.out[seat] = true; s.aside.push(...s.hands[seat]); s.hands[seat] = []; s.ko = (s.ko || []).concat(seat);
  }
  function playable(s, id, flex) {
    const d = card(id);
    if (s.phase === 'stack') return d.k in DRAWV && DRAWV[d.k] >= s.stack.min;
    if (s.phase === 'hits') return d.k in HITV;
    if (VR.all || isWild(d)) return true;
    if (flex) { if (!VR.flex || !s.pow[s.turn]) return false; if (FLEXW[d.k]) return true; if (d.fc == null) return false; const top = card(s.disc[s.disc.length - 1]); return d.fc === s.color || (d.k === 'n' ? top.k === 'n' && top.v === d.v : top.k === d.k); }
    if (d.c === s.color) return true;
    const top = card(s.disc[s.disc.length - 1]);
    return d.k === 'n' ? top.k === 'n' && top.v === d.v : top.k === d.k;
  }
  const hasColor = (s, seat, col) => s.hands[seat].some(id => card(id).c === col);
  const needsTarget = (d, flex) => (VR.nm && d.k === 'n' && d.v === 7) || d.k === 'wswap' || d.k === 'wtd2' || d.k === 'waa' || (flex && (d.k === 'fwtd2' || d.k === 'fw4'));
  const needsColor = d => isWild(d) && !VR.all;
  const others = (s, seat) => [...Array(s.n).keys()].filter(i => i !== seat && alive(s, i));
  const mkey = m => [m.t, m.c, m.col, m.flex ? 1 : 0, m.to, m.v].map(x => x == null ? '' : x).join('|');
  function deal(s, first) {
    use(s); const n = s.n;
    Object.assign(s, { deck: shuffle(s, DK.map((_, i) => i)), disc: [], hands: Array.from({ length: n }, () => []), turn: first, dir: 1, color: 0, phase: 'play', drawn: null, w4: null, uno: null, first, side: 0,
      stack: null, hits: null, roul: null, out: Array(n).fill(false), aside: [], ko: [], pow: Array(n).fill(true) });
    use(s);
    const dealer = (first - 1 + n) % n;
    for (let r = 0; r < 7; r++) for (let k = 1; k <= n; k++) draw(s, (dealer + k) % n, 1);
    let top = s.deck.pop(), g = 0;
    /* the first card may not be one that would be unfair to start with: it goes back and another is turned up */
    const bad = d => d.k in RESTRICT || d.k === 'flip' || (VR.nm && d.k !== 'n') || d.k === 'wswap' || d.k === 'waa' || (VR.flex && d.k !== 'n'); /* UNO Flex: an action card turned up first is ignored */
    while (bad(cd(top)) && g++ < 60) { s.deck.unshift(top); top = s.deck.pop(); }
    s.disc.push(top);
    const d = cd(top); s.color = isWild(d) ? 0 : d.c; s.last = { t: 'start', k: d.k, hand: s.hand };
    if (VR.all) {} /* All Wild: the first card's action is ignored */
    else if (d.k === 'd2' || d.k === 'd1' || d.k === 'wd2u' || d.k === 'w4u') { s.last.drew = draw(s, first, DRAWV[d.k]).length; s.last.victim = first; s.turn = nxt(s, first); }
    else if (d.k === 'skip' || d.k === 'wskip') { s.last.victim = first; s.turn = nxt(s, first); }
    else if (d.k === 'wskip2') { s.last.victim = first; s.turn = nxt(s, first, 2); }
    else if (d.k === 'rev' || d.k === 'wrev') { s.dir = -1; s.turn = n === 2 ? nxt(s, first) : dealer; }
    else if (d.k === 'hit1' || d.k === 'hit2') { const r = presses(s, first, HITV[d.k]); Object.assign(s.last, { victim: first, pressed: r.pressed, drew: r.got }); s.turn = nxt(s, first); }
    else if (d.k === 'wtd2') { s.last.drew = draw(s, first, 2).length; s.last.victim = first; }
    else if (isWild(d) && !VR.all) s.phase = 'color';
    return s;
  }
  /* the hand is over: the winner scores what everyone else holds (No Mercy adds 250 for each player knocked out) */
  function endHand(s, seat, L) {
    const left = s.hands.map(h => h.reduce((a, id) => a + points(id), 0));
    const pts = left.reduce((a, v, k) => a + (k === seat ? 0 : v), 0) + (VR.nm ? 250 * s.out.filter(Boolean).length : 0);
    s.score[seat] += pts; s.uno = null; s.stack = s.hits = s.roul = null;
    s.round = { seat, pts, left, hand: s.hand, ko: (s.ko || []).slice() };
    if (s.score[seat] >= s.target) s.res = { winners: [seat], pts: s.score[seat], score: s.score.slice() };
    else { s.phase = 'hand'; s.turn = seat; } /* the hand's winner deals the next one in */
    return s;
  }
  /* No Mercy: everyone else knocked out leaves one player standing, who wins the hand */
  function lastStanding(s, L) { if (VR.nm && nAlive(s) === 1) { const w = s.out.indexOf(false); L.ko = (s.ko || []).slice(); endHand(s, w, L); return true; } return false; }
  const powCheck = s => { if (s.pow.every(p => !p)) s.pow = s.pow.map(() => true); }; /* UNO Flex: everyone's Power Card back on when all are off */

  const rules = {
    init({ n = 2, first = 0, seed, v = 'uno' }) {
      const V = VARS[v] || VARS.uno;
      /* before the first deal the host (seat 0) agrees the winning score with the table */
      return { v: V.id, n, rng: (seed == null ? Math.floor(Math.random() * 2e9) : seed) >>> 0, last: null, res: null, mv: 0, score: Array(n).fill(0), target: V.target, hand: 1, round: null, phase: 'target', turn: 0, first,
        deck: [], disc: [], hands: Array.from({ length: n }, () => []), dir: 1, color: 0, drawn: null, w4: null, uno: null, side: 0, stack: null, hits: null, roul: null, out: Array(n).fill(false), aside: [], ko: [], pow: Array(n).fill(true) };
    },
    turn: s => s.res ? -1 : s.turn,
    legal(s, every = false) { /* every: list each card you hold, not just one of each identical card (used to check a move) */
      use(s); if (s.res) return [];
      const seat = s.turn, out = [];
      const add = (id, flex) => {
        const d = card(id), cols = needsColor(d) ? [0, 1, 2, 3] : [null], tos = needsTarget(d, flex) ? others(s, seat) : [null];
        for (const col of cols) for (const to of tos) { const m = { t: 'play', c: id }; if (col != null) m.col = col; if (to != null) m.to = to; if (flex) m.flex = true; out.push(m); }
      };
      if (s.phase === 'target') return VR.targets.map(v => ({ t: 'target', v }));
      if (s.phase === 'hand') return [{ t: 'next' }];
      if (s.phase === 'color' || s.phase === 'roul') return [0, 1, 2, 3].map(col => ({ t: s.phase === 'color' ? 'col' : 'roul', col }));
      if (s.phase === 'w4') return [{ t: 'take' }, { t: 'chal' }];
      if (s.phase === 'drawn') { add(s.drawn); if (VR.flex && playable(s, s.drawn, true)) add(s.drawn, true); if (!VR.nm) out.push({ t: 'pass' }); return out; }
      const seen = new Set();
      for (const id of s.hands[seat]) {
        const f = every ? 'id' + id : faceKey(id);
        if (!seen.has(f) && playable(s, id)) { seen.add(f); add(id); }
        if (VR.flex && s.phase === 'play' && !seen.has(f + 'F') && playable(s, id, true)) { seen.add(f + 'F'); add(id, true); }
      }
      if (s.phase === 'stack' || s.phase === 'hits') { out.push({ t: 'take' }); return out; }
      if (!(VR.nm && out.length)) out.push({ t: VR.attack ? 'press' : 'draw' }); /* No Mercy: you draw only when you have no match */
      return out;
    },
    /* calling UNO and catching someone who didn't can happen out of turn */
    anytime(s, m, seat) {
      use(s); if (s.res || !s.uno) return false;
      if (m.t === 'uno') return s.uno.seat === seat;
      if (m.t === 'catch') return s.uno.seat !== seat && s.hands[s.uno.seat].length === 1 && alive(s, seat);
      return false;
    },
    apply(s0, m, seat) { return owed(s0, rules.apply0(s0, m, seat), seat); },
    apply0(s, m, seat) {
      use(s);
      if (!m || s.res) return s;
      if (m.t === 'uno' || m.t === 'catch') { if (!rules.anytime(s, m, seat)) return s; }
      else if (seat !== s.turn || !rules.legal(s, true).some(x => mkey(x) === mkey(m))) return s; /* a move that isn't allowed right now changes nothing at all */
      s = GN.clone(s); s.mv++; use(s); s.ko = [];
      const L = s.last = { t: m.t, seat };
      if (m.t === 'uno') { s.uno = null; L.ok = true; return s; }
      if (m.t === 'catch') { L.who = s.uno.seat; if (VR.attack) { const r = presses(s, L.who, 2); L.drew = r.got; L.pressed = r.pressed; } else L.drew = draw(s, L.who, 2).length; s.uno = null; L.ko = s.ko.slice(); lastStanding(s, L); return s; }
      if (m.t === 'target') { s.target = m.v; deal(s, s.first); s.last.target = m.v; return s; }
      if (m.t === 'next') { s.hand++; s.round = null; deal(s, (s.first + 1) % s.n); return s; } /* the deal passes left */
      if (s.uno) s.uno = null; /* the next turn has begun: too late to catch */
      if (m.t === 'col') { s.color = m.col; s.phase = 'play'; L.col = m.col; return s; }
      if (m.t === 'draw') {
        if (VR.nm) { /* No Mercy: keep drawing until a card can be played, then play it */
          const got = []; for (let g = 0; g < 200; g++) { const one = draw(s, seat, 1); if (!one.length || !alive(s, seat)) break; got.push(one[0]); if (playable(s, one[0])) break; }
          L.drew = got.length; L.ko = s.ko.slice();
          if (!alive(s, seat)) { if (!lastStanding(s, L)) s.turn = nxt(s, seat); return s; }
          const last = got[got.length - 1]; if (last != null && playable(s, last)) { s.phase = 'drawn'; s.drawn = last; L.can = true; } else s.turn = nxt(s, seat);
          return s;
        }
        const got = draw(s, seat, 1); L.drew = got.length;
        if (got.length && (playable(s, got[0]) || (VR.flex && playable(s, got[0], true)))) { s.phase = 'drawn'; s.drawn = got[0]; L.can = true; }
        else s.turn = nxt(s, seat);
        return s;
      }
      if (m.t === 'press') { const r = presses(s, seat, 1); L.drew = r.got; L.pressed = 1; s.turn = nxt(s, seat); return s; } /* UNO Attack: launched cards can't be played this turn */
      if (m.t === 'pass') { s.phase = 'play'; s.drawn = null; s.turn = nxt(s, seat); return s; }
      if (m.t === 'roul') { /* Wild Color Roulette: name a colour, then turn cards over until it shows up, keep them all and lose the turn */
        L.col = m.col; s.color = m.col; L.drew = drawUntil(s, seat, m.col).length; s.roul = null; s.phase = 'play'; L.ko = s.ko.slice();
        if (lastStanding(s, L)) return s; s.turn = nxt(s, seat); return s;
      }
      if (m.t === 'take') {
        if (s.phase === 'stack') { L.drew = draw(s, seat, s.stack.n).length; L.stack = s.stack.n; s.stack = null; s.phase = 'play'; L.ko = s.ko.slice(); if (lastStanding(s, L)) return s; s.turn = nxt(s, seat); return s; }
        if (s.phase === 'hits') { const r = presses(s, seat, s.hits.n); Object.assign(L, { drew: r.got, pressed: r.pressed, hits: s.hits.n }); s.hits = null; s.phase = 'play'; s.turn = nxt(s, seat); return s; }
        const w = s.w4; L.drew = (w.k === 'wdc' ? drawUntil(s, seat, s.color) : draw(s, seat, DRAWV[w.k])).length; s.w4 = null; s.phase = 'play'; s.turn = nxt(s, seat); return s;
      }
      if (m.t === 'chal') {
        const w = s.w4; s.w4 = null; s.phase = 'play'; L.by = w.by;
        const pen = who => (w.k === 'wdc' ? drawUntil(s, who, s.color) : draw(s, who, DRAWV[w.k])).length;
        if (w.illegal) { L.won = true; L.drew = pen(w.by); } /* caught bluffing: they take the penalty, and the challenger plays on */
        else { L.won = false; L.drew = pen(seat) + draw(s, seat, 2).length; s.turn = nxt(s, seat); } /* the challenge failed: the penalty plus 2, and the turn is lost */
        return s;
      }
      if (m.t === 'play') return playCard(s, m, seat, L);
      return s;
    },
    result: s => s.res,
  };
  function playCard(s, m, seat, L) {
    const hand = s.hands[seat], i = hand.indexOf(m.c);
    const d = card(m.c), prevColor = s.color, ph = s.phase;
    hand.splice(i, 1); s.disc.push(m.c); s.drawn = null; s.phase = 'play';
    s.color = isWild(d) ? (VR.all ? s.color : m.col | 0) : d.c;
    Object.assign(L, { c: m.c, col: s.color, flex: !!m.flex, to: m.to, side: SIDE });
    if (hand.length === 1) { if (m.uno) L.uno = true; else s.uno = { seat, mv: s.mv }; }
    /* UNO Flex: playing a Flex side uses up your power; a flip symbol flips your own Power Card; Wild All Flip flips everyone's */
    if (VR.flex) { if (m.flex) s.pow[seat] = false; if (d.fl) s.pow[seat] = !s.pow[seat]; if (d.k === 'wflip') s.pow = s.pow.map(p => !p); powCheck(s); L.pow = s.pow.slice(); }
    /* stacking a draw card (No Mercy) or a Hit card (Attack) on the one played at you */
    if (ph === 'stack') { s.stack.n += DRAWV[d.k]; s.stack.min = DRAWV[d.k]; if (d.k === 'wr4' && nAlive(s) > 2) s.dir *= -1; const v = d.k === 'wr4' && nAlive(s) === 2 ? seat : nxt(s, seat); s.phase = 'stack'; s.turn = v; L.victim = v; L.stack = s.stack.n; return outCheck(s, seat, d, L); }
    if (ph === 'hits') { s.hits.n += HITV[d.k]; const v = d.k === 'waa' ? m.to : nxt(s, seat); s.phase = 'hits'; s.turn = v; L.victim = v; L.hits = s.hits.n; return outCheck(s, seat, d, L); }
    if (d.k === 'disc') { /* Discard All: every other card of that colour goes under it */
      const same = hand.filter(id => card(id).c === d.c); for (const id of same) hand.splice(hand.indexOf(id), 1); s.disc.splice(s.disc.length - 1, 0, ...same); L.disc = same.length;
      if (hand.length === 1 && !L.uno) s.uno = { seat, mv: s.mv }; else if (hand.length !== 1) s.uno = null;
    }
    const last = !hand.length; /* your last card: you go out, nothing to swap or pass */
    if (VR.nm && d.k === 'n' && d.v === 7 && !last) { const o = m.to; [s.hands[seat], s.hands[o]] = [s.hands[o], s.hands[seat]]; L.swap = o; s.uno = null; } /* 7: swap hands with a player you choose */
    if (VR.nm && d.k === 'n' && d.v === 0 && !last) { const nh = s.hands.map(h => h); for (let p = 0; p < s.n; p++) if (alive(s, p)) nh[nxt(s, p)] = s.hands[p]; s.hands = nh; L.pass0 = true; s.uno = null; } /* 0: every hand moves on one seat */
    if (d.k === 'wswap' && !last) { const o = m.to; [s.hands[seat], s.hands[o]] = [s.hands[o], s.hands[seat]]; L.swap = o; s.uno = null; }
    if (!s.hands[seat].length) return finish(s, seat, d, m, L);
    const victim = nxt(s, seat), two = nAlive(s) === 2;
    switch (d.k) {
      case 'skip': case 'wskip': L.victim = victim; s.turn = nxt(s, seat, 2); break;
      case 'wskip2': L.victim = victim; if (two) { s.turn = seat; s.owe = { by: seat, n: 1, mv: s.mv, hand: s.hand }; } else { L.victim2 = nxt(s, seat, 2); s.turn = nxt(s, seat, 3); } break; /* two players: the other player loses both turns, so you play again */
      case 'skipall': s.turn = seat; L.all = true; break;
      case 'rev': case 'wrev': if (two) { L.victim = victim; s.turn = seat; } else { s.dir *= -1; s.turn = nxt(s, seat); } break;
      case 'd1': case 'd2': case 'd5': case 'wd2u': case 'w4u':
        if (VR.nm) { s.stack = { n: DRAWV[d.k], min: DRAWV[d.k], from: seat }; s.phase = 'stack'; s.turn = victim; L.victim = victim; L.stack = s.stack.n; break; }
        L.victim = victim; L.drew = draw(s, victim, DRAWV[d.k]).length; s.turn = nxt(s, seat, 2); break;
      case 'd4': case 'wd6': case 'wd10': case 'wr4': {
        let v = victim; if (d.k === 'wr4') { if (two) v = seat; else { s.dir *= -1; v = nxt(s, seat); } }
        s.stack = { n: DRAWV[d.k], min: DRAWV[d.k], from: seat }; s.phase = 'stack'; s.turn = v; L.victim = v; L.stack = s.stack.n; break;
      }
      case 'wroul': s.roul = { by: seat }; s.phase = 'roul'; s.turn = victim; L.victim = victim; break;
      case 'w4': case 'wd2': case 'wdc': s.w4 = { by: seat, k: d.k, illegal: hasColor(s, seat, prevColor) }; s.phase = 'w4'; s.turn = victim; L.victim = victim; break;
      case 'fw4':
        if (m.flex) { L.victim = m.to; L.drew = draw(s, m.to, 4).length; s.turn = victim; }
        else { s.w4 = { by: seat, k: 'fw4', illegal: hasColor(s, seat, prevColor) }; s.phase = 'w4'; s.turn = victim; L.victim = victim; }
        break;
      case 'hit1': case 'hit2': case 'waa': { const v = d.k === 'waa' ? m.to : victim; s.hits = { n: HITV[d.k], first: seat }; s.phase = 'hits'; s.turn = v; L.victim = v; L.hits = s.hits.n; break; }
      case 'wtd2': L.victim = m.to; L.drew = draw(s, m.to, 2).length; s.turn = victim; break;
      case 'fd2': if (m.flex) { L.all = true; L.drew = 0; for (const o of others(s, seat)) L.drew += draw(s, o, 1).length; s.turn = victim; } else { L.victim = victim; L.drew = draw(s, victim, 2).length; s.turn = nxt(s, seat, 2); } break;
      case 'fskip': if (m.flex) { s.turn = seat; L.all = true; } else { L.victim = victim; s.turn = nxt(s, seat, 2); } break;
      case 'frev': if (two) { L.victim = victim; s.turn = seat; } else { s.dir *= -1; if (m.flex) { L.victim = nxt(s, seat); s.turn = nxt(s, seat, 2); } else s.turn = nxt(s, seat); } break;
      case 'fwtd2': if (m.flex) { L.victim = m.to; L.drew = draw(s, m.to, 2).length; } s.turn = victim; break;
      case 'fwad': if (m.flex) { L.all = true; L.drew = 0; for (const o of others(s, seat)) L.drew += draw(s, o, 2).length; } s.turn = victim; break;
      case 'flip': { /* Flip: the discard pile, the draw pile and every hand turn over */
        s.side = 1 - s.side; s.disc.reverse(); s.deck.reverse(); use(s); L.flip = s.side;
        const top = card(s.disc[s.disc.length - 1]);
        if (isWild(top)) { s.phase = 'color'; s.turn = victim; } else { s.color = top.c; s.turn = victim; } /* a wild turned up: the next player names the colour */
        L.col = s.color; break;
      }
      default: s.turn = victim;
    }
    L.ko = s.ko.slice(); lastStanding(s, L);
    return s;
  }
  /* a stacked card that was your last one still ends the hand */
  /* Wild Skip Two with two players: the other player misses TWO turns, so you play twice more.
     The second missed turn is taken when your next turn would pass to them. */
  function owed(s0, s, seat) {
    if (s === s0 || !s.owe || s.res) return s;
    if (s.owe.hand !== s.hand || !alive(s, s.owe.by)) { delete s.owe; return s; }
    if (s.owe.mv === s.mv) return s; /* the Skip Two itself */
    if (seat === s.owe.by && s.turn !== s.owe.by && s.phase === 'play') { const v = s.turn; s.turn = s.owe.by; if (s.last) s.last.owed = v; if (--s.owe.n <= 0) delete s.owe; }
    return s;
  }
  function outCheck(s, seat, d, L) { if (!s.hands[seat].length) { const v = s.turn; if (s.phase === 'stack') { L.drew = draw(s, v, s.stack.n).length; L.victim = v; } else if (s.phase === 'hits') { const r = presses(s, v, s.hits.n); L.drew = r.got; L.victim = v; } s.stack = s.hits = null; return endHand(s, seat, L); } L.ko = s.ko.slice(); lastStanding(s, L); return s; }
  /* out! a draw card played last still counts for the next player */
  function finish(s, seat, d, m, L) {
    const v = nxt(s, seat);
    if (d.k === 'wdc') { L.drew = drawUntil(s, v, s.color).length; L.victim = v; }
    else if (d.k in HITV) { const r = presses(s, d.k === 'waa' ? m.to : v, HITV[d.k]); L.drew = r.got; L.victim = d.k === 'waa' ? m.to : v; }
    else if (d.k === 'wtd2' || (m.flex && (d.k === 'fwtd2' || d.k === 'fw4'))) { L.victim = m.to; L.drew = draw(s, m.to, d.k === 'fw4' ? 4 : 2).length; }
    else if ((d.k === 'fd2' || d.k === 'fwad') && m.flex) { L.drew = 0; for (const o of others(s, seat)) L.drew += draw(s, o, d.k === 'fd2' ? 1 : 2).length; }
    else if (d.k === 'fd2') { L.drew = draw(s, v, 2).length; L.victim = v; }
    else if (d.k in DRAWV && !(VR.flex && m.flex)) { L.drew = draw(s, v, DRAWV[d.k]).length; L.victim = v; }
    L.ko = s.ko.slice();
    return endHand(s, seat, L);
  }

  /* ---------------- computer ---------------- */
  function bestColor(hand, rand) { const n = [0, 0, 0, 0]; for (const id of hand) { const c = card(id).c; if (c < 4) n[c] += 1 + (card(id).k !== 'n' ? .3 : 0); } let b = Math.floor(rand() * 4); for (let c = 0; c < 4; c++) if (n[c] > n[b]) b = c; return b; }
  function ai(s, seat, level, rand = Math.random) {
    use(s);
    /* [chance to catch someone who forgot UNO, chance to remember to say UNO itself, chance to challenge a restricted wild] */
    const P = { easy: [.25, .55, .1], normal: [.6, .72, .2], hard: [.9, .85, .28] }[level] || [.6, .72, .2];
    if (s.uno && s.uno.seat !== seat && s.hands[s.uno.seat].length === 1 && alive(s, seat) && rand() < P[0]) return { t: 'catch' };
    if (s.uno && s.uno.seat === seat) return { t: 'uno' };
    if (s.phase === 'target') return { t: 'target', v: VR.target };
    if (s.phase === 'hand') return { t: 'next' };
    const hand = s.hands[seat];
    if (s.phase === 'color') return { t: 'col', col: bestColor(hand, rand) };
    if (s.phase === 'roul') return { t: 'roul', col: Math.floor(rand() * 4) };
    if (s.phase === 'w4') return { t: rand() < P[2] ? 'chal' : 'take' };
    const callUno = hand.length === 2 && rand() < P[1];
    const opp = others(s, seat), fewest = opp.slice().sort((a, b) => s.hands[a].length - s.hands[b].length)[0];
    const legal = rules.legal(s), plays = legal.filter(x => x.t === 'play');
    const bluff = (id, flex) => !flex && card(id).k in RESTRICT && hasColor(s, seat, s.color);
    const pickBy = (id, flex) => { const d = card(id), m = { t: 'play', c: id, uno: callUno }; if (flex) m.flex = true; if (needsColor(d)) m.col = bestColor(hand.filter(x => x !== id), rand); if (needsTarget(d, flex)) m.to = fewest; return m; };
    if (s.phase === 'stack' || s.phase === 'hits') { /* pass the penalty on with the smallest card that does it, or take it */
      const ok = plays.filter(x => !x.flex); if (!ok.length || (level === 'easy' && rand() < .3)) return { t: 'take' };
      const val = id => (DRAWV[card(id).k] || HITV[card(id).k]); const id = ok.map(x => x.c).sort((a, b) => val(a) - val(b))[0]; return pickBy(id);
    }
    if (s.phase === 'drawn') { const p = plays.find(x => !bluff(x.c, x.flex)); if (p) return pickBy(p.c, p.flex); return { t: 'pass' }; }
    const nextN = s.hands[nxt(s, seat)].length, opts = [];
    const uniq = new Set(); for (const x of plays) { const k = x.c + (x.flex ? 'F' : ''); if (!uniq.has(k) && !bluff(x.c, x.flex)) { uniq.add(k); opts.push([x.c, !!x.flex]); } }
    if (!opts.length) return { t: VR.attack ? 'press' : 'draw' };
    let pick;
    if (level === 'easy') pick = GN.pick(opts, rand);
    else {
      let bv = -1e9;
      for (const [id, flex] of opts) {
        const d = card(id), rest = hand.filter(x => x !== id), hurts = d.k in DRAWV || d.k in HITV || /skip|rev|roul/.test(d.k);
        let v = d.k === 'n' ? 10 + d.v * (level === 'hard' ? .4 : .1) : isWild(d) ? (d.k in DRAWV || d.k in HITV ? 1 : 2) : 8;
        if (VR.all) v = d.k === 'w' ? 6 : 3;
        if (d.c < 4) v += rest.filter(x => card(x).c === (flex ? d.c : d.c)).length * 1.5; /* keep a colour we hold plenty of */
        if (d.k === 'disc') v += rest.filter(x => card(x).c === d.c).length * 4;
        if (nextN <= 2 && hurts) v += 25; /* stop someone about to go out */
        if (flex) v += level === 'hard' ? 3 : 1;
        if (VR.nm && d.k === 'n' && d.v === 7) v += s.hands[fewest].length < rest.length ? 14 : -12;
        if (d.k === 'wswap') v += s.hands[fewest].length < rest.length ? 14 : -20;
        if (level === 'hard' && rest.length <= 2 && isWild(d)) v += 6;
        v += rand() * (level === 'hard' ? .5 : 3);
        if (v > bv) { bv = v; pick = [id, flex]; }
      }
    }
    return pickBy(pick[0], pick[1]);
  }

  /* ---------------- card art (original design: number cards, action symbols, wilds) ---------------- */
  const CW = .62, CH = .92, CT = .014;
  function rr(x, X, Y, W, H, R) { x.beginPath(); x.moveTo(X + R, Y); x.arcTo(X + W, Y, X + W, Y + H, R); x.arcTo(X + W, Y + H, X, Y + H, R); x.arcTo(X, Y + H, X, Y, R); x.arcTo(X, Y, X + W, Y, R); x.closePath(); }
  /* the text printed for each action (everything else is a drawn symbol) */
  const LBL = { d1: '+1', d2: '+2', d4: '+4', d5: '+5', w4: '+4', wd2: '+2', wd2u: '+2', w4u: '+4', wd6: '+6', wd10: '+10', wr4: '+4', wdc: '+?', fd2: '+2', fw4: '+4', fwtd2: '+2', fwad: '+2', hit1: 'HIT', hit2: 'HIT', waa: 'HIT', wroul: '?', disc: 'ALL', wswap: 'SWAP', flip: 'FLIP', wflip: 'FLIP', wtd2: '+2' };
  function glyph(x, d, cx, cy, sz, ink) {
    x.save(); x.translate(cx, cy); x.fillStyle = ink; x.strokeStyle = ink; x.textAlign = 'center'; x.textBaseline = 'middle';
    const font = f => `400 ${f}px "Lilita One", Fredoka, sans-serif`;
    const skipSym = k => { x.lineWidth = sz * .13; x.beginPath(); x.arc(0, 0, sz * .34, 0, 7); x.stroke(); x.beginPath(); x.moveTo(-sz * .24, sz * .24); x.lineTo(sz * .24, -sz * .24); x.stroke(); };
    const revSym = () => { x.lineWidth = sz * .12; x.lineCap = 'round';
      for (const sg of [1, -1]) { x.save(); x.scale(sg, sg); x.beginPath(); x.arc(0, 0, sz * .3, Math.PI * 1.05, Math.PI * 1.85); x.stroke();
        const a = Math.PI * 1.85, px = Math.cos(a) * sz * .3, py = Math.sin(a) * sz * .3;
        x.beginPath(); x.moveTo(px + sz * .14, py - sz * .02); x.lineTo(px - sz * .06, py - sz * .16); x.lineTo(px - sz * .04, py + sz * .12); x.closePath(); x.fill(); x.restore(); } };
    const k = d.k;
    if (k === 'n') { x.font = font(sz); x.fillText(String(d.v), 0, sz * .05); if (d.v === 6 || d.v === 9) { x.fillRect(-sz * .2, sz * .42, sz * .4, sz * .07); } }
    else if (k === 'skip' || k === 'wskip' || k === 'fskip') skipSym();
    else if (k === 'skipall') { x.save(); x.translate(0, -sz * .12); x.scale(.72, .72); skipSym(); x.restore(); x.font = font(sz * .3); x.fillText('ALL', 0, sz * .34); }
    else if (k === 'wskip2') { x.save(); x.translate(-sz * .1, -sz * .08); x.scale(.75, .75); skipSym(); x.restore(); x.save(); x.translate(sz * .12, sz * .1); x.scale(.75, .75); skipSym(); x.restore(); }
    else if (k === 'rev' || k === 'wrev' || k === 'frev') revSym();
    else if (k === 'w') { x.font = font(sz * .5); x.fillText('W', 0, sz * .04); }
    else if (k === 'wr4') { x.save(); x.globalAlpha = .55; x.scale(1.15, 1.15); revSym(); x.restore(); x.font = font(sz * .62); x.fillText('+4', 0, sz * .05); }
    else if (k === 'hit1' || k === 'hit2' || k === 'waa') { x.font = font(sz * .4); x.fillText('HIT', 0, -sz * .18); x.font = font(sz * .62); x.fillText(k === 'hit1' ? '1' : '2', 0, sz * .26); }
    else if (k === 'wtd2' || k === 'fwtd2') { x.lineWidth = sz * .06; x.beginPath(); x.arc(0, 0, sz * .46, 0, 7); x.stroke(); x.font = font(sz * .5); x.fillText('+2', 0, sz * .05); }
    else if (k === 'fwad') { x.font = font(sz * .34); x.fillText('ALL', 0, -sz * .22); x.font = font(sz * .52); x.fillText('+2', 0, sz * .2); }
    else if (LBL[k]) { const txt = LBL[k]; x.font = font(sz * (txt.length >= 4 ? .4 : txt.length === 3 ? .58 : .78)); x.fillText(txt, 0, sz * .05); }
    x.restore();
  }
  function wheel(x, cx, cy, r) { for (let q = 0; q < 4; q++) { x.fillStyle = CC[q]; x.beginPath(); x.moveTo(cx, cy); x.arc(cx, cy, r, -Math.PI / 2 + q * Math.PI / 2, q * Math.PI / 2); x.closePath(); x.fill(); } x.lineWidth = r * .08; x.strokeStyle = '#fff'; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.stroke(); }
  /* a number or symbol with a bold black outline, so it stands out on any colour */
  function inked(x, d, cx, cy, sz, ink, line) {
    const o = line || sz * .07;
    for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; glyph(x, d, cx + Math.cos(a) * o, cy + Math.sin(a) * o, sz, '#111'); }
    glyph(x, d, cx, cy, sz, ink);
  }
  function faceTex(id, side = SIDE) {
    const d = cd(id, side), pal = side ? PAL.dark : PAL.light, dark = VR.flip && side === 1;
    return E.tex.canvas('uno5' + faceKey(id, side), 512, 760, (x) => {
      x.scale(2, 2); const w = 256, h = 380;
      x.fillStyle = dark ? '#16141c' : '#fbfaf6'; rr(x, 0, 0, w, h, 26); x.fill(); /* the Dark side has a black border */
      const base = isWild(d) ? '#18161e' : pal[d.c];
      x.fillStyle = base; rr(x, 14, 14, w - 28, h - 28, 18); x.fill(); /* one solid colour: no shading behind the numbers */
      const cx = w / 2, cy = h / 2, plain = d.k === 'w' || (VR.all && d.k === 'w');
      if (isWild(d)) {
        const wheelAt = (X, Y, r) => { const keep = CC; CC = pal; wheel(x, X, Y, r); CC = keep; };
        wheelAt(cx, cy, 78);
        if (!plain) { x.fillStyle = 'rgba(0,0,0,.55)'; x.beginPath(); x.arc(cx, cy, 52, 0, 7); x.fill(); inked(x, d, cx, cy + 2, 80, '#fff', 4); }
      } else {
        /* the classic tilted white oval, with the number in the card's colour, outlined in black */
        x.save(); x.translate(cx, cy); x.rotate(-.5); x.scale(.72, 1.06); x.fillStyle = dark ? '#16141c' : '#fbfaf6'; x.beginPath(); x.arc(0, 0, 100, 0, 7); x.fill(); x.restore();
        inked(x, d, cx, cy, 120, base, 6);
      }
      /* corner indexes: white with a black outline */
      const ink = '#fff', cdx = d.k === 'w' ? { k: 'w' } : d;
      inked(x, cdx, 50, 60, 72, ink, 4.5); /* big corner numbers: these are what show when cards overlap in your hand */
      x.save(); x.translate(w - 50, h - 60); x.rotate(Math.PI); inked(x, cdx, 0, 0, 72, ink, 4.5); x.restore();
      if (isWild(d)) { const keep = CC; CC = pal; wheel(x, w - 44, 50, 16); x.save(); x.translate(44, h - 50); wheel(x, 0, 0, 16); x.restore(); CC = keep; }
      /* UNO Flex: the Flex side is printed in the top-right corner, in its own colour */
      if (d.fc != null || FLEXW[d.k]) {
        x.save(); x.beginPath(); x.moveTo(w - 118, 14); x.lineTo(w - 14, 14); x.lineTo(w - 14, 118); x.closePath(); x.fillStyle = d.fc != null ? pal[d.fc] : '#fff'; x.fill();
        x.lineWidth = 5; x.strokeStyle = '#111'; x.stroke(); x.restore();
        const fk = { fskip: { k: 'skipall' }, frev: { k: 'frev' }, fd2: { k: 'fwad' } }[d.k] || (d.k === 'fwad' ? { k: 'fwad' } : d.k === 'fw4' || d.k === 'fwtd2' ? { k: 'wtd2' } : d);
        inked(x, fk, w - 46, 48, 40, d.fc != null ? '#fff' : '#18161e', 3);
      }
      if (d.fl) { x.save(); x.translate(cx, h - 44); x.lineWidth = 5; x.strokeStyle = '#fff'; x.beginPath(); x.arc(0, 0, 14, .3, 5.6); x.stroke(); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(14, 2); x.lineTo(22, -10); x.lineTo(6, -10); x.closePath(); x.fill(); x.restore(); } /* the flip symbol */
    }, true);
  }
  function shade(hex, p) { const n = parseInt(hex.slice(1), 16), f = v => Math.max(0, Math.min(255, Math.round(v + v * p / 100 + (p > 0 ? p : 0)))); return '#' + [n >> 16, (n >> 8) & 255, n & 255].map(f).map(v => v.toString(16).padStart(2, '0')).join(''); }
  function backTex() { // your branded back: see BACK at the top of this file
    const key = 'unoBack-' + JSON.stringify(BACK); // a new look gets a new picture
    return E.tex.canvas(key, 512, 760, (x, w, h) => {
      x.fillStyle = BACK.border; rr(x, 0, 0, w, h, 52); x.fill();
      x.fillStyle = BACK.card; rr(x, 30, 30, w - 60, h - 60, 36); x.fill();
      x.save(); x.translate(w / 2, h / 2); x.rotate((BACK.tilt || 0) * Math.PI / 180);
      const rx = 196, ry = 300; /* the oval, with a soft shadow and a thin ring of the border colour */
      x.shadowColor = 'rgba(0,0,0,.55)'; x.shadowBlur = 24; x.fillStyle = BACK.oval; x.beginPath(); x.ellipse(0, 0, rx, ry, 0, 0, 7); x.fill(); x.shadowBlur = 0;
      x.strokeStyle = BACK.border; x.globalAlpha = .9; x.lineWidth = 6; x.beginPath(); x.ellipse(0, 0, rx - 14, ry - 14, 0, 0, 7); x.stroke(); x.globalAlpha = 1;
      /* the name across the oval: as big as fits, gold-style letters with a thick outline */
      const word = String(BACK.name || '').toUpperCase(); let fs = 170;
      const font = n => `400 ${n}px "Lilita One", Fredoka, sans-serif`;
      x.font = font(fs); while (fs > 40 && x.measureText(word).width > rx * 1.95) { fs -= 4; x.font = font(fs); }
      x.textAlign = 'center'; x.textBaseline = 'middle';
      x.lineJoin = 'round'; x.strokeStyle = BACK.outline; x.lineWidth = Math.max(10, fs * .16); x.strokeText(word, 0, 4);
      x.fillStyle = BACK.text; x.fillText(word, 0, 4);
      x.restore();
    }, true);
  }
  let geo = null;
  function G() {
    if (geo) return geo;
    const body = E.roundedBox(CW, CT, CH, .06, .005, 3); body.userData.shared = true;
    const face = new T.PlaneGeometry(CW * .995, CH * .995); face.rotateX(-Math.PI / 2); face.userData.shared = true;
    const back = new T.PlaneGeometry(CW * .995, CH * .995); back.rotateX(Math.PI / 2); back.userData.shared = true;
    return (geo = { body, face, back });
  }
  const matCache = {};
  /* toneMapped off so the printed colours stay deep and the numbers stay crisp */
  const faceMat = (id, side = SIDE) => matCache[faceKey(id, side)] || (matCache[faceKey(id, side)] = new T.MeshBasicMaterial({ map: faceTex(id, side), toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -6 }) /* the printed face always wins over its own card body */);
  let backM = null, edgeM = null;
  /* the back of a card: your branded back, or in UNO Flip the card's other side */
  const backOf = id => VR.flip && id != null ? faceMat(id, 1 - SIDE) : (backM = backM || new T.MeshStandardMaterial({ map: backTex(), roughness: .6, envMapIntensity: .25, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -6 }));
  /* down: lying face down (draw pile, other players' hands); its top then shows the back */
  function cardMesh(id, down = false) {
    const g = new T.Group();
    edgeM = edgeM || E.mat.plastic(0xf6f4ee, { roughness: .4, clearcoat: .3 });
    const b = new T.Mesh(G().body, edgeM); g.add(b);
    const back = new T.Mesh(G().back, id == null ? backOf(null) : down ? faceMat(id) : backOf(id)); back.position.y = -.0008; g.add(back);
    const f = new T.Mesh(G().face, id == null || down ? backOf(id) : faceMat(id)); f.position.y = CT + .0008; g.add(f);
    g.userData.face = f; g.userData.backP = back; g.userData.id = id; g.userData.down = down;
    return g;
  }
  function setFace(g, id, down = false) { g.userData.id = id; g.userData.down = down; g.userData.face.material = id == null || down ? backOf(id) : faceMat(id); g.userData.backP.material = id == null ? backOf(null) : down ? faceMat(id) : backOf(id); }

  /* ---------------- 3D: a felt table, the piles, your fanned hand and everyone else's cards ---------------- */
  const TABLE_Y = .3, HAND_Z = 3.15, HS = 1.7; /* your cards are drawn a bit bigger than the ones on the table */
  const SORT = ['n', 'skip', 'fskip', 'skipall', 'rev', 'frev', 'd1', 'd2', 'fd2', 'd4', 'd5', 'disc', 'hit1', 'hit2', 'flip', 'w', 'wflip', 'wrev', 'wskip', 'wskip2', 'wswap', 'wtd2', 'fwtd2', 'fwad', 'wd2', 'wd2u', 'wdc', 'w4', 'w4u', 'fw4', 'wr4', 'wd6', 'wd10', 'wroul', 'waa'];
  const colName = (t, c) => (VR.flip && SIDE ? t('unoColorsDark') : t('unoColors'))[c];
  class View extends GN.BaseView {
    get vid() { return 'uno'; }
    build() {
      use({ v: this.vid });
      const st = this.stage = new E.Stage({ elev: 58, size: [6.0, 1.3, 6.4], target: [0, .3, .45], margin: .02, maxZoom: 3, shadowSize: 6, key: 2.2, keyPos: [-3, 10, 5] });
      const rim = new T.Mesh(E.ring(0, 4.2, .3, .08, 96), E.mat.wood(E.tex.wood('unot', '#5a2c18', '#2a120a', '#7a4428', 55), 0xffffff, { roughness: .3, clearcoat: 1 })); st.add(rim, { cast: false });
      const feltCol = { unoflip: ['#3a2a6e', '#1a1238', '#5a46a0'], unonm: ['#5c1622', '#2c070c', '#8a2636'], unowild: ['#14506e', '#072a3d', '#2a7aa0'], unoattack: ['#6e3a10', '#371a05', '#a05a1e'], unoflex: ['#1d4f63', '#0a2733', '#2f7f99'] }[this.vid] || ['#1f6e4a', '#0d3d28', '#3a9a6c'];
      const felt = new T.Mesh(new T.CircleGeometry(3.92, 96), new T.MeshStandardMaterial({ map: E.tex.speckle('unofelt' + this.vid, feltCol[0], feltCol[1], feltCol[2], 5), roughness: .95 })); felt.rotation.x = -Math.PI / 2; felt.position.y = TABLE_Y + .012; felt.material.polygonOffset = true; felt.material.polygonOffsetFactor = -1; felt.material.polygonOffsetUnits = -2; felt.receiveShadow = true; st.root.add(felt);
      st.root.add(GN.softRect(10, 10, .7));
      /* the colour in play glows round the discard pile; arrows show the direction of play */
      this.colorRing = new T.Mesh(new T.RingGeometry(.72, .86, 64), new T.MeshBasicMaterial({ color: E.col(CHEX[0]), transparent: true, opacity: .85, toneMapped: false, depthWrite: false })); this.colorRing.rotation.x = -Math.PI / 2; this.colorRing.position.set(.55, TABLE_Y + .022, -.25); st.root.add(this.colorRing);
      this.dirG = new T.Group(); this.dirG.position.set(0, TABLE_Y + .02, -.25); st.root.add(this.dirG);
      const arrM = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .16, depthWrite: false, toneMapped: false });
      for (let i = 0; i < 3; i++) { const a = new T.Mesh(new T.RingGeometry(1.55, 1.68, 40, 1, i * Math.PI * 2 / 3 + .25, Math.PI * 2 / 3 - .7), arrM); a.rotation.x = -Math.PI / 2; this.dirG.add(a); const tip = new T.Mesh(new T.CircleGeometry(.16, 3), arrM); tip.rotation.x = -Math.PI / 2; const ang = i * Math.PI * 2 / 3 + .25 + Math.PI * 2 / 3 - .7; tip.position.set(Math.cos(ang) * 1.615, 0, -Math.sin(ang) * 1.615); tip.rotation.z = ang + Math.PI / 2; tip.userData.ang = ang; this.dirG.add(tip); }
      this.deckG = new T.Group(); this.deckG.position.set(-.6, TABLE_Y, -.25); st.root.add(this.deckG);
      this.discG = new T.Group(); this.discG.position.set(.55, TABLE_Y, -.25); st.root.add(this.discG);
      if (VR.attack) this.buildLauncher();
      this.handG = new T.Group(); st.root.add(this.handG);
      this.oppG = new T.Group(); st.root.add(this.oppG);
      this.mine = new Map(); this.opp = []; this.hi = -1; this.cursorOn = false; this.pend = null;
      st.onUpdate(() => {
        const { W, H } = E.size(), key = W + 'x' + H + ':' + E.inset.top + ':' + E.inset.bottom; /* the screen turned or resized: fit the hand again */
        if (this.state && this.sizeKey !== key) { if (this.sizeKey) this.layoutHand(true); this.sizeKey = key; }
        if (this.state) this.dirG.rotation.y += (this.state.dir > 0 ? -1 : 1) * .0025;
        this.colorRing.material.opacity = VR.all ? 0 : .7 + Math.sin(E.time * .005) * .15;
        if (this.launcher) this.launcher.userData.glow.material.opacity = .45 + Math.sin(E.time * .006) * .25;
      });
      return st;
    }
    /* UNO Attack: the card launcher holds the draw pile; its big button shoots out a random number of cards */
    buildLauncher() {
      const g = this.launcher = new T.Group(); g.position.set(-.75, TABLE_Y, -.25);
      const red = E.mat.plastic(0xd8262f, { roughness: .35, clearcoat: .8 }), white = E.mat.plastic(0xf2f2f2, { roughness: .4, clearcoat: .6 }), dark = E.mat.plastic(0x1b1b22, { roughness: .5 });
      const base = new T.Mesh(new T.CylinderGeometry(.62, .7, .22, 48), red); base.position.y = .11; g.add(base);
      const ring = new T.Mesh(new T.TorusGeometry(.6, .04, 12, 48), white); ring.rotation.x = Math.PI / 2; ring.position.y = .23; g.add(ring);
      const dome = new T.Mesh(new T.SphereGeometry(.56, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), new T.MeshPhysicalMaterial({ color: 0xffffff, transmission: .6, transparent: true, opacity: .45, roughness: .1, thickness: .2 })); dome.position.y = .23; dome.scale.y = .55; g.add(dome);
      const slot = new T.Mesh(new T.BoxGeometry(.5, .07, .12), dark); slot.position.set(0, .14, .66); g.add(slot);
      const btn = new T.Mesh(new T.CylinderGeometry(.17, .19, .12, 32), E.mat.plastic(0xffc21a, { roughness: .3, clearcoat: 1 })); btn.position.y = .47; g.add(btn); g.userData.btn = btn;
      const glow = new T.Mesh(new T.RingGeometry(.2, .3, 40), new T.MeshBasicMaterial({ color: 0xffd24a, transparent: true, opacity: .5, depthWrite: false, toneMapped: false })); glow.rotation.x = -Math.PI / 2; glow.position.y = .535; g.add(glow); g.userData.glow = glow;
      E.markShadows(g, {}); this.stage.root.add(g);
      this.deckG.visible = false;
    }
    async pressLook(times, got, seat) {
      const b = this.launcher.userData.btn;
      for (let i = 0; i < times; i++) { this.ctx.sfx('tick'); await E.tween(b.position, { y: .41 }, { dur: 90 }); await E.tween(b.position, { y: .47 }, { dur: 140, ease: 'outBack' }); await E.wait(120); }
      if (got) { this.ctx.sfx('slide'); GN.hop(this.launcher, 0, .15); }
    }
    me() { const m = this.ctx.mySeat(); return m == null ? 0 : m; }
    /* where each other player sits round the far side of the table, in turn order from your left */
    oppPos(seat) {
      const s = this.state, me = this.me(), k = ((seat - me) % s.n + s.n) % s.n, m = s.n - 1;
      const a = m === 1 ? Math.PI / 2 : Math.PI * (.93 - .86 * (k - 1) / (m - 1));
      return { x: Math.cos(a) * 2.85, z: -Math.sin(a) * 2.6 - .1, a };
    }
    deckLook() { /* a little stack that shrinks as cards are drawn; in UNO Flip you see the other side of the cards on top */
      const s = this.state, n = Math.max(1, Math.min(14, Math.ceil(s.deck.length / 8)));
      while (this.deckG.children.length > n) this.deckG.remove(this.deckG.children[this.deckG.children.length - 1]);
      while (this.deckG.children.length < n) { const c = cardMesh(null, true), i = this.deckG.children.length; c.position.set(0, .01 + i * .018, 0); c.rotation.y = (i % 3 - 1) * .02; E.markShadows(c, {}); this.deckG.add(c); }
      this.deckG.children.forEach((c, i) => setFace(c, VR.flip ? s.deck[Math.max(0, s.deck.length - n + i)] : null, true));
      this.deckG.visible = s.deck.length > 0 && !VR.attack;
    }
    discLook() {
      const s = this.state, show = s.disc.slice(-5);
      this.discG.clear();
      show.forEach((id, i) => { const c = cardMesh(id), r = ((id * 37 + s.disc.length - show.length + i) % 13 - 6) * .045; c.position.set(Math.sin(id) * .04, .01 + i * .016, Math.cos(id) * .04); c.rotation.y = r; E.markShadows(c, {}); this.discG.add(c); });
      this.colorRing.material.color.copy(E.col(CHEX[s.color]));
    }
    handOrder() { const h = this.state.hands[this.me()] || []; return h.slice().sort((a, b) => { const A = card(a), B = card(b); return A.c - B.c || SORT.indexOf(A.k) - SORT.indexOf(B.k) || (A.v || 0) - (B.v || 0) || a - b; }); }
    /* how wide the table looks at your hand, in the fitted (not zoomed) view: the hand is laid out to fit inside it */
    handWidth() {
      const st = this.stage, v = st.view, g = st.goal || st.computeCam(), { W, H } = E.size(), availH = Math.max(40, H - E.inset.top - E.inset.bottom);
      const el = v.elev * Math.PI / 180, az = v.azim * Math.PI / 180, dir = new T.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
      const cam = g.tgt.clone().sub(v.pan || new T.Vector3()).addScaledVector(dir, g.fitDist), p = new T.Vector3(0, TABLE_Y + .62, HAND_Z);
      const depth = p.sub(cam).dot(dir.clone().negate()), fov = (st.camera.userData.fov0 || st.camera.fov) * Math.PI / 360;
      return Math.min(7.2, 2 * depth * Math.tan(fov) * (W / availH) * .9); /* a little room at both edges */
    }
    handSlots() {
      const ids = this.handOrder(), n = ids.length, width = this.handWidth(), cw = CW * HS;
      /* one row while each card still shows its corner number; otherwise two (or three) rows */
      let rows = 1; while (rows < 3 && Math.ceil(n / rows) > 1 && (width - cw) / (Math.ceil(n / rows) - 1) < cw * .4) rows++;
      const per = Math.ceil(n / rows), sp = Math.min(cw * .9, per > 1 ? (width - cw) / (per - 1) : 0);
      return ids.map((id, i) => { const r = Math.floor(i / per), j = i - r * per, cnt = Math.min(per, n - r * per), x = (j - (cnt - 1) / 2) * sp; return { id, x, z: HAND_Z - r * .75, y: TABLE_Y + .62 + r * .5 + j * .004, rz: -x * .025 }; });
    }
    layoutHand(anim = true, fromDeck = []) {
      const slots = this.handSlots(), keep = new Set(slots.map(s => s.id)), can = this.canPlay();
      for (const [id, g] of this.mine) if (!keep.has(id)) { this.handG.remove(g); this.mine.delete(id); }
      const src = this.launcher ? this.launcher.position : this.deckG.position;
      slots.forEach((sl, i) => {
        let g = this.mine.get(sl.id), isNew = false;
        if (!g) { g = cardMesh(sl.id); g.scale.setScalar(HS); E.markShadows(g, {}); this.handG.add(g); this.mine.set(sl.id, g); isNew = true; if (anim) { g.position.copy(src).setY(TABLE_Y + .3); g.rotation.set(0, 0, Math.PI); } } /* a new card leaves the deck face down and turns over on its way to your hand */
        const lift = (this.hints() && can.has(sl.id) ? .26 : 0) + (i === this.hi ? .16 : 0); /* playable cards stand clearly higher */
        /* cards stand tilted towards you: lift along the card's own face (never back into the card behind it),
           and each card sits a hair in front of the one to its left, so neighbours never cut into each other */
        const UP = [.813, -.582], NRM = [.582, .813], step = i * .022;
        const to = { x: sl.x, y: sl.y + lift * UP[0] + step * NRM[0], z: sl.z + lift * UP[1] + step * NRM[1] };
        g.renderOrder = i; g.traverse(m => { m.renderOrder = 20 + i; });
        const tilt = .95; /* stand the cards up towards you */
        setFace(g, sl.id); g.userData.face.visible = true; g.children[0].visible = true;
        if (anim) { const d = isNew ? 80 * Math.max(0, fromDeck.indexOf(sl.id)) : 0;
          if (isNew && d > 0) { g.visible = false; E.wait(d).then(() => { if (this.mine.get(sl.id) === g) g.visible = true; }); } /* out of sight until its turn to leave the deck */
          E.tween(g.position, to, { dur: isNew ? 460 : 240, delay: Math.max(0, d), ease: 'outCubic' }); E.tween(g.rotation, { x: tilt, y: sl.rz, z: 0 }, { dur: isNew ? 460 : 240, delay: Math.max(0, d), ease: 'outCubic' }); }
        else { E.stopTweens(g.position); E.stopTweens(g.rotation); g.position.set(to.x, to.y, to.z); g.rotation.set(tilt, sl.rz, 0); } /* the fan turns each card flat in its own plane (a roll would tip its edges through the next card) */
      });
    }
    hints() { return !GN.hintsOn || GN.hintsOn('uno'); } /* the player can switch off the raised playable cards */
    canDim() { const s = this.state; return this.hints() && s && !s.res && s.turn === this.me() && /play|drawn|stack|hits/.test(s.phase); }
    ways(id) { const s = this.state, w = []; if (s.phase === 'drawn' && id !== s.drawn) return w; if (playable(s, id)) w.push(false); if (VR.flex && (s.phase === 'play' || s.phase === 'drawn') && playable(s, id, true)) w.push(true); return w; }
    canPlay() {
      const s = this.state, out = new Set(); if (this.my == null || !s || s.res) return out;
      if (/play|drawn|stack|hits/.test(s.phase)) for (const id of s.hands[this.my]) if (this.ways(id).length) out.add(id);
      return out;
    }
    layoutOpps() {
      const s = this.state, me = this.me();
      if (this.opp.length !== s.n) { this.oppG.clear(); this.opp = []; for (let seat = 0; seat < s.n; seat++) { const g = new T.Group(); this.oppG.add(g); this.opp.push({ g, cards: [], label: null }); } }
      for (let seat = 0; seat < s.n; seat++) {
        const o = this.opp[seat]; o.g.visible = seat !== me; if (seat === me) continue;
        const p = this.oppPos(seat), cnt = s.hands[seat].length, show = Math.min(cnt, 12), sc = s.n > 6 ? .62 : .8;
        o.g.position.set(p.x, TABLE_Y + .02, p.z); o.g.rotation.y = p.a - Math.PI / 2;
        while (o.cards.length > show) o.g.remove(o.cards.pop());
        while (o.cards.length < show) { const c = cardMesh(null, true); c.scale.setScalar(sc); E.markShadows(c, {}); o.g.add(c); o.cards.push(c); }
        o.cards.forEach((c, i) => { c.scale.setScalar(sc); setFace(c, VR.flip ? s.hands[seat][i] : null, true); const x = (i - (show - 1) / 2) * .13 * sc / .8; c.position.set(x, .01 + i * .01, Math.abs(x) * .18); c.rotation.set(0, -x * .5, 0); });
        const nmS = this.ctx.name(seat) || 'P' + (seat + 1), tag = !alive(s, seat) ? 'OUT' : VR.flex ? (s.pow[seat] ? '⚡' : '·') : '';
        const key = cnt + nmS + tag;
        if (!o.label || o.label.userData.txt !== key) { if (o.label) o.g.remove(o.label); o.label = this.label(nmS, alive(s, seat) ? cnt : 'OUT', SEAT[seat % SEAT.length], VR.flex ? s.pow[seat] : null); o.label.position.set(0, .75, .7); o.g.add(o.label); o.label.userData.txt = key; }
      }
    }
    label(name, n, col, pow) {
      const tex = E.tex.canvas('unolab' + name + n + col + pow + Math.random(), 340, 96, (x, w, h) => {
        x.fillStyle = 'rgba(14,10,30,.78)'; rr(x, 4, 8, w - 8, h - 16, 36); x.fill();
        x.fillStyle = col; x.beginPath(); x.arc(42, h / 2, 16, 0, 7); x.fill();
        x.fillStyle = '#fff'; x.font = '600 30px Fredoka, sans-serif'; x.textBaseline = 'middle'; x.fillText(name.length > 11 ? name.slice(0, 10) + '…' : name, 68, h / 2 + 1);
        x.font = '400 34px "Lilita One", Fredoka, sans-serif'; x.textAlign = 'right'; x.fillStyle = n === 1 ? '#ffd45c' : n === 'OUT' ? '#ff6b6b' : '#fff'; x.fillText(String(n), w - 22, h / 2 + 2);
        if (pow != null) { x.fillStyle = pow ? '#3ddc6a' : '#e04848'; x.beginPath(); x.arc(w - 86, h / 2, 13, 0, 7); x.fill(); } /* UNO Flex: Power Card on (green) or off (red) */
      }, true);
      const sp = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false })); sp.scale.set(2.1, .6, 1); sp.renderOrder = 40; return sp;
    }
    seatSpot(seat) { if (seat === this.me()) return new T.Vector3(0, TABLE_Y + .65, HAND_Z); const p = this.oppPos(seat); return new T.Vector3(p.x, TABLE_Y + .3, p.z); }
    async flyToDiscard(id, seat) {
      const from = seat === this.me() && this.mine.get(id) ? this.mine.get(id).position.clone() : this.seatSpot(seat);
      if (this.mine.get(id)) { this.handG.remove(this.mine.get(id)); this.mine.delete(id); }
      const c = cardMesh(id); E.markShadows(c, {}); c.position.copy(from); if (seat === this.me()) { c.scale.setScalar(HS); E.tween(c.scale, { x: 1, y: 1, z: 1 }, { dur: 380, ease: 'outCubic' }); } c.rotation.set(seat === this.me() ? .95 : 0, 0, seat === this.me() ? 0 : Math.PI); this.stage.root.add(c);
      const to = this.discG.position.clone().setY(TABLE_Y + .1 + Math.min(5, this.state.disc.length) * .016);
      const o = { t: 0 }, a = from.clone(), rx = c.rotation.x, rz = c.rotation.z, ry = ((id * 37) % 13 - 6) * .045;
      this.ctx.sfx('slide');
      await E.tween(o, { t: 1 }, { dur: 380, ease: 'outCubic', onUpdate: () => { c.position.lerpVectors(a, to, o.t); c.position.y += Math.sin(o.t * Math.PI) * .7; c.rotation.set(rx * (1 - o.t), ry * o.t, rz * (1 - o.t)); } });
      this.stage.root.remove(c); this.ctx.sfx('clack');
    }
    /* cards flying from the deck (or the launcher) to another player, face down */
    async flyDraws(seat, k, ids = []) {
      if (seat === this.me() && !this.ctx.spectator()) return; /* your own new cards fly straight into your hand instead */
      const src = this.launcher ? this.launcher.position : this.deckG.position;
      for (let i = 0; i < Math.min(k, 12); i++) {
        const c = cardMesh(ids[i] ?? null, true); c.position.copy(src).setY(TABLE_Y + .3); this.stage.root.add(c);
        const to = this.seatSpot(seat), a = c.position.clone(), o = { t: 0 };
        this.ctx.sfx('tick');
        E.tween(o, { t: 1 }, { dur: 320, ease: 'inOutCubic', onUpdate: () => { c.position.lerpVectors(a, to, o.t); c.position.y += Math.sin(o.t * Math.PI) * (this.launcher ? 1.1 : .5); } }).then(() => this.stage.root.remove(c));
        await E.wait(k > 6 ? 50 : 90);
      }
      await E.wait(260);
    }
    /* UNO Flip: every card in your hand turns over */
    async flipLook() {
      this.ctx.sfx('slide');
      for (const g of this.mine.values()) { const y = g.rotation.y; E.tween(g.rotation, { y: y + Math.PI * 2 }, { dur: 620, ease: 'inOutCubic' }); }
      await E.wait(300); for (const [id, g] of this.mine) setFace(g, id); await E.wait(340);
    }
    async sync(state, ev) {
      use(state);
      const prev = this.state, fresh = !prev || !ev; this.state = state;
      const t = this.ctx.t, L = state.last, me = this.me(), nm = i => this.ctx.name(i);
      if (fresh) {
        this.deckLook(); this.discLook(); this.layoutOpps(); this.layoutHand(false);
        if (L && L.t === 'start' && !ev && prev == null && state.mv === 0) this.startNote(state);
      } else if (L) {
        const before = new Set(prev.hands[me]), got = state.hands[me].filter(id => !before.has(id));
        const drewIds = who => state.hands[who] ? state.hands[who].slice(-(L.drew || 0)) : [];
        if (L.owed != null) setTimeout(() => this.ctx && this.ctx.toast(t('unoOwed', nm(L.owed), nm(L.seat)), 1800), 900); /* the second turn lost to a Wild Skip Two */
        if (L.t === 'start') { /* a new hand: gather the old cards and deal again */
          this.hideBoard(); this.ctx.sfx('slide');
          for (const g of this.mine.values()) this.handG.remove(g); this.mine.clear();
          this.deckLook(); this.discLook(); this.layoutOpps(); this.layoutHand(true, this.handOrder());
          this.ctx.toast(L.target ? (L.target === 1 ? t('unoOneHandGo') : t('unoPlayTo', L.target)) : t('unoHandN', state.hand), 1800); this.startNote(state);
        } else if (L.t === 'play') {
          const swapped = L.swap != null || L.pass0;
          await this.flyToDiscard(L.c, L.seat);
          if (L.flip != null) { this.ctx.toast(t(L.flip ? 'unoFlipDark' : 'unoFlipLight'), 1800); this.deckLook(); this.discLook(); this.layoutOpps(); await this.flipLook(); }
          if (swapped) { for (const g of this.mine.values()) this.handG.remove(g); this.mine.clear(); }
          this.discLook(); this.layoutOpps(); this.layoutHand(true, swapped ? this.handOrder() : got); /* cards you were made to draw fly in from the deck */
          const d = cd(L.c, L.side);
          if (isWild(d) && !VR.all && L.flip == null) this.ctx.toast(t('unoColorIs', colName(t, L.col)), 1400);
          if (L.uno) { this.ctx.toast(t('unoSays', nm(L.seat)), 1500); this.ctx.sfx('claim'); }
          if (L.disc) this.ctx.toast(t('unoDiscAll', nm(L.seat), L.disc), 1600);
          if (L.swap != null) { this.ctx.toast(t('unoSwapped', nm(L.seat), nm(L.swap)), 2000); this.ctx.sfx('claim'); }
          if (L.pass0) { this.ctx.toast(t('unoPassed'), 2000); this.ctx.sfx('claim'); }
          if (L.all && !L.drew) this.ctx.toast(t('unoAgain', nm(L.seat)), 1500);
          else if (L.victim2 != null) this.ctx.toast(t('unoSkipped2', nm(L.victim), nm(L.victim2)), 1600);
          else if (d.k === 'wskip2' && L.victim != null) this.ctx.toast(t('unoSkipTwice', nm(L.victim)), 1800);
          else if (/skip|rev/.test(d.k) && L.victim != null && state.turn === L.seat) this.ctx.toast(t('unoAgain', nm(L.seat)), 1400);
          else if (/skip/.test(d.k) && L.victim != null) this.ctx.toast(t('unoSkipped', nm(L.victim)), 1400); /* nobody is skipped when that card ends the hand */
          else if (/rev/.test(d.k)) this.ctx.toast(t('unoReversed'), 1200);
          if (L.stack) this.ctx.toast(t('unoStackQ', nm(L.victim), L.stack), 1800);
          if (L.hits && L.drew == null) this.ctx.toast(t('unoHitsQ', nm(L.victim), L.hits), 1800);
          if (state.phase === 'roul' && L.victim != null) this.ctx.toast(t('unoRoulQ', nm(L.victim)), 1800);
          if (L.pow && VR.flex && (L.flex || cd(L.c, L.side).fl || cd(L.c, L.side).k === 'wflip')) this.ctx.toast(L.flex ? t('unoFlexed', nm(L.seat)) : t('unoPowFlip'), 1400);
          if (L.drew) {
            if (L.all) { this.ctx.toast(t('unoAllDraw'), 1500); for (const o of others(state, L.seat)) this.flyDraws(o, 2); await E.wait(500); }
            else { this.ctx.toast(t('unoDraws', nm(L.victim), L.drew), 1500); if (this.launcher && L.c != null && cd(L.c, L.side).k in HITV) await this.pressLook(1, L.drew); await this.flyDraws(L.victim, L.drew, drewIds(L.victim)); }
          }
          if (state.phase === 'w4' && state.turn === me) this.ctx.sfx('nope');
        } else if (/draw|take|catch|chal|press|roul/.test(L.t)) {
          const who = L.t === 'catch' ? L.who : L.t === 'chal' ? (L.won ? L.by : L.seat) : L.seat;
          if (L.t === 'catch') { this.ctx.toast(t('unoCaught', nm(L.seat), nm(L.who)), 2000); this.ctx.sfx('capture'); }
          if (L.t === 'chal') { this.ctx.toast(t(L.won ? 'unoChalWon' : 'unoChalLost', nm(L.seat), nm(L.by)), 2600); this.ctx.sfx(L.won ? 'claim' : 'lose'); }
          if (L.t === 'roul') this.ctx.toast(t('unoRoulGot', nm(L.seat), colName(t, L.col), L.drew), 2200);
          if (L.t === 'take' && L.stack) this.ctx.toast(t('unoDraws', nm(L.seat), L.drew), 1600);
          if (L.pressed != null && this.launcher) { await this.pressLook(L.pressed, L.drew, who); this.ctx.toast(L.drew ? t('unoLaunched', nm(who), L.drew) : t('unoPhew', nm(who)), 1500); }
          if (L.drew) await this.flyDraws(who, L.drew, drewIds(who));
          this.deckLook(); this.discLook(); this.layoutOpps(); this.layoutHand(true, got);
          if (L.t === 'draw' && L.seat !== me) this.ctx.toast(t('unoDrew', nm(L.seat)), 900);
        } else {
          if (L.t === 'uno' && L.ok) { this.ctx.toast(t('unoSays', nm(L.seat)), 1500); this.ctx.sfx('claim'); }
          if (L.t === 'col') this.ctx.toast(t('unoColorIs', colName(t, L.col)), 1400);
          this.discLook(); this.layoutOpps(); this.layoutHand(true);
        }
        if (L.ko && L.ko.length) { for (const k of L.ko) this.ctx.toast(t('unoKnocked', nm(k)), 2400); this.ctx.sfx('lose'); this.layoutOpps(); this.layoutHand(true); }
        if (state.reshuf !== prev.reshuf) this.ctx.toast(t('unoReshuffle'), 1400);
        this.deckLook();
      }
      if (state.phase === 'target') this.showTarget(state); else if (state.round && (state.phase === 'hand' || state.res)) this.showBoard(state); else this.hideBoard();
      if (state.uno && state.uno.seat !== me && this.ctx.mySeat() != null && !this.ctx.spectator()) this.ctx.event && this.ctx.event('canCatch');
      this.syncHud();
    }
    /* the scoreboard between hands: what each player was left holding, and the running totals */
    showBoard(s) {
      use(s); const t = this.ctx.t, r = s.round, me = this.ctx.mySeat(); this.boardBox();
      const order = [...Array(s.n).keys()].sort((a, b) => s.score[b] - s.score[a]);
      const rows = order.map(i => `<tr class="${i === r.seat ? 'won' : ''}"><td><i style="background:${SEAT[i % SEAT.length]}"></i>${esc(this.ctx.name(i) || 'P' + (i + 1))}</td><td>${i === r.seat ? '+' + r.pts : !alive(s, i) ? '<span>OUT</span>' : r.left[i] ? '<span>' + t('unoLeft', r.left[i]) + '</span>' : '0'}</td><td><b>${s.score[i]}</b></td></tr>`).join('');
      const over = !!s.res, mine = !over && this.my != null && s.turn === me;
      const ko = VR.nm && s.out.some(Boolean) ? `<p class="uno-b-note">${t('unoKoBonus', s.out.filter(Boolean).length * 250)}</p>` : '';
      const foot = over ? `<p class="uno-b-note">${s.target === 1 ? t('unoOneHandWon', esc(this.ctx.name(r.seat))) : t('unoGameWon', esc(this.ctx.name(r.seat)), s.target)}</p>` : mine ? `<button class="ta go big" data-act="next">${t('unoNextHand')}</button>` : `<p class="uno-b-note">${t('unoNextBy', esc(this.ctx.name(s.turn)))}</p>`;
      this.boardEl.innerHTML = `<div class="uno-b-in"><h3>${t('unoHandOver', r.hand, esc(this.ctx.name(r.seat)))}</h3><p class="uno-b-sub">${s.target === 1 ? t('unoOneHand') : t('unoTo', s.target)}</p>${ko}<table><tr><th></th><th>${t('unoThisHand')}</th><th>${t('unoTotal')}</th></tr>${rows}</table>${foot}</div>`;
      this.boardEl.hidden = false; requestAnimationFrame(() => this.boardEl && this.boardEl.classList.add('show'));
      if (!this.boardShown) { this.boardShown = true; this.ctx.sfx(r.seat === me ? 'win' : 'claim'); }
    }
    /* the host picks the winning score before the first deal */
    boardBox() {
      if (!this.boardEl) { const host = this.ctx.hud && this.ctx.hud.parentElement || document.body; this.boardEl = document.createElement('div'); this.boardEl.className = 'uno-board'; host.appendChild(this.boardEl);
        this.boardEl.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || this.my == null) return; if (b.dataset.act === 'next') this.ctx.onMove({ t: 'next' }); if (b.dataset.act === 'target') { this.ctx.event && this.ctx.event('target'); this.ctx.onMove({ t: 'target', v: +b.dataset.v }); } }); }
      return this.boardEl;
    }
    showTarget(s) {
      use(s); const t = this.ctx.t, el = this.boardBox(), mine = this.my != null && s.turn === this.ctx.mySeat();
      const btns = VR.targets.map((v, i) => `<button class="ta ${v === VR.target ? 'go' : ''} ${this.cursorOn && this.hi === i ? 'on' : ''}" data-act="target" data-v="${v}">${v === 1 ? t('unoOneHandB') : v}${v === VR.target ? ' ★' : ''}</button>`).join('');
      el.innerHTML = `<div class="uno-b-in"><h3>${t('unoPlayToQ')}</h3><p class="uno-b-sub">${t(VR.nm ? 'unoTargetSubNm' : 'unoTargetSub')}</p>${mine ? `<div class="uno-targets">${btns}</div><p class="uno-b-note">${t(VR.nm ? 'unoOfficialNm' : 'unoOfficial')}</p>` : `<p class="uno-b-note">${t('unoChoosing', esc(this.ctx.name(s.turn)))}</p>`}</div>`;
      el.hidden = false; requestAnimationFrame(() => this.boardEl && this.boardEl.classList.add('show'));
    }
    hideBoard() { this.boardShown = false; if (this.boardEl) { this.boardEl.classList.remove('show'); this.boardEl.hidden = true; } }
    dispose() { if (this.boardEl) { this.boardEl.remove(); this.boardEl = null; } if (super.dispose) super.dispose(); }
    startNote(s) {
      const L = s.last, t = this.ctx.t, nm = i => this.ctx.name(i);
      if (L.drew != null && L.victim != null && L.pressed == null) this.ctx.toast(t('unoStartDraw', nm(L.victim), L.drew), 2200);
      else if (L.pressed != null) this.ctx.toast(L.drew ? t('unoLaunched', nm(L.victim), L.drew) : t('unoPhew', nm(L.victim)), 2200);
      else if (/skip/.test(L.k) && L.victim != null) this.ctx.toast(t('unoSkipped', nm(L.victim)), 2000);
      else if (/rev/.test(L.k)) this.ctx.toast(t('unoReversed'), 1800);
    }
    setTurn(seat) { this.my = seat; this.hi = -1; this.cursorOn = false; this.pend = null; if (this.state) { use(this.state); this.layoutHand(true); const st = this.state; if (st.phase === 'target') this.showTarget(st); else if (st.round && st.phase === 'hand') this.showBoard(st); } this.syncHud(); }
    /* a player who reaches one card gets 2 silent seconds to call UNO before anyone can catch them */
    catchOpen() {
      const s = this.state; if (!s || !s.uno || s.uno.seat === this.ctx.mySeat()) return false;
      const key = s.uno.seat + ':' + s.uno.mv;
      if (this.unoKey !== key) { this.unoKey = key; this.unoAt = performance.now(); clearTimeout(this.unoT); this.unoT = setTimeout(() => { if (this.state === s) this.syncHud(); }, 2050); }
      return performance.now() - this.unoAt >= 2000;
    }
    colorButtons(act) { const t = this.ctx.t; return `<div class="uno-cols">${[0, 1, 2, 3].map(c => `<button class="uno-col ${this.cursorOn && this.hi === c ? 'on' : ''}" data-act="${act}" data-v="${c}" style="--pc:${CC[c]}" aria-label="${colName(t, c)}"></button>`).join('')}</div>`; }
    /* the bottom bar: Draw / Keep / colours / players / Challenge / Take, plus UNO! and Catch! at any moment */
    syncHud() {
      if (!this.ctx.hud) return;
      if (!this.hudEl) {
        this.hudEl = document.createElement('div'); this.hudEl.className = 'picker uno'; this.ctx.hud.appendChild(this.hudEl);
        this.hudEl.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.disabled) return; this.act(b.dataset.act, b.dataset.v); });
      }
      const s = this.state, t = this.ctx.t, me = this.ctx.mySeat(), spec = this.ctx.spectator();
      if (!s || s.res || s.phase === 'hand' || s.phase === 'target' || spec || me == null) { this.hudEl.hidden = true; this.ctx.refreshHud && this.ctx.refreshHud(); return; }
      use(s);
      const parts = [], mine = this.my != null, P = this.pend;
      if (s.uno && s.uno.seat === me) parts.push(`<button class="ta go big uno-call" data-act="uno">${t('unoCall')}</button>`);
      if (s.uno && s.uno.seat !== me && s.hands[s.uno.seat].length === 1 && this.catchOpen()) parts.push(`<button class="ta go big uno-catch" data-act="catch">${t('unoCatch', esc(this.ctx.name(s.uno.seat)))}</button>`);
      if (mine) {
        const cancel = `<div class="tray-act"><button class="ta" data-act="cancel">${t('cancel')}</button></div>`;
        if (P && P.stage === 'flex') parts.push(`<p class="hud-note">${t('unoFlexQ')}</p><div class="tray-act"><button class="ta" data-act="way" data-v="0">${t('unoPlayNormal')}</button><button class="ta go" data-act="way" data-v="1">⚡ ${t('unoFlexIt')}</button><button class="ta" data-act="cancel">${t('cancel')}</button></div>`);
        else if ((P && P.stage === 'col') || s.phase === 'color') parts.push(`<p class="hud-note">${t('unoPickColor')}</p>${this.colorButtons('col')}${s.phase === 'color' ? '' : cancel}`);
        else if (P && P.stage === 'to') parts.push(`<p class="hud-note">${t(cd(P.id).k === 'n' || cd(P.id).k === 'wswap' ? 'unoSwapQ' : 'unoAimQ')}</p><div class="tray-act">${others(s, this.my).map((o, i) => `<button class="ta ${this.cursorOn && this.hi === i ? 'on' : ''}" data-act="to" data-v="${o}">${esc(this.ctx.name(o))} · ${s.hands[o].length}</button>`).join('')}</div>${cancel}`);
        else if (s.phase === 'roul') parts.push(`<p class="hud-note">${t('unoRoulPick')}</p>${this.colorButtons('roul')}`);
        else if (s.phase === 'w4') parts.push(`<p class="hud-note">${t('unoWxQ', esc(this.ctx.name(s.w4.by)), t('unoKind')[s.w4.k])}</p><div class="tray-act"><button class="ta" data-act="chal">${t('unoChallenge')}</button><button class="ta go" data-act="take">${s.w4.k === 'wdc' ? t('unoTakeColor') : t('unoTakeN', DRAWV[s.w4.k])}</button></div>`);
        else if (s.phase === 'stack') parts.push(`<p class="hud-note">${t('unoStackMe', s.stack.n, s.stack.min)}</p><div class="tray-act"><button class="ta ${this.canPlay().size || !this.hints() ? '' : 'go'}" data-act="take">${t('unoTakeN', s.stack.n)}</button></div>`);
        else if (s.phase === 'hits') parts.push(`<p class="hud-note">${t('unoHitsMe', s.hits.n)}</p><div class="tray-act"><button class="ta ${this.canPlay().size || !this.hints() ? '' : 'go'}" data-act="take">${t('unoPressN', s.hits.n)}</button></div>`);
        else if (s.phase === 'drawn') parts.push(`<p class="hud-note">${t(VR.nm ? 'unoDrawnMust' : 'unoDrawnQ')}</p><div class="tray-act">${VR.nm ? '' : `<button class="ta" data-act="pass">${t('unoKeep')}</button>`}<button class="ta go" data-act="playDrawn">${t('unoPlayIt')}</button></div>`);
        else {
          const two = s.hands[me].length === 2, pow = VR.flex ? `<span class="uno-now pow ${s.pow[me] ? 'on' : ''}">⚡ ${t(s.pow[me] ? 'unoPowOn' : 'unoPowOff')}</span>` : '';
          parts.push(`<div class="tray-act">${VR.all ? '' : `<span class="uno-now" style="--pc:${CC[s.color]}">${colName(t, s.color)}</span>`}${pow}<button class="ta ${this.canPlay().size || !this.hints() ? '' : 'go'}" data-act="draw">${t(VR.attack ? 'unoPress' : 'unoDraw')}</button>${two ? `<button class="ta uno-arm ${this.armed ? 'on' : ''}" data-act="arm">${this.armed ? '✓ ' : ''}${t('unoCall')}</button>` : ''}</div>`);
        }
      }
      this.hudEl.hidden = !parts.length; this.hudEl.innerHTML = parts.join('');
      this.ctx.refreshHud && this.ctx.refreshHud();
    }
    act(a, v) {
      const s = this.state; use(s);
      if (a === 'uno') { this.ctx.onMove({ t: 'uno' }); this.ctx.event && this.ctx.event('uno'); return; }
      if (a === 'catch') { if (!this.catchOpen()) return; this.ctx.onMove({ t: 'catch' }); this.ctx.event && this.ctx.event('catch'); return; }
      if (this.my == null) return;
      if (a === 'arm') { this.armed = !this.armed; this.ctx.sfx('tick'); this.ctx.event && this.ctx.event('uno'); this.syncHud(); return; }
      if (a === 'draw') { this.ctx.event && this.ctx.event('draw'); return this.send({ t: VR.attack ? 'press' : 'draw' }); }
      if (a === 'pass') return this.send({ t: 'pass' });
      if (a === 'playDrawn') return this.tryPlay(s.drawn);
      if (a === 'take') return this.send({ t: 'take' });
      if (a === 'chal') return this.send({ t: 'chal' });
      if (a === 'roul') return this.send({ t: 'roul', col: +v });
      if (a === 'cancel') { this.pend = null; this.hi = -1; this.cursorOn = false; this.syncHud(); return; }
      if (a === 'way') { const P = this.pend; P.flex = v === '1' || v === 1; return this.step(P); }
      if (a === 'col') { if (s.phase === 'color') return this.send({ t: 'col', col: +v }); const P = this.pend; P.col = +v; return this.step(P); }
      if (a === 'to') { const P = this.pend; P.to = +v; return this.step(P); }
    }
    send(m) {
      if (m.t === 'play' && this.state.hands[this.my].length === 2) { m.uno = !!this.armed; }
      this.armed = false; this.pend = null; this.hi = -1; this.cursorOn = false;
      if (m.t === 'play') this.ctx.event && this.ctx.event('play');
      this.ctx.onMove(m);
    }
    /* playing a card can need a choice or two first: normal or Flex side, a colour, a player */
    step(P) {
      const d = cd(P.id);
      if (P.flex == null) { const w = this.ways(P.id); if (w.length > 1) { P.stage = 'flex'; this.pend = P; this.hi = -1; this.cursorOn = false; this.ctx.sfx('tick'); this.syncHud(); return; } P.flex = !!w[0]; }
      if (needsColor(d) && P.col == null) { P.stage = 'col'; this.pend = P; this.hi = -1; this.cursorOn = false; this.ctx.sfx('tick'); this.syncHud(); return; }
      if (needsTarget(d, P.flex) && P.to == null) { const o = others(this.state, this.my); if (o.length === 1) P.to = o[0]; else { P.stage = 'to'; this.pend = P; this.hi = -1; this.cursorOn = false; this.ctx.sfx('tick'); this.syncHud(); return; } }
      const m = { t: 'play', c: P.id }; if (P.flex) m.flex = true; if (P.col != null) m.col = P.col; if (P.to != null) m.to = P.to;
      this.send(m);
    }
    tryPlay(id) {
      const s = this.state;
      if (this.my == null || !/play|drawn|stack|hits/.test(s.phase)) return;
      if (!this.canPlay().has(id)) { this.ctx.sfx('nope'); this.ctx.toast(this.ctx.t(s.phase === 'drawn' ? 'unoOnlyDrawn' : s.phase === 'stack' ? 'unoStackOnly' : s.phase === 'hits' ? 'unoHitsOnly' : 'unoNoMatch'), 1400); return; }
      this.step({ id });
    }
    hitCard(x, y) {
      const objs = [...this.mine.values()]; const h = E.pick(x, y, objs); if (!h) return null;
      let o = h.object; while (o.parent && !objs.includes(o)) o = o.parent; return o.userData.id;
    }
    pointer(type, x, y) {
      if (this.my == null || !this.state) return;
      if (type === 'move') { const id = this.hitCard(x, y), i = id == null ? -1 : this.handOrder().indexOf(id); if (i !== this.hi && !this.cursorOn) { this.hi = i; this.layoutHand(true); } return; }
      if (type !== 'tap') return;
      if (this.pend || this.state.phase === 'color' || this.state.phase === 'roul') return;
      const id = this.hitCard(x, y);
      if (id != null) return this.tryPlay(id);
      const pile = E.pick(x, y, [this.launcher || this.deckG]); if (pile && this.state.phase === 'play') { this.ctx.event && this.ctx.event('draw'); this.send({ t: VR.attack ? 'press' : 'draw' }); }
    }
    /* keyboard / r1: step through the playable cards, then Draw (or the choices, when choosing) */
    options() {
      const s = this.state, P = this.pend;
      if (P && P.stage === 'flex') return [{ way: 0 }, { way: 1 }];
      if ((P && P.stage === 'col') || s.phase === 'color' || s.phase === 'roul') return [0, 1, 2, 3].map(c => ({ col: c }));
      if (P && P.stage === 'to') return others(s, this.my).map(o => ({ to: o }));
      if (s.phase === 'w4') return [{ act: 'take' }, { act: 'chal' }];
      const ids = this.handOrder().filter(id => !this.hints() || this.canPlay().has(id)).map(id => ({ id }));
      return s.phase === 'drawn' ? (VR.nm ? ids : [...ids, { act: 'pass' }]) : s.phase === 'stack' || s.phase === 'hits' ? [...ids, { act: 'take' }] : [...ids, { act: 'draw' }];
    }
    hwCycle(d) {
      if (this.my == null) return;
      if (this.state && this.state.phase === 'target') { const n = VR.targets.length; this.cursorOn = true; this.hi = ((this.hi < 0 ? -1 : this.hi) + d + n) % n; this.ctx.sfx('tick'); this.showTarget(this.state); return; }
      const op = this.options(); if (!op.length) return;
      this.cursorOn = true; this.cur = ((this.cur == null || this.cur < 0 ? -1 : this.cur) + d + op.length) % op.length;
      const o = op[this.cur]; this.ctx.sfx('tick');
      if (o.col != null || o.to != null || o.way != null) { this.hi = o.col != null ? o.col : o.way != null ? o.way : this.cur; this.syncHud(); if (o.way != null) this.ctx.hint && this.ctx.hint(this.ctx.t(o.way ? 'unoFlexIt' : 'unoPlayNormal')); return; }
      this.hi = o.id != null ? this.handOrder().indexOf(o.id) : -1; this.layoutHand(true);
      if (o.act) this.ctx.hint && this.ctx.hint(o.act === 'take' ? this.ctx.t('unoTake') : this.ctx.t({ draw: VR.attack ? 'unoPress' : 'unoDraw', pass: 'unoKeep', chal: 'unoChallenge' }[o.act]));
    }
    hwArrow(dx, dy) { this.hwCycle(dx + dy >= 0 ? 1 : -1); }
    hwOk() {
      const s = this.state; if (s) use(s);
      if (s && s.phase === 'hand') { if (this.my != null) this.ctx.onMove({ t: 'next' }); return; }
      if (s && s.phase === 'target') { if (this.my != null) { this.ctx.event && this.ctx.event('target'); this.ctx.onMove({ t: 'target', v: VR.targets[this.cursorOn && this.hi >= 0 ? this.hi : 0] }); } return; }
      if (this.my == null) { if (s && s.uno && (s.uno.seat === this.ctx.mySeat() || this.catchOpen())) this.act(s.uno.seat === this.ctx.mySeat() ? 'uno' : 'catch'); return; }
      if (s.uno && (s.uno.seat === this.my || this.catchOpen())) return this.act(s.uno.seat === this.my ? 'uno' : 'catch'); /* UNO! / Catch! first, then play */
      const op = this.options(); if (!this.cursorOn || this.cur == null || this.cur < 0) return this.hwCycle(1);
      const o = op[this.cur % op.length]; this.cur = -1; this.cursorOn = false;
      if (o.way != null) return this.act('way', o.way);
      if (o.col != null) return this.act(s.phase === 'roul' ? 'roul' : 'col', o.col);
      if (o.to != null) return this.act('to', o.to);
      if (o.id != null) return this.tryPlay(o.id);
      return this.act(o.act);
    }
    hwKey(k) {
      const s = this.state; if (!s) return false; use(s);
      if (k === 'u') { if (s.uno && s.uno.seat === this.ctx.mySeat()) this.act('uno'); else if (this.my != null && s.hands[this.my].length === 2) this.act('arm'); return true; }
      if (k === 'c' && s.uno && s.uno.seat !== this.ctx.mySeat()) { this.act('catch'); return true; }
      if (k === 'd' && this.my != null && s.phase === 'play') { this.act('draw'); return true; }
      if (k === 't' && this.my != null && (s.phase === 'stack' || s.phase === 'hits')) { this.act('take'); return true; }
      const n = '1234'.indexOf(k); if (n >= 0 && this.my != null && ((this.pend && this.pend.stage === 'col') || s.phase === 'color' || s.phase === 'roul')) { this.act(s.phase === 'roul' ? 'roul' : 'col', n); return true; }
      return false;
    }
    win(res) {
      if (!res || !res.winners) return;
      const w = res.winners[0];
      if (w === this.me()) [...this.mine.values()].forEach((g, i) => GN.hop(g, i * 60, .4));
      if (!this.boardEl || this.boardEl.hidden) this.ctx.toast(this.ctx.t('unoGameWon', this.ctx.name(w), this.state ? this.state.target : 500), 3200); /* the scoreboard already says it */
    }
    demo() {
      const s = deal(rules.init({ n: 4, first: 0, seed: 7, v: this.vid }), 0); s.phase = 'play';
      if (this.vid === 'uno') { s.hands[0] = [3, 30, 52, 80, 100, 104, 60]; s.disc = [12, 33, 5]; s.color = 0; }
      this.sync(s, null);
    }
  }
  const esc = x => String(x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  /* the cards each version shows on its picture in the menu */
  const HERO = { uno: () => [3, 52, 100, 104], unoflip: () => [9, 24, 104, 108], unonm: () => [14, 29, 156, 144], unowild: () => [0, 64, 104, 108], unoattack: () => [16, 24, 104, 108], unoflex: () => [0, 19, 96, 100] };
  const NAMES = {
    uno: 'UNO', unoflip: 'UNO Flip!', unonm: "UNO Show 'Em No Mercy", unowild: 'UNO All Wild!', unoattack: 'UNO Attack!', unoflex: 'UNO Flex!',
  };
  for (const vid of ['uno', 'unoflip', 'unonm', 'unowild', 'unoattack', 'unoflex']) {
    const V = class extends View { get vid() { return vid; } };
    GN.register({
      id: vid, family: 'uno', hintsOption: true, min: 2, max: 10, soloMax: 5, theme: 'uno',
      aiPace: s => (s.phase === 'hand' ? 5200 : s.uno ? 2300 : 560), /* a player down to one card gets 2 quiet seconds to say UNO before a computer can catch them */
      /* a computer that won the hand waits so everyone can read the scores */
      overDelay: () => 4200,
      seatColor: (s, seat) => SEAT[seat % SEAT.length],
      chip: (s, seat) => s ? (s.out && s.out[seat] ? 'OUT · ★ ' + (s.score ? s.score[seat] : 0) : '🂠 ' + s.hands[seat].length + (vid === 'unoflex' && s.pow ? (s.pow[seat] ? ' ⚡' : '') : '') + ' · ★ ' + (s.score ? s.score[seat] : 0)) : '',
      myStatus: s => ({ target: 'unoTargetS', hand: 'unoNextS', color: 'unoColorS', w4: 'unoW4S', drawn: 'unoDrawnS', stack: 'unoStackS', hits: 'unoHitsS', roul: 'unoRoulS' }[s.phase] || 'unoPlayS'),
      hero: () => { use({ v: vid }); const g = new T.Group(); HERO[vid]().forEach((id, i) => { const c = cardMesh(id); c.rotation.set(-1.25, 0, (i - 1.5) * -.22); c.position.set((i - 1.5) * .3, Math.abs(i - 1.5) * -.05 + .5, i * .02); g.add(c); }); return [g]; },
      ...rules, init: o => rules.init(Object.assign({}, o, { v: vid })), ai, View: V, DECK: VARS[vid].deck, playable,
    });
  }
})();
