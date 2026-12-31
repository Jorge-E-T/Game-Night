// Offline support. When you upload an update, change the version below (gamenight-v1 -> gamenight-v2).
const CACHE = 'gamenight-v82';
const CORE = ['./', './index.html', './style.css', './app.js', './engine.js', './audio.js', './i18n.js', './config.js', './firebase-config.js', './net.js',
  './games/common.js', './games/cnwords.js', './games/codenames.js', './games/clueart.js', './games/clue.js', './games/ttr.js', './games/catan.js', './games/hive.js', './games/telestrations.js', './games/monopoly.js', './games/qwirkle.js', './games/trouble.js', './games/azul.js', './games/mancala.js', './games/scatwords.js', './games/scatwords2.js', './games/scatwords3.js', './games/scatwords4.js', './games/scatwords5.js', './games/scatdict.bin', './games/scattergories.js', './games/carcassonne.js', './games/pdmap.js', './games/pandemic.js', './games/diamant.js', './games/ligretto.js', './games/spotit.js', './games/tictactoe.js', './games/otrio.js', './games/cathedral.js', './games/connect4.js', './games/battleship.js', './games/santorini.js', './games/checkers.js', './games/reversi.js', './games/quoridor.js', './games/chinesecheckers.js', './games/parcheesi.js', './games/mastermind.js', './games/uno.js', './games/gwfaces.js', './games/guesswho.js', './games/backgammon.js', './games/sugartrail.js', './games/lrart.js', './games/liferoad.js', './games/wordsmith.js', './games/words.txt', './games/chess.js', './games/dominoes.js', './games/mahjong.js', './games/mj-solitaire.js', './games/mj-riichi.js',
  './lib/three.min.js', './fonts/fredoka-latin-500-normal.woff2', './fonts/fredoka-latin-600-normal.woff2', './fonts/fredoka-latin-700-normal.woff2', './fonts/lilita-one-latin-400-normal.woff2', './fonts/mahjong-glyphs.woff2',
  './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-192.png', './icons/maskable-512.png', './icons/apple-touch-icon.png', './icons/favicon-32.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(CORE.map(u => c.add(u).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || !req.url.startsWith(self.location.origin)) return; // online play talks to Firebase directly
  // newest copy first (always checked with the server), saved copy when offline
  e.respondWith(fetch(req, { cache: 'no-cache' }).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return r;
  }).catch(() => caches.match(req, { ignoreSearch: true }).then(hit => hit || caches.match('./index.html'))));
});
