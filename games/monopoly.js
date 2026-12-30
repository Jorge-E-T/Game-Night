/* Monopoly: the classic property trading game, with the official rules (Hasbro).
   Roll two dice and move; buy what you land on or the bank auctions it; collect rent; build houses and hotels evenly
   on complete colour groups; mortgage and trade; the last player who is not bankrupt wins. */

/* =====================================================================================================
   EDIT YOUR NAMES HERE. Change any text between the quotes; keep the quotes and commas.
   Streets go in board order, two or three per colour group, starting after GO.
   ===================================================================================================== */
const MONOPOLY_NAMES = {
  title: 'MONOPOLY',          /* the banner in the middle of the board */
  money: '$',                   /* the money sign shown everywhere */
  streets: [
    'Mediterranean Avenue', 'Baltic Avenue',                               /* brown */
    'Oriental Avenue', 'Vermont Avenue', 'Connecticut Avenue',            /* light blue */
    'St. Charles Place', 'States Avenue', 'Virginia Avenue',              /* pink */
    'St. James Place', 'Tennessee Avenue', 'New York Avenue',           /* orange */
    'Kentucky Avenue', 'Indiana Avenue', 'Illinois Avenue',       /* red */
    'Atlantic Avenue', 'Ventnor Avenue', 'Marvin Gardens',      /* yellow */
    'Pacific Avenue', 'North Carolina Avenue', 'Pennsylvania Avenue',       /* green */
    'Park Place', 'Boardwalk',                              /* dark blue */
  ],
  railroads: ['Reading Railroad', 'Pennsylvania Railroad', 'B. & O. Railroad', 'Short Line'],
  utilities: ['Electric Company', 'Water Works'],
};
/* ===================================================================================================== */

