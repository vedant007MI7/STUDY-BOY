/* Retro Arcade: number the left-hand topic tree and colour each section (cheap, idempotent, survives re-renders) */
(function () {
  var pad = function (n) { return n < 10 ? '0' + n : '' + n; };
  function firstText(el) {
    var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null), n;
    while ((n = w.nextNode())) if (n.nodeValue.trim()) return n;
    return null;
  }
  function tag(el, fallback, cls) { // put a coloured number badge in front of the label
    if (!el || el.querySelector(':scope > .nn')) return null;
    var t = firstText(el), label = fallback;
    if (t) { var m = t.nodeValue.match(/^\s*(\d+(?:\.\d+)*)[.)]?\s+/); if (m) { label = m[1]; t.nodeValue = t.nodeValue.slice(m[0].length); } }
    var b = document.createElement('b'); b.className = 'nn'; b.textContent = label;
    (t && t.parentNode ? t.parentNode : el).insertBefore(b, t || el.firstChild);
    if (cls) el.classList.add(cls);
    return label;
  }
  function pick(el) { var f = el.firstChild; return f && f.nodeType === 1 && f.tagName === 'SPAN' ? f : el; }
  function group(headEl, items, i, hdrNum, mark) {
    var n = hdrNum || pad(i + 1), hue = i % 8;
    if (headEl) { headEl.setAttribute('data-hue', hue); headEl.classList.add('rz-h'); var lab = tag(pick(headEl), n); if (lab) n = lab; }
    var base = parseInt(n, 10); if (isNaN(base)) base = i + 1;
    items.forEach(function (a, j) { a.setAttribute('data-hue', hue); tag(pick(a), base + '.' + (j + 1), 'rz-i'); });
  }
  function run() {
    // DSALab + SDLab
    var secs = document.querySelectorAll('#side .sec');
    secs.forEach(function (s, i) { group(s.querySelector(':scope > .h'), [].slice.call(s.querySelectorAll(':scope > .items > a')), i); s.setAttribute('data-hue', i % 8); });
    // JSLab
    document.querySelectorAll('#tree details.sec').forEach(function (d, i) { var sm = d.querySelector(':scope > summary'); group(sm, [].slice.call(d.querySelectorAll(':scope > a.ti')), i); d.setAttribute('data-hue', i % 8); });
    // LocalCode: flat list of topics
    var lc = document.querySelectorAll('#side > button[data-t]');
    lc.forEach(function (b, i) { b.setAttribute('data-hue', i % 8); tag(b, i === 0 ? '★' : '' + i, 'rz-i'); });
    // AlgoViz: groups (.grp) and algorithms (.nav)
    var nav = document.querySelector('#nav'); if (nav && nav.querySelector('.grp')) {
      var g = -1, j = 0, hue = 0;
      [].slice.call(nav.children).forEach(function (el) {
        if (el.classList.contains('grp')) {
          var yours = /your code/i.test(el.textContent); if (!yours) g++; j = 0; hue = yours ? 6 : g % 8;
          el.setAttribute('data-hue', hue); el.classList.add('rz-h'); tag(el.firstElementChild || el, yours ? '✎' : pad(g + 1)); el.setAttribute('data-g', yours ? 'x' : g + 1);
        } else if (el.classList.contains('nav')) {
          j++; var gg = nav.querySelector('[data-hue="' + hue + '"].grp') ? 0 : 0; var cur = el.previousElementSibling; while (cur && !cur.classList.contains('grp')) cur = cur.previousElementSibling;
          el.setAttribute('data-hue', hue); tag(el, (cur && cur.getAttribute('data-g') !== 'x' ? cur.getAttribute('data-g') + '.' + j : '✎'), 'rz-i');
        }
      });
    }
  }
  var sched = 0, obs;
  function go() { sched = 0; try { run(); } catch (e) {} }
  function hook() {
    var host = document.querySelector('#side') || document.querySelector('#tree');
    if (!host) return false;
    obs = new MutationObserver(function () { if (!sched) sched = requestAnimationFrame(go); });
    obs.observe(host, { childList: true, subtree: true }); go(); return true;
  }
  function start() { if (!hook()) { var t = setInterval(function () { if (hook()) clearInterval(t); }, 300); setTimeout(function () { clearInterval(t); }, 8000); } }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

/* ---- collapsible left column (button top-left, like Claude's sidebar toggle) ---- */
(function () {
  var app = (window.__ARCADE && window.__ARCADE.app) || '', KEY = 'arcade-sbc';
  var raw = window.__arcadeRaw || { get: function () { return null; }, set: function () {} };
  var root = document.documentElement; root.setAttribute('data-arc-app', app);
  function set(v) { root.classList.toggle('sbc', v); raw.set(KEY, v ? '1' : '0'); var b = document.getElementById('arc-sb'); if (b) { b.setAttribute('aria-pressed', v ? 'true' : 'false'); b.title = (v ? 'Show' : 'Hide') + ' left column (Ctrl+B)'; } try { window.dispatchEvent(new Event('resize')); } catch (e) {} }
  function mk() {
    if (document.getElementById('arc-sb') || !document.body) return;
    var b = document.createElement('button'); b.id = 'arc-sb'; b.type = 'button'; b.setAttribute('aria-label', 'Toggle left column');
    b.innerHTML = '<svg viewBox="0 0 20 20" width="20" height="20"><rect x="2" y="3.5" width="16" height="13" rx="3" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="4.4" y="5.7" width="3.6" height="8.6" rx="1" fill="currentColor"/></svg>';
    b.onclick = function () { set(!root.classList.contains('sbc')); };
    document.body.appendChild(b); set(raw.get(KEY) === '1');
  }
  document.addEventListener('keydown', function (e) { if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && (e.key === 'b' || e.key === 'B')) { e.preventDefault(); set(!root.classList.contains('sbc')); } });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mk); else mk();
})();
