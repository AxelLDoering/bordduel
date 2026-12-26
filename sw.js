// Gemmer hele appen på iPad'en. En ny VERSION hentes samlet i baggrunden og bruges, næste gang appen åbnes.
const VERSION='2026-12-26-21', CACHE='bordduel-'+VERSION;
const FILES=['./','kerne.js','spil-start.js','spil-fart.js','spil-taktik.js','spil-hygge.js','spil-kugler.js','spil-krokket.js','spil-tafl.js','spil-master.js','spil-stiger.js','spil-kort.js','spil-mahjong.js','spil-rum.js','spil-sumo.js','spil-bordfod.js','spil-slot.js','spil-racer.js','spil-taarn.js','spil-myre.js','spil-robot.js','spil-skak.js','spil-dam.js','spil-backgammon.js','spil-flugt.js','spil-koek.js','spil-station.js','spil-dyb.js','spil-stor.js','spil-oe.js','spil-bygger.js','spil-handel.js','spil-byer.js','spil-ord-data.js','spil-ord.js','spil-kamp.js','slim-faelles.js','spil-slim.js','haandbog.html','haandbog.js','drik-faelles.js','drik-tekster.js','spil-drik1.js','spil-drik2.js','app.js','manifest.webmanifest','fredoka-500.woff2','fredoka-700.woff2','icon-180.png','icon-512.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('bordduel')&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return;
  const key=e.request.mode!=='navigate'?e.request:/haandbog\.html/.test(e.request.url)?'haandbog.html':'./';
  e.respondWith(caches.open(CACHE).then(c=>c.match(key)).then(r=>r||fetch(e.request)));
});