(function () {
  'use strict';
  const T = THREE, N = MONOPOLY_NAMES;
  const $ = v => N.money + v;

  /* ---------------- the board: type, price, rents, house cost, colour group ---------------- */
  const GROUPS = ['#8b4a2c', '#aadcf2', '#d63c96', '#f39421', '#e1251b', '#fbe82a', '#1fae5a', '#0a59a8'];
  const SQ = []; {
    const S = (p, g, r, hc) => ({ k: 'st', p, g, r, hc }), sp = k => ({ k });
    const L = [sp('go'), S(60, 0, [2, 10, 30, 90, 160, 250], 50), sp('cc'), S(60, 0, [4, 20, 60, 180, 320, 450], 50), { k: 'tax', v: 200 }, { k: 'rr', p: 200 }, S(100, 1, [6, 30, 90, 270, 400, 550], 50), sp('ch'), S(100, 1, [6, 30, 90, 270, 400, 550], 50), S(120, 1, [8, 40, 100, 300, 450, 600], 50),
      sp('jail'), S(140, 2, [10, 50, 150, 450, 625, 750], 100), { k: 'ut', p: 150 }, S(140, 2, [10, 50, 150, 450, 625, 750], 100), S(160, 2, [12, 60, 180, 500, 700, 900], 100), { k: 'rr', p: 200 }, S(180, 3, [14, 70, 200, 550, 750, 950], 100), sp('cc'), S(180, 3, [14, 70, 200, 550, 750, 950], 100), S(200, 3, [16, 80, 220, 600, 800, 1000], 100),
      sp('park'), S(220, 4, [18, 90, 250, 700, 875, 1050], 150), sp('ch'), S(220, 4, [18, 90, 250, 700, 875, 1050], 150), S(240, 4, [20, 100, 300, 750, 925, 1100], 150), { k: 'rr', p: 200 }, S(260, 5, [22, 110, 330, 800, 975, 1150], 150), S(260, 5, [22, 110, 330, 800, 975, 1150], 150), { k: 'ut', p: 150 }, S(280, 5, [24, 120, 360, 850, 1025, 1200], 150),
      sp('gtj'), S(300, 6, [26, 130, 390, 900, 1100, 1275], 200), S(300, 6, [26, 130, 390, 900, 1100, 1275], 200), sp('cc'), S(320, 6, [28, 150, 450, 1000, 1200, 1400], 200), { k: 'rr', p: 200 }, sp('ch'), S(350, 7, [35, 175, 500, 1100, 1300, 1500], 200), { k: 'tax', v: 100, lux: true }, S(400, 7, [50, 200, 600, 1400, 1700, 2000], 200)];
    let si = 0, ri = 0, ui = 0; L.forEach((q, i) => { q.i = i; SQ.push(q); });
    SQ.forEach(q => { if (q.k === 'st') { const k = si++; q.name = () => N.streets[k] || '?'; } else if (q.k === 'rr') { const k = ri++; q.name = () => N.railroads[k] || '?'; } else if (q.k === 'ut') { const k = ui++; q.name = () => N.utilities[k] || '?'; } });
  }
  const isProp = i => ['st', 'rr', 'ut'].includes(SQ[i].k), price = i => SQ[i].p;
  const GROUP = g => SQ.filter(q => q.k === 'st' && q.g === g).map(q => q.i);
  const RRS = [5, 15, 25, 35], UTS = [12, 28];
  const groupOf = i => SQ[i].k === 'st' ? GROUP(SQ[i].g) : SQ[i].k === 'rr' ? RRS : UTS;
  const mortV = i => price(i) / 2, unmortV = i => Math.ceil(price(i) / 2 * 1.1), interest = i => Math.ceil(price(i) / 2 * .1);

  /* ---------------- the cards (16 Chance, 16 Community Chest) ---------------- */
  const CH = [{ k: 'go', to: 39 }, { k: 'go', to: 0 }, { k: 'go', to: 24 }, { k: 'go', to: 11 }, { k: 'rr' }, { k: 'rr' }, { k: 'ut' }, { k: 'get', v: 50 }, { k: 'jc' }, { k: 'back' }, { k: 'jail' }, { k: 'rep', h: 25, ht: 100 }, { k: 'pay', v: 15 }, { k: 'go', to: 5 }, { k: 'payall', v: 50 }, { k: 'get', v: 150 }];
  const CC = [{ k: 'go', to: 0 }, { k: 'get', v: 200 }, { k: 'pay', v: 50 }, { k: 'get', v: 50 }, { k: 'jc' }, { k: 'jail' }, { k: 'get', v: 100 }, { k: 'get', v: 20 }, { k: 'getall', v: 10 }, { k: 'get', v: 100 }, { k: 'pay', v: 100 }, { k: 'pay', v: 50 }, { k: 'get', v: 25 }, { k: 'rep', h: 40, ht: 115 }, { k: 'get', v: 10 }, { k: 'get', v: 100 }];
  const DECK = { ch: CH, cc: CC };

  (function () {
    const add = (lang, o) => { const L = I18N[lang]; for (const k in o) { if (L[k] && typeof L[k] === 'object' && !Array.isArray(L[k])) Object.assign(L[k], o[k]); else L[k] = o[k]; } };
    const Y = n => n === 'You', TU = n => n === 'Tú' || n === 'You', nm = i => SQ[i].name();
    add('en', {
      names: { monopoly: 'Monopoly' }, tags: { monopoly: 'Buy, build and trade your way to the top' },
      rules: { monopoly: [
        'First, each player in turn <b>chooses a game piece</b>: Race Car, Top Hat, Thimble, Scottish Terrier, Battleship, Boot, Wheelbarrow or Iron. Everyone starts with <b>' + $(1500) + '</b> on GO. On your turn roll the two dice and move. Rolling <b>doubles</b> lets you roll again after your turn; three doubles in a row send you straight to <b>Jail</b>. Each time you land on or pass <b>GO</b> you collect ' + $(200) + '.',
        '<b>Land on a property nobody owns</b> and you may buy it at its price. If you don\'t, the bank <b>auctions</b> it at once: everyone, you included, can bid, starting at any price.',
        '<b>Land on someone else\'s property</b> and pay the rent on its title deed. Owning a whole <b>colour group</b> doubles the rent on its empty lots. Railroads charge ' + $(25) + ', ' + $(50) + ', ' + $(100) + ' or ' + $(200) + ' as their owner holds 1 to 4 of them. Utilities charge 4 times the dice roll, or 10 times if one player owns both. Mortgaged properties charge nothing.',
        '<b>Houses and hotels:</b> once you own a whole colour group with none of it mortgaged, buy houses on your turn. Build <b>evenly</b>: no lot may have two houses more than another in its group. After four houses a lot can take a hotel, which returns its four houses to the bank. The bank has only <b>32 houses and 12 hotels</b>. Buildings sell back for half their cost.',
        '<b>Chance and Community Chest:</b> do what the card says. Keep a Get Out of Jail Free card until you use it or trade it. <b>Income Tax</b> is ' + $(200) + ', <b>Luxury Tax</b> ' + $(100) + '. <b>Free Parking</b> is just a rest.',
        '<b>Jail:</b> you go there by landing on Go to Jail, by a card, or by three doubles. To get out, pay ' + $(50) + ' or use a card before you roll, or roll doubles (you then move, but don\'t roll again). After three turns without doubles you must pay ' + $(50) + ' and move. You still collect rent in Jail. Landing on Jail by an ordinary roll is <b>Just Visiting</b>.',
        '<b>Mortgages and trades:</b> mortgage a property (with no buildings in its group) for half its price; lifting the mortgage costs that plus 10%. On your turn you can offer any trade of properties, cash and Get Out of Jail Free cards. Whoever receives a mortgaged property pays the bank 10% interest at once.',
        '<b>Bankruptcy:</b> if you owe more than you can raise by selling buildings and mortgaging, you are bankrupt. Everything you have goes to the player you owe; if you owe the bank, your properties go back to the bank and are auctioned. The <b>last player left</b> wins.',
      ] },
      ctl: { monopoly: [
        '<b>Phone:</b> tap <b>Roll</b>, then the buttons that appear: Buy, Auction, End turn. Tap any space on the board to see its title deed. <b>My properties</b> lets you build, sell and mortgage; <b>Trade</b> makes an offer. Pinch to zoom.',
        '<b>Computer:</b> click the buttons, or press R to roll, B to buy and E to end your turn. Click a space to see its title deed. Scroll to zoom.',
        '<b>rabbit r1:</b> scroll through the buttons on screen and press the side button to choose one.',
      ] },
      tut: { monopoly: [
        { t: 'Tap Roll to throw the dice and move.', k: 'Click Roll, or press R.', r: 'Press the side button to roll.' },
        { t: 'Nobody owns this property: buy it, or let the bank auction it.', k: 'Buy the property, or send it to auction.', r: 'Scroll to Buy or Auction.' },
        { t: 'Collect a whole colour group to build houses, then tap End turn.', k: 'Collect a whole colour group to build. Press E to end your turn.', r: 'Scroll to End turn.' },
      ] },
      mnRoll: 'Roll', mnBuy: k => `Buy for ${$(k)}`, mnAuction: 'Auction', mnEnd: 'End turn', mnAgain: 'Roll again', mnPay50: `Pay ${$(50)}`, mnUseCard: 'Use card', mnMine: 'My properties', mnTrade: 'Trade', mnPay: k => `Pay ${$(k)}`, mnBankrupt: 'Declare bankruptcy', mnClose: 'Close',
      mnBid: k => `+${$(k)}`, mnPassBid: 'Pass', mnHigh: (k, n) => n ? `High bid ${$(k)} by ${n}` : 'No bids yet', mnAucOf: n => `Auction: ${n}`, mnAucWin: (n, p, k) => Y(n) ? `You win ${p} for ${$(k)}` : `${n} wins ${p} for ${$(k)}`, mnAucNone: p => `Nobody bids: ${p} stays with the bank`,
      mnDebt: (k, to) => `You owe ${$(k)}${to ? ' to ' + to : ''}. Sell buildings or mortgage to raise it.`, mnDebtOther: (n, k) => `${n} must raise ${$(k)}…`, mnInJail: 'You are in Jail. Pay, use a card, or try for doubles.', mnJailTry: k => `Roll for doubles (try ${k} of 3)`,
      mnTurn: 'Roll the dice', mnLanded: p => `You landed on ${p}`, mnBuyQ: (p, k) => `${p} is for sale: ${$(k)}`, mnAfter: 'Build, trade, or end your turn.', mnWait: n => `${n}'s turn`,
      mnRolled: (n, a, b) => `${n}: ${a} + ${b}`, mnBought: (n, p) => Y(n) ? `You buy ${p}` : `${n} buys ${p}`, mnRent: (n, k, o) => Y(n) ? `You pay ${o} ${$(k)} rent` : `${n} pays ${TU(o) ? 'you' : o} ${$(k)} rent`, mnTax: (n, k) => Y(n) ? `You pay ${$(k)} tax` : `${n} pays ${$(k)} tax`,
      mnGo: n => Y(n) ? `You pass GO: +${$(200)}` : `${n} passes GO: +${$(200)}`, mnJailed: n => Y(n) ? 'You go to Jail!' : `${n} goes to Jail!`, mnThree: n => Y(n) ? 'Three doubles: you go to Jail!' : `Three doubles: ${n} goes to Jail!`, mnFree: n => Y(n) ? 'You get out of Jail' : `${n} gets out of Jail`, mnDoubles: 'Doubles! Roll again after your turn',
      mnBroke: n => Y(n) ? 'You are bankrupt' : `${n} is bankrupt!`, mnBuilt: (n, p) => Y(n) ? `You build on ${p}` : `${n} builds on ${p}`, mnSold: (n, p) => Y(n) ? `You sell a building on ${p}` : `${n} sells a building on ${p}`, mnMorted: (n, p) => Y(n) ? `You mortgage ${p}` : `${n} mortgages ${p}`, mnUnmorted: (n, p) => Y(n) ? `You lift the mortgage on ${p}` : `${n} lifts the mortgage on ${p}`,
      mnOffer: (a, b) => `${a} offers ${b} a trade`, mnDeal: 'Trade done!', mnNoDeal: n => Y(n) ? 'You turn the trade down' : `${n} turns the trade down`, mnGive: 'You give', mnGet: 'You get', mnGives: n => `${n} gives`, mnGets: n => `${n} gets`, mnAccept: 'Accept', mnDecline: 'Decline', mnSend: 'Send offer', mnWith: 'Trade with', mnCash: 'Cash', mnNothing: 'Nothing', mnJCard: 'Get Out of Jail Free card', mnCantTrade: 'Lots in a group with buildings can\'t be traded',
      mnHouse: 'House', mnHotel: 'Hotel', mnSell: 'Sell', mnMort: 'Mortgage', mnUnmort: 'Lift mortgage', mnMortTag: 'MORTGAGED', mnNoProps: 'You don\'t own any property yet.', mnBank: (h, ht) => `Bank: ${h} houses, ${ht} hotels`, mnCost: k => `cost ${$(k)}`,
      mnDeed: { title: 'TITLE DEED', rent: 'Rent', set: 'Whole group, no houses', h: k => `With ${k} house${k > 1 ? 's' : ''}`, ht: 'With a hotel', hc: 'Houses cost', htc: 'Hotels cost', htc2: k => `${$(k)} each, plus 4 houses`, mort: 'Mortgage value', rr: ['1 railroad', '2 railroads', '3 railroads', '4 railroads'], ut1: 'If one utility is owned, rent is 4 times the amount shown on the dice.', ut2: 'If both utilities are owned, rent is 10 times the amount shown on the dice.', owner: n => `Owner: ${n}`, bank: 'Owned by the bank', price: 'Price' },
      mnSq: { go: 'GO', jail: 'JAIL', just: 'JUST', visiting: 'VISITING', park: 'FREE PARKING', gtj: 'GO TO JAIL', ch: 'CHANCE', cc: 'COMMUNITY CHEST', tax: 'INCOME TAX', lux: 'LUXURY TAX', pay: k => `PAY ${$(k)}`, collect: `COLLECT ${$(200)} SALARY AS YOU PASS` },
      mnCh: [`Advance to ${nm(39)}.`, `Advance to GO. Collect ${$(200)}.`, `Advance to ${nm(24)}. If you pass GO, collect ${$(200)}.`, `Advance to ${nm(11)}. If you pass GO, collect ${$(200)}.`, 'Advance to the nearest railroad. If it is owned, pay the owner twice the rent. If not, you may buy it.', 'Advance to the nearest railroad. If it is owned, pay the owner twice the rent. If not, you may buy it.', 'Advance to the nearest utility. If it is owned, roll the dice and pay the owner 10 times the roll. If not, you may buy it.', `The bank pays you a dividend of ${$(50)}.`, 'Get Out of Jail Free. Keep this card until you need it, or trade it.', 'Go back 3 spaces.', `Go to Jail. Go straight there; do not pass GO, do not collect ${$(200)}.`, `General repairs on all your property: pay ${$(25)} for each house and ${$(100)} for each hotel.`, `Speeding fine: pay ${$(15)}.`, `Take a trip to ${nm(5)}. If you pass GO, collect ${$(200)}.`, `You are elected chairman of the board: pay each player ${$(50)}.`, `Your building loan matures: collect ${$(150)}.`],
      mnCc: [`Advance to GO. Collect ${$(200)}.`, `Bank error in your favour: collect ${$(200)}.`, `Doctor's fee: pay ${$(50)}.`, `You sell some stock and get ${$(50)}.`, 'Get Out of Jail Free. Keep this card until you need it, or trade it.', `Go to Jail. Go straight there; do not pass GO, do not collect ${$(200)}.`, `Your holiday fund matures: collect ${$(100)}.`, `Income tax refund: collect ${$(20)}.`, `It's your birthday: collect ${$(10)} from every player.`, `Your life insurance matures: collect ${$(100)}.`, `Pay hospital fees of ${$(100)}.`, `Pay school fees of ${$(50)}.`, `You earn a ${$(25)} consulting fee.`, `Street repairs: pay ${$(40)} for each house and ${$(115)} for each hotel.`, `You win second prize in a beauty contest: collect ${$(10)}.`, `You inherit ${$(100)}.`],
      mnPays: (n, k, o) => Y(n) ? `You pay ${o} ${$(k)}` : `${n} pays ${TU(o) ? 'you' : o} ${$(k)}`, mnCollects: (n, k) => Y(n) ? `You collect ${$(k)}` : `${n} collects ${$(k)}`, mnPaysBank: (n, k) => Y(n) ? `You pay ${$(k)}` : `${n} pays ${$(k)}`, mnOwes: (n, k) => Y(n) ? `You owe ${$(k)}: raise the money` : `${n} owes ${$(k)}`, mnPieces: ['Race Car', 'Top Hat', 'Thimble', 'Scottish Terrier', 'Battleship', 'Boot', 'Wheelbarrow', 'Iron'], mnPickQ: 'Choose your game piece.', mnPicking: n => `${n} is choosing a game piece…`, mnPicked: (n, p) => Y(n) ? `You take the ${p}` : `${n} takes the ${p}`, mnKeep: 'GET OUT OF JAIL FREE', mnKeepPill: 'Jail Free', mnKeepTap: 'Tap to use', mnTurnS: 'Your turn', mnAucS: 'Your bid', mnDebtS: 'Raise money', mnTradeS: 'A trade offer',
    });
    add('es', {
      names: { monopoly: 'Monopoly' }, tags: { monopoly: 'Compra, construye y negocia hasta la cima' },
      rules: { monopoly: [
        'Primero, cada jugador por turnos <b>elige su ficha</b>: coche de carreras, sombrero de copa, dedal, terrier escocés, acorazado, bota, carretilla o plancha. Todos empiezan con <b>' + $(1500) + '</b> en la SALIDA. En tu turno tira los dos dados y avanza. Sacar <b>dobles</b> te da otra tirada después de tu turno; tres dobles seguidos te mandan directo a la <b>Cárcel</b>. Cada vez que caes en la SALIDA o pasas por ella cobras ' + $(200) + '.',
        '<b>Si caes en una propiedad sin dueño</b> puedes comprarla a su precio. Si no la compras, el banco la <b>subasta</b> de inmediato: todos, tú también, pueden pujar, empezando por cualquier precio.',
        '<b>Si caes en la propiedad de otro</b> pagas el alquiler de su título. Tener todo un <b>grupo de color</b> duplica el alquiler de sus solares vacíos. Los ferrocarriles cobran ' + $(25) + ', ' + $(50) + ', ' + $(100) + ' o ' + $(200) + ' según su dueño tenga de 1 a 4. Los servicios cobran 4 veces la tirada, o 10 veces si un jugador tiene los dos. Las propiedades hipotecadas no cobran.',
        '<b>Casas y hoteles:</b> cuando tienes todo un grupo de color sin hipotecas, compra casas en tu turno. Construye <b>de forma pareja</b>: ningún solar puede tener dos casas más que otro de su grupo. Con cuatro casas un solar puede tener un hotel, que devuelve sus cuatro casas al banco. El banco solo tiene <b>32 casas y 12 hoteles</b>. Los edificios se venden por la mitad de su costo.',
        '<b>Suerte y Arca Comunal:</b> haz lo que dice la tarjeta. Guarda la tarjeta Sal Gratis de la Cárcel hasta usarla o negociarla. El <b>Impuesto sobre la renta</b> es ' + $(200) + ' y el <b>Impuesto de lujo</b> ' + $(100) + '. El <b>Estacionamiento gratis</b> es solo un descanso.',
        '<b>Cárcel:</b> llegas al caer en Ve a la Cárcel, por una tarjeta o por tres dobles. Para salir, paga ' + $(50) + ' o usa una tarjeta antes de tirar, o saca dobles (entonces avanzas, pero no vuelves a tirar). Tras tres turnos sin dobles debes pagar ' + $(50) + ' y avanzar. En la Cárcel sigues cobrando alquileres. Caer en la Cárcel con una tirada normal es <b>Solo de visita</b>.',
        '<b>Hipotecas y tratos:</b> hipoteca una propiedad (sin edificios en su grupo) por la mitad de su precio; levantar la hipoteca cuesta eso más 10%. En tu turno puedes ofrecer cualquier trato de propiedades, dinero y tarjetas Sal Gratis de la Cárcel. Quien recibe una propiedad hipotecada paga al banco 10% de interés en el acto.',
        '<b>Bancarrota:</b> si debes más de lo que puedes reunir vendiendo edificios e hipotecando, quedas en bancarrota. Todo lo tuyo pasa al jugador al que le debes; si le debes al banco, tus propiedades vuelven al banco y se subastan. Gana <b>el último jugador</b> que quede.',
      ] },
      ctl: { monopoly: [
        '<b>Teléfono:</b> toca <b>Tirar</b> y luego los botones que aparecen: Comprar, Subastar, Terminar turno. Toca cualquier casilla del tablero para ver su título. <b>Mis propiedades</b> te deja construir, vender e hipotecar; <b>Negociar</b> hace una oferta. Pellizca para acercar.',
        '<b>Computadora:</b> haz clic en los botones, o pulsa R para tirar, B para comprar y E para terminar el turno. Haz clic en una casilla para ver su título. Usa la rueda para acercar.',
        '<b>rabbit r1:</b> gira para recorrer los botones de la pantalla y pulsa el botón lateral para elegir.',
      ] },
      tut: { monopoly: [
        { t: 'Toca Tirar para lanzar los dados y avanzar.', k: 'Haz clic en Tirar o pulsa R.', r: 'Pulsa el botón lateral para tirar.' },
        { t: 'Esta propiedad no tiene dueño: cómprala o deja que el banco la subaste.', k: 'Compra la propiedad o mándala a subasta.', r: 'Gira hasta Comprar o Subastar.' },
        { t: 'Reúne todo un grupo de color para construir casas, y toca Terminar turno.', k: 'Reúne todo un grupo de color para construir. Pulsa E para terminar el turno.', r: 'Gira hasta Terminar turno.' },
      ] },
      mnRoll: 'Tirar', mnBuy: k => `Comprar por ${$(k)}`, mnAuction: 'Subastar', mnEnd: 'Terminar turno', mnAgain: 'Tirar otra vez', mnPay50: `Pagar ${$(50)}`, mnUseCard: 'Usar tarjeta', mnMine: 'Mis propiedades', mnTrade: 'Negociar', mnPay: k => `Pagar ${$(k)}`, mnBankrupt: 'Declararse en bancarrota', mnClose: 'Cerrar',
      mnBid: k => `+${$(k)}`, mnPassBid: 'Paso', mnHigh: (k, n) => n ? `Puja más alta ${$(k)} de ${n}` : 'Aún no hay pujas', mnAucOf: n => `Subasta: ${n}`, mnAucWin: (n, p, k) => TU(n) ? `Ganas ${p} por ${$(k)}` : `${n} gana ${p} por ${$(k)}`, mnAucNone: p => `Nadie puja: ${p} se queda en el banco`,
      mnDebt: (k, to) => `Debes ${$(k)}${to ? ' a ' + to : ''}. Vende edificios o hipoteca para reunirlo.`, mnDebtOther: (n, k) => `${n} debe reunir ${$(k)}…`, mnInJail: 'Estás en la Cárcel. Paga, usa una tarjeta o intenta sacar dobles.', mnJailTry: k => `Tirar por dobles (intento ${k} de 3)`,
      mnTurn: 'Tira los dados', mnLanded: p => `Caíste en ${p}`, mnBuyQ: (p, k) => `${p} está en venta: ${$(k)}`, mnAfter: 'Construye, negocia o termina tu turno.', mnWait: n => `Turno de ${n}`,
      mnRolled: (n, a, b) => `${n}: ${a} + ${b}`, mnBought: (n, p) => TU(n) ? `Compras ${p}` : `${n} compra ${p}`, mnRent: (n, k, o) => TU(n) ? `Pagas a ${o} ${$(k)} de alquiler` : `${n} ${TU(o) ? 'te paga' : 'paga a ' + o} ${$(k)} de alquiler`, mnTax: (n, k) => TU(n) ? `Pagas ${$(k)} de impuesto` : `${n} paga ${$(k)} de impuesto`,
      mnGo: n => TU(n) ? `Pasas por la SALIDA: +${$(200)}` : `${n} pasa por la SALIDA: +${$(200)}`, mnJailed: n => TU(n) ? '¡Vas a la Cárcel!' : `¡${n} va a la Cárcel!`, mnThree: n => TU(n) ? 'Tres dobles: ¡vas a la Cárcel!' : `Tres dobles: ¡${n} va a la Cárcel!`, mnFree: n => TU(n) ? 'Sales de la Cárcel' : `${n} sale de la Cárcel`, mnDoubles: '¡Dobles! Tiras otra vez después de tu turno',
      mnBroke: n => TU(n) ? 'Quedas en bancarrota' : `¡${n} queda en bancarrota!`, mnBuilt: (n, p) => TU(n) ? `Construyes en ${p}` : `${n} construye en ${p}`, mnSold: (n, p) => TU(n) ? `Vendes un edificio en ${p}` : `${n} vende un edificio en ${p}`, mnMorted: (n, p) => TU(n) ? `Hipotecas ${p}` : `${n} hipoteca ${p}`, mnUnmorted: (n, p) => TU(n) ? `Levantas la hipoteca de ${p}` : `${n} levanta la hipoteca de ${p}`,
      mnOffer: (a, b) => `${a} ofrece un trato a ${b}`, mnDeal: '¡Trato hecho!', mnNoDeal: n => TU(n) ? 'Rechazas el trato' : `${n} rechaza el trato`, mnGive: 'Das', mnGet: 'Recibes', mnGives: n => `${n} da`, mnGets: n => `${n} recibe`, mnAccept: 'Aceptar', mnDecline: 'Rechazar', mnSend: 'Enviar oferta', mnWith: 'Negociar con', mnCash: 'Dinero', mnNothing: 'Nada', mnJCard: 'Tarjeta Sal Gratis de la Cárcel', mnCantTrade: 'Los solares de un grupo con edificios no se pueden negociar',
      mnHouse: 'Casa', mnHotel: 'Hotel', mnSell: 'Vender', mnMort: 'Hipotecar', mnUnmort: 'Levantar hipoteca', mnMortTag: 'HIPOTECADA', mnNoProps: 'Aún no tienes propiedades.', mnBank: (h, ht) => `Banco: ${h} casas, ${ht} hoteles`, mnCost: k => `cuesta ${$(k)}`,
      mnDeed: { title: 'TÍTULO DE PROPIEDAD', rent: 'Alquiler', set: 'Grupo completo, sin casas', h: k => `Con ${k} casa${k > 1 ? 's' : ''}`, ht: 'Con un hotel', hc: 'Casas cuestan', htc: 'Hoteles cuestan', htc2: k => `${$(k)} cada uno, más 4 casas`, mort: 'Valor de hipoteca', rr: ['1 ferrocarril', '2 ferrocarriles', '3 ferrocarriles', '4 ferrocarriles'], ut1: 'Si se posee un servicio, el alquiler es 4 veces lo que marquen los dados.', ut2: 'Si se poseen los dos servicios, el alquiler es 10 veces lo que marquen los dados.', owner: n => `Dueño: ${n}`, bank: 'Del banco', price: 'Precio' },
      mnSq: { go: 'SALIDA', jail: 'CÁRCEL', just: 'SOLO DE', visiting: 'VISITA', park: 'ESTACIONAMIENTO GRATIS', gtj: 'VE A LA CÁRCEL', ch: 'SUERTE', cc: 'ARCA COMUNAL', tax: 'IMPUESTO SOBRE LA RENTA', lux: 'IMPUESTO DE LUJO', pay: k => `PAGA ${$(k)}`, collect: `COBRA ${$(200)} AL PASAR` },
      mnCh: [`Avanza hasta ${nm(39)}.`, `Avanza hasta la SALIDA. Cobra ${$(200)}.`, `Avanza hasta ${nm(24)}. Si pasas por la SALIDA, cobra ${$(200)}.`, `Avanza hasta ${nm(11)}. Si pasas por la SALIDA, cobra ${$(200)}.`, 'Avanza hasta el ferrocarril más cercano. Si tiene dueño, págale el doble del alquiler. Si no, puedes comprarlo.', 'Avanza hasta el ferrocarril más cercano. Si tiene dueño, págale el doble del alquiler. Si no, puedes comprarlo.', 'Avanza hasta el servicio más cercano. Si tiene dueño, tira los dados y págale 10 veces la tirada. Si no, puedes comprarlo.', `El banco te paga un dividendo de ${$(50)}.`, 'Sal Gratis de la Cárcel. Guarda esta tarjeta hasta que la necesites, o negóciala.', 'Retrocede 3 casillas.', `Ve a la Cárcel. Ve directo; no pases por la SALIDA, no cobres ${$(200)}.`, `Reparaciones generales en todas tus propiedades: paga ${$(25)} por cada casa y ${$(100)} por cada hotel.`, `Multa por exceso de velocidad: paga ${$(15)}.`, `Haz un viaje a ${nm(5)}. Si pasas por la SALIDA, cobra ${$(200)}.`, `Te eligen presidente de la junta: paga ${$(50)} a cada jugador.`, `Vence tu préstamo de construcción: cobra ${$(150)}.`],
      mnCc: [`Avanza hasta la SALIDA. Cobra ${$(200)}.`, `Error del banco a tu favor: cobra ${$(200)}.`, `Honorarios del médico: paga ${$(50)}.`, `Vendes acciones y recibes ${$(50)}.`, 'Sal Gratis de la Cárcel. Guarda esta tarjeta hasta que la necesites, o negóciala.', `Ve a la Cárcel. Ve directo; no pases por la SALIDA, no cobres ${$(200)}.`, `Vence tu fondo de vacaciones: cobra ${$(100)}.`, `Devolución de impuestos: cobra ${$(20)}.`, `Es tu cumpleaños: cobra ${$(10)} a cada jugador.`, `Vence tu seguro de vida: cobra ${$(100)}.`, `Paga ${$(100)} de gastos de hospital.`, `Paga ${$(50)} de cuotas escolares.`, `Cobras ${$(25)} por una consultoría.`, `Reparaciones de calles: paga ${$(40)} por cada casa y ${$(115)} por cada hotel.`, `Ganas el segundo premio de un concurso de belleza: cobra ${$(10)}.`, `Heredas ${$(100)}.`],
      mnPays: (n, k, o) => TU(n) ? `Pagas a ${o} ${$(k)}` : `${n} ${TU(o) ? 'te paga' : 'paga a ' + o} ${$(k)}`, mnCollects: (n, k) => TU(n) ? `Cobras ${$(k)}` : `${n} cobra ${$(k)}`, mnPaysBank: (n, k) => TU(n) ? `Pagas ${$(k)}` : `${n} paga ${$(k)}`, mnOwes: (n, k) => TU(n) ? `Debes ${$(k)}: reúne el dinero` : `${n} debe ${$(k)}`, mnPieces: ['Coche de carreras', 'Sombrero de copa', 'Dedal', 'Terrier escocés', 'Acorazado', 'Bota', 'Carretilla', 'Plancha'], mnPickQ: 'Elige tu ficha.', mnPicking: n => `${n} está eligiendo ficha…`, mnPicked: (n, p) => TU(n) ? `Eliges: ${p}` : `${n} elige: ${p}`, mnKeep: 'SAL GRATIS DE LA CÁRCEL', mnKeepPill: 'Libre de cárcel', mnKeepTap: 'Toca para usarla', mnTurnS: 'Tu turno', mnAucS: 'Tu puja', mnDebtS: 'Reúne dinero', mnTradeS: 'Una oferta',
    });
  })();

  /* ---------------- rules ---------------- */
  function rnd(s) { s.rng = (s.rng + 0x6D2B79F5) >>> 0; let t = s.rng; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  function shuffle(s, a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd(s) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  const die = s => 1 + Math.floor(rnd(s) * 6);
  const alive = s => [...Array(s.n).keys()].filter(i => !s.out[i]);
  const owned = (s, seat) => Object.keys(s.own).map(Number).filter(i => s.own[i] === seat);
  const hasSet = (s, seat, i) => SQ[i].k === 'st' && GROUP(SQ[i].g).every(j => s.own[j] === seat);
  const groupBuilt = (s, i) => SQ[i].k === 'st' && GROUP(SQ[i].g).some(j => s.h[j]);
  function rentOf(s, i, o = {}) {
    const q = SQ[i], who = s.own[i];
    if (q.k === 'st') { const h = s.h[i] || 0; return h ? q.r[h] : q.r[0] * (hasSet(s, who, i) ? 2 : 1); }
    if (q.k === 'rr') { const k = RRS.filter(j => s.own[j] === who).length; return 25 * (1 << (k - 1)) * (o.mult || 1); }
    const both = UTS.every(j => s.own[j] === who); return (o.ut10 || both ? 10 : 4) * o.dice;
  }
  function charge(s, from, to, amt) {
    if (amt <= 0) return true; if (to >= 0 && s.out[to]) to = -1;
    if (s.cash[from] >= amt) { s.cash[from] -= amt; if (to >= 0) s.cash[to] += amt; return true; }
    s.debts.push({ who: from, to, amt }); return false;
  }
  const ev = (s, o) => { s.last.ev.push(o); };
  function toJail(s, seat) { s.pos[seat] = 10; s.jail[seat] = true; s.jt[seat] = 0; s.again = false; s.dbl = 0; ev(s, { t: 'jail', seat }); }
  function moveTo(s, seat, to, collect) { const from = s.pos[seat]; s.pos[seat] = to; ev(s, { t: 'move', seat, from, to, steps: (to - from + 40) % 40 }); if (collect && to < from) { s.cash[seat] += 200; ev(s, { t: 'go', seat }); } }
  function land(s, seat, o = {}) {
    const i = s.pos[seat], q = SQ[i];
    if (isProp(i)) {
      const w = s.own[i]; if (w == null) { s.phase = 'buy'; return; }
      if (w === seat || s.mort[i] || s.out[w]) return;
      let dice = o.dice || s.d[0] + s.d[1]; if (o.ut10) { const a = die(s), b = die(s); dice = a + b; ev(s, { t: 'dice', d: [a, b] }); }
      const r = rentOf(s, i, { mult: o.mult, ut10: o.ut10, dice }), E2 = { t: 'rent', seat, to: w, amt: r, sq: i }; ev(s, E2); E2.paid = charge(s, seat, w, r); return;
    }
    if (q.k === 'tax') { const E2 = { t: 'tax', seat, amt: q.v }; ev(s, E2); E2.paid = charge(s, seat, -1, q.v); return; }
    if (q.k === 'gtj') { toJail(s, seat); return; }
    if (q.k === 'ch' || q.k === 'cc') card(s, seat, q.k);
  }
  function card(s, seat, deck) {
    const id = s.decks[deck].shift(), c = DECK[deck][id]; ev(s, { t: 'card', seat, deck, id });
    if (c.k === 'jc') s.jc[deck] = seat; else s.decks[deck].push(id);
    const cash = (from, to, amt) => { if (amt <= 0) return; const E2 = { t: 'cash', from, to, amt }; ev(s, E2); if (from < 0) { s.cash[to] += amt; E2.paid = true; } else E2.paid = charge(s, from, to, amt); };
    const p = s.pos[seat];
    if (c.k === 'go') { moveTo(s, seat, c.to, true); land(s, seat); }
    else if (c.k === 'rr') { const to = RRS.find(j => j > p) ?? RRS[0]; moveTo(s, seat, to, true); land(s, seat, { mult: 2 }); }
    else if (c.k === 'ut') { const to = UTS.find(j => j > p) ?? UTS[0]; moveTo(s, seat, to, true); land(s, seat, { ut10: true }); }
    else if (c.k === 'get') cash(-1, seat, c.v);
    else if (c.k === 'pay') cash(seat, -1, c.v);
    else if (c.k === 'back') { const to = (p + 37) % 40; s.pos[seat] = to; ev(s, { t: 'move', seat, from: p, to, steps: -3 }); land(s, seat); }
    else if (c.k === 'jail') toJail(s, seat);
    else if (c.k === 'rep') { let h = 0, ht = 0; for (const i of owned(s, seat)) { const k = s.h[i] || 0; if (k === 5) ht++; else h += k; } cash(seat, -1, h * c.h + ht * c.ht); }
    else if (c.k === 'payall') for (const o of alive(s)) { if (o !== seat) cash(seat, o, c.v); }
    else if (c.k === 'getall') for (const o of alive(s)) { if (o !== seat) cash(o, seat, c.v); }
  }
  function nextTurn(s) {
    const a = alive(s); if (a.length < 2) return;
    let t = s.turn; do t = (t + 1) % s.n; while (s.out[t]);
    s.turn = t; s.dbl = 0; s.again = false; s.phase = 'roll'; s.turns++;
  }
  function startAuction(s, i, resume) {
    const a = alive(s), st = a.indexOf(s.turn) >= 0 ? a.indexOf(s.turn) : 0, order = a.slice(st).concat(a.slice(0, st));
    s.auction = { sq: i, high: 0, by: -1, active: order, turn: order[0], resume }; s.phase = 'auction';
  }
  function auctionStep(s) {
    const A = s.auction, others = A.active.filter(x => x !== A.by);
    if (!others.length) {
      if (A.by >= 0) { s.cash[A.by] -= A.high; s.own[A.sq] = A.by; ev(s, { t: 'aucwin', seat: A.by, sq: A.sq, amt: A.high }); } else ev(s, { t: 'aucnone', sq: A.sq });
      s.auction = null; if (s.auctQ.length) return startAuction(s, s.auctQ.shift(), A.resume); s.phase = A.resume; return;
    }
    const k = A.active.indexOf(A.turn); let j = k;
    for (let n = 0; n < A.active.length; n++) { j = (j + 1) % A.active.length; if (A.active[j] !== A.by) break; }
    A.turn = A.active[j];
  }
  /* what a debtor could raise by selling every building and mortgaging everything */
  function worthOf(s, seat) { let v = s.cash[seat]; for (const i of owned(s, seat)) { const h = s.h[i] || 0; if (h) v += h * SQ[i].hc / 2; if (!s.mort[i]) v += mortV(i); } return v; }
  function bankrupt(s, seat) {
    const D = s.debts.find(d => d.who === seat), to = D ? D.to : -1; ev(s, { t: 'broke', seat, to });
    for (const i of owned(s, seat)) { const h = s.h[i] || 0; if (h) { s.cash[seat] += h * SQ[i].hc / 2; if (h === 5) s.bankHt++; else s.bankH += h; s.h[i] = 0; } }
    if (to >= 0) {
      s.cash[to] += Math.max(0, s.cash[seat]);
      for (const i of owned(s, seat)) { s.own[i] = to; if (s.mort[i]) charge(s, to, -1, interest(i)); }
      for (const d of ['ch', 'cc']) if (s.jc[d] === seat) s.jc[d] = to;
    } else {
      for (const i of owned(s, seat)) { delete s.own[i]; delete s.mort[i]; s.auctQ.push(i); }
      for (const d of ['ch', 'cc']) if (s.jc[d] === seat) { s.jc[d] = -1; s.decks[d].push(DECK[d].findIndex(c => c.k === 'jc')); }
    }
    s.cash[seat] = 0; s.out[seat] = true; s.debts = s.debts.filter(d => d.who !== seat);
    const a = alive(s);
    if (a.length === 1) { s.res = { winners: a, worth: s.cash.slice() }; s.phase = 'over'; return; }
    if (s.trade && (s.trade.from === seat || s.trade.to === seat)) { s.trade = null; if (s.phase === 'trade') s.phase = s.resume || 'end'; }
    if (s.auction) { s.auction.active = s.auction.active.filter(x => x !== seat); if (s.auction.by === seat) { s.auction.by = -1; s.auction.high = 0; } if (s.auction.turn === seat) auctionStep(s); else if (!s.auction.active.filter(x => x !== s.auction.by).length) auctionStep(s); }
    if (s.turn === seat) { nextTurn(s); }
    if (s.auctQ.length && s.phase !== 'auction') startAuction(s, s.auctQ.shift(), s.phase);
  }
  /* building, selling, mortgaging */
  function canBuild(s, seat, i) {
    const q = SQ[i]; if (q.k !== 'st' || !hasSet(s, seat, i)) return false; const G = GROUP(q.g);
    if (G.some(j => s.mort[j])) return false; const h = s.h[i] || 0; if (h >= 5 || s.cash[seat] < q.hc) return false;
    if (h > Math.min(...G.map(j => s.h[j] || 0))) return false;
    return h === 4 ? s.bankHt > 0 : s.bankH > 0;
  }
  function canSell(s, seat, i) { const q = SQ[i]; if (q.k !== 'st' || s.own[i] !== seat) return false; const h = s.h[i] || 0; return h > 0 && h === Math.max(...GROUP(q.g).map(j => s.h[j] || 0)); }
  const canMort = (s, seat, i) => s.own[i] === seat && !s.mort[i] && !groupBuilt(s, i) && !(s.h[i]);
  const canUnmort = (s, seat, i) => s.own[i] === seat && s.mort[i] && s.cash[seat] >= unmortV(i);
  function tradeOK(s, from, to, T) {
    if (!T || to === from || to == null || s.out[to] || to < 0 || to >= s.n) return false;
    const side = (o, who) => { o = o || {}; const props = o.props || [], cash = o.cash | 0, jc = o.jc || [];
      return cash >= 0 && cash <= s.cash[who] && props.every(i => s.own[i] === who && !groupBuilt(s, i)) && new Set(props).size === props.length && jc.every(d => s.jc[d] === who); };
    const empty = o => !o || (!(o.props || []).length && !(o.cash | 0) && !(o.jc || []).length);
    return side(T.give, from) && side(T.get, to) && !(empty(T.give) && empty(T.get));
  }
  function doTrade(s, from, to, T) {
    const mv = (o, a, b) => { o = o || {}; s.cash[a] -= o.cash | 0; s.cash[b] += o.cash | 0; for (const d of o.jc || []) s.jc[d] = b; for (const i of o.props || []) { s.own[i] = b; if (s.mort[i]) charge(s, b, -1, interest(i)); } };
    mv(T.give, from, to); mv(T.get, to, from);
  }

  const rules = {
    init({ n = 2, first = 0, seed }) {
      const s = { n, rng: (seed == null ? Math.floor(Math.random() * 2e9) : seed) >>> 0, cash: Array(n).fill(1500), pos: Array(n).fill(0), jail: Array(n).fill(false), jt: Array(n).fill(0), out: Array(n).fill(false),
        own: {}, h: {}, mort: {}, bankH: 32, bankHt: 12, decks: {}, jc: { ch: -1, cc: -1 }, turn: first % n, first: first % n, piece: Array(n).fill(-1), phase: 'pick', dbl: 0, again: false, d: [1, 1], auction: null, trade: null, resume: null, debts: [], auctQ: [], tried: {}, turns: 0, last: { ev: [] }, res: null, mv: 0 };
      s.decks.ch = shuffle(s, [...Array(16).keys()]); s.decks.cc = shuffle(s, [...Array(16).keys()]);
      return s;
    },
    turn(s) { if (s.res) return -1; if (s.debts.length) return s.debts[0].who; if (s.phase === 'auction') return s.auction.turn; if (s.phase === 'trade') return s.trade.to; return s.turn; },
    legal(s) { if (s.res) return []; const seat = rules.turn(s), m = ai(s, seat, 'normal', () => .5); if (!m) return []; delete m.wait; return [m]; },
    apply(s0, m, seat) {
      if (!m || s0.res || seat !== rules.turn(s0)) return s0;
      const s = GN.clone(s0); s.mv++; s.last = { t: m.t, seat, ev: [] }; const me = s.turn === seat, D = s.debts[0];
      const ok = (() => {
        switch (m.t) {
          case 'piece': { if (s.phase !== 'pick' || !me || !(m.p >= 0 && m.p < 8) || s.piece.includes(m.p) || s.piece[seat] >= 0) return false; s.piece[seat] = m.p; ev(s, { t: 'piece', seat, p: m.p }); if (s.piece.every(x => x >= 0)) { s.phase = 'roll'; s.turn = s.first; } else s.turn = (s.turn + 1) % s.n; return true; }
          case 'roll': {
            if (D || s.phase !== 'roll' || !me) return false;
            const a = die(s), b = die(s); s.d = [a, b]; ev(s, { t: 'dice', d: [a, b], seat }); const dbl = a === b;
            if (s.jail[seat]) {
              if (dbl) { s.jail[seat] = false; s.jt[seat] = 0; s.again = false; ev(s, { t: 'free', seat }); }
              else { s.jt[seat]++; if (s.jt[seat] < 3) { s.phase = 'end'; s.again = false; return true; } s.jail[seat] = false; s.jt[seat] = 0; charge(s, seat, -1, 50); ev(s, { t: 'free', seat, paid: 1 }); }
            } else if (dbl) { s.dbl++; if (s.dbl >= 3) { ev(s, { t: 'three', seat }); toJail(s, seat); s.phase = 'end'; return true; } s.again = true; ev(s, { t: 'dbl' }); }
            else s.again = false;
            s.phase = 'end'; const to = (s.pos[seat] + a + b) % 40; moveTo(s, seat, to, true); land(s, seat); return true;
          }
          case 'jailPay': if (D || s.phase !== 'roll' || !me || !s.jail[seat] || s.cash[seat] < 50) return false; s.cash[seat] -= 50; s.jail[seat] = false; s.jt[seat] = 0; ev(s, { t: 'free', seat, paid: 1 }); return true;
          case 'jailCard': { if (D || s.phase !== 'roll' || !me || !s.jail[seat]) return false; const d = s.jc.ch === seat ? 'ch' : s.jc.cc === seat ? 'cc' : null; if (!d) return false; s.jc[d] = -1; s.decks[d].push(DECK[d].findIndex(c => c.k === 'jc')); s.jail[seat] = false; s.jt[seat] = 0; ev(s, { t: 'free', seat, card: 1 }); return true; }
          case 'buy': { if (D || s.phase !== 'buy' || !me) return false; const i = s.pos[seat]; if (s.cash[seat] < price(i)) return false; s.cash[seat] -= price(i); s.own[i] = seat; s.phase = 'end'; ev(s, { t: 'buy', seat, sq: i }); return true; }
          case 'auction': if (D || s.phase !== 'buy' || !me) return false; startAuction(s, s.pos[seat], 'end'); return true;
          case 'bid': { const A = s.auction; if (s.phase !== 'auction' || A.turn !== seat) return false; const v = m.v | 0; if (v <= A.high || v > s.cash[seat]) return false; A.high = v; A.by = seat; ev(s, { t: 'bid', seat, amt: v }); auctionStep(s); return true; }
          case 'pass': { const A = s.auction; if (s.phase !== 'auction' || A.turn !== seat) return false; A.active = A.active.filter(x => x !== seat); ev(s, { t: 'bidpass', seat }); if (!A.active.filter(x => x !== A.by).length) { auctionStep(s); return true; } A.turn = A.active[0]; const k = s0.auction.active.indexOf(seat); for (let n = 0; n < s0.auction.active.length; n++) { const c = s0.auction.active[(k + 1 + n) % s0.auction.active.length]; if (A.active.includes(c) && c !== A.by) { A.turn = c; break; } } return true; }
          case 'build': { const i = m.sq; if (!(D ? false : me && (s.phase === 'roll' || s.phase === 'end')) || !canBuild(s, seat, i)) return false; const h = s.h[i] || 0; s.cash[seat] -= SQ[i].hc; if (h === 4) { s.bankHt--; s.bankH += 4; } else s.bankH--; s.h[i] = h + 1; ev(s, { t: 'built', seat, sq: i }); return true; }
          case 'sell': {
            const i = m.sq; if (!((D && D.who === seat) || (me && (s.phase === 'roll' || s.phase === 'end'))) || !canSell(s, seat, i)) return false;
            const h = s.h[i], hc = SQ[i].hc;
            if (h === 5 && s.bankH < 4) { for (const j of GROUP(SQ[i].g)) { const k = s.h[j] || 0; s.cash[seat] += k * hc / 2; if (k === 5) s.bankHt++; else s.bankH += k; s.h[j] = 0; } }
            else { s.cash[seat] += hc / 2; if (h === 5) { s.bankHt++; s.bankH -= 4; } else s.bankH++; s.h[i] = h - 1; }
            ev(s, { t: 'sold', seat, sq: i }); return true;
          }
          case 'mort': { const i = m.sq; if (!((D && D.who === seat) || (me && (s.phase === 'roll' || s.phase === 'end'))) || !canMort(s, seat, i)) return false; s.mort[i] = true; s.cash[seat] += mortV(i); ev(s, { t: 'mort', seat, sq: i }); return true; }
          case 'unmort': { const i = m.sq; if (D || !me || !(s.phase === 'roll' || s.phase === 'end') || !canUnmort(s, seat, i)) return false; s.cash[seat] -= unmortV(i); delete s.mort[i]; ev(s, { t: 'unmort', seat, sq: i }); return true; }
          case 'offer': { if (D || !me || !(s.phase === 'roll' || s.phase === 'end') || !tradeOK(s, seat, m.to, m)) return false; s.trade = { from: seat, to: m.to, give: m.give || {}, get: m.get || {} }; s.resume = s.phase; s.phase = 'trade'; s.tried[m.key || ''] = 1; ev(s, { t: 'offer', seat, to: m.to }); return true; }
          case 'accept': { const T = s.trade; if (s.phase !== 'trade' || T.to !== seat) return false; s.phase = s.resume; s.trade = null; if (!tradeOK(s, T.from, T.to, T)) { ev(s, { t: 'nodeal', seat }); return true; } doTrade(s, T.from, T.to, T); ev(s, { t: 'deal', seat, from: T.from, give: (T.give || {}).cash | 0, get: (T.get || {}).cash | 0 }); return true; }
          case 'decline': { if (s.phase !== 'trade' || s.trade.to !== seat) return false; s.phase = s.resume; s.trade = null; ev(s, { t: 'nodeal', seat }); return true; }
          case 'pay': { if (!D || D.who !== seat || s.cash[seat] < D.amt) return false; s.cash[seat] -= D.amt; if (D.to >= 0 && !s.out[D.to]) s.cash[D.to] += D.amt; s.debts.shift(); ev(s, { t: 'paid', seat, to: D.to, amt: D.amt }); return true; }
          case 'bankrupt': { if (!D || D.who !== seat || worthOf(s, seat) >= D.amt) return false; bankrupt(s, seat); return true; }
          case 'end': {
            if (D || !me || s.phase !== 'end') return false;
            if (s.again && !s.jail[seat]) { s.phase = 'roll'; s.again = false; } else nextTurn(s);
            return true;
          }
        }
        return false;
      })();
      return ok ? s : s0;
    },
    result: s => s.res,
  };

  /* ---------------- computer players ---------------- */
  function reserveOf(s, seat, level) {
    if (level === 'easy') return 60;
    let top = 0; for (const k in s.own) { const w = s.own[k]; if (w !== seat && !s.mort[k] && !s.out[w]) { const i = +k; const r = SQ[i].k === 'st' ? rentOf(s, i) : SQ[i].k === 'rr' ? rentOf(s, i) : 40; top = Math.max(top, r); } }
    return level === 'hard' ? Math.max(100, Math.min(600, top * .7)) : Math.max(150, Math.min(450, top * .5));
  }
  /* how much a player's position is worth, for trades and auctions: property value plus a bonus for whole groups */
  function worth(s, seat) {
    let v = s.cash[seat];
    for (const i of owned(s, seat)) v += s.mort[i] ? price(i) * .45 : price(i);
    for (let g = 0; g < 8; g++) { const G = GROUP(g); if (G.every(j => s.own[j] === seat)) v += G.reduce((a, j) => a + price(j), 0) * 1.6 + G.reduce((a, j) => a + (s.h[j] || 0) * SQ[j].hc, 0); }
    const r = RRS.filter(j => s.own[j] === seat).length; v += [0, 0, 60, 180, 360][r];
    return v;
  }
  function tradeValue(s, me, other, T, giver) {
    /* the change in (my worth - their worth) if the trade happens; T is written from the giver's side */
    const t = GN.clone(s); const from = giver, to = giver === me ? other : me; doTrade(t, from, to, T); t.debts = [];
    return (worth(t, me) - worth(s, me)) - (worth(t, other) - worth(s, other)) * .9;
  }
  function raise(s, seat) {
    /* sell buildings on the cheapest groups first, then mortgage lots outside whole groups, then the rest */
    const mine = owned(s, seat);
    const sell = mine.filter(i => canSell(s, seat, i)).sort((a, b) => SQ[a].hc - SQ[b].hc)[0]; if (sell != null) return { t: 'sell', sq: sell };
    const m = mine.filter(i => canMort(s, seat, i)).sort((a, b) => (hasSet(s, seat, a) - hasSet(s, seat, b)) || price(a) - price(b))[0]; if (m != null) return { t: 'mort', sq: m };
    return null;
  }
  function ai(s, seat, level, rand = Math.random) {
    if (s.res || seat !== rules.turn(s)) return null;
    const wait = 650 + rand() * 450, res = reserveOf(s, seat, level), D = s.debts[0];
    if (s.phase === 'pick') { const free = [0, 1, 2, 3, 4, 5, 6, 7].filter(p => !s.piece.includes(p)); return { t: 'piece', p: free[Math.floor(rand() * free.length)], wait: wait + 200 }; }
    if (D) { if (s.cash[seat] >= D.amt) return { t: 'pay', wait }; const r = raise(s, seat); return r ? { ...r, wait } : { t: 'bankrupt', wait }; }
    if (s.phase === 'trade') { const T = s.trade, v = tradeValue(s, seat, T.from, T, T.from); const need = level === 'easy' ? -40 : level === 'hard' ? 40 : 10; return { t: v > need ? 'accept' : 'decline', wait: wait + 500 }; }
    if (s.phase === 'auction') {
      const A = s.auction, i = A.sq, mine = groupOf(i).filter(j => s.own[j] === seat).length, total = groupOf(i).length;
      const blocks = alive(s).some(o => o !== seat && groupOf(i).filter(j => s.own[j] === o).length === total - 1);
      let cap = price(i) * (mine === total - 1 ? 2 : blocks ? 1.4 : mine ? 1.15 : 1) * (level === 'easy' ? .7 + rand() * .5 : level === 'hard' ? 1.1 : 1);
      cap = Math.min(cap, s.cash[seat] - res * (level === 'hard' ? .4 : .6));
      const step = A.high < 100 ? 10 : 20, bid = A.high + step + (level === 'easy' ? Math.floor(rand() * 3) * 5 : 0);
      return bid <= cap ? { t: 'bid', v: bid, wait } : { t: 'pass', wait };
    }
    if (seat !== s.turn) return null;
    const mine = owned(s, seat);
    if (s.phase === 'buy') {
      const i = s.pos[seat], p = price(i), completes = groupOf(i).every(j => j === i || s.own[j] === seat);
      const go = s.cash[seat] >= p && (s.cash[seat] - p >= res * (completes ? .2 : level === 'easy' ? rand() : 1) || (level === 'hard' && s.cash[seat] - p >= 40));
      return { t: go ? 'buy' : 'auction', wait };
    }
    if (s.phase === 'roll' || s.phase === 'end') {
      /* develop: lift mortgages on whole groups, then build evenly, keeping a reserve */
      const um = mine.filter(i => s.mort[i] && s.cash[seat] - unmortV(i) >= res * 1.6).sort((a, b) => hasSet(s, seat, b) - hasSet(s, seat, a))[0]; if (um != null && level !== 'easy') return { t: 'unmort', sq: um, wait };
      const bl = mine.filter(i => canBuild(s, seat, i) && s.cash[seat] - SQ[i].hc >= res * (level === 'hard' ? .8 : 1) && (level !== 'normal' || (s.h[i] || 0) < 5)).sort((a, b) => (s.h[a] || 0) - (s.h[b] || 0) || SQ[b].r[3] - SQ[a].r[3])[0]; if (bl != null && (level !== 'easy' || rand() < .6)) return { t: 'build', sq: bl, wait: wait * .6 };
      /* propose a deal for the one lot missing from a group (normal and hard only), once per lot and price */
      if (level !== 'easy') for (let g = 0; g < 8; g++) {
        const G = GROUP(g), have = G.filter(j => s.own[j] === seat), miss = G.filter(j => s.own[j] !== seat);
        if (have.length !== G.length - 1 || miss.length !== 1) continue; const i = miss[0], o = s.own[i]; if (o == null || s.out[o] || groupBuilt(s, i)) continue;
        const bonus = G.reduce((a, j) => a + price(j), 0) * 1.6, cash = Math.min(Math.round((price(i) + bonus * .55) / 10) * 10, s.cash[seat] - Math.round(res * .5));
        const key = seat + ':' + i + ':' + Math.floor(cash / 100) + ':' + (s.turns >> 3); if (cash < price(i) || s.tried[key]) continue;
        return { t: 'offer', to: o, give: { cash }, get: { props: [i] }, key, wait: wait + 300 };
      }
    }
    if (s.phase === 'roll') {
      if (s.jail[seat]) {
        const late = Object.values(s.h).reduce((a, b) => a + b, 0) >= 8;
        if (s.jc.ch === seat || s.jc.cc === seat) { if (!(late && level === 'hard')) return { t: 'jailCard', wait }; }
        else if (s.cash[seat] >= 50 + res * .5 && !(late && level !== 'easy') && s.jt[seat] < 2) return { t: 'jailPay', wait };
      }
      return { t: 'roll', wait };
    }
    if (s.phase === 'end') return { t: 'end', wait };
    return null;
  }

  /* ---------------- the board: a classic layout drawn on one canvas ---------------- */
  const SEATC = ['#e8303a', '#2f7fe6', '#2fb84f', '#f2b81e', '#9b4fe0', '#ff7a1a', '#1fc9c9', '#ef5fa7'];
  const BS = 11.3, BC = 1.6, BW = .9, PX = 2048, U = PX / BS, TOP = .15;
  /* the bank's cash register: a heavy, ornate brass machine of the 1890s. It rises up in the middle of the board,
     rings up the amount on its tabs and opens its drawer to take in or pay out the money */
  function registerFig() {
    const g = new T.Group(), M = (c, o = {}) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: .4 }, o));
    const scroll = E.tex.canvas('mnregorn', 512, 512, (x, w, h) => { /* embossed brass scrollwork */
      const bg = x.createLinearGradient(0, 0, w, h); bg.addColorStop(0, '#f6d77a'); bg.addColorStop(.5, '#c9962e'); bg.addColorStop(1, '#f0c95e'); x.fillStyle = bg; x.fillRect(0, 0, w, h);
      x.lineCap = 'round'; const swirl = (cx, cy, r, d) => { for (const [col, off] of [['rgba(90,55,5,.55)', 3], ['rgba(255,245,200,.7)', 0]]) { x.strokeStyle = col; x.lineWidth = 7; x.beginPath(); for (let t = 0; t < 4 * Math.PI; t += .1) { const rr = r * (1 - t / (4.6 * Math.PI)); const px = cx + off + Math.cos(t * d) * rr, py = cy + off + Math.sin(t * d) * rr; t ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke(); } };
      [[128, 128, 1], [384, 128, -1], [128, 384, -1], [384, 384, 1]].forEach(([cx, cy, d]) => swirl(cx, cy, 92, d));
      x.strokeStyle = 'rgba(90,55,5,.5)'; x.lineWidth = 10; x.strokeRect(12, 12, w - 24, h - 24); x.strokeStyle = 'rgba(255,245,200,.6)'; x.lineWidth = 4; x.strokeRect(24, 24, w - 48, h - 48);
      for (let i = 0; i < 4; i++) { x.fillStyle = 'rgba(255,245,200,.8)'; x.beginPath(); x.arc(256, 256, 22 - i * 4, 0, Math.PI * 2); x.fill(); x.fillStyle = 'rgba(120,75,10,.5)'; x.beginPath(); x.arc(256, 256, 18 - i * 4, 0, Math.PI * 2); x.fill(); }
    }, true);
    const brass = M(0xd8b060, { map: scroll, metalness: .75, roughness: .38 }), brassP = M(0xd8a93a, { metalness: .9, roughness: .28 }), wood = M(0x4a1c08, { roughness: .5 }), dark = M(0x1a1410, { roughness: .5 }), marble = M(0xf2efe8, { roughness: .25 });
    const add = (geo, mat, x, y, z, par = g) => { const o = new T.Mesh(geo, mat); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; par.add(o); return o; };
    /* ball feet and the plinth */
    [[-.42, -.3], [.42, -.3], [-.42, .3], [.42, .3]].forEach(([x, z]) => add(new T.SphereGeometry(.05, 14, 10), brassP, x, .04, z));
    add(E.roundedBox(1.0, .06, .74, .03, .01, 2), brassP, 0, .06, 0);
    /* the cash drawer in a mahogany case */
    add(E.roundedBox(.98, .2, .72, .03, .01, 2), wood, 0, .12, 0);
    const drawer = new T.Group(); drawer.position.set(0, .14, .02); g.add(drawer);
    add(E.roundedBox(.84, .15, .66, .02, .008, 2), wood, 0, 0, 0, drawer);
    add(new T.BoxGeometry(.8, .005, .62), M(0x3a1a0a), 0, .148, 0, drawer);
    /* inside the drawer: stacks of dollar bills in four bins, and coin cups in front */
    const billM = new T.MeshStandardMaterial({ roughness: .75, map: E.tex.canvas('mnregbill', 256, 128, (x, w, h) => { x.fillStyle = '#9fdcaa'; x.fillRect(0, 0, w, h); x.strokeStyle = '#2f7a43'; x.lineWidth = 8; x.strokeRect(6, 6, w - 12, h - 12); x.lineWidth = 3; x.strokeRect(18, 18, w - 36, h - 36); x.fillStyle = '#c8efd0'; x.beginPath(); x.ellipse(w / 2, h / 2, 34, 40, 0, 0, Math.PI * 2); x.fill(); x.strokeStyle = '#2f7a43'; x.stroke(); x.fillStyle = '#1f5a30'; x.font = '800 50px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('$', w / 2, h / 2 + 2); x.font = '800 26px Georgia, serif'; x.fillText('1', 34, 34); x.fillText('1', w - 34, h - 34); }, true) });
    const billSide = M(0x6fbf80, { roughness: .8 });
    [-.3, -.1, .1, .3].forEach((x, k) => { if (k) add(new T.BoxGeometry(.008, .05, .44), wood, x - .1, .175, .1, drawer);
      for (let j = 0; j < 5; j++) { const b = add(new T.BoxGeometry(.17, .008, .3), [billSide, billSide, billM, billSide, billSide, billSide], x + (j % 2 ? .006 : -.004), .156 + j * .009, .12 + (j % 2 ? .008 : 0), drawer); b.rotation.y = (j % 2 ? .03 : -.02); } });
    [-.3, -.1, .1, .3].forEach(x => { add(new T.CylinderGeometry(.05, .045, .03, 20, 1, true), wood, x, .165, -.17, drawer).material.side = T.DoubleSide; for (let j = 0; j < 3; j++) add(new T.CylinderGeometry(.03, .03, .01, 16), brassP, x + (j - 1) * .012, .156 + j * .008, -.17, drawer); });
    add(new T.BoxGeometry(.88, .17, .03), wood, 0, .01, .34, drawer); add(new T.TorusGeometry(.04, .01, 8, 20, Math.PI), brassP, 0, .02, .36, drawer).rotation.z = Math.PI;
    /* the ornate body with its sloping keyboard */
    add(E.roundedBox(.9, .44, .5, .04, .015, 2), brass, 0, .22, -.08);
    const kb = new T.Group(); kb.position.set(0, .48, .2); kb.rotation.x = -.62; g.add(kb);
    add(new T.BoxGeometry(.88, .03, .42), brassP, 0, 0, 0, kb);
    const keyTop = n => E.tex.canvas('mnregkey' + n, 64, 64, (x, w, h) => { x.fillStyle = '#fbf8ef'; x.beginPath(); x.arc(32, 32, 30, 0, Math.PI * 2); x.fill(); x.strokeStyle = '#1a1410'; x.lineWidth = 4; x.stroke(); x.fillStyle = '#1a1410'; x.font = '700 26px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(n, 32, 34); }, true);
    const vals = [['1', '2', '3', '4', '5', '6', '7'], ['10', '20', '30', '40', '50', '60', '70'], ['$1', '$2', '$3', '$4', '$5', '$6', '$7']];
    vals.forEach((row, r) => row.forEach((v, c) => { const stem = add(new T.CylinderGeometry(.008, .008, .05, 6), brassP, -.33 + c * .11, .03, -.14 + r * .13, kb); const cap = add(new T.CylinderGeometry(.04, .04, .018, 20), [dark, new T.MeshStandardMaterial({ map: keyTop(v), roughness: .3 }), dark], -.33 + c * .11, .06, -.14 + r * .13, kb); }));
    add(new T.BoxGeometry(.92, .04, .14), marble, 0, .44, .37); /* the marble change shelf */
    /* the top: the amount window, a crest and the tabs that pop up */
    add(E.roundedBox(.7, .3, .3, .03, .01, 2), brass, 0, .66, -.16);
    /* the amount sign on top, tipped back toward the players: a brass frame, a glass window and the tab that pops up behind it */
    const sign = new T.Group(); sign.position.set(0, .95, -.04); sign.rotation.x = -.75; g.add(sign); /* stands on top of the upper case, so nothing hides the window */
    add(E.roundedBox(.62, .3, .05, .02, .008, 2), brass, 0, 0, 0, sign); /* the frame stands from 0 up to .3 */
    const cs = new T.Shape(); cs.moveTo(-.22, 0); cs.quadraticCurveTo(-.2, .1, -.08, .12); cs.quadraticCurveTo(0, .2, .08, .12); cs.quadraticCurveTo(.2, .1, .22, 0); cs.closePath();
    add(new T.ExtrudeGeometry(cs, { depth: .04, bevelEnabled: true, bevelSize: .006, bevelThickness: .006, bevelSegments: 2 }), brassP, 0, .3, -.02, sign); /* the crest sits on top of the frame, clear of the window */
    add(new T.SphereGeometry(.03, 14, 10), brassP, 0, .52, .0, sign);
    const tabM = new T.MeshBasicMaterial({ toneMapped: false }); const tab = new T.Mesh(new T.PlaneGeometry(.48, .19), tabM); tab.position.set(0, .15, .052); tab.scale.y = .01; sign.add(tab); /* fills the window when it pops up */
    const glass = new T.Mesh(new T.PlaneGeometry(.52, .22), new T.MeshStandardMaterial({ color: 0x9ad0d0, transparent: true, opacity: .18, roughness: .05, metalness: .3 })); glass.position.set(0, .15, .058); sign.add(glass);
    [-.28, .28].forEach(x => add(new T.CylinderGeometry(.018, .018, .28, 10), brassP, x, .15, .05, sign));
    /* the crank on the side */
    const crank = new T.Group(); crank.position.set(.47, .34, -.05); g.add(crank);
    add(new T.CylinderGeometry(.05, .05, .04, 18), brassP, .02, 0, 0, crank).rotation.z = Math.PI / 2;
    const arm = add(new T.BoxGeometry(.03, .2, .03), brassP, .05, -.09, 0, crank); add(new T.CylinderGeometry(.022, .022, .08, 12), wood, .09, -.18, 0, crank).rotation.z = Math.PI / 2;
    g.userData = { drawer, tab, tabM, crank };
    return g;
  }
  /* the backs of the Chance and Community Chest cards: a big red question mark, and a blue chest overflowing with money bags */
  function cardBackTex(deck) {
    return E.tex.canvas('mnback2' + deck, 760, 480, (x, w, h) => {
      const rr = (X, Y, W, H, r) => { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + W, Y, X + W, Y + H, r); x.arcTo(X + W, Y + H, X, Y + H, r); x.arcTo(X, Y + H, X, Y, r); x.arcTo(X, Y, X + W, Y, r); x.closePath(); };
      const ch = deck === 'ch', g = x.createLinearGradient(0, 0, w, h);
      if (ch) { g.addColorStop(0, '#ffb24a'); g.addColorStop(1, '#f07a12'); } else { g.addColorStop(0, '#fbe98c'); g.addColorStop(1, '#efc94a'); }
      x.fillStyle = g; x.fillRect(0, 0, w, h);
      /* fine diagonal sheen and a double white border */
      x.save(); x.globalAlpha = .08; x.fillStyle = '#fff'; for (let i = -h; i < w; i += 26) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 12, 0); x.lineTo(i + 12 + h, h); x.lineTo(i + h, h); x.fill(); } x.restore();
      x.strokeStyle = '#fffaf0'; x.lineWidth = 12; rr(22, 22, w - 44, h - 44, 30); x.stroke(); x.lineWidth = 3; rr(42, 42, w - 84, h - 84, 22); x.stroke();
      if (ch) {
        /* little faint question marks around the big one */
        x.save(); x.globalAlpha = .16; x.fillStyle = '#b8320a'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '400 64px "Lilita One", Fredoka, sans-serif';
        [[110, 110, -.3], [650, 110, .3], [110, 370, .25], [650, 370, -.25], [190, 240, -.15], [570, 240, .15]].forEach(([X, Y, a]) => { x.save(); x.translate(X, Y); x.rotate(a); x.fillText('?', 0, 0); x.restore(); }); x.restore();
        x.save(); x.translate(w / 2, h / 2 + 18); x.rotate(-.08); x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '400 360px "Lilita One", Fredoka, sans-serif';
        x.fillStyle = 'rgba(90,20,0,.35)'; x.fillText('?', 12, 14);
        x.lineJoin = 'round'; x.lineWidth = 22; x.strokeStyle = '#fff4e2'; x.strokeText('?', 0, 0); x.lineWidth = 9; x.strokeStyle = '#6e0c08'; x.strokeText('?', 0, 0);
        const qg = x.createLinearGradient(0, -170, 0, 170); qg.addColorStop(0, '#ff4a3a'); qg.addColorStop(.55, '#d8180e'); qg.addColorStop(1, '#9e0c06'); x.fillStyle = qg; x.fillText('?', 0, 0);
        x.globalAlpha = .35; x.fillStyle = '#fff'; x.fillText('?', -6, -8); x.globalAlpha = 1; x.fillStyle = qg; x.fillText('?', -2, -2); x.restore();
        return;
      }
      /* Community Chest: an open blue chest, money bags and coins spilling over the rim */
      const cx = w / 2, cy = h / 2 + 46;
      x.fillStyle = 'rgba(80,60,0,.25)'; x.beginPath(); x.ellipse(cx, cy + 112, 210, 22, 0, 0, Math.PI * 2); x.fill();
      /* lid, tipped open behind */
      const lg = x.createLinearGradient(0, cy - 190, 0, cy - 60); lg.addColorStop(0, '#5a8fe0'); lg.addColorStop(1, '#1f4ea8'); x.fillStyle = lg;
      x.beginPath(); x.moveTo(cx - 178, cy - 52); x.lineTo(cx - 160, cy - 160); x.quadraticCurveTo(cx, cy - 230, cx + 160, cy - 160); x.lineTo(cx + 178, cy - 52); x.closePath(); x.fill(); x.strokeStyle = '#0f2e6e'; x.lineWidth = 5; x.stroke();
      x.strokeStyle = '#e8b832'; x.lineWidth = 12; x.beginPath(); x.moveTo(cx - 168, cy - 100); x.quadraticCurveTo(cx, cy - 172, cx + 168, cy - 100); x.stroke();
      [-110, 110].forEach(d => { x.fillStyle = '#e8b832'; x.beginPath(); x.moveTo(cx + d - 12, cy - 54); x.lineTo(cx + d * .92 - 12, cy - 176); x.lineTo(cx + d * .92 + 12, cy - 178); x.lineTo(cx + d + 12, cy - 54); x.fill(); });
      /* money bags */
      const bag = (X, Y, s, tilt) => { x.save(); x.translate(X, Y); x.rotate(tilt); x.scale(s, s);
        const bg = x.createRadialGradient(-18, -10, 6, 0, 0, 70); bg.addColorStop(0, '#f1dcab'); bg.addColorStop(1, '#b68a4a'); x.fillStyle = bg;
        x.beginPath(); x.moveTo(-18, -52); x.bezierCurveTo(-70, -30, -74, 50, 0, 56); x.bezierCurveTo(74, 50, 70, -30, 18, -52); x.closePath(); x.fill(); x.strokeStyle = '#6e4a1a'; x.lineWidth = 4; x.stroke();
        x.beginPath(); x.moveTo(-18, -52); x.lineTo(-30, -78); x.lineTo(-8, -66); x.lineTo(0, -84); x.lineTo(8, -66); x.lineTo(30, -78); x.lineTo(18, -52); x.closePath(); x.fill(); x.stroke();
        x.strokeStyle = '#7a1e12'; x.lineWidth = 7; x.beginPath(); x.moveTo(-20, -50); x.quadraticCurveTo(0, -42, 20, -50); x.stroke();
        x.fillStyle = '#2f6b3a'; x.font = '800 54px Fredoka, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('$', 0, 8); x.restore(); };
      bag(cx - 82, cy - 92, 1.05, -.25); bag(cx + 86, cy - 96, 1, .22); bag(cx + 4, cy - 118, 1.18, .02);
      /* coins */
      [[-140, -58], [-118, -66], [128, -60], [150, -54], [40, -60], [-40, -62]].forEach(([dx, dy], i) => { x.fillStyle = '#f7d046'; x.strokeStyle = '#a8740e'; x.lineWidth = 3; x.beginPath(); x.ellipse(cx + dx, cy + dy, 22, 9, 0, 0, Math.PI * 2); x.fill(); x.stroke(); });
      /* chest body with planks, gold bands and a lock plate */
      const bgd = x.createLinearGradient(0, cy - 60, 0, cy + 110); bgd.addColorStop(0, '#3b74d4'); bgd.addColorStop(1, '#183f8c'); x.fillStyle = bgd;
      rr(cx - 180, cy - 60, 360, 170, 16); x.fill(); x.strokeStyle = '#0f2e6e'; x.lineWidth = 5; x.stroke();
      x.strokeStyle = 'rgba(10,30,80,.45)'; x.lineWidth = 3; [cy - 4, cy + 52].forEach(Y => { x.beginPath(); x.moveTo(cx - 176, Y); x.lineTo(cx + 176, Y); x.stroke(); });
      x.fillStyle = '#e8b832'; [-110, 110].forEach(d => { x.fillRect(cx + d - 13, cy - 60, 26, 170); }); x.fillRect(cx - 180, cy - 64, 360, 16);
      x.strokeStyle = '#a8740e'; x.lineWidth = 2; [-110, 110].forEach(d => { x.strokeRect(cx + d - 13, cy - 60, 26, 170); });
      rr(cx - 30, cy - 34, 60, 70, 10); x.fillStyle = '#f2c94a'; x.fill(); x.strokeStyle = '#8a5e0a'; x.lineWidth = 4; x.stroke();
      x.fillStyle = '#3a2606'; x.beginPath(); x.arc(cx, cy - 6, 9, 0, Math.PI * 2); x.fill(); x.fillRect(cx - 4, cy - 2, 8, 22);
      x.fillStyle = 'rgba(255,255,255,.18)'; rr(cx - 170, cy - 44, 340, 18, 9); x.fill();
    }, true);
  }
  const FONT = (w, s) => `${w} ${s}px "Fredoka", "Arial Rounded MT Bold", Arial, sans-serif`;
  const esc = x => String(x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  /* each space: its rectangle on the board (board units, 0..BS) and the direction toward the middle */
  function rectOf(i) {
    if (i === 0) return { x: BS - BC, y: BS - BC, w: BC, h: BC, side: 0 }; if (i === 10) return { x: 0, y: BS - BC, w: BC, h: BC, side: 1 };
    if (i === 20) return { x: 0, y: 0, w: BC, h: BC, side: 2 }; if (i === 30) return { x: BS - BC, y: 0, w: BC, h: BC, side: 3 };
    if (i < 10) return { x: BS - BC - i * BW, y: BS - BC, w: BW, h: BC, side: 0 };
    if (i < 20) { const k = i - 10; return { x: 0, y: BS - BC - k * BW, w: BC, h: BW, side: 1 }; }
    if (i < 30) { const k = i - 20; return { x: BC + (k - 1) * BW, y: 0, w: BW, h: BC, side: 2 }; }
    const k = i - 30; return { x: BS - BC, y: BC + (k - 1) * BW, w: BC, h: BW, side: 3 };
  }
  const INWARD = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  const centerOf = i => { const r = rectOf(i); return { x: r.x + r.w / 2 - BS / 2, z: r.y + r.h / 2 - BS / 2 }; };
  function wrap(x, text, maxW) { const words = String(text).split(/\s+/), lines = []; let cur = ''; for (const w of words) { const t = cur ? cur + ' ' + w : w; if (x.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; } if (cur) lines.push(cur); return lines; }
  function textBlock(x, text, cx, y, maxW, size, weight = 700, lh = 1.08) { x.font = FONT(weight, size); let lines = wrap(x, text, maxW); while (lines.some(l => x.measureText(l).width > maxW) && size > 9) { size -= 1; x.font = FONT(weight, size); lines = wrap(x, text, maxW); } lines.forEach((l, k) => x.fillText(l, cx, y + k * size * lh)); return y + lines.length * size * lh; }
  function icon(x, kind, cx, cy, s, col) {
    x.save(); x.translate(cx, cy); x.fillStyle = col || '#222'; x.strokeStyle = col || '#222'; x.lineWidth = s * .08; x.lineJoin = 'round';
    if (kind === 'rr') { /* a steam engine */ x.fillRect(-s * .5, -s * .05, s * .75, s * .3); x.fillRect(s * .1, -s * .35, s * .32, s * .35); x.fillRect(-s * .38, -s * .32, s * .12, s * .28); x.beginPath(); x.moveTo(s * .25, s * .25); x.lineTo(s * .5, s * .25); x.lineTo(s * .55, s * .05); x.lineTo(s * .25, s * .05); x.fill(); for (const a of [-.35, -.05, .22]) { x.beginPath(); x.arc(s * a, s * .32, s * .11, 0, 7); x.fill(); } }
    else if (kind === 'bulb') { x.beginPath(); x.arc(0, -s * .1, s * .3, Math.PI * .8, Math.PI * 2.2); x.lineTo(s * .12, s * .3); x.lineTo(-s * .12, s * .3); x.closePath(); x.fillStyle = '#ffd84a'; x.fill(); x.stroke(); x.fillStyle = '#777'; x.fillRect(-s * .13, s * .3, s * .26, s * .14); }
    else if (kind === 'tap') { x.fillStyle = '#4e86c8'; x.fillRect(-s * .45, -s * .15, s * .6, s * .18); x.fillRect(s * .05, -s * .15, s * .16, s * .42); x.fillRect(-s * .27, -s * .38, s * .1, s * .25); x.fillRect(-s * .4, -s * .44, s * .36, s * .08); x.beginPath(); x.arc(s * .13, s * .45, s * .07, 0, 7); x.fill(); }
    else if (kind === 'chest') { x.fillStyle = '#2e6db5'; x.fillRect(-s * .4, -s * .08, s * .8, s * .42); x.beginPath(); x.moveTo(-s * .4, -s * .08); x.quadraticCurveTo(0, -s * .48, s * .4, -s * .08); x.fill(); x.fillStyle = '#f2c13a'; x.fillRect(-s * .4, -s * .1, s * .8, s * .07); x.fillRect(-s * .06, -s * .04, s * .12, s * .14); }
    else if (kind === 'ring') { x.strokeStyle = '#c9a23a'; x.lineWidth = s * .1; x.beginPath(); x.arc(0, s * .12, s * .26, 0, 7); x.stroke(); x.fillStyle = '#9fd8ff'; x.beginPath(); x.moveTo(0, -s * .44); x.lineTo(s * .16, -s * .26); x.lineTo(0, -s * .1); x.lineTo(-s * .16, -s * .26); x.closePath(); x.fill(); }
    else if (kind === 'gem') { x.fillStyle = '#7c7c7c'; x.beginPath(); x.moveTo(-s * .38, -s * .14); x.lineTo(-s * .2, -s * .36); x.lineTo(s * .2, -s * .36); x.lineTo(s * .38, -s * .14); x.lineTo(0, s * .38); x.closePath(); x.fill(); x.strokeStyle = '#ddd'; x.lineWidth = s * .03; x.beginPath(); x.moveTo(-s * .38, -s * .14); x.lineTo(s * .38, -s * .14); x.moveTo(-s * .12, -s * .14); x.lineTo(0, s * .38); x.lineTo(s * .12, -s * .14); x.stroke(); }
    else if (kind === 'car') { x.fillStyle = '#d22'; x.beginPath(); x.moveTo(-s * .5, s * .15); x.lineTo(-s * .45, -s * .05); x.lineTo(-s * .2, -s * .08); x.lineTo(-s * .05, -s * .3); x.lineTo(s * .25, -s * .3); x.lineTo(s * .38, -s * .06); x.lineTo(s * .5, -s * .02); x.lineTo(s * .5, s * .15); x.closePath(); x.fill(); x.fillStyle = '#222'; for (const a of [-.28, .3]) { x.beginPath(); x.arc(s * a, s * .17, s * .12, 0, 7); x.fill(); } }
    else if (kind === 'cop') { x.fillStyle = '#1b3f8a'; x.beginPath(); x.arc(0, s * .2, s * .32, Math.PI, 0); x.fill(); x.fillRect(-s * .36, -s * .2, s * .72, s * .2); x.fillStyle = '#f2c13a'; x.beginPath(); x.arc(0, -s * .1, s * .08, 0, 7); x.fill(); x.fillStyle = '#f1c9a5'; x.beginPath(); x.arc(0, s * .25, s * .2, 0, 7); x.fill(); }
    x.restore();
  }
  /* the people on the board are drawn once as detailed illustrations on their own canvas (400 x 620 units: outlines, shading, proper proportions) */
  const INK = '#1d1a26';
  function fig(draw) {
    const c = document.createElement('canvas'); c.width = 600; c.height = 930; const x = c.getContext('2d'); x.scale(1.5, 1.5); x.lineJoin = x.lineCap = 'round'; x.strokeStyle = INK; x.lineWidth = 4.5; draw(x); return c;
  }
  function P(x, d, fill, shadeSide) { /* fill and outline a path given as an svg-like list; optional cel shadow on one side */
    const path = new Path2D(d); x.fillStyle = fill; x.fill(path);
    if (shadeSide) { x.save(); x.clip(path); x.fillStyle = 'rgba(10,8,30,.22)'; x.fillRect(shadeSide, 0, 600, 1000); x.restore(); }
    x.stroke(path); return path;
  }
  function headShape(x, mood) {
    P(x, 'M156 112 C150 100 148 118 152 128 C156 140 166 138 166 128 Z', '#eab48c'); P(x, 'M244 112 C250 100 252 118 248 128 C244 140 234 138 234 128 Z', '#d99f78');
    const head = P(x, 'M200 46 C238 46 248 78 247 112 C246 150 226 178 200 178 C174 178 154 150 153 112 C152 78 162 46 200 46 Z', '#f1c49c', 206);
    x.save(); x.clip(head); x.fillStyle = 'rgba(255,255,255,.18)'; x.beginPath(); x.ellipse(182, 92, 22, 30, -.3, 0, 7); x.fill(); x.restore();
    for (const ex of [181, 219]) { P(x, `M${ex - 11} 112 C${ex - 6} 104 ${ex + 6} 104 ${ex + 11} 112 C${ex + 6} 118 ${ex - 6} 118 ${ex - 11} 112 Z`, '#fff'); x.fillStyle = '#3a2618'; x.beginPath(); x.arc(ex + (mood === 'stern' ? 2 : 0), 112, 5.2, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(ex + 1.5, 110, 1.6, 0, 7); x.fill(); }
    x.lineWidth = 6; x.strokeStyle = '#4a2c18'; x.beginPath(); if (mood === 'stern') { x.moveTo(166, 96); x.lineTo(193, 101); x.moveTo(234, 96); x.lineTo(207, 101); } else { x.moveTo(168, 101); x.lineTo(193, 94); x.moveTo(232, 101); x.lineTo(207, 94); } x.stroke();
    x.lineWidth = 3.5; x.strokeStyle = '#9a6040'; x.beginPath(); x.moveTo(200, 114); x.quadraticCurveTo(194, 134, 200, 138); x.quadraticCurveTo(205, 139, 208, 136); x.stroke();
    x.strokeStyle = INK; x.lineWidth = 4.5;
  }
  /* police officer, the classic side view: head and shoulders in profile, peaked cap, blowing a whistle, arm out pointing the way to Jail (420 x 420 units) */
  const OFFICER = () => { const c = document.createElement('canvas'); c.width = c.height = 630; const x = c.getContext('2d'); x.scale(1.5, 1.5); x.lineJoin = x.lineCap = 'round'; x.strokeStyle = INK; x.lineWidth = 4.5;
    const SKIN = '#f1c49c', BLUE = '#2f4f9e', NAVY = '#1c2a5a';
    /* shoulders and shirt */
    P(x, 'M40 420 C44 350 92 318 150 306 L214 304 C268 312 304 340 316 420 Z', BLUE, 230);
    P(x, 'M150 306 L176 340 L196 306 Z', '#e9eef7'); P(x, 'M196 306 L214 304 L222 338 L204 330 Z', '#e9eef7');
    P(x, 'M60 360 C86 344 112 340 132 344 L128 362 C110 360 86 364 64 376 Z', NAVY);
    P(x, 'M232 352 L258 352 L258 380 C256 392 236 392 234 380 Z', '#f2c84a'); x.fillStyle = '#9a7612'; x.beginPath(); x.arc(246, 368, 5, 0, 7); x.fill();
    /* neck */
    P(x, 'M146 250 L208 262 L210 312 L150 312 Z', '#e2ab82');
    /* head in profile, facing right */
    const head = P(x, 'M112 168 C110 112 158 88 206 94 C238 98 256 120 258 150 L260 172 C266 184 280 198 286 212 C289 220 284 226 274 226 C276 233 274 238 270 242 C275 248 273 255 266 259 C268 274 258 290 240 298 C218 306 190 302 172 292 C150 282 128 258 118 232 C113 216 112 194 112 168 Z', SKIN, 0);
    x.save(); x.clip(head); x.fillStyle = 'rgba(10,8,30,.16)'; x.beginPath(); x.ellipse(140, 220, 46, 80, 0, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.2)'; x.beginPath(); x.ellipse(228, 150, 16, 26, -.3, 0, 7); x.fill();
    x.fillStyle = 'rgba(230,110,90,.35)'; x.beginPath(); x.ellipse(234, 248, 20, 16, 0, 0, 7); x.fill(); x.restore(); x.stroke(head);
    /* hair at the back below the cap, and the ear */
    P(x, 'M114 160 C108 192 112 214 124 232 L140 214 L136 162 Z', '#4a2c18');
    P(x, 'M150 186 C138 184 134 210 142 222 C150 232 164 226 164 212 C164 198 160 188 150 186 Z', '#e7b089'); x.lineWidth = 3; x.beginPath(); x.moveTo(150, 198); x.quadraticCurveTo(156, 206, 150, 214); x.stroke(); x.lineWidth = 4.5;
    /* eye, stern brow, nostril */
    P(x, 'M226 176 C232 170 244 170 250 176 C244 182 232 182 226 176 Z', '#fff'); x.fillStyle = '#3a2618'; x.beginPath(); x.arc(243, 176, 4.6, 0, 7); x.fill();
    x.lineWidth = 6; x.strokeStyle = '#4a2c18'; x.beginPath(); x.moveTo(222, 160); x.lineTo(254, 168); x.stroke();
    x.lineWidth = 3; x.strokeStyle = '#9a6040'; x.beginPath(); x.moveTo(266, 220); x.quadraticCurveTo(262, 226, 268, 228); x.stroke(); x.strokeStyle = INK; x.lineWidth = 4.5;
    /* peaked police cap with gold badge */
    P(x, 'M100 156 C94 108 136 66 196 64 C246 64 274 92 270 134 L104 168 Z', NAVY, 224);
    P(x, 'M104 150 L270 126 L272 146 L106 172 Z', '#111');
    P(x, 'M246 132 C278 126 306 130 320 142 C300 148 272 150 250 150 Z', '#0c0c10'); x.fillStyle = 'rgba(255,255,255,.25)'; x.beginPath(); x.ellipse(286, 136, 18, 3, -.1, 0, 7); x.fill();
    P(x, 'M206 96 L218 110 L206 126 L194 110 Z', '#f2c84a'); x.fillStyle = '#9a7612'; x.beginPath(); x.arc(206, 111, 3.5, 0, 7); x.fill();
    /* the whistle in his lips, with its cord, and the blast */
    P(x, 'M264 240 L300 232 L304 252 L268 258 Z', '#c9ced8', 290);
    P(x, 'M292 226 C312 222 330 236 328 252 C326 268 308 276 294 270 Z', '#dfe3ea', 316); x.fillStyle = '#2a2a30'; x.beginPath(); x.arc(306, 244, 5, 0, 7); x.fill();
    x.strokeStyle = '#d93a2b'; x.lineWidth = 3; x.beginPath(); x.moveTo(300, 268); x.bezierCurveTo(286, 300, 240, 312, 222, 340); x.stroke();
    x.strokeStyle = '#ffffff'; x.lineWidth = 5; for (const [r, o] of [[22, .9], [34, .6], [46, .35]]) { x.globalAlpha = o; x.beginPath(); x.arc(330, 262, r, -.2, .7); x.stroke(); } x.globalAlpha = 1; x.strokeStyle = INK; x.lineWidth = 4.5;
    /* the arm raised out in front, pointing the way */
    P(x, 'M250 322 C270 300 300 250 330 200 L366 222 C338 270 306 324 280 352 Z', BLUE, 320);
    P(x, 'M326 196 L364 220 L370 208 L334 184 Z', NAVY);
    P(x, 'M334 186 C336 168 352 158 366 162 C380 166 386 180 380 194 C376 204 366 210 356 208 Z', SKIN);
    P(x, 'M354 168 L362 96 C363 87 374 87 374 96 L374 170 Z', SKIN);
    x.lineWidth = 2.5; x.beginPath(); x.moveTo(344, 182); x.lineTo(360, 188); x.moveTo(346, 192); x.lineTo(362, 198); x.stroke(); x.lineWidth = 4.5;
    return c; };
  /* prisoner: black-and-white striped suit and cap, number patch, hands up gripping the bars */
  const PRISONER = () => fig(x => {
    const stripes = path => { x.save(); x.clip(path); for (let y = 0; y < 640; y += 26) { x.fillStyle = (y / 26) % 2 ? '#191919' : '#f4f3ee'; x.fillRect(0, y, 420, 26); } x.fillStyle = 'rgba(10,8,30,.16)'; x.fillRect(214, 0, 300, 640); x.restore(); x.stroke(path); };
    x.fillStyle = 'rgba(0,0,0,.18)'; x.beginPath(); x.ellipse(200, 600, 90, 14, 0, 0, 7); x.fill();
    P(x, 'M150 578 C134 580 130 596 150 598 L196 598 C204 598 204 586 196 580 Z', '#2b2b2f'); P(x, 'M250 578 C266 580 270 596 250 598 L204 598 C196 598 196 586 204 580 Z', '#2b2b2f');
    stripes(new Path2D('M160 340 L200 340 L198 582 L156 582 Z')); stripes(new Path2D('M200 340 L242 340 L246 582 L202 582 Z'));
    for (const sd of [-1, 1]) { const a = sd < 0 ? 'M136 206 L96 150 L72 70 L104 64 L124 140 L160 196 Z' : 'M264 206 L304 150 L328 70 L296 64 L276 140 L240 196 Z'; stripes(new Path2D(a)); }
    const body = new Path2D('M128 198 C150 182 250 182 272 198 L280 262 L264 344 L136 344 L120 262 Z'); stripes(body);
    P(x, 'M144 236 L196 236 L196 268 L144 268 Z', '#fff'); x.fillStyle = INK; x.font = '700 22px Fredoka, Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('4321', 170, 253);
    for (const hx of [88, 312]) { P(x, `M${hx - 20} 64 C${hx - 22} 40 ${hx + 22} 40 ${hx + 20} 64 C${hx + 18} 82 ${hx - 18} 82 ${hx - 20} 64 Z`, '#f1c49c'); x.lineWidth = 2.5; x.beginPath(); x.moveTo(hx - 10, 50); x.lineTo(hx - 10, 70); x.moveTo(hx, 48); x.lineTo(hx, 70); x.moveTo(hx + 10, 50); x.lineTo(hx + 10, 70); x.stroke(); x.lineWidth = 4.5; }
    P(x, 'M186 168 L214 168 L214 192 L186 192 Z', '#e6ad84');
    headShape(x, 'sad');
    x.lineWidth = 3.5; x.beginPath(); x.arc(200, 166, 10, Math.PI * 1.15, Math.PI * 1.85); x.stroke(); x.lineWidth = 4.5;
    x.fillStyle = 'rgba(80,60,50,.4)'; for (let k = 0; k < 40; k++) { const a = Math.PI * (.12 + (k % 20) / 20 * .76), r = 36 + (k > 19 ? 6 : 0); x.beginPath(); x.arc(200 + Math.cos(a) * r, 128 + Math.sin(a) * r * .85, 1.6, 0, 7); x.fill(); }
    stripes(new Path2D('M154 76 C156 34 244 34 246 76 C236 70 164 70 154 76 Z'));
  });
  let figCache = null;
  const figs = () => figCache || (figCache = { officer: OFFICER(), prisoner: PRISONER() });
  function officer(x, cx, cy, s) { const c = figs().officer, h = s * .82; x.drawImage(c, cx - h / 2, cy - h / 2, h, h); }
  function prisoner(x, cx, cy, s) { const c = figs().prisoner, h = s, w = h * 400 / 620; x.drawImage(c, cx - w / 2, cy - h / 2, w * 1.05, h); }
  function drawBoard(x, t) {
    const sq = t('mnSq'), u = U;
    x.fillStyle = '#bfe0c4'; x.fillRect(0, 0, PX, PX);
    x.lineWidth = 3; x.strokeStyle = '#1b1b1b'; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
    for (let i = 0; i < 40; i++) {
      const r = rectOf(i), q = SQ[i]; x.save();
      if (i % 10 === 0) { x.strokeRect(r.x * u, r.y * u, r.w * u, r.h * u); x.restore(); continue; }
      const k = i % 10, side = r.side, w = BW * u, h = BC * u;
      x.beginPath(); x.rect(r.x * u, r.y * u, r.w * u, r.h * u); x.clip();
      if (side === 0) x.translate(r.x * u, r.y * u); else if (side === 1) { x.translate(BC * u, r.y * u); x.rotate(Math.PI / 2); } else if (side === 2) { x.translate((BC + k * BW) * u, BC * u); x.rotate(Math.PI); } else { x.translate((BS - BC) * u, (BC + k * BW) * u); x.rotate(-Math.PI / 2); }
      x.strokeRect(0, 0, w, h); x.fillStyle = '#111';
      if (q.k === 'st') { x.fillStyle = GROUPS[q.g]; x.fillRect(0, 0, w, h * .22); x.strokeRect(0, 0, w, h * .22); x.fillStyle = '#111'; textBlock(x, q.name().toUpperCase(), w / 2, h * .22 + 26, w - 14, 19); x.font = FONT(700, 20); x.fillText($(q.p), w / 2, h - 16); }
      else if (q.k === 'rr') { textBlock(x, q.name().toUpperCase(), w / 2, 30, w - 12, 18); icon(x, 'rr', w / 2, h * .55, w * .62); x.font = FONT(700, 20); x.fillText($(q.p), w / 2, h - 16); }
      else if (q.k === 'ut') { textBlock(x, q.name().toUpperCase(), w / 2, 30, w - 12, 18); icon(x, i === 12 ? 'bulb' : 'tap', w / 2, h * .53, w * .62); x.font = FONT(700, 20); x.fillText($(q.p), w / 2, h - 16); }
      else if (q.k === 'ch') { textBlock(x, sq.ch, w / 2, 34, w - 12, 22, 800); x.font = FONT(800, 150); x.fillStyle = ['#e2187a', '#1a6fd1', '#f08a00'][[7, 22, 36].indexOf(i)]; x.fillText('?', w / 2, h * .82); }
      else if (q.k === 'cc') { textBlock(x, sq.cc, w / 2, 32, w - 12, 19, 800); icon(x, 'chest', w / 2, h * .6, w * .7); }
      else if (q.k === 'tax') { textBlock(x, q.lux ? sq.lux : sq.tax, w / 2, 32, w - 12, 19, 800); icon(x, q.lux ? 'ring' : 'gem', w / 2, h * .55, w * .6); x.fillStyle = '#111'; x.font = FONT(700, 19); x.fillText(sq.pay(q.v), w / 2, h - 16); }
      x.restore();
    }
    /* the four corners */
    const corner = (i, a, f) => { const r = rectOf(i); x.save(); x.beginPath(); x.rect(r.x * u + 2, r.y * u + 2, r.w * u - 4, r.h * u - 4); x.clip(); x.translate((r.x + r.w / 2) * u, (r.y + r.h / 2) * u); x.rotate(a); f(BC * u); x.restore(); x.strokeRect(r.x * u, r.y * u, r.w * u, r.h * u); };
    corner(0, -Math.PI / 4, c => { x.fillStyle = '#111'; textBlock(x, sq.collect, 0, -c * .36, c * .56, 17, 700); let gs = 96; x.font = FONT(800, gs); while (x.measureText(sq.go).width > c * .62 && gs > 40) { gs -= 4; x.font = FONT(800, gs); } x.fillStyle = '#d6202b'; x.fillText(sq.go, 0, c * .1); });
    { /* the big red arrow along the bottom of GO, pointing the way round the board */ const r = rectOf(0), c = BC * u, x0 = r.x * u, y0 = r.y * u, ay = y0 + c * .86; x.fillStyle = '#d6202b'; x.beginPath(); x.moveTo(x0 + c * .1, ay); x.lineTo(x0 + c * .3, ay - c * .09); x.lineTo(x0 + c * .3, ay - c * .035); x.lineTo(x0 + c * .9, ay - c * .035); x.lineTo(x0 + c * .9, ay + c * .035); x.lineTo(x0 + c * .3, ay + c * .035); x.lineTo(x0 + c * .3, ay + c * .09); x.closePath(); x.fill(); }
    { /* Jail: the cell in the inner part, "just visiting" along the two outer strips */
      const r = rectOf(10), c = BC * u, b = c * .3; x.save(); x.translate(r.x * u, r.y * u);
      x.fillStyle = '#f39421'; x.fillRect(b, 0, c - b, c - b); x.strokeRect(b, 0, c - b, c - b);
      x.save(); x.beginPath(); x.rect(b + 10, 10, c - b - 20, c - b - 20); x.fillStyle = '#fff6e8'; x.fill(); x.clip(); prisoner(x, b + (c - b) / 2, (c - b) * .5, (c - b) * .96); x.restore();
      x.strokeStyle = '#222'; x.lineWidth = 7; for (let k = 1; k < 5; k++) { const xx = b + 10 + k * (c - b - 20) / 5; x.beginPath(); x.moveTo(xx, 10); x.lineTo(xx, c - b - 10); x.stroke(); }
      x.fillStyle = '#f39421'; x.fillRect(b, c - b - 40, c - b, 40); x.strokeRect(b, 0, c - b, c - b); x.fillStyle = '#111'; x.font = FONT(800, 26); x.textAlign = 'center'; x.fillText(sq.jail, b + (c - b) / 2, c - b - 12);
      x.fillStyle = '#111'; x.font = FONT(800, 26); x.save(); x.translate(b / 2 + 9, (c - b) / 2); x.rotate(Math.PI / 2); x.fillText(sq.just, 0, 0); x.restore(); x.fillText(sq.visiting, c / 2 + b / 2, c - b / 2 + 9);
      x.lineWidth = 3; x.strokeStyle = '#1b1b1b'; x.strokeRect(0, 0, c, c); x.restore();
    }
    corner(20, Math.PI * .75, c => { x.fillStyle = '#111'; const L = sq.park.split(' '); textBlock(x, L[0], 0, -c * .26, c * .6, 26, 800); icon(x, 'car', 0, c * .04, c * .42); textBlock(x, L.slice(1).join(' '), 0, c * .32, c * .6, 26, 800); });
    corner(30, -Math.PI * .75, c => { x.fillStyle = '#111'; const L = sq.gtj.split(' '), a = L.slice(0, Math.ceil(L.length / 2)).join(' '), b2 = L.slice(Math.ceil(L.length / 2)).join(' '); textBlock(x, a, 0, -c * .36, c * .6, 24, 800); officer(x, -c * .02, c * .04, c * .56); textBlock(x, b2, 0, c * .4, c * .6, 24, 800); });
    /* the middle: card spaces and the title banner */
    const cx = PX / 2;
    const cardSpace = (dx, dy, a, col, label) => { x.save(); x.translate(cx + dx * u, cx + dy * u); x.rotate(a); x.setLineDash([14, 10]); x.lineWidth = 4; x.strokeStyle = col; x.strokeRect(-1.05 * u, -.7 * u, 2.1 * u, 1.4 * u); x.setLineDash([]); x.fillStyle = col; x.font = FONT(800, 30); x.fillText(label, 0, -.8 * u); x.restore(); };
    cardSpace(-2.3, -2.3, Math.PI * .75, '#2e6db5', sq.cc); cardSpace(2.3, 2.3, -Math.PI / 4, '#f08a00', sq.ch);
    x.save(); x.translate(cx, cx); x.rotate(-Math.PI / 4); const bw = 6.6 * u, bh = 1.25 * u; x.fillStyle = '#d6202b'; x.fillRect(-bw / 2, -bh / 2, bw, bh); x.lineWidth = 8; x.strokeStyle = '#fff'; x.strokeRect(-bw / 2 + 12, -bh / 2 + 12, bw - 24, bh - 24); x.lineWidth = 3; x.strokeStyle = '#1b1b1b'; x.strokeRect(-bw / 2, -bh / 2, bw, bh);
    x.fillStyle = '#fff'; let fs = 150; x.font = FONT(800, fs); while (x.measureText(N.title).width > bw - 90 && fs > 40) { fs -= 4; x.font = FONT(800, fs); } x.textBaseline = 'middle'; x.fillText(N.title, 0, 6); x.restore();
    x.lineWidth = 4; x.strokeStyle = '#1b1b1b'; x.strokeRect(BC * u, BC * u, (BS - 2 * BC) * u, (BS - 2 * BC) * u);
  }
  /* ---------------- pieces ---------------- */
  let metalM = null;
  const metal = () => metalM = metalM || new T.MeshPhysicalMaterial({ color: 0xdfe3ea, metalness: 1, roughness: .26, clearcoat: .4 });
  /* the eight classic pieces, in the order players pick them */
  const PIECE_ICON = ['🏎️', '🎩', '🧵', '🐕', '🚢', '👢', '🛒', '👔'];
  /* ---------------- the eight classic pewter pieces ----------------
     Each is modelled from its real silhouette: turned (lathe) shapes for the hat and thimble, bevelled
     side profiles for the dog and boot, and assembled parts for the car, ship, wheelbarrow and iron. */
  let pewterM = null, pewterDark = null, dimpleTex = null;
  const pewter = () => pewterM || (pewterM = new T.MeshPhysicalMaterial({ color: 0xc9ccd2, metalness: .92, roughness: .3, clearcoat: .25, clearcoatRoughness: .3, envMapIntensity: 1.25 }));
  const pewterD = () => pewterDark || (pewterDark = new T.MeshPhysicalMaterial({ color: 0x8e9299, metalness: .9, roughness: .42, envMapIntensity: 1.1 }));
  const lathe = (pts, seg = 40) => new T.LatheGeometry(pts.map(([r, y]) => new T.Vector2(r, y)), seg);
  const prof = (draw, depth, bevel, curve = 12) => { const sh = new T.Shape(); draw(sh); const g = new T.ExtrudeGeometry(sh, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 4, curveSegments: curve }); g.translate(0, 0, -depth / 2); g.computeVertexNormals(); return g; };
  /* a smooth swept body: oval cross-sections of changing size carried along a curve lying in the side (x-y) plane.
     Used for the boot, so the shaft, ankle and foot are one continuous surface instead of stacked blobs. */
  function loft(path, sec, nU = 48, nV = 28, floor = null) {
    const curve = new T.CatmullRomCurve3(path.map(([x, y]) => new T.Vector3(x, y, 0)), false, 'centripetal'), pos = [], idx = [], Z = new T.Vector3(0, 0, 1);
    for (let i = 0; i <= nU; i++) { const t = i / nU, P = curve.getPointAt(t), Tn = curve.getTangentAt(t), N = new T.Vector3().crossVectors(Z, Tn).normalize(), [a, b] = sec(t);
      const sq = sec(t)[2] || 2, se = (c) => Math.sign(c) * Math.pow(Math.abs(c), 2 / sq);
      for (let j = 0; j <= nV; j++) { const th = j / nV * Math.PI * 2, v = P.clone().addScaledVector(N, se(Math.cos(th)) * a).addScaledVector(Z, se(Math.sin(th)) * b); if (floor != null && v.y < floor) v.y = floor; pos.push(v.x, v.y, v.z); } }
    for (let i = 0; i < nU; i++) for (let j = 0; j < nV; j++) { const a = i * (nV + 1) + j, b = a + nV + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
  }
  function token(piece, col) {
    const g = new T.Group(), M = pewter(), D = pewterD();
    const add = (geo, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, mat = M) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); g.add(m); return m; };
    const wheel = (x, y, z, r, w) => { add(new T.TorusGeometry(r * .82, r * .2, 10, 28), x, y, z, 0, 0, 0, D); add(new T.CylinderGeometry(r * .3, r * .3, w, 14), x, y, z, Math.PI / 2); for (let k = 0; k < 6; k++) add(new T.BoxGeometry(r * 1.5, r * .1, r * .1), x, y, z, 0, 0, k * Math.PI / 6); };
    if (piece === 0) { /* race car: the vintage open-wheel racer, long bonnet, cockpit with seat and steering wheel, pointed tail */
      const body = lathe([[0, 0], [.022, .004], [.036, .03], [.044, .09], [.048, .16], [.05, .21], [.046, .26], [.03, .31], [.012, .345], [0, .35]], 32); body.rotateZ(-Math.PI / 2); body.translate(-.17, 0, 0); body.scale(1, .9, 1.05);
      add(body, 0, .07, 0);
      add(new T.CylinderGeometry(.012, .012, .03, 10), .175, .072, 0, 0, 0, Math.PI / 2, D); /* radiator grille */
      add(new T.BoxGeometry(.06, .012, .07), -.015, .118, 0, 0, 0, 0, D); /* cockpit opening */
      add(prof(sh => { sh.moveTo(0, 0); sh.lineTo(.035, 0); sh.quadraticCurveTo(.04, .05, .015, .06); sh.lineTo(0, .06); sh.closePath(); }, .05, .006), -.07, .1, 0); /* seat back */
      add(new T.TorusGeometry(.017, .004, 8, 20), .02, .135, 0, 0, Math.PI / 2, -.5, D); add(new T.CylinderGeometry(.003, .003, .04, 6), .035, .12, 0, 0, 0, .9, D);
      add(new T.CylinderGeometry(.004, .004, .16, 8), .1, .05, 0, Math.PI / 2); add(new T.CylinderGeometry(.004, .004, .16, 8), -.1, .05, 0, Math.PI / 2);
      for (const x of [.1, -.1]) for (const z of [-.075, .075]) wheel(x, .05, z, .05, .03);
      for (const z of [-.03, .03]) add(new T.CylinderGeometry(.012, .012, .016, 12), .16, .1, z, 0, 0, Math.PI / 2); /* headlamps */
    }
    else if (piece === 1) { /* top hat: curled brim, tall slightly flared crown, ribbon band */
      add(lathe([[0, 0], [.108, 0], [.126, .004], [.135, .015], [.129, .021], [.112, .016], [.095, .016], [.085, .02], [.083, .06], [.088, .17], [.092, .2], [.09, .205], [0, .205]], 48));
      add(lathe([[.0845, .022], [.0875, .022], [.0895, .06], [.0865, .062]], 48), 0, 0, 0, 0, 0, 0, D);
      g.scale.set(1, 1, .86);
    }
    else if (piece === 2) { /* thimble: tall dome covered in dimples, rolled rim and a decorative band */
      if (!dimpleTex) { dimpleTex = E.tex.canvas('mndimple', 256, 256, (x, w) => { x.fillStyle = '#fff'; x.fillRect(0, 0, w, w); for (let r = 0; r < 12; r++) for (let c = 0; c < 12; c++) { const cx = c * 21.3 + (r % 2) * 10.7 + 5, cy = r * 21.3 + 10.7, gr = x.createRadialGradient(cx, cy, 0, cx, cy, 8); gr.addColorStop(0, '#000'); gr.addColorStop(.75, '#555'); gr.addColorStop(1, '#fff'); x.fillStyle = gr; x.beginPath(); x.arc(cx, cy, 8, 0, 7); x.fill(); } }, false); dimpleTex.wrapS = dimpleTex.wrapT = T.RepeatWrapping; dimpleTex.repeat.set(3, 2); }
      /* the dimples are pressed in (bump) and shaded darker inside (colour), so they read clearly */
      const dotTex = E.tex.canvas('mndimpleC', 256, 256, (x, w) => { x.fillStyle = '#fff'; x.fillRect(0, 0, w, w); for (let r = 0; r < 12; r++) for (let c = 0; c < 12; c++) { const cx = c * 21.3 + (r % 2) * 10.7 + 5, cy = r * 21.3 + 10.7, gr = x.createRadialGradient(cx - 1.5, cy - 1.5, 0, cx, cy, 7.5); gr.addColorStop(0, '#555'); gr.addColorStop(.8, '#8a8a8a'); gr.addColorStop(1, '#fff'); x.fillStyle = gr; x.beginPath(); x.arc(cx, cy, 7.5, 0, 7); x.fill(); } }, true); dotTex.wrapS = dotTex.wrapT = T.RepeatWrapping; dotTex.repeat.set(3, 2);
      const dm = pewter().clone(); dm.bumpMap = dimpleTex; dm.bumpScale = .02; dm.map = dotTex;
      add(lathe([[.075, .06], [.074, .12], [.068, .17], [.055, .205], [.03, .225], [0, .23]], 40), 0, 0, 0, 0, 0, 0, dm);
      add(lathe([[0, 0], [.083, 0], [.088, .008], [.086, .022], [.08, .03], [.078, .05], [.08, .056], [.077, .062], [.074, .062], [0, .062]], 40));
      add(new T.TorusGeometry(.079, .005, 8, 40), 0, .04, 0, Math.PI / 2, 0, 0, D);
    }
    else if (piece === 3) { /* Scottish terrier: the classic Scottie silhouette - long straight back, carrot tail held up, short legs with a fringed coat
                                 between them, deep chest, long head with a flat skull, bushy brow, long muzzle and square beard - with well rounded edges, plus pricked ears */
      add(prof(sh => {
        sh.moveTo(-.112, .128); sh.lineTo(.05, .134);                                    /* straight back */
        sh.quadraticCurveTo(.066, .138, .078, .162);                                     /* neck to back of skull */
        sh.lineTo(.148, .17); sh.quadraticCurveTo(.16, .172, .162, .162);                /* flat skull and brow */
        sh.lineTo(.166, .15); sh.lineTo(.212, .146); sh.quadraticCurveTo(.224, .144, .222, .13); /* stop and long muzzle */
        sh.lineTo(.22, .112); sh.quadraticCurveTo(.214, .09, .192, .088); sh.lineTo(.168, .098); /* square beard */
        sh.quadraticCurveTo(.15, .088, .146, .066);                                      /* deep chest */
        sh.lineTo(.15, .004); sh.lineTo(.118, .004); sh.lineTo(.112, .036);              /* front leg */
        sh.lineTo(.095, .026); sh.lineTo(.08, .036); sh.lineTo(.062, .024); sh.lineTo(.044, .036); sh.lineTo(.026, .024); sh.lineTo(.008, .036); sh.lineTo(-.01, .024); sh.lineTo(-.028, .036); sh.lineTo(-.046, .024); sh.lineTo(-.064, .036); /* fringed coat */
        sh.lineTo(-.07, .004); sh.lineTo(-.108, .004);                                   /* hind leg */
        sh.quadraticCurveTo(-.112, .03, -.124, .048); sh.quadraticCurveTo(-.142, .08, -.134, .112); /* hock and rump */
        sh.quadraticCurveTo(-.128, .126, -.112, .128);
      }, .086, .013, 14));
      add(new T.ConeGeometry(.014, .07, 14), -.13, .158, 0, 0, 0, .38); /* carrot tail, held up */
      for (const z of [-.03, .03]) { add(prof(sh => { sh.moveTo(0, 0); sh.lineTo(.03, 0); sh.quadraticCurveTo(.022, .03, .01, .05); sh.quadraticCurveTo(.002, .03, 0, 0); }, .008, .004, 6), .082, .158, z); add(new T.SphereGeometry(.0055, 10, 8), .17, .155, z * 1.85, 0, 0, 0, D); }
      add(new T.SphereGeometry(.011, 12, 10), .227, .136, 0, 0, 0, 0, D); /* nose */
      g.userData.shrink = .72;
    }
    else if (piece === 4) { /* battleship: pointed hull with sheer, stepped superstructure, gun turrets fore and aft, funnel and mast */
      add(prof(sh => { sh.moveTo(-.17, -.04); sh.lineTo(.08, -.045); sh.quadraticCurveTo(.16, -.035, .2, 0); sh.quadraticCurveTo(.16, .035, .08, .045); sh.lineTo(-.17, .04); sh.quadraticCurveTo(-.19, 0, -.17, -.04); }, .05, .01).rotateX(Math.PI / 2), 0, .035, 0);
      add(prof(sh => { sh.moveTo(-.17, -.035); sh.lineTo(.08, -.04); sh.quadraticCurveTo(.15, -.03, .19, 0); sh.quadraticCurveTo(.15, .03, .08, .04); sh.lineTo(-.17, .035); sh.closePath(); }, .008, .002).rotateX(Math.PI / 2), 0, .066, 0, 0, 0, 0, D);
      add(E.roundedBox(.13, .035, .05, .008, .003, 2), -.03, .07, 0); add(E.roundedBox(.08, .03, .04, .006, .003, 2), -.02, .105, 0); add(E.roundedBox(.035, .03, .03, .006, .003, 2), -.01, .135, 0);
      add(new T.CylinderGeometry(.014, .018, .07, 14), -.06, .14, 0); add(new T.CylinderGeometry(.015, .015, .006, 14), -.06, .177, 0, 0, 0, 0, D);
      add(new T.CylinderGeometry(.003, .004, .1, 6), .0, .2, 0); add(new T.BoxGeometry(.004, .004, .05), .0, .22, 0);
      for (const [x, d] of [[.09, 1], [-.125, -1]]) { add(lathe([[0, 0], [.026, 0], [.026, .012], [.018, .022], [0, .022]], 24), x, .07, 0); for (const z of [-.008, .008]) add(new T.CylinderGeometry(.004, .004, .06, 8), x + d * .035, .082, z, 0, 0, Math.PI / 2); }
    }
    else if (piece === 5) { /* boot: an open round shaft standing on the heel, joined to a laced foot whose upper sits squarely on a welted sole and ends in a rounded toe cap */
      const soleTop = .034; /* the upper stands on a thick outsole with a real heel */
      /* foot: D-shaped cross-sections (flat underneath, rounded over the top) swept from heel to toe, so the upper rests flat on the sole */
      const footSec = t => { const ends = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(t - .5) * 2, 6)), .5), a = (t < .3 ? .07 : .07 - (t - .3) * .06) * ends + .002, b = (.04 - t * .005) * ends + .002; return [a, b, 3]; };
      const N = 40;
      /* build it directly: each ring is centred so its bottom sits on the sole */
      { const pos = [], idx = [], nV = 32; for (let k = 0; k <= N; k++) { const t = k / N, x = -.088 + t * .18, [a, b, sq] = footSec(t), se = c => Math.sign(c) * Math.pow(Math.abs(c), 2 / sq);
          for (let j = 0; j <= nV; j++) { const th = j / nV * Math.PI * 2; let y = se(Math.sin(th)) * a, z = se(Math.cos(th)) * b; if (y < 0) y *= .12; /* flat underneath */ pos.push(x, soleTop + a * .12 + y, z); } }
        for (let k = 0; k < N; k++) for (let j = 0; j < nV; j++) { const a = k * (nV + 1) + j, b2 = a + nV + 1; idx.push(a, b2, a + 1, b2, b2 + 1, a + 1); }
        const fg = new T.BufferGeometry(); fg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); fg.setIndex(idx); fg.computeVertexNormals(); add(fg); }
      /* shaft: a round tube rising from the heel, with a rolled top edge and a dark opening */
      add(lathe([[0, .05], [.041, .05], [.044, .1], [.045, .19], [.048, .205], [.05, .214], [.046, .221], [.039, .217], [.036, .2], [.035, .17], [0, .17]], 40), -.054, .01, 0);
      add(new T.CircleGeometry(.035, 28), -.054, .181, 0, -Math.PI / 2, 0, 0, new T.MeshStandardMaterial({ color: 0x1a1b1e, roughness: .9 }));
      /* welted sole a little wider than the upper, and a stacked heel */
      /* outsole: rounded at the back, narrower and thicker, with the heel and the forefoot tread touching the ground and an arch between */
      const outline = sh => { sh.absarc(-.058, 0, .04, Math.PI / 2, Math.PI * 1.5, false); sh.lineTo(.04, -.043); sh.quadraticCurveTo(.104, -.04, .104, 0); sh.quadraticCurveTo(.104, .04, .04, .043); sh.lineTo(-.058, .04); };
      add(prof(outline, .01, .003).rotateX(Math.PI / 2), 0, soleTop - .006, 0, 0, 0, 0, D);
      add(prof(sh => { sh.absarc(-.058, 0, .039, Math.PI / 2, Math.PI * 1.5, false); sh.lineTo(-.03, -.039); sh.lineTo(-.03, .039); sh.lineTo(-.058, .039); }, .022, .003).rotateX(Math.PI / 2), 0, .003, 0, 0, 0, 0, D); /* stacked heel */
      add(prof(sh => { sh.moveTo(0, -.042); sh.lineTo(.04, -.042); sh.quadraticCurveTo(.102, -.039, .102, 0); sh.quadraticCurveTo(.102, .039, .04, .042); sh.lineTo(0, .042); sh.closePath(); }, .016, .003).rotateX(Math.PI / 2), 0, .003, 0, 0, 0, 0, D); /* forefoot tread */
      add(new T.TorusGeometry(.034, .0035, 8, 30, Math.PI), .066, soleTop + .004, 0, -Math.PI / 2, 0, Math.PI / 2, D); /* toe-cap seam */
      for (let k = 0; k < 4; k++) { const y = .1 + k * .024, x = -.014 - (k > 1 ? (k - 1) * .004 : 0) + (k === 0 ? .018 : 0); for (const z of [-.02, .02]) add(new T.SphereGeometry(.0042, 8, 6), x, y, z, 0, 0, 0, D); add(new T.CylinderGeometry(.0023, .0023, .046, 6), x + .006, y + .013, 0, .7, 0, 0, D); }
      add(new T.TorusGeometry(.012, .0038, 8, 16, Math.PI), -.102, .224, 0, 0, Math.PI / 2, Math.PI / 2 - .1, D); /* pull loop */
    }
    else if (piece === 6) { /* wheelbarrow: sloped open tray, front wheel, long handles and two legs */
      /* the tray: one closed, flared, four-sided bin (a hollow square frustum) with a solid floor and a rolled square rim, so every corner is joined */
      const tray = new T.Group(), binM = M.clone(); binM.side = T.DoubleSide;
      /* turn the four-sided shape square to the frame first, then stretch it, so the bin is a true rectangle (stretching before turning made it a diamond) */
      const binG = new T.Group(); binG.scale.set(1.25, 1, 1.12); tray.add(binG);
      const bin = new T.Mesh(new T.CylinderGeometry(.1, .068, .065, 4, 1, true), binM); bin.rotation.y = Math.PI / 4; bin.position.y = .0325; binG.add(bin);
      const floor = new T.Mesh(new T.CylinderGeometry(.068, .068, .006, 4), M); floor.rotation.y = Math.PI / 4; floor.position.y = .003; binG.add(floor);
      /* the rolled rim follows the bin's own top corners exactly: a round bar along each top edge, with a ball at each corner */
      const corner = k => { const th = k * Math.PI / 2 + Math.PI / 4; return new T.Vector3(.1 * Math.sin(th) * 1.25, .065, .1 * Math.cos(th) * 1.12); };
      for (let k = 0; k < 4; k++) { const p0 = corner(k), p1 = corner(k + 1), mid = p0.clone().add(p1).multiplyScalar(.5), L = p0.distanceTo(p1); const bar = new T.Mesh(new T.CylinderGeometry(.0055, .0055, L, 10), D); bar.position.copy(mid); bar.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), p1.clone().sub(p0).normalize()); tray.add(bar); const ball = new T.Mesh(new T.SphereGeometry(.0065, 10, 8), D); ball.position.copy(p0); tray.add(ball); }
      /* one frame holds it all together: two straight rails run from the hand grips at the back down to the wheel axle at the front;
         the bin is tipped gently to their slope and rests on them along its whole floor; two legs drop from the rails at the back */
      const bar = (p0, p1, r, mat = M) => { const m = new T.Mesh(new T.CylinderGeometry(r, r, p0.distanceTo(p1), 10), mat); m.position.copy(p0).add(p1).multiplyScalar(.5); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), p1.clone().sub(p0).normalize()); g.add(m); return m; };
      const RZ = .052, back = x => new T.Vector3(x, 0, 0), railY = x => .085 + (x + .19) / .32 * -.04;  /* rail height along its length */
      const slope = Math.atan2(.04, .32), rr = .0058;
      for (const z of [-RZ, RZ]) {
        bar(new T.Vector3(-.19, railY(-.19), z), new T.Vector3(.13, .045, z), rr);                         /* rail */
        bar(new T.Vector3(-.235, railY(-.19) + .008, z), new T.Vector3(-.19, railY(-.19), z), .0085, D);    /* hand grip */
        bar(new T.Vector3(-.085, railY(-.085), z), new T.Vector3(-.1, .004, z), .0052);                    /* leg */
        add(new T.SphereGeometry(.008, 10, 8), -.1, .004, z, 0, 0, 0, D);                                   /* foot */
      }
      bar(new T.Vector3(-.085, railY(-.085), -RZ), new T.Vector3(-.085, railY(-.085), RZ), .0045);         /* cross bar between the legs */
      /* the bin sits on the rails: its floor centre on the rail tops, tipped forward to match their slope */
      tray.rotation.z = -slope; tray.position.set(-.01, railY(-.01) + rr + .001, 0); g.add(tray);
      /* the wheel turns on an axle held between the two rail ends */
      wheel(.13, .045, 0, .045, .025);
      bar(new T.Vector3(.13, .045, -RZ - .006), new T.Vector3(.13, .045, RZ + .006), .0055);
      for (const z of [-RZ, RZ]) add(new T.SphereGeometry(.0085, 10, 8), .13, .045, z * 1.12, 0, 0, 0, D);
    }
    else { /* iron: the old flat-iron - pointed sole plate, domed body, arched handle on two posts */
      const sole = prof(sh => { sh.moveTo(-.11, -.06); sh.lineTo(.04, -.06); sh.quadraticCurveTo(.12, -.04, .15, 0); sh.quadraticCurveTo(.12, .04, .04, .06); sh.lineTo(-.11, .06); sh.quadraticCurveTo(-.12, 0, -.11, -.06); }, .022, .006).rotateX(Math.PI / 2);
      add(sole, 0, .014, 0, 0, 0, 0, D);
      const top = prof(sh => { sh.moveTo(-.1, -.052); sh.lineTo(.04, -.052); sh.quadraticCurveTo(.11, -.034, .135, 0); sh.quadraticCurveTo(.11, .034, .04, .052); sh.lineTo(-.1, .052); sh.quadraticCurveTo(-.11, 0, -.1, -.052); }, .03, .014).rotateX(Math.PI / 2); add(top, 0, .045, 0);
      add(new T.CylinderGeometry(.01, .013, .06, 10), .06, .09, 0, 0, 0, -.25); add(new T.CylinderGeometry(.01, .013, .06, 10), -.07, .09, 0, 0, 0, .15);
      const h = new T.TorusGeometry(.075, .014, 10, 28, Math.PI); add(h, -.005, .1, 0, 0, 0, 0); g.children[g.children.length - 1].scale.set(1, .55, 1);
    }
    g.scale.setScalar(1.45 * (g.userData.shrink || 1)); E.markShadows(g, {}); return g;
  }
  function house(hotel) {
    const g = new T.Group(), m = E.mat.plastic(hotel ? 0xd31f26 : 0x1f9a3c, { roughness: .35, clearcoat: .5 });
    const w = hotel ? .3 : .13, d = hotel ? .14 : .13, h = hotel ? .11 : .08;
    const b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.position.y = h / 2; g.add(b);
    const roof = new T.Mesh(new T.CylinderGeometry(0, d * .75, h * .8, 4, 1), m); roof.scale.set(w / d, 1, 1); roof.rotation.y = Math.PI / 4; roof.position.y = h + h * .4;
    const geo = new T.BufferGeometry(); { const hw = w / 2, hd = d / 2, rh = h * .7; const v = [-hw, 0, -hd, hw, 0, -hd, hw, 0, hd, -hw, 0, hd, -hw, rh, 0, hw, rh, 0]; const ix = [0, 4, 5, 0, 5, 1, 3, 2, 5, 3, 5, 4, 0, 3, 4, 1, 5, 2]; geo.setAttribute('position', new T.Float32BufferAttribute(v, 3)); geo.setIndex(ix); geo.computeVertexNormals(); }
    const r = new T.Mesh(geo, m); r.position.y = h; g.add(r); E.markShadows(g, {}); return g;
  }

  class View extends GN.BaseView {
    build() {
      const st = this.stage = new E.Stage({ elev: 74, size: [BS + .4, .5, BS + .4], target: [0, 0, 0], margin: .015, maxZoom: 3.4, shadowSize: 8, key: 2, keyPos: [-4, 12, 6] });
      st.root.add(GN.softRect(BS + 2, BS + 2, .5));
      const slab = new T.Mesh(E.roundedBox(BS + .36, TOP, BS + .36, .06, .02, 2), E.mat.plastic(0xd7ead8, { roughness: .6 })); st.add(slab);
      this.topM = new T.MeshStandardMaterial({ roughness: .62 }); const top = new T.Mesh(new T.PlaneGeometry(BS, BS), this.topM); top.rotation.x = -Math.PI / 2; top.position.y = TOP + .001; top.receiveShadow = true; st.root.add(top); this.top = top;
      this.paint(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { this.fontsOK = true; this.paint(); });
      /* card decks in the middle */
      const deck = (dx, dz, a, col) => { const g = new T.Group(); const m = new T.Mesh(E.roundedBox(1.9, .12, 1.2, .06, .02, 2), E.mat.plastic(new T.Color(col).getHex(), { roughness: .4 })); g.add(m); g.position.set(dx, TOP, dz); g.rotation.y = a; E.markShadows(g, {}); st.root.add(g); return g; };
      this.decks = { cc: deck(-2.3, -2.3, Math.PI / 4, '#f6d23a'), ch: deck(2.3, 2.3, Math.PI / 4, '#f39421') };
      this.reg = registerFig(); this.reg.visible = false; this.reg.position.set(0, TOP, 0); st.root.add(this.reg);
      ['cc', 'ch'].forEach(k => { const top = new T.Mesh(new T.PlaneGeometry(1.8, 1.1), new T.MeshStandardMaterial({ map: cardBackTex(k), roughness: .45 })); top.rotation.x = -Math.PI / 2; top.position.y = .122; this.decks[k].add(top); }); /* the printed card backs */
      if (document.fonts) document.fonts.load('400 40px "Lilita One"').then(() => { ['cc', 'ch'].forEach(k => { const t = cardBackTex(k); t.needsUpdate = true; }); });
      this.dice = [GN.dieMesh(), GN.dieMesh()]; this.dice.forEach((d, i) => { d.position.set(-.9 + i * .55, TOP, 1.4); d.rotation.y = .3 + i * .5; st.add(d); });
      this.hit = new T.Mesh(new T.PlaneGeometry(BS, BS), new T.MeshBasicMaterial({ visible: false })); this.hit.rotation.x = -Math.PI / 2; this.hit.position.y = TOP + .01; st.root.add(this.hit);
      this.toks = []; this.tpos = []; this.bld = new T.Group(); st.root.add(this.bld); this.marks = new T.Group(); st.root.add(this.marks);
      this.mortM = new T.MeshBasicMaterial({ color: 0x1b1b1b, transparent: true, opacity: .42, depthWrite: false });
      this.pan = null; this.focus = -1;
      return st;
    }
    paint() { const lang = (window.LANG || document.documentElement.lang || 'en'); const key = 'mnboard8' + lang + (this.fontsOK ? 'f' : '') + N.title + N.streets.join(); this.topM.map = E.tex.canvas(key, PX, PX, (x) => drawBoard(x, this.ctx.t), true); this.topM.map.anisotropy = 8; this.topM.needsUpdate = true; }
    me() { const m = this.ctx.mySeat(); return m == null ? -1 : m; }
    /* where a token stands: spread out when several share a space; Jail splits into the cell and Just Visiting */
    spot(s, seat, i) {
      const here = [...Array(s.n).keys()].filter(k => !s.out[k] && s.pos[k] === i && (i !== 10 || !!s.jail[k] === !!s.jail[seat])), k = here.indexOf(seat), m = here.length;
      if (i === 10) { const x0 = -BS / 2, z0 = BS / 2; if (s.jail[seat]) return { x: x0 + BC * .65 + ((k % 3) - 1) * .3, z: z0 - BC * .65 + (Math.floor(k / 3) - .5) * .3 }; const p = [[.15, .3], [.15, .75], [.15, 1.2], [.45, 1.45], [.9, 1.45], [1.35, 1.45], [.45, .2], [.15, .6]][k % 8]; return { x: x0 + p[0], z: z0 - BC + p[1] }; }
      const c = centerOf(i), r = rectOf(i), [ix, iz] = INWARD[r.side], corner = i % 10 === 0;
      const across = [-iz, ix], spread = corner ? .34 : .24, col = m <= 2 ? k : k % 2, row = m <= 2 ? 0 : Math.floor(k / 2), cols = Math.min(2, m);
      const a = (col - (cols - 1) / 2) * spread * (m <= 2 ? 1.2 : 1), b = (row - (Math.ceil(m / 2) - 1) / 2) * .26 - (corner ? 0 : .12);
      return { x: c.x + across[0] * a - ix * b, z: c.z + across[1] * a - iz * b };
    }
    place(s, seat, i) { const p = this.spot(s, seat, i), g = this.toks[seat]; if (g) { g.position.set(p.x, TOP, p.z); const a = centerOf(i), b = centerOf((i + 1) % 40); g.rotation.y = -Math.atan2(b.z - a.z, b.x - a.x); } }
    /* turn a piece so its front (the car's bonnet, the dog's nose, the ship's bow, the boot's toe) points the way it is moving */
    face(g, dx, dz, dur) { if (Math.hypot(dx, dz) < 1e-3) return; const want = -Math.atan2(dz, dx); let d = want - g.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); if (Math.abs(d) < .01) return; E.tween(g.rotation, { y: g.rotation.y + d }, { dur: Math.min(dur, 200), ease: 'outCubic' }); }
    drawStatic(s) {
      /* tokens */
      for (let k = 0; k < s.n; k++) { const pc = s.piece ? s.piece[k] : k % 8; if (this.toks[k] && this.toks[k].userData.piece !== pc) { this.stage.root.remove(this.toks[k]); this.toks[k] = null; } if (!this.toks[k] && pc >= 0) { this.toks[k] = token(pc, SEATC[k % 8]); this.toks[k].userData.piece = pc; this.stage.root.add(this.toks[k]); } if (this.toks[k]) this.toks[k].visible = !s.out[k]; }
      /* houses, hotels, owners and mortgages */
      this.bld.clear(); this.marks.clear();
      for (let i = 0; i < 40; i++) {
        if (!isProp(i)) continue; const r = rectOf(i), c = centerOf(i), [ix, iz] = INWARD[r.side], across = [-iz, ix];
        const w = s.own[i];
        if (w != null) { const tab = new T.Mesh(new T.BoxGeometry(r.side % 2 ? .07 : BW * .74, .04, r.side % 2 ? BW * .74 : .07), E.mat.plastic(new T.Color(SEATC[w % 8]).getHex(), { roughness: .3 })); tab.position.set(c.x - ix * (BC / 2 + .1), TOP - .01, c.z - iz * (BC / 2 + .1)); this.marks.add(tab); }
        if (s.mort[i]) { const pl = new T.Mesh(new T.PlaneGeometry(r.w - .04, r.h - .04), this.mortM); pl.rotation.x = -Math.PI / 2; pl.position.set(c.x, TOP + .004, c.z); this.marks.add(pl); }
        const h = s.h[i] || 0; if (!h) continue;
        const bx = c.x + ix * (BC / 2 - BC * .11), bz = c.z + iz * (BC / 2 - BC * .11);
        if (h === 5) { const m = house(true); m.position.set(bx, TOP, bz); m.rotation.y = r.side % 2 ? Math.PI / 2 : 0; this.bld.add(m); }
        else for (let k = 0; k < h; k++) { const m = house(false), a = (k - (h - 1) / 2) * .2; m.position.set(bx + across[0] * a, TOP, bz + across[1] * a); m.rotation.y = r.side % 2 ? Math.PI / 2 : 0; this.bld.add(m); }
      }
    }
    async walk(s, seat, from, steps) {
      const g = this.toks[seat]; if (!g) return; const dir = steps < 0 ? -1 : 1, n = Math.abs(steps), dt = n > 12 ? 90 : 170;
      for (let k = 1; k <= n; k++) { const i = (from + dir * k + 40) % 40, p = k === n ? this.spot(s, seat, i) : centerOf(i); this.face(g, p.x - g.position.x, p.z - g.position.z, dt); E.tween(g.position, { x: p.x, z: p.z }, { dur: dt, ease: 'inOutCubic' }); await E.tween(g.position, { y: TOP + .25 }, { dur: dt / 2, ease: 'outCubic' }); await E.tween(g.position, { y: TOP }, { dur: dt / 2, ease: 'inCubic' }); if (k % 2 === 0 || k === n) this.ctx.sfx('tick'); }
    }
    async rollDice(d) {
      this.ctx.sfx('slide'); this.ctx.buzz && this.ctx.buzz(20);
      await Promise.all(this.dice.map((g, i) => { const r = g.userData.inner.rotation, [rx, rz] = GN.FACE_UP[d[i]], y0 = TOP; g.position.y = y0 + 1.6; r.set(Math.random() * 6, 0, Math.random() * 6); E.tween(r, { x: rx + 4 * Math.PI, z: rz + 2 * Math.PI }, { dur: 650, ease: 'outCubic' }).then(() => r.set(rx, 0, rz)); return E.tween(g.position, { y: y0 }, { dur: 650, ease: 'outBounce' }); }));
      this.ctx.sfx('clack');
    }
    async sync(state, ev) {
      const prev = this.state; this.state = state; const t = this.ctx.t, nm = i => this.ctx.name(i), pn = i => SQ[i].name(), me = this.me();
      if (state.phase === 'pick' || !prev || !ev) this.syncShowcase(state);
      if (!prev || !ev || !this.toks.length) { this.drawStatic(state); for (let k = 0; k < state.n; k++) this.place(state, k, state.pos[k]); }
      else {
        /* play the events in order, then settle everything where the state says */
        const shown = GN.clone(prev); /* positions as drawn, for spreading tokens while they move */
        /* every event plays out in turn, slowly enough for everyone to follow: a banner for each, money flying between players and the bank */
        const tokAt = k => this.toks[k] ? this.toks[k].position.clone() : new T.Vector3(0, TOP, 0), BANK = new T.Vector3(0, TOP, 0);
        for (const e of state.last.ev || []) {
          if (e.t === 'dice') { await this.rollDice(e.d); if (e.seat != null) await this.banner(t('mnRolled', nm(e.seat), e.d[0], e.d[1]), '🎲', 900); }
          else if (e.t === 'move') { shown.pos[e.seat] = e.to; shown.jail[e.seat] = false; await this.walk(shown, e.seat, e.from, e.steps); }
          else if (e.t === 'go') { this.ctx.sfx('coin'); await this.pay(await this.bk(tokAt(e.seat), true, 200), tokAt(e.seat), 200, t('mnGo', nm(e.seat)), '💵', '#3ddc97'); }
          else if (e.t === 'dbl') await this.banner(t('mnDoubles'), '🎲', 1200);
          else if (e.t === 'rent') { if (e.paid === false) { await this.banner(t('mnRent', nm(e.seat), e.amt, nm(e.to)), '🏠', 1600, SEATC[e.to % 8]); await this.banner(t('mnOwes', nm(e.seat), e.amt), '⚠️', 1800, '#ff7a5c'); } else { this.ctx.sfx('coin'); await this.pay(tokAt(e.seat), tokAt(e.to), e.amt, t('mnRent', nm(e.seat), e.amt, nm(e.to)), '🏠', SEATC[e.to % 8]); } }
          else if (e.t === 'tax') { this.ctx.sfx('nope'); if (e.paid === false) { await this.banner(t('mnTax', nm(e.seat), e.amt), '🧾', 1500, '#ff7a5c'); await this.banner(t('mnOwes', nm(e.seat), e.amt), '⚠️', 1800, '#ff7a5c'); } else await this.pay(tokAt(e.seat), await this.bk(tokAt(e.seat), false, e.amt), e.amt, t('mnTax', nm(e.seat), e.amt), '🧾', '#ff7a5c'); }
          else if (e.t === 'cash') { /* a card's result: money from the bank, to the bank, or between players */
            this.ctx.sfx('coin'); const bankIn = e.paid !== false && (e.from < 0 || e.to < 0), A = e.from < 0 ? (bankIn ? await this.bk(tokAt(e.to), true, e.amt) : BANK) : tokAt(e.from), Bp = e.to < 0 ? (bankIn ? await this.bk(tokAt(e.from), false, e.amt) : BANK) : tokAt(e.to);
            const txt = e.from < 0 ? t('mnCollects', nm(e.to), e.amt) : e.to < 0 ? t('mnPaysBank', nm(e.from), e.amt) : t('mnPays', nm(e.from), e.amt, nm(e.to));
            if (e.paid === false) { await this.banner(txt, '💸', 1500); await this.banner(t('mnOwes', nm(e.from), e.amt), '⚠️', 1800, '#ff7a5c'); } else await this.pay(A, Bp, e.amt, txt, e.from < 0 ? '💵' : '💸', e.from < 0 ? '#3ddc97' : e.to < 0 ? '#ff7a5c' : SEATC[e.to % 8]); }
          else if (e.t === 'card') { await this.showCard(e.deck, e.id); }
          else if (e.t === 'three') await this.banner(t('mnThree', nm(e.seat)), '🚨', 1600, '#ff4a4a');
          else if (e.t === 'jail') {
            this.ctx.sfx('lose'); const ban = this.banner(t('mnJailed', nm(e.seat)), '🚨', 2200, '#ff4a4a', true);
            shown.pos[e.seat] = 10; shown.jail[e.seat] = true; const p = this.spot(shown, e.seat, 10), g = this.toks[e.seat];
            await E.tween(g.position, { y: TOP + .9 }, { dur: 450, ease: 'outCubic' }); await E.tween(g.position, { x: p.x, z: p.z }, { dur: 1300, ease: 'inOutCubic' }); await E.tween(g.position, { y: TOP }, { dur: 380, ease: 'outBounce' }); this.ctx.sfx('clack'); await ban;
          }
          else if (e.t === 'piece') { const hold = this.casePieces && this.casePieces[e.p], from = hold ? hold.userData.pc.getWorldPosition(new T.Vector3()) : null; this.syncShowcase(state); this.drawStatic(state); const g = this.toks[e.seat]; if (g) { const p = this.spot(state, e.seat, 0); if (from) g.position.copy(from); else g.position.set(p.x, TOP + 1.6, p.z); g.rotation.y = 0; this.ctx.sfx('claim'); const o = { t: 0 }, a = g.position.clone(); E.tween(g.rotation, { y: Math.PI * 2 }, { dur: 900, ease: 'outCubic' }); await E.tween(o, { t: 1 }, { dur: 900, ease: 'inOutCubic', onUpdate: () => { g.position.set(a.x + (p.x - a.x) * o.t, a.y + (TOP - a.y) * o.t + Math.sin(o.t * Math.PI) * .9, a.z + (p.z - a.z) * o.t); } }); this.ctx.sfx('clack'); } this.ctx.toast(`${PIECE_ICON[e.p]} ${t('mnPicked', nm(e.seat), t('mnPieces')[e.p])}`, 1400); await E.wait(350); }
          else if (e.t === 'free') await this.banner(t('mnFree', nm(e.seat)), '🔓', 1400, '#3ddc97');
          else if (e.t === 'buy') { this.ctx.sfx('claim'); await Promise.all([this.money(tokAt(e.seat), await this.bk(tokAt(e.seat), false, price(e.sq)), 3), this.banner(t('mnBought', nm(e.seat), pn(e.sq)), '📜', 1700, SEATC[e.seat % 8])]); }
          else if (e.t === 'aucwin') { this.ctx.sfx('claim'); await Promise.all([this.money(tokAt(e.seat), await this.bk(tokAt(e.seat), false, e.amt), 3), this.banner(t('mnAucWin', nm(e.seat), pn(e.sq), e.amt), '🔨', 1900, SEATC[e.seat % 8])]); }
          else if (e.t === 'aucnone') await this.banner(t('mnAucNone', pn(e.sq)), '🔨', 1500);
          else if (e.t === 'bid') this.ctx.toast(`${nm(e.seat)}: ${$(e.amt)}`, 900);
          else if (e.t === 'built') { this.ctx.sfx('clack'); this.drawStatic(state); this.dropBuildings(e.sq); await this.banner(t('mnBuilt', nm(e.seat), pn(e.sq)), '🏗️', 1100, SEATC[e.seat % 8]); }
          else if (e.t === 'sold') { await Promise.all([this.money(await this.bk(tokAt(e.seat), true), tokAt(e.seat), 2), this.banner(t('mnSold', nm(e.seat), pn(e.sq)), '🏚️', 1100)]); }
          else if (e.t === 'mort') { await Promise.all([this.money(await this.bk(tokAt(e.seat), true, Math.floor(price(e.sq) / 2)), tokAt(e.seat), 2), this.banner(t('mnMorted', nm(e.seat), pn(e.sq)), '🏦', 1300)]); }
          else if (e.t === 'unmort') { await Promise.all([this.money(tokAt(e.seat), await this.bk(tokAt(e.seat), false, unmortV(e.sq)), 2), this.banner(t('mnUnmorted', nm(e.seat), pn(e.sq)), '🏦', 1300)]); }
          else if (e.t === 'paid') { this.ctx.sfx('coin'); await this.pay(tokAt(e.seat), e.to >= 0 ? tokAt(e.to) : await this.bk(tokAt(e.seat), false, e.amt), e.amt, e.to >= 0 ? t('mnPays', nm(e.seat), e.amt, nm(e.to)) : t('mnPaysBank', nm(e.seat), e.amt), '💸', e.to >= 0 ? SEATC[e.to % 8] : '#ff7a5c'); }
          else if (e.t === 'offer') await this.banner(t('mnOffer', nm(e.seat), nm(e.to)), '🤝', 1300);
          else if (e.t === 'deal') { this.ctx.sfx('win'); await this.banner(t('mnDeal'), '🤝', 1400, '#3ddc97'); if (e.give) await this.pay(tokAt(e.from), tokAt(e.seat), e.give, t('mnPays', nm(e.from), e.give, nm(e.seat)), '💸', SEATC[e.seat % 8]); if (e.get) await this.pay(tokAt(e.seat), tokAt(e.from), e.get, t('mnPays', nm(e.seat), e.get, nm(e.from)), '💸', SEATC[e.from % 8]); }
          else if (e.t === 'nodeal') await this.banner(t('mnNoDeal', nm(e.seat)), '✋', 1400);
          else if (e.t === 'broke') { this.ctx.sfx('lose'); await this.banner(t('mnBroke', nm(e.seat)), '💥', 2600, '#ff4a4a'); }
        }
        this.tellerAway(); /* the bank is done for now */
        this.drawStatic(state);
        for (let k = 0; k < state.n; k++) { if (state.out[k]) continue; const p = this.spot(state, k, state.pos[k]), g = this.toks[k]; if (g && Math.hypot(g.position.x - p.x, g.position.z - p.z) > .01) E.tween(g.position, { x: p.x, y: TOP, z: p.z }, { dur: 260 }); }
      }
      this.syncShowcase(state); this.syncKeep();
      /* panels that follow the state */
      if (state.phase === 'trade' && state.trade && state.trade.to === me && !this.ctx.spectator()) this.openPan('offer');
      else if (this.pan && (this.pan.kind === 'offer' || ((this.pan.kind === 'mine' || this.pan.kind === 'trade') && !this.canManage()))) this.closePan();
      else if (this.pan && this.pan.kind === 'mine') this.renderPan();
      if (state.phase === 'buy' && state.turn === me && ev) { this.openPan('deed', state.pos[me]); this.ctx.event && this.ctx.event('buy'); }
      this.syncHud();
    }
    /* a large banner that stays long enough to read */
    async banner(text, icon, ms = 1500, col = '#ffd23f', siren = false) {
      const el = document.createElement('div'); el.className = 'mn-banner' + (siren ? ' siren' : ''); el.style.setProperty('--c', col);
      el.innerHTML = `<i>${icon}</i><span>${esc(text)}</span>`; (this.ctx.hud && this.ctx.hud.parentElement || document.body).appendChild(el);
      requestAnimationFrame(() => el.classList.add('show')); await E.wait(ms); el.classList.remove('show'); setTimeout(() => el.remove(), 350); await E.wait(180);
    }
    /* a payment: banknotes fly from payer to receiver while the banner says what happened, with -$ and +$ floating up */
    /* the bank's cash register rises in the middle of the board, rings up the amount and opens its drawer;
       it closes and sinks away when the bank is done */
    async bk(toward, giving, amt) {
      const g = this.reg; clearTimeout(this.regT); if (!g) return new T.Vector3(0, TOP, 0); const U2 = g.userData, S = 2.8;
      const cam = this.stage.camera.position.clone(); this.stage.root.worldToLocal(cam);
      const yc = Math.atan2(cam.x, cam.z), yt = Math.atan2(toward.x, toward.z); let d = yt - yc; d = Math.atan2(Math.sin(d), Math.cos(d)); const ang = yc + Math.max(-.6, Math.min(.6, d));
      const label = amt ? $(Math.round(amt)) : '$';
      U2.tabM.map = E.tex.canvas('mnregtab2' + label, 320, 126, (x, w, h) => { x.fillStyle = '#fbf8ef'; x.fillRect(0, 0, w, h); x.strokeStyle = '#7a1e12'; x.lineWidth = 7; x.strokeRect(5, 5, w - 10, h - 10); x.fillStyle = '#7a1e12'; let f = 78; x.font = `700 ${f}px Georgia, "Times New Roman", serif`; while (x.measureText(label).width > w - 40 && f > 30) { f -= 4; x.font = `700 ${f}px Georgia, "Times New Roman", serif`; } x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(label, w / 2, h / 2 + 3); }, true); U2.tabM.needsUpdate = true;
      U2.tab.scale.y = .01;
      if (!g.visible) { g.visible = true; g.scale.setScalar(.01); g.rotation.y = ang - 1.2; this.ctx.sfx('pop'); await Promise.all([E.tween(g.scale, { x: S, y: S, z: S }, { dur: 560, ease: 'outBack' }), E.tween(g.rotation, { y: ang }, { dur: 640, ease: 'outCubic' })]); }
      else await E.tween(g.rotation, { y: ang }, { dur: 300, ease: 'inOutCubic' });
      /* ring it up: the crank turns, the amount tab pops up, the bell rings and the drawer flies open */
      E.tween(U2.crank.rotation, { x: U2.crank.rotation.x - Math.PI * 2 }, { dur: 420, ease: 'inOutCubic' });
      await E.tween(U2.tab.scale, { y: 1 }, { dur: 260, ease: 'outBack' }); this.ctx.sfx('claim');
      await E.tween(U2.drawer.position, { z: .52 }, { dur: 260, ease: 'outBack' });
      g.updateMatrixWorld(true); const p = U2.drawer.localToWorld(new T.Vector3(0, .22, .12)); this.stage.root.worldToLocal(p); return p;
    }
    tellerAway(delay = 800) { clearTimeout(this.regT); this.regT = setTimeout(async () => { const g = this.reg; if (!g || !g.visible) return; const U2 = g.userData; await E.tween(U2.drawer.position, { z: .02 }, { dur: 220, ease: 'inCubic' }); this.ctx && this.ctx.sfx('clack'); E.tween(U2.tab.scale, { y: .01 }, { dur: 200 }); await E.wait(250); await E.tween(g.scale, { x: .01, y: .01, z: .01 }, { dur: 320, ease: 'inCubic' }); g.visible = false; }, delay); }
    async pay(from, to, amt, text, icon, col) {
      await Promise.all([this.money(from, to, Math.min(9, 3 + Math.floor(amt / 60))), this.banner(text, icon, 2000, col), this.floatText(from, '−' + $(amt), '#ff6a5a'), E.wait(700).then(() => this.floatText(to, '+' + $(amt), '#3ddc97'))]);
    }
    async floatText(pos, text, col) {
      if (Math.hypot(pos.x, pos.z) < 1.4) return; /* the bank (the register in the middle) needs no label */
      const tex = E.tex.canvas('mnft' + text + col + Math.random(), 256, 96, (x, w, h) => { x.font = '800 64px Fredoka, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 12; x.strokeStyle = 'rgba(0,0,0,.75)'; x.lineJoin = 'round'; x.strokeText(text, w / 2, h / 2); x.fillStyle = col; x.fillText(text, w / 2, h / 2); }, true);
      const sp = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: false, toneMapped: false })); sp.renderOrder = 60; sp.scale.set(2, .75, 1); sp.position.copy(pos).setY(TOP + .7); this.stage.root.add(sp);
      await E.tween(sp.position, { y: TOP + 1.6 }, { dur: 1500, ease: 'outCubic' }); await E.tween(sp.material, { opacity: 0 }, { dur: 300 }); this.stage.root.remove(sp); tex.dispose && tex.dispose();
    }
    /* green banknotes arcing from one place to another */
    async money(from, to, n = 3) {
      this.noteGeo = this.noteGeo || new T.BoxGeometry(.44, .016, .23);
      this.noteM = this.noteM || new T.MeshStandardMaterial({ map: E.tex.canvas('mnnote2', 160, 84, (x, w, h) => { x.fillStyle = '#86d39a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#2f7a43'; x.lineWidth = 6; x.strokeRect(5, 5, w - 10, h - 10); x.beginPath(); x.arc(w / 2, h / 2, 24, 0, 7); x.stroke(); x.fillStyle = '#2f7a43'; x.font = '700 38px Fredoka, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(N.money, w / 2, h / 2 + 2); }, true), roughness: .6 });
      const jobs = [];
      for (let k = 0; k < n; k++) {
        const m = new T.Mesh(this.noteGeo, this.noteM); m.castShadow = true; m.visible = false; this.stage.root.add(m);
        const o = { t: 0 }, a = from.clone(), b = to.clone(), spin = (Math.random() - .5) * 5, side = (Math.random() - .5) * .5;
        jobs.push(E.wait(k * 140).then(() => { m.visible = true; return E.tween(o, { t: 1 }, { dur: 1150, ease: 'inOutCubic', onUpdate: () => { m.position.lerpVectors(a, b, o.t); m.position.x += side * Math.sin(o.t * Math.PI); m.position.y = Math.max(a.y, TOP + .35) + (Math.max(b.y, TOP + .35) - Math.max(a.y, TOP + .35)) * o.t + Math.sin(o.t * Math.PI) * 1.7; m.rotation.set(Math.sin(o.t * 9) * .3, spin * o.t, Math.cos(o.t * 7) * .25); } }); }).then(() => { this.stage.root.remove(m); }));
      }
      await Promise.all(jobs);
    }
    dropBuildings(sq) { const c = centerOf(sq); this.bld.children.forEach(m => { if (Math.hypot(m.position.x - c.x, m.position.z - c.z) < .9) { m.position.y = TOP + 1.2; E.tween(m.position, { y: TOP }, { dur: 520, ease: 'outBounce' }); } }); }
    async showCard(deck, id) {
      const t = this.ctx.t, txt = t(deck === 'ch' ? 'mnCh' : 'mnCc')[id], el = document.createElement('div');
      let back = ''; try { back = cardBackTex(deck).image.toDataURL('image/png'); } catch (e) {}
      el.className = 'mn-card flip ' + deck; el.innerHTML = `<div class="mn-ci"><div class="mn-cf back" style="background-image:url(${back})"></div><div class="mn-cf front ${deck}"><b>${t('mnSq')[deck]}</b><p>${esc(txt)}</p></div></div>`; (this.ctx.hud && this.ctx.hud.parentElement || document.body).appendChild(el);
      const d = this.decks[deck]; E.tween(d.position, { y: TOP + .4 }, { dur: 200 }).then(() => E.tween(d.position, { y: TOP }, { dur: 300 }));
      this.ctx.sfx('slide'); requestAnimationFrame(() => el.classList.add('show')); await E.wait(750); el.classList.add('turn'); this.ctx.sfx('lift'); await E.wait(2500); el.classList.remove('show'); setTimeout(() => el.remove(), 400); await E.wait(250);
    }
    /* cards a player keeps until used (Get Out of Jail Free) shown as small cards with their owner */
    syncKeep() {
      const s = this.state, t = this.ctx.t, me = this.me(); if (!s) return;
      if (!this.keepEl) { this.keepEl = document.createElement('div'); this.keepEl.className = 'mn-keep'; (this.ctx.hud && this.ctx.hud.parentElement || document.body).appendChild(this.keepEl); this.keepEl.addEventListener('click', e => { const c = e.target.closest('.mn-mini.use'); if (c) this.act('jailCard'); }); }
      const held = ['ch', 'cc'].filter(d => s.jc[d] >= 0 && !s.out[s.jc[d]]);
      const canUse = k => k === me && s.turn === me && s.phase === 'roll' && s.jail[me] && !s.debts.length && !s.res;
      const html = held.map(d => { const k = s.jc[d]; return `<div class="mn-mini ${d} ${canUse(k) ? 'use' : ''}" title="${esc(t('mnKeep'))}"><small>${t('mnSq')[d]}</small><b>${t('mnKeep')}</b><span>🔑</span><em><i style="background:${SEATC[k % 8]}"></i>${esc(this.ctx.name(k))}</em>${canUse(k) ? `<u>${t('mnKeepTap')}</u>` : ''}</div>`; }).join('');
      if (html !== this.keepHTML) { this.keepHTML = html; this.keepEl.innerHTML = html; }
      this.keepEl.hidden = true; /* kept cards now show as a pill beside the holder's name */
    }
    canManage() { const s = this.state, me = this.me(); if (!s || me < 0 || s.res || this.ctx.spectator()) return false; const D = s.debts[0]; return (D && D.who === me) || (s.turn === me && !D && (s.phase === 'roll' || s.phase === 'end')); }
    /* ---------------- the bottom tray ---------------- */
    syncHud() {
      if (!this.ctx.hud) return;
      if (!this.hudEl) { this.hudEl = document.createElement('div'); this.hudEl.className = 'picker mono'; this.ctx.hud.appendChild(this.hudEl); this.hudEl.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.disabled) return; this.act(b.dataset.act, b.dataset.v); }); }
      const s = this.state, t = this.ctx.t, me = this.me(), nm = i => esc(this.ctx.name(i));
      if (!s || s.res) { this.hudEl.hidden = true; this.ctx.refreshHud && this.ctx.refreshHud(); return; }
      const D = s.debts[0], A = s.auction, B = (act, label, on = true, go = false, v = '') => `<button class="ta ${go ? 'go' : ''}" data-act="${act}" data-v="${v}" ${on ? '' : 'disabled'}>${label}</button>`;
      let note = '', row = '', row2 = '';
      const spect = me < 0 || this.ctx.spectator() || s.out[me];
      if (D) { if (D.who === me && !spect) { note = t('mnDebt', D.amt, D.to >= 0 ? nm(D.to) : ''); row = B('pay', t('mnPay', D.amt), s.cash[me] >= D.amt, true) + B('mine', t('mnMine')) + B('bankrupt', t('mnBankrupt'), worthOf(s, me) < D.amt); } else note = t('mnDebtOther', nm(D.who), D.amt); }
      else if (s.phase === 'auction') {
        note = `${t('mnAucOf', esc(SQ[A.sq].name()))} · ${t('mnHigh', A.high, A.by >= 0 ? nm(A.by) : '')}`;
        if (A.turn === me && !spect) row = [1, 10, 50, 100].map(k => B('bid', t('mnBid', k), A.high + k <= s.cash[me], false, A.high + k)).join('') + B('pass', t('mnPassBid'));
      }
      else if (s.phase === 'pick') { if (s.turn === me && !spect) { note = t('mnPickQ'); row = t('mnPieces').map((n, p) => B('piece', `${PIECE_ICON[p]} ${n}`, !s.piece.includes(p), false, p)).join(''); } else note = t('mnPicking', nm(s.turn)); }
      else if (s.phase === 'trade') note = t('mnOffer', nm(s.trade.from), nm(s.trade.to));
      else if (s.turn === me && !spect) {
        if (s.phase === 'roll') { if (s.jail[me]) { note = t('mnInJail'); row = B('jailPay', t('mnPay50'), s.cash[me] >= 50) + ((s.jc.ch === me || s.jc.cc === me) ? B('jailCard', t('mnUseCard')) : '') + B('roll', t('mnJailTry', s.jt[me] + 1), true, true); } else { note = t('mnTurn'); row = B('roll', t('mnRoll'), true, true); } }
        else if (s.phase === 'buy') { const i = s.pos[me]; note = t('mnBuyQ', esc(SQ[i].name()), price(i)); row = B('buy', t('mnBuy', price(i)), s.cash[me] >= price(i), true) + B('auction', t('mnAuction')); }
        else if (s.phase === 'end') { note = t('mnAfter'); row = B('end', t(s.again && !s.jail[me] ? 'mnAgain' : 'mnEnd'), true, true); }
        if (s.phase === 'roll' || s.phase === 'end') row2 = B('mine', t('mnMine')) + B('trade', t('mnTrade'), alive(s).length > 1);
      } else note = t('mnWait', nm(s.turn));
      this.hudEl.innerHTML = `<p class="hud-note">${note}</p>${row ? `<div class="tray-act mn-row">${row}</div>` : ''}${row2 ? `<div class="tray-act mn-row">${row2}</div>` : ''}`;
      this.hudEl.hidden = false; this.focus = -1; this.ctx.refreshHud && this.ctx.refreshHud();
    }
    act(a, v) {
      const s = this.state, me = this.me(); if (!s || me < 0) return;
      const mv = m => { this.ctx.onMove(m); };
      if (a === 'piece') return mv({ t: 'piece', p: +v });
      if (a === 'roll') { this.ctx.event && this.ctx.event('roll'); this.closePan(); return mv({ t: 'roll' }); }
      if (a === 'end') { this.ctx.event && this.ctx.event('end'); this.closePan(); return mv({ t: 'end' }); }
      if (a === 'buy' || a === 'auction') { this.closePan(); return mv({ t: a }); }
      if (['jailPay', 'jailCard', 'pass', 'pay', 'accept', 'decline'].includes(a)) { if (a === 'accept' || a === 'decline') this.closePan(); return mv({ t: a }); }
      if (a === 'bankrupt') return mv({ t: 'bankrupt' });
      if (a === 'bid') return mv({ t: 'bid', v: +v });
      if (['build', 'sell', 'mort', 'unmort'].includes(a)) return mv({ t: a, sq: +v });
      if (a === 'mine') return this.openPan('mine');
      if (a === 'trade') { this.draft = { to: alive(s).find(k => k !== me), give: { props: [], cash: 0, jc: [] }, get: { props: [], cash: 0, jc: [] } }; return this.openPan('trade'); }
      if (a === 'close') return this.closePan();
      /* trade composer */
      const d = this.draft; if (!d) return;
      if (a === 'to') { d.to = +v; d.get = { props: [], cash: 0, jc: [] }; }
      else if (a === 'tg' || a === 'tr') { const side = a === 'tg' ? d.give : d.get, i = +v, k = side.props.indexOf(i); k >= 0 ? side.props.splice(k, 1) : side.props.push(i); }
      else if (a === 'jg' || a === 'jr') { const side = a === 'jg' ? d.give : d.get, k = side.jc.indexOf(v); k >= 0 ? side.jc.splice(k, 1) : side.jc.push(v); }
      else if (a === 'cg' || a === 'cr') { const side = a === 'cg' ? d.give : d.get, who = a === 'cg' ? me : d.to; side.cash = Math.max(0, Math.min(s.cash[who], side.cash + +v)); }
      else if (a === 'send') { if (!tradeOK(s, me, d.to, d)) return; this.closePan(); return mv({ t: 'offer', to: d.to, give: d.give, get: d.get }); }
      this.renderPan();
    }
    /* ---------------- panels: title deeds, my properties, trades ---------------- */
    openPan(kind, v) { this.pan = { kind, v }; this.renderPan(); }
    closePan() { this.pan = null; if (this.panEl) { this.panEl.classList.remove('show'); this.panEl.hidden = true; } this.focus = -1; }
    deedHTML(i) {
      const s = this.state, t = this.ctx.t, q = SQ[i], Dd = t('mnDeed'), w = s.own[i], nm = k => esc(this.ctx.name(k));
      const own = `<p class="mn-own">${w != null ? Dd.owner(`<i style="background:${SEATC[w % 8]}"></i>${nm(w)}`) : Dd.bank}${s.mort[i] ? ` · <b>${t('mnMortTag')}</b>` : ''}</p>`;
      if (q.k === 'st') return `<div class="mn-deed"><div class="mn-dh" style="background:${GROUPS[q.g]};color:${[1, 5].includes(q.g) ? '#111' : '#fff'}"><small>${Dd.title}</small><b>${esc(q.name())}</b></div><table><tr><td>${Dd.rent}</td><td>${$(q.r[0])}</td></tr><tr><td>${Dd.set}</td><td>${$(q.r[0] * 2)}</td></tr>${[1, 2, 3, 4].map(k => `<tr><td>${Dd.h(k)}</td><td>${$(q.r[k])}</td></tr>`).join('')}<tr><td>${Dd.ht}</td><td>${$(q.r[5])}</td></tr></table><div class="mn-dfoot"><p>${Dd.hc} ${$(q.hc)} · ${Dd.htc} ${Dd.htc2(q.hc)}</p><p>${Dd.price} ${$(q.p)} · ${Dd.mort} ${$(mortV(i))}</p>${own}</div></div>`;
      if (q.k === 'rr') return `<div class="mn-deed"><div class="mn-dh rr"><small>${Dd.title}</small><b>${esc(q.name())}</b></div><div class="mn-dicon">🚂</div><table>${[25, 50, 100, 200].map((r, k) => `<tr><td>${Dd.rr[k]}</td><td>${$(r)}</td></tr>`).join('')}</table><div class="mn-dfoot"><p>${Dd.price} ${$(q.p)} · ${Dd.mort} ${$(mortV(i))}</p>${own}</div></div>`;
      if (q.k === 'ut') return `<div class="mn-deed"><div class="mn-dh rr"><small>${Dd.title}</small><b>${esc(q.name())}</b></div><div class="mn-dicon">${i === 12 ? '💡' : '🚰'}</div><div class="mn-dut"><p>${Dd.ut1}</p><p>${Dd.ut2}</p></div><div class="mn-dfoot"><p>${Dd.price} ${$(q.p)} · ${Dd.mort} ${$(mortV(i))}</p>${own}</div></div>`;
      return '';
    }
    renderPan() {
      if (!this.pan) return; const s = this.state, t = this.ctx.t, me = this.me(), nm = k => esc(this.ctx.name(k)), P = this.pan;
      if (!this.panEl) { const host = this.ctx.hud && this.ctx.hud.parentElement || document.body; this.panEl = document.createElement('div'); this.panEl.className = 'uno-board mn-pan'; host.appendChild(this.panEl); this.panEl.addEventListener('click', e => { const b = e.target.closest('button'); if (b && !b.disabled) { this.act(b.dataset.act, b.dataset.v); return; } if (e.target === this.panEl) this.closePan(); }); }
      const B = (act, label, on = true, go = false, v = '', cls = '') => `<button class="ta ${go ? 'go' : ''} ${cls}" data-act="${act}" data-v="${v}" ${on ? '' : 'disabled'}>${label}</button>`;
      let h = '';
      if (P.kind === 'deed') { h = this.deedHTML(P.v) + `<div class="tray-act">${B('close', t('mnClose'))}</div>`; }
      else if (P.kind === 'mine') {
        const mine = owned(s, me).sort((a, b) => a - b), D = s.debts[0], debt = D && D.who === me;
        h = `<h3>${t('mnMine')} · ${$(s.cash[me])}</h3><p class="uno-b-sub">${t('mnBank', s.bankH, s.bankHt)}</p>`;
        if (!mine.length) h += `<p>${t('mnNoProps')}</p>`;
        h += `<div class="mn-list">${mine.map(i => { const q = SQ[i], k = s.h[i] || 0, sw = q.k === 'st' ? GROUPS[q.g] : '#333';
          const bl = q.k === 'st' ? (k === 5 ? '🏨' : '🏠'.repeat(k)) : '';
          const bt = [!debt && q.k === 'st' && hasSet(s, me, i) && k < 5 ? B('build', `+ ${t(k === 4 ? 'mnHotel' : 'mnHouse')} ${$(q.hc)}`, canBuild(s, me, i), false, i) : '', canSell(s, me, i) ? B('sell', `${t('mnSell')} +${$(q.hc / 2)}`, true, false, i) : '', canMort(s, me, i) ? B('mort', `${t('mnMort')} +${$(mortV(i))}`, true, false, i) : '', !debt && s.mort[i] ? B('unmort', `${t('mnUnmort')} −${$(unmortV(i))}`, canUnmort(s, me, i), false, i) : ''].join('');
          return `<div class="mn-item ${s.mort[i] ? 'mort' : ''}"><i style="background:${sw}"></i><span>${esc(q.name())}<small>${bl}${s.mort[i] ? ' ' + t('mnMortTag') : ''}</small></span><div class="mn-btns">${bt}</div></div>`; }).join('')}</div>`;
        h += `<div class="tray-act">${B('close', t('mnClose'), true, true)}</div>`;
      }
      else if (P.kind === 'trade') {
        const d = this.draft, other = d.to, list = (who, side, act) => owned(s, who).sort((a, b) => a - b).map(i => { const q = SQ[i], ok = !groupBuilt(s, i); return `<button class="mn-chip ${side.props.includes(i) ? 'on' : ''}" data-act="${act}" data-v="${i}" ${ok ? '' : 'disabled'}><i style="background:${q.k === 'st' ? GROUPS[q.g] : '#333'}"></i>${esc(q.name())}${s.mort[i] ? ' (M)' : ''}</button>`; }).join('') || `<small>${t('mnNothing')}</small>`;
        const jc = (who, side, act) => ['ch', 'cc'].filter(k => s.jc[k] === who).map(k => `<button class="mn-chip ${side.jc.includes(k) ? 'on' : ''}" data-act="${act}" data-v="${k}">🔑 ${t('mnJCard')}</button>`).join('');
        const cash = (side, act) => `<div class="mn-cash">${t('mnCash')}: ${B(act, '−100', side.cash >= 100, false, -100)}${B(act, '−10', side.cash >= 10, false, -10)}<b>${$(side.cash)}</b>${B(act, '+10', true, false, 10)}${B(act, '+100', true, false, 100)}</div>`;
        h = `<h3>${t('mnTrade')}</h3><div class="mn-to">${t('mnWith')}: ${alive(s).filter(k => k !== me).map(k => `<button class="mn-chip ${k === other ? 'on' : ''}" data-act="to" data-v="${k}"><i style="background:${SEATC[k % 8]}"></i>${nm(k)}</button>`).join('')}</div>`
          + `<div class="mn-cols"><div><h4>${t('mnGive')}</h4>${list(me, d.give, 'tg')}${jc(me, d.give, 'jg')}${cash(d.give, 'cg')}</div><div><h4>${t('mnGet')}</h4>${list(other, d.get, 'tr')}${jc(other, d.get, 'jr')}${cash(d.get, 'cr')}</div></div>`
          + `<p class="uno-b-note">${t('mnCantTrade')}</p><div class="tray-act">${B('close', t('mnClose'))}${B('send', t('mnSend'), tradeOK(s, me, other, d), true)}</div>`;
      }
      else if (P.kind === 'offer') {
        const T0 = s.trade; if (!T0) return this.closePan();
        const side = (o) => { o = o || {}; const parts = (o.props || []).map(i => `<span class="mn-chip"><i style="background:${SQ[i].k === 'st' ? GROUPS[SQ[i].g] : '#333'}"></i>${esc(SQ[i].name())}${s.mort[i] ? ' (M)' : ''}</span>`); if (o.cash) parts.push(`<span class="mn-chip">💵 ${$(o.cash)}</span>`); (o.jc || []).forEach(() => parts.push(`<span class="mn-chip">🔑 ${t('mnJCard')}</span>`)); return parts.join('') || `<small>${t('mnNothing')}</small>`; };
        h = `<h3>${t('mnOffer', nm(T0.from), nm(T0.to))}</h3><div class="mn-cols"><div><h4>${t('mnGet')}</h4>${side(T0.give)}</div><div><h4>${t('mnGive')}</h4>${side(T0.get)}</div></div><div class="tray-act">${B('decline', t('mnDecline'))}${B('accept', t('mnAccept'), true, true)}</div>`;
      }
      this.panEl.innerHTML = `<div class="uno-b-in mn-in">${h}</div>`; this.panEl.hidden = false; requestAnimationFrame(() => this.panEl && this.pan && this.panEl.classList.add('show')); this.focus = -1;
    }
    /* choosing pieces: all eight stand on a felt display in the middle of the board; tap one to take it */
    syncShowcase(s) {
      const show = s && s.phase === 'pick' && !s.res, st = this.stage;
      if (this.dice) this.dice.forEach(d => { d.visible = !show; });
      if (!show) { if (this.case) { st.root.remove(this.case); this.case = null; this.casePieces = null; st.frame({ target: [0, 0, 0], size: [BS + .4, .5, BS + .4], elev: 74 }); } return; }
      if (!this.case) {
        const g = new T.Group(); g.position.set(0, TOP, .1); this.case = g; this.casePieces = []; this.hoverP = -1;
        const felt = new T.MeshStandardMaterial({ color: 0x2a0509, roughness: 1 }), rim = E.mat.wood(E.tex.wood('mnrim', '#6a4426', '#3a2212', '#8a5a34', 7), 0xffffff, { roughness: .4, clearcoat: .6 });
        const base = new T.Mesh(E.roundedBox(5.4, .07, 2.5, .2, .03, 3), rim); g.add(base); const top = new T.Mesh(E.roundedBox(5.2, .02, 2.3, .16, .008, 2), felt); top.position.y = .07; g.add(top);
        for (let p = 0; p < 8; p++) { const holder = new T.Group(), x = -1.95 + (p % 4) * 1.3, z = p < 4 ? -.52 : .55;
          const plinth = new T.Mesh(new T.CylinderGeometry(.36, .4, .05, 40), rim); plinth.position.y = .1; holder.add(plinth);
          const pc = token(p); pc.scale.multiplyScalar(1.7); pc.position.y = .125; holder.add(pc); holder.userData = { p, pc, y0: .125 };
          const lab = new T.Sprite(new T.SpriteMaterial({ map: E.tex.canvas('mnpl' + p + this.ctx.t('mnPieces')[p], 512, 96, (c, w, h) => { c.font = '700 46px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 8; c.strokeStyle = 'rgba(40,8,12,.9)'; c.strokeText(this.ctx.t('mnPieces')[p], w / 2, h / 2); c.fillStyle = '#f4e2b8'; c.fillText(this.ctx.t('mnPieces')[p], w / 2, h / 2); }, true), transparent: true, depthWrite: false }));
          lab.scale.set(1.15, .216, 1); lab.position.set(0, .14, .5); holder.add(lab); holder.userData.lab = lab;
          holder.position.set(x, 0, z); E.markShadows(holder, {}); g.add(holder); this.casePieces.push(holder); }
        st.root.add(g); st.frame({ target: [0, TOP, .1], size: [5.6, .6, 2.8], elev: 52 });
        if (!this.caseTick) { this.caseTick = true; st.onUpdate(() => { if (!this.casePieces) return; const tm = E.time * .001; this.casePieces.forEach((h, i) => { const pc = h.userData.pc, on = i === this.hoverP && !h.userData.taken; pc.rotation.y = tm * .5 + i * .8; pc.position.y += ((h.userData.taken ? -.6 : h.userData.y0 + (on ? .14 + Math.sin(tm * 4) * .02 : 0)) - pc.position.y) * .15; }); }); }
      }
      this.casePieces.forEach(h => { const taken = s.piece.includes(h.userData.p); h.userData.taken = taken; h.userData.lab.material.opacity = taken ? .25 : 1; h.userData.pc.visible = !taken || h.userData.pc.position.y > -.5; });
    }
    caseHit(x, y) { if (!this.casePieces) return -1; const hit = E.pick(x, y, this.casePieces.map(h => h.userData.pc).filter(m => m.visible)); if (!hit) return -1; let o = hit.object; while (o && !this.casePieces.some(h => h.userData.pc === o)) o = o.parent; const h = this.casePieces.find(h => h.userData.pc === o); return h && !h.userData.taken ? h.userData.p : -1; }
    myPick() { const s = this.state, me = this.me(); return s && s.phase === 'pick' && s.turn === me && !this.ctx.spectator(); }
    pointer(type, x, y) {
      if (this.casePieces) { if (type === 'move') { const p = this.caseHit(x, y); this.hoverP = this.myPick() ? p : -1; document.body.style.cursor = this.hoverP >= 0 ? 'pointer' : ''; return; }
        if (type === 'tap') { const p = this.caseHit(x, y); if (p >= 0 && this.myPick()) { document.body.style.cursor = ''; this.ctx.sfx('tick'); this.ctx.onMove({ t: 'piece', p }); } return; } }
      if (type !== 'tap' || !this.state) return; const h = E.pick(x, y, [this.hit]); if (!h) return;
      const bx = h.point.x + BS / 2, by = h.point.z + BS / 2; for (let i = 0; i < 40; i++) { const r = rectOf(i); if (bx >= r.x && bx <= r.x + r.w && by >= r.y && by <= r.y + r.h) { if (isProp(i)) { this.ctx.sfx('tick'); this.openPan('deed', i); } return; } }
    }
    setTurn(seat) { this.my = seat; this.syncHud(); }
    /* r1 and keyboard: scroll through whatever buttons are on screen, press to choose */
    buttons() { const root = this.pan && this.panEl && !this.panEl.hidden ? this.panEl : this.hudEl; return root ? [...root.querySelectorAll('button:not([disabled])')] : []; }
    hwCycle(d) { const b = this.buttons(); if (!b.length) return; b.forEach(x => x.classList.remove('mn-focus')); this.focus = ((this.focus < 0 ? (d > 0 ? -1 : 0) : this.focus) + d + b.length) % b.length; b[this.focus].classList.add('mn-focus'); b[this.focus].scrollIntoView({ block: 'nearest' }); this.hoverP = b[this.focus].dataset.act === 'piece' ? +b[this.focus].dataset.v : -1; this.ctx.sfx('tick'); }
    hwArrow(dx, dy) { this.hwCycle(dx + dy >= 0 ? 1 : -1); }
    hwOk() { const b = this.buttons(); if (this.focus >= 0 && b[this.focus]) { b[this.focus].click(); return; } const go = b.find(x => x.classList.contains('go')); if (go) go.click(); else this.hwCycle(1); }
    hwKey(k) { const s = this.state, me = this.me(); if (!s || s.turn !== me) return false; k = String(k).toLowerCase(); if (k === 'r' && s.phase === 'roll') { this.act('roll'); return true; } if (k === 'b' && s.phase === 'buy') { this.act('buy'); return true; } if (k === 'e' && s.phase === 'end') { this.act('end'); return true; } if (k === 'escape' && this.pan) { this.closePan(); return true; } return false; }
    win(res) { if (res) this.ctx.toast(this.ctx.name(res.winners[0]) + ' 🏆', 3000); }
    dispose() { this.closePan(); this.casePieces = null; document.body.style.cursor = ''; if (this.keepEl) { this.keepEl.remove(); this.keepEl = null; } if (this.panEl) { this.panEl.remove(); this.panEl = null; } if (super.dispose) super.dispose(); }
    demo() { const s = rules.init({ n: 4, seed: 3 }); s.phase = 'roll'; s.piece = [0, 1, 3, 5]; s.pos = [39, 24, 10, 0]; s.own = { 37: 0, 39: 0, 21: 1, 23: 1, 24: 1, 5: 2, 15: 2, 1: 3 }; s.h = { 37: 3, 39: 4, 21: 5, 23: 5, 24: 5 }; s.mort = { 1: true }; this.sync(s, null); }
  }

  GN.register({
    id: 'monopoly', min: 2, max: 8, soloMax: 5, theme: 'monopoly', aiPace: 700,
    seatColor: (s, seat) => SEATC[seat % 8],
    pill: (s, seat, t) => { if (!s || s.out[seat]) return ''; const k = (s.jc.ch === seat ? 1 : 0) + (s.jc.cc === seat ? 1 : 0); return k ? '🔑 ' + (k > 1 ? '2× ' : '') + t('mnKeepPill') : ''; },
    chip: (s, seat) => s ? (s.out[seat] ? '✖' : $(s.cash[seat]) + '') : '',
    myStatus: s => s.debts.length ? 'mnDebtS' : s.phase === 'auction' ? 'mnAucS' : s.phase === 'trade' ? 'mnTradeS' : 'mnTurnS',
    overDelay: () => 2500,
    hero: () => { const g = new T.Group(); const a = token(0, SEATC[0]), b = token(1, SEATC[1]), h1 = house(false), h2 = house(true); a.position.set(-.25, 0, 0); b.position.set(.2, 0, .12); h1.position.set(-.05, 0, -.3); h2.position.set(.3, 0, -.3); g.add(a, b, h1, h2); g.scale.setScalar(2.2); return [g]; },
    ...rules, ai, View, _test: { token, SQ, GROUP, rentOf, worthOf, canBuild, canSell, hasSet, tradeOK, worth, DECK, drawBoard },
  });
})();
