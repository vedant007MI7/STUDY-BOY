// Study-Boy service worker. Study data is never cached: everything still comes from the server.
// Its one extra job: the free server sleeps when nobody uses it, so while it wakes up this
// shows a "Connecting to server" screen instead of an error page, then opens the page by itself.

const SLOW_MS = 6000;          // no answer by now: show the connecting screen
const DOWN = [502, 503, 504];  // what comes back while the server is asleep or starting
let awakeUntil = 0;            // set by the connecting screen once the server answers again

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('message', (e) => { if (e.data === 'server-awake') awakeUntil = Date.now() + 30000; });

self.addEventListener('fetch', (e) => {
  // Only page loads (the console and the game screens). Saving, API calls and downloads are left alone.
  const url = new URL(e.request.url);
  if (e.request.mode !== 'navigate' || url.origin !== location.origin || url.pathname.startsWith('/api/')) return;
  e.respondWith(openPage(e.request));
});

async function openPage(request) {
  try {
    const net = fetch(request);
    // Right after the server answered, a slow network is just slow: wait for the real page.
    // Used once only, so the connecting screen cannot keep reloading itself.
    const justWoke = Date.now() < awakeUntil;
    awakeUntil = 0;
    const slow = justWoke ? null : new Promise((done) => setTimeout(done, SLOW_MS));
    const res = await (slow ? Promise.race([net, slow]) : net);
    if (res && !DOWN.includes(res.status)) return res;
  } catch (e) { /* no connection at all */ }
  return new Response(CONNECTING, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
}

const CONNECTING = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#e8ddcc"><title>Connecting… · Study-Boy</title>
<style>
*{box-sizing:border-box;margin:0;padding:0}
html,body{height:100%}
body{display:flex;align-items:center;justify-content:center;padding:14px;background:#e8ddcc;color:#1d1b18;font:600 14px/1.55 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;text-align:center}
.console{width:min(520px,100%);background:linear-gradient(#f5eee3,#e9dfd0);border-radius:26px 26px 38px 38px;box-shadow:0 0 0 1px #c9bca9,0 28px 50px -26px rgba(80,60,35,.6);padding:14px 14px 22px}
.brand{display:grid;grid-template-columns:1fr auto 1fr;gap:8px;text-align:left;align-items:center;padding:0 6px 10px;font-size:11px;letter-spacing:.16em;color:#34302b}
.brand b{font-size:14px;letter-spacing:.04em;color:#1d1b18}
.led{display:inline-block;width:9px;height:9px;border-radius:50%;background:#c8643a;margin-right:7px;animation:pulse 1s ease-in-out infinite}
.bezel{background:#2b2723;border-radius:18px;padding:12px}
.screen{background:#f4ebe0;border-radius:10px;min-height:300px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:26px 18px}
h1{font-size:clamp(17px,5vw,23px);font-weight:800;letter-spacing:.1em}
.bar{width:min(230px,80%);height:12px;border:1px solid #c9bca9;border-radius:99px;overflow:hidden;background:#faf4ea}
.bar i{display:block;width:40%;height:100%;border-radius:99px;background:#c8643a;animation:run 1.2s linear infinite}
p{max-width:34ch;color:#34302b}
.small{font-size:12px;color:#6f6961;letter-spacing:.08em}
button{font:700 12px system-ui,sans-serif;letter-spacing:.14em;color:#1d1b18;background:#faf4ea;border:1px solid #c9bca9;border-radius:999px;padding:9px 18px;cursor:pointer}
button:hover{background:#fbeee4;border-color:#c8643a}
.framed body{background:#f4ebe0}
.framed .console{width:100%;background:none;box-shadow:none;padding:0}
.framed .brand{display:none}
.framed .bezel{background:none;padding:0}
.framed .screen{min-height:0;background:none}
@keyframes run{0%{transform:translateX(-110%)}100%{transform:translateX(260%)}}
@keyframes pulse{50%{opacity:.3}}
@media(prefers-reduced-motion:reduce){.bar i,.led{animation:none}.bar i{width:100%;opacity:.55}}
</style></head><body>
<div class="console">
  <div class="brand"><span><i class="led"></i>POWER</span><b>STUDY-BOY 64-BIT</b><span></span></div>
  <div class="bezel"><div class="screen">
    <h1 role="status">CONNECTING TO SERVER…</h1>
    <div class="bar" aria-hidden="true"><i></i></div>
    <p id="msg">The server sleeps when nobody is using it. Waking it takes about a minute.</p>
    <div class="small">WAITING <span id="sec">0</span> S · THE PAGE OPENS BY ITSELF</div>
    <button id="now" type="button">TRY NOW</button>
  </div></div>
</div>
<script>
(function () {
  var start = Date.now(), msg = document.getElementById('msg'), sec = document.getElementById('sec');
  if (window !== window.top) document.documentElement.className = 'framed';
  setInterval(function () {
    var s = Math.round((Date.now() - start) / 1000);
    sec.textContent = s;
    msg.textContent = !navigator.onLine ? 'You are offline. Waiting for the internet to come back.'
      : s > 150 ? 'This is taking longer than usual. Check your internet, or the server logs on Render.'
      : 'The server sleeps when nobody is using it. Waking it takes about a minute.';
  }, 1000);
  function open() {
    var sw = navigator.serviceWorker && navigator.serviceWorker.controller;
    if (sw) sw.postMessage('server-awake');
    setTimeout(function () { location.reload(); }, 150);
  }
  // ask the server every few seconds; /api/me only answers properly once the database is ready too
  function ping() {
    var stop = new AbortController(), t = setTimeout(function () { stop.abort(); }, 30000);
    fetch('/api/me', { cache: 'no-store', signal: stop.signal })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (j) { clearTimeout(t); if (!('passwordRequired' in j)) throw new Error('not ready'); open(); })
      .catch(function () { clearTimeout(t); setTimeout(ping, 3000); });
  }
  document.getElementById('now').onclick = function () { location.reload(); };
  ping();
})();
</script>
</body></html>`;
