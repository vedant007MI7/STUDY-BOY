/* Retro Arcade sync shim: injected at the top of every app page.
   Makes localStorage live on the server database, per app, with a local safety copy. */
(function () {
  var A = window.__ARCADE; if (!A) return;
  var P = Storage.prototype, real = window.localStorage;
  var og = { get: P.getItem, set: P.setItem, rem: P.removeItem, clr: P.clear, key: P.key };
  var lenDesc = Object.getOwnPropertyDescriptor(P, 'length');
  var BK = 'arcade-backup:' + A.app;
  var M = {}, base = A.ts, dirty = false, ver = 0, pushing = false, timer = 0, lastInput = 0, hiddenAt = 0, status = 'saved';
  var has = function (o, k) { return Object.prototype.hasOwnProperty.call(o, k); };

  var L = null; try { L = JSON.parse(og.get.call(real, BK) || 'null'); } catch (e) {}
  if (L && L.dirty && L.data) { M = L.data; dirty = true; base = L.base == null ? A.ts : L.base; ver = 1; }
  else M = A.data || {};

  function backup() { try { og.set.call(real, BK, JSON.stringify({ ts: Date.now(), dirty: dirty, base: base, data: M })); } catch (e) {} }
  P.getItem = function (k) { if (this !== real) return og.get.apply(this, arguments); k = String(k); return has(M, k) ? M[k] : null; };
  P.setItem = function (k, v) { if (this !== real) return og.set.apply(this, arguments); k = String(k); v = String(v); if (has(M, k) && M[k] === v) return; M[k] = v; changed(); };
  P.removeItem = function (k) { if (this !== real) return og.rem.apply(this, arguments); k = String(k); if (has(M, k)) { delete M[k]; changed(); } };
  P.clear = function () { if (this !== real) return og.clr.apply(this, arguments); if (Object.keys(M).length) { M = {}; changed(); } };
  P.key = function (i) { if (this !== real) return og.key.apply(this, arguments); var ks = Object.keys(M); return i < ks.length ? ks[i] : null; };
  try { Object.defineProperty(P, 'length', { configurable: true, get: function () { return this === real ? Object.keys(M).length : lenDesc.get.call(this); } }); } catch (e) {}

  function changed() { ver++; dirty = true; backup(); setStatus('saving'); clearTimeout(timer); timer = setTimeout(push, 1000); }

  function isObj(x) { return x && typeof x === 'object' && !Array.isArray(x); }
  function deep(a, b) { if (!isObj(a) || !isObj(b)) return b; var o = {}, k; for (k in a) o[k] = a[k]; for (k in b) o[k] = has(a, k) ? deep(a[k], b[k]) : b[k]; return o; }
  function mergeAll(server, local) {
    var out = {}, k;
    for (k in server) out[k] = server[k];
    for (k in local) {
      if (!has(server, k)) { out[k] = local[k]; continue; }
      try { var a = JSON.parse(server[k]), b = JSON.parse(local[k]); out[k] = (isObj(a) && isObj(b)) ? JSON.stringify(deep(a, b)) : local[k]; } catch (e) { out[k] = local[k]; }
    }
    return out;
  }

  // true when both hold exactly the same keys and values
  function same(a, b) { var ka = Object.keys(a); return ka.length === Object.keys(b).length && ka.every(function (k) { return has(b, k) && a[k] === b[k]; }); }

  function push() {
    if (pushing) return; if (!dirty) { setStatus('saved'); return; }
    pushing = true; var sent = ver;
    fetch('/api/state/' + A.app, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ data: M, base: base }) })
      .then(function (r) {
        if (r.status === 409) return r.json().then(function (s) { // another device saved in between: merge, save, reload so the page shows the merged data
          // the server already has exactly this data (our own save on the way out got there first): nothing to merge or reload
          if (same(s.data || {}, M)) { base = s.ts; if (ver === sent) { dirty = false; setStatus('saved'); } backup(); return; }
          M = mergeAll(s.data || {}, M); base = s.ts; ver++; backup(); pushing = false;
          return fetch('/api/state/' + A.app, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ data: M, base: base }) })
            .then(function (r2) { if (!r2.ok) throw new Error('http ' + r2.status); return r2.json(); }).then(function (j) { base = j.ts; dirty = false; backup(); toast('Merged with changes from another device. Reloading…'); setTimeout(function () { location.reload(); }, 1200); });
        });
        if (r.status === 401) { setStatus('login'); pushing = false; return; }
        if (!r.ok) throw new Error('http ' + r.status);
        return r.json().then(function (j) { base = j.ts; if (ver === sent) { dirty = false; setStatus('saved'); } backup(); });
      })
      .catch(function () { setStatus('offline'); setTimeout(push, 8000); })
      .then(function () { pushing = false; if (dirty && status !== 'offline' && status !== 'login') { clearTimeout(timer); timer = setTimeout(push, 300); } });
  }

  function flushBeacon() {
    if (!dirty) return; backup();
    try { navigator.sendBeacon('/api/state/' + A.app, new Blob([JSON.stringify({ data: M, base: base })], { type: 'application/json' })); } catch (e) {}
  }
  function checkRemote(auto) {
    if (dirty || pushing) return;
    fetch('/api/state/' + A.app + '?head=1').then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      if (!j || j.ts <= base || dirty) return;
      if (auto && Date.now() - lastInput > 4000) location.reload(); else toast('Newer progress from another device.', 'REFRESH', function () { location.reload(); });
    }).catch(function () {});
  }
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') { hiddenAt = Date.now(); flushBeacon(); }
    else { if (dirty) push(); checkRemote(Date.now() - hiddenAt > 8000); }
  });
  window.addEventListener('pagehide', flushBeacon);
  window.addEventListener('online', function () { if (dirty) push(); });
  document.addEventListener('input', function () { lastInput = Date.now(); }, true);
  document.addEventListener('keydown', function () { lastInput = Date.now(); }, true);
  setInterval(function () { if (document.visibilityState === 'visible') checkRemote(false); }, 30000);

  /* ---- in-page "are you sure?" box (the browser's confirm() drops out of full screen) ---- */
  window.arcConfirm = function (message, yesLabel) {
    return new Promise(function (done) {
      var css = 'position:fixed;inset:0;z-index:2147483600;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(29,27,24,.45)';
      var wrap = document.createElement('div'); wrap.id = 'arc-ask'; wrap.style.cssText = css;
      wrap.innerHTML = '<div role="alertdialog" aria-modal="true" aria-labelledby="arc-ask-t" style="width:min(360px,100%);background:#faf4ea;color:#1d1b18;border:1px solid #c9bca9;border-radius:14px;box-shadow:0 18px 40px -16px rgba(80,60,35,.7);padding:18px;font:500 14px/1.5 system-ui,sans-serif;text-align:left"><p id="arc-ask-t" style="margin:0 0 14px"></p><div style="display:flex;gap:8px;justify-content:flex-end"><button type="button" data-v="0" style="font:600 13px system-ui,sans-serif;background:#faf4ea;color:#34302b;border:1px solid #c9bca9;border-radius:999px;padding:8px 16px;cursor:pointer">Cancel</button><button type="button" data-v="1" style="font:600 13px system-ui,sans-serif;background:#c8643a;color:#fff;border:1px solid #b05329;border-radius:999px;padding:8px 16px;cursor:pointer"></button></div></div>';
      var back = document.activeElement, btns = wrap.querySelectorAll('button');
      wrap.querySelector('p').textContent = message;
      btns[1].textContent = yesLabel || 'Yes';
      function close(v) {
        document.removeEventListener('keydown', key, true);
        window.removeEventListener('hashchange', cancel);
        wrap.remove(); try { if (back && back.focus) back.focus(); } catch (e) {}
        done(v);
      }
      function cancel() { close(false); }
      function key(e) {
        e.stopPropagation(); // page shortcuts stay off while the box is open
        if (e.key === 'Escape') { e.preventDefault(); cancel(); }
        else if (e.key === 'Tab') { e.preventDefault(); btns[document.activeElement === btns[0] ? 1 : 0].focus(); }
      }
      wrap.addEventListener('click', function (e) { if (e.target === wrap) cancel(); else if (e.target.dataset && e.target.dataset.v) close(e.target.dataset.v === '1'); });
      document.addEventListener('keydown', key, true);
      window.addEventListener('hashchange', cancel);
      document.body.appendChild(wrap); btns[0].focus();
    });
  };

  /* ---- retro pill UI ---- */
  var pill, st, tstEl;
  function ui() {
    var css = document.createElement('style');
    css.textContent = '#arc-pill{position:fixed;right:8px;bottom:8px;z-index:2147483000;display:flex;font:700 11px/1 ui-monospace,Menlo,Consolas,monospace;letter-spacing:.5px;background:#fffaf0;border:2px solid #2b2833;border-radius:3px;box-shadow:3px 3px 0 #2b2833;opacity:.92}#arc-pill:hover{opacity:1}#arc-pill a,#arc-pill span{padding:6px 8px;color:#2b2833;text-decoration:none;white-space:nowrap}#arc-pill a:hover{background:#e0a21b}#arc-pill span{border-left:2px solid #2b2833;color:#127a43}#arc-pill span.saving{color:#b3600a}#arc-pill span.offline,#arc-pill span.login{color:#c23250}#arc-toast{position:fixed;left:50%;bottom:54px;transform:translateX(-50%);z-index:2147483001;background:#fffaf0;color:#2b2833;border:2px solid #2b2833;box-shadow:3px 3px 0 #2b2833;padding:8px 12px;border-radius:3px;font:700 12px ui-monospace,Menlo,Consolas,monospace;display:flex;gap:10px;align-items:center;max-width:90vw}#arc-toast button{font:inherit;background:#e0a21b;color:#2b2833;border:2px solid #2b2833;padding:3px 8px;border-radius:2px;cursor:pointer}@media print{#arc-pill,#arc-toast{display:none}}@media(max-width:600px){#arc-pill{bottom:4px;right:4px;font-size:10px}}';
    document.head.appendChild(css);
    pill = document.createElement('div'); pill.id = 'arc-pill';
    pill.innerHTML = '<a href="/" title="Back to the console menu">⏏ MENU</a><span id="arc-st"></span>';
    var fr=false;try{fr=window.parent!==window}catch(e){fr=true}
    if(fr){pill.querySelector('a').addEventListener('click',function(ev){ev.preventDefault();parent.postMessage({arcade:'exit'},'*')})}
    document.body.appendChild(pill); st = pill.querySelector('#arc-st'); setStatus(status);
  }
  var LABEL = { saved: '● SAVED', saving: '● SAVING…', offline: '● OFFLINE, RETRYING', login: '● LOGIN NEEDED' };
  function setStatus(s) { status = s; if (st) { st.className = s; st.textContent = LABEL[s] || s; } }
  function toast(msg, btn, fn) {
    if (!document.body) return; if (tstEl) tstEl.remove();
    tstEl = document.createElement('div'); tstEl.id = 'arc-toast'; tstEl.textContent = msg;
    if (btn) { var b = document.createElement('button'); b.textContent = btn; b.onclick = fn; tstEl.appendChild(b); }
    document.body.appendChild(tstEl); setTimeout(function () { if (tstEl && !btn) tstEl.remove(); }, 6000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ui); else ui();
  if (dirty) setTimeout(push, 500);

  /* ---- display prefs (text size / boldness / brightness) set from the console ---- */
  var DK = 'arcade-disp', fr = false; try { fr = window.parent !== window; } catch (e) { fr = true; }
  function dcfg() { try { return JSON.parse(og.get.call(real, DK) || 'null') || {}; } catch (e) { return {}; } }
  function applyDisp(c) {
    var el = document.getElementById('arc-disp');
    if (!el) { el = document.createElement('style'); el.id = 'arc-disp'; (document.head || document.documentElement).appendChild(el); }
    var z = (c.size || 100) / 100, b = c.bold | 0, w = [0, 600, 700, 800][b] || 0, css = '';
    if (z !== 1) css += 'html{zoom:' + z + '}';
    if (b) css += 'body *:not(.CodeMirror *):not(#arc-pill *):not(#arc-toast *){font-weight:' + w + '!important}' + (b >= 3 ? 'body *:not(.CodeMirror *):not(#arc-pill *){-webkit-text-stroke:.35px currentColor}' : '');
    if (!fr && c.bright && c.bright !== 100) css += 'html{filter:brightness(' + c.bright / 100 + ')}';
    el.textContent = css;
  }
  applyDisp(dcfg());
  window.addEventListener('message', function (e) { if (e.origin === location.origin && e.data && e.data.arcade === 'disp') applyDisp(e.data.cfg || {}); });
  if (fr) document.addEventListener('pointerdown', function () { try { parent.postMessage({ arcade: 'click' }, '*'); } catch (e) {} }, true);
  window.__arcadeRaw = { get: function (k) { try { return og.get.call(real, k); } catch (e) { return null; } }, set: function (k, v) { try { og.set.call(real, k, v); } catch (e) {} } };
  window.__arcadeSync = { flush: push, status: function () { return status; }, data: function () { return M; } };
})();
