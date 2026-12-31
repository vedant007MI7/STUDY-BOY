// Study-Boy service worker. It caches nothing.
// One job: the free Render server sleeps when nobody uses it. If the app is opened while it sleeps,
// this draws the Study-Boy console and shows Render's own start screen inside its screen.
const WAITS = [1500, 3000, 5000]; // pauses before asking again after Render's instant 502
const SLOW_MS = 5000;             // no answer by now: show the console while we wait
const ASLEEP = [502, 503, 504];
let awakeUntil = 0;               // the server has just answered: wait for the real page

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', (e) => {
  const req = e.request;
  // Only page loads. Saving, API calls and downloads are left alone.
  if (req.mode !== 'navigate' || req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.searchParams.has('direct') || url.pathname.startsWith('/api/')) return; // plain browser load
  if (req.destination === 'document') return e.respondWith(openApp(req));
  if (url.searchParams.has('arcwake')) return e.respondWith(inScreen(req)); // the screen inside the console
  e.respondWith(retry(req));                                                // a game opened from the console
});

const page = (body) => new Response(body, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });

// A sleeping server often answers the first visit with an instant 502 and does not start. Ask again.
async function retry(request) {
  let res = await fetch(request);
  for (const wait of WAITS) {
    if (res.status !== 502) break;
    await new Promise((done) => setTimeout(done, wait));
    try { res = await fetch(request); } catch (e) { break; }
  }
  return res;
}

async function openApp(request) {
  const net = fetch(request);
  if (Date.now() < awakeUntil) { awakeUntil = 0; return net; }
  net.catch(() => {});
  const res = await Promise.race([net, new Promise((done) => setTimeout(done, SLOW_MS))]);
  if (res && !ASLEEP.includes(res.status)) return res;
  return page(CONSOLE);
}

async function inScreen(request) {
  const res = await retry(request);
  if (!res.ok && res.type !== 'opaqueredirect') return res;        // Render's start screen: show it
  awakeUntil = Date.now() + 30000;
  return page('<!DOCTYPE html><script>top.location.reload()</script>'); // server is up: open the real app
}

const CONSOLE = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#e8ddcc"><title>Starting… · Study-Boy</title>
<style>
*{box-sizing:border-box;margin:0;padding:0}
html,body{height:100%}
body{display:flex;align-items:center;justify-content:center;padding:14px;background:#e8ddcc;color:#1d1b18;font-family:Inter,ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
.console{position:relative;width:min(960px,100%);height:min(760px,100%);display:flex;flex-direction:column;background:linear-gradient(#f5eee3,#e9dfd0);border-radius:30px 30px 42px 42px;box-shadow:0 0 0 1px #c9bca9,0 28px 50px -26px #503c2399,inset 0 1px 0 #fff;padding:20px 22px 26px}
.brand{display:grid;grid-template-columns:1fr auto 1fr;gap:8px;align-items:center;margin:0 6px 12px;color:#34302b;font-weight:700;letter-spacing:.16em;font-size:11px;white-space:nowrap}
.brand b{font-size:15px;letter-spacing:.04em;color:#1d1b18}
.led{display:inline-block;width:9px;height:9px;border-radius:50%;background:#c8643a;box-shadow:0 0 0 3px #f6dccb;margin-right:8px;animation:pulse 1s ease-in-out infinite}
.right{justify-self:end;display:flex;align-items:center;gap:12px}
.right a{color:#1d1b18;text-decoration:none;background:#faf4ea;border:1px solid #c9bca9;border-radius:999px;padding:4px 12px}
.stripes{display:flex;gap:3px}.stripes i{width:22px;height:6px;border-radius:3px;background:#c9bca9}.stripes i:first-child{background:#c8643a}
.bezel{flex:1;min-height:0;display:flex;background:#2b2723;border-radius:18px;padding:14px;box-shadow:inset 0 2px 8px #0008,0 1px 0 #fff9}
.screen{flex:1;position:relative;overflow:hidden;background:#f4ebe0;border-radius:10px;box-shadow:inset 0 0 0 1px #0002}
.screen p{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;text-align:center;padding:16px;color:#6f6961;font-weight:700;font-size:12px;letter-spacing:.14em}
.screen p[hidden]{display:none}
iframe{position:relative;display:block;width:100%;height:100%;border:0}
.controls{display:flex;justify-content:space-between;align-items:center;margin:20px 8px 0;gap:10px;font-weight:700;color:#34302b;user-select:none}
.dpad{position:relative;width:118px;height:118px;flex:none}
.dpad i{position:absolute;width:40px;height:40px;display:flex;align-items:center;justify-content:center;background:#d5c9b6;box-shadow:0 3px 0 #b3a58f;font-style:normal;font-size:13px}
.dpad:after{content:"";position:absolute;left:39px;top:39px;width:40px;height:40px;background:#d5c9b6}
.dpad .u{left:39px;top:0;border-radius:6px 6px 0 0}.dpad .d{left:39px;bottom:0;border-radius:0 0 6px 6px}.dpad .l{left:0;top:39px;border-radius:6px 0 0 6px}.dpad .r{right:0;top:39px;border-radius:0 6px 6px 0}
.mid{display:flex;gap:14px}.mid i{font-style:normal;font-size:10px;letter-spacing:1px;background:#d5c9b6;padding:7px 14px;border-radius:12px;box-shadow:0 3px 0 #b3a58f;transform:rotate(-18deg)}
.ab{display:flex;gap:14px;transform:rotate(-18deg);flex:none}
.ab i{width:56px;height:56px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-style:normal;font-weight:900;font-size:17px;color:#f4ebe0;box-shadow:0 5px 0 #0003,inset 0 -4px 0 #0002}
.ab .b{background:#2b2723}.ab .a{background:#c8643a;color:#fff;margin-top:22px}
.vents{position:absolute;right:22px;top:20px;display:flex;gap:4px}.vents i{width:3px;height:18px;background:#0002;border-radius:2px}
@media(max-width:640px){body{padding:6px}.console{padding:12px 10px 16px;border-radius:16px 16px 26px 26px;height:100%}.brand{gap:5px;margin:0 2px 10px;letter-spacing:.06em}.brand b{font-size:12px}.right a{padding:4px 9px}.stripes,.vents{display:none}.bezel{padding:8px}.controls{margin:14px 2px 0;transform-origin:center}.mid{gap:6px}.mid i{padding:7px 9px}.dpad{zoom:.8}.ab{zoom:.8}}
@media(max-height:520px){.controls{display:none}}
@keyframes pulse{50%{opacity:.35}}
</style></head><body>
<div class="console">
  <div class="brand"><span><i class="led"></i>POWER</span><b>STUDY-BOY 64-BIT</b><span class="right"><a id="full" href="?direct=1">FULL SCREEN</a><span class="stripes" aria-hidden="true"><i></i><i></i><i></i></span></span></div>
  <div class="bezel"><div class="screen"><p role="status">STARTING THE SERVER…</p><iframe id="f" title="Server start screen"></iframe></div></div>
  <div class="controls" aria-hidden="true"><div class="dpad"><i class="u">▲</i><i class="l">◀</i><i class="r">▶</i><i class="d">▼</i></div><div class="mid"><i>SELECT</i><i>START</i></div><div class="ab"><i class="b">B</i><i class="a">A</i></div></div>
  <div class="vents" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
</div>
<script>
(function () {
  var plain = new URL(location.href), inner = new URL(location.href), f = document.getElementById('f');
  plain.searchParams.set('direct', '1');
  inner.searchParams.set('arcwake', '1');
  document.getElementById('full').href = plain.href;
  // never go round in circles: after several tries in a minute, or two minutes, leave the console
  var now = Date.now(), seen = [];
  try {
    seen = JSON.parse(sessionStorage.getItem('arc-wake') || '[]').filter(function (t) { return now - t < 60000; });
    seen.push(now);
    sessionStorage.setItem('arc-wake', JSON.stringify(seen));
  } catch (e) {}
  if (seen.length > 4) return location.replace(plain.href);
  setTimeout(function () { location.replace(plain.href); }, 120000);
  f.onload = function () {
    // this browser will not show the page inside the console: show it full screen instead
    if (!f.contentDocument) return location.replace(plain.href);
    document.querySelector('[role=status]').hidden = true;
    try {
      // still the 502 page: ask again
      if (/Bad Gateway/i.test(f.contentDocument.body.innerText)) setTimeout(function () { f.src = inner.href; }, 6000);
    } catch (e) {}
  };
  f.src = inner.href;
})();
</script>
</body></html>`;
