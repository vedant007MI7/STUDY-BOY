/* Retro Arcade NOTES: floating notes per screen + a Notes tab in the left column. Notes live in the server database. */
(function () {
  var A = window.__ARCADE; if (!A) return;
  var APP = A.app, RAW = window.__arcadeRaw || { get: function () { return null; }, set: function () {} };
  var NAMES = { jslab: 'JS LAB', localcode: 'CODE ARENA', sdlab: 'SYSTEM DESIGN', dsalab: 'DSA LAB', algoviz: 'ALGO VISUAL', algotree: 'ALGO TREE', oops: 'OOPS', devops: 'DEVOPS', cscore: 'CS CORE' };
  var ORDER = ['jslab', 'localcode', 'dsalab', 'sdlab', 'algoviz', 'algotree', 'oops', 'devops', 'cscore'];
  var COLORS = ['#fff3a8', '#ffd1dc', '#c9f2d3', '#cfe6ff', '#ffddb3', '#e3d6ff'];
  var notes = [], route = '', editor = null, widgetOpen = false, sideMode = RAW.get('arcade-nmode') === 'notes', scope = RAW.get('arcade-nscope') || 'all', q = '';
  var fr = false; try { fr = window.parent !== window; } catch (e) { fr = true; }
  var bc = null; try { bc = new BroadcastChannel('arcade-notes'); } catch (e) {}
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var uid = function () { var a = new Uint8Array(9); crypto.getRandomValues(a); return 'n' + Array.prototype.map.call(a, function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); };
  var curRoute = function () { return location.hash || '#/'; };
  function ago(t) { var s = (Date.now() - t) / 1000; if (s < 60) return 'just now'; if (s < 3600) return (s / 60 | 0) + 'm ago'; if (s < 86400) return (s / 3600 | 0) + 'h ago'; return (s / 86400 | 0) + 'd ago'; }
  function api(method, url, body) {
    return fetch(url, { method: method, headers: body ? { 'Content-Type': 'application/json' } : undefined, body: body ? JSON.stringify(body) : undefined }).then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json(); });
  }
  function labelOf(el) {
    var c = el.cloneNode(true); [].forEach.call(c.querySelectorAll('.cnt,small,.badge'), function (x) { x.remove(); }); [].forEach.call(c.querySelectorAll('*'), function (x) { if (!x.querySelector('*') && /^\(?\d+(\/\d+)?\)?$/.test(x.textContent.trim()) && !x.classList.contains('nn')) x.remove(); });
    return c.textContent.replace(/\s+/g, ' ').replace(/^(\d+(?:\.\d+)*)(?=[^\d.\s])/, '$1 ').trim().slice(0, 120);
  }
  /* which section / topic is on screen right now */
  function ctx() {
    var side = $('#side'), sec = '', top = '', a = side && side.querySelector('a.act, a.ti.on, .nav.on, button.nav.on');
    var h1 = $('h1'); var h1t = h1 ? h1.textContent.replace(/\s+/g, ' ').trim().slice(0, 120) : '';
    if (a) {
      var inItems = a.closest('.items'), det = a.closest('details.sec');
      if (inItems || det || a.matches('button.nav')) {
        top = labelOf(a);
        if (inItems) { var h = inItems.parentElement.querySelector(':scope > .h'); if (h) sec = labelOf(h); }
        else if (det) { var sm = det.querySelector(':scope > summary'); if (sm) sec = labelOf(sm); }
        else { var p = a.previousElementSibling; while (p && !p.classList.contains('grp')) p = p.previousElementSibling; if (p) sec = labelOf(p); }
      } else { sec = NAMES[APP]; top = h1t || labelOf(a); }
    } else { sec = NAMES[APP]; top = h1t || document.title; }
    if (APP === 'algoviz' && h1t) top = top || h1t;
    return { section: sec || NAMES[APP], topic: top || h1t || curRoute() };
  }
  /* ------------- data ------------- */
  function load() { return api('GET', '/api/notes').then(function (r) { notes = r.notes || []; renderAll(); }).catch(function () {}); }
  function ping() { try { bc && bc.postMessage('x'); } catch (e) {} }
  if (bc) bc.onmessage = function () { load(); };
  var here = function () { return notes.filter(function (n) { return n.app === APP && n.route === route; }).sort(function (a, b) { return a.created - b.created; }); };
  var minKey = function () { return 'arcade-nmin:' + APP + route; };

  /* ------------- floating widget ------------- */
  var W, F, SEL, LB;
  function build() {
    if (document.getElementById('arc-nw')) return;
    W = document.createElement('div'); W.id = 'arc-nw'; W.className = 'arc-n hidden';
    W.innerHTML = '<div class="nh"><b>📝 NOTES</b><span class="ncount"></span><button class="nnew" title="New note">＋</button><button class="nmin" title="Minimize">—</button></div><div class="nbody"><div class="ned"></div><div class="nl"></div></div>';
    F = document.createElement('button'); F.id = 'arc-nfab'; F.className = 'arc-n'; F.type = 'button'; F.title = 'Notes for this screen';
    SEL = document.createElement('button'); SEL.id = 'arc-selpop'; SEL.className = 'arc-n hidden'; SEL.type = 'button'; SEL.textContent = '📝 NOTE THIS';
    LB = document.createElement('div'); LB.id = 'arc-lb'; LB.className = 'arc-n hidden';
    document.body.appendChild(W); document.body.appendChild(F); document.body.appendChild(SEL); document.body.appendChild(LB);
    ['keydown', 'keyup', 'keypress'].forEach(function (ev) { W.addEventListener(ev, function (e) { e.stopPropagation(); }); });
    W.querySelector('.nmin').onclick = function () { RAW.set(minKey(), '1'); widgetOpen = false; renderWidget(); };
    W.querySelector('.nnew').onclick = function () { openEditor({}); };
    F.onclick = function () { RAW.set(minKey(), '0'); widgetOpen = true; if (!here().length && !editor) editor = {}; renderWidget(); };
    LB.onclick = function () { LB.classList.add('hidden'); LB.innerHTML = ''; };
    // drag by header
    var hd = W.querySelector('.nh'), drag = null;
    hd.addEventListener('pointerdown', function (e) { if (e.target.closest('button')) return; var r = W.getBoundingClientRect(); drag = { dx: e.clientX - r.left, dy: e.clientY - r.top }; hd.setPointerCapture(e.pointerId); });
    hd.addEventListener('pointermove', function (e) { if (!drag) return; var x = Math.max(0, Math.min(innerWidth - 60, e.clientX - drag.dx)), y = Math.max(0, Math.min(innerHeight - 40, e.clientY - drag.dy)); W.style.left = x + 'px'; W.style.top = y + 'px'; W.style.right = 'auto'; W.style.bottom = 'auto'; });
    hd.addEventListener('pointerup', function () { if (drag) { drag = null; RAW.set('arcade-npos', JSON.stringify({ x: parseInt(W.style.left, 10), y: parseInt(W.style.top, 10) })); } });
    try { var ps = JSON.parse(RAW.get('arcade-npos') || 'null'); if (ps) { W.style.left = Math.min(ps.x, innerWidth - 80) + 'px'; W.style.top = Math.max(0, Math.min(ps.y, innerHeight - 60)) + 'px'; W.style.right = 'auto'; } } catch (e) {}
    document.addEventListener('paste', function (e) {
      var t = e.target; if (t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable)) return;
      var it = [].filter.call((e.clipboardData && e.clipboardData.items) || [], function (i) { return i.type.indexOf('image') === 0; })[0]; if (!it) return;
      e.preventDefault(); RAW.set(minKey(), '0'); widgetOpen = true; if (!editor) editor = { text: '', quote: '', color: COLORS[0] }; renderWidget(); fitFile(it.getAsFile());
    });
    // selection pop-up
    function selCheck() {
      var s = window.getSelection(), t = s ? s.toString().trim() : '';
      if (!t || t.length < 2 || (s.anchorNode && s.anchorNode.parentElement && s.anchorNode.parentElement.closest('.arc-n,input,textarea'))) { SEL.classList.add('hidden'); return; }
      var r = s.getRangeAt(0).getBoundingClientRect();
      SEL.style.left = Math.max(6, Math.min(innerWidth - 120, r.left + r.width / 2 - 55)) + 'px'; SEL.style.top = Math.max(6, r.top - 38) + 'px'; SEL.classList.remove('hidden'); SEL._t = t;
    }
    document.addEventListener('mouseup', function () { setTimeout(selCheck, 10); });
    document.addEventListener('touchend', function () { setTimeout(selCheck, 250); });
    document.addEventListener('keyup', function (e) { if (e.shiftKey) selCheck(); });
    document.addEventListener('selectionchange', function () { var s = window.getSelection(); if (!s || !s.toString().trim()) SEL.classList.add('hidden'); });
    SEL.addEventListener('mousedown', function (e) { e.preventDefault(); });
    SEL.onclick = function () { var t = SEL._t || ''; SEL.classList.add('hidden'); RAW.set(minKey(), '0'); widgetOpen = true; if (editor) editor.quote = (editor.quote ? editor.quote + '\n' : '') + t; else editor = { quote: t }; renderWidget(); var ta = $('#nx-text', W); ta && ta.focus(); };
  }

  function renderWidget() {
    if (!W) return;
    var list = here(), isMin = RAW.get(minKey()) === '1';
    var open = !!editor || widgetOpen || (list.length && !isMin);
    W.classList.toggle('hidden', !open); F.classList.toggle('hidden', !!open);
    F.innerHTML = '📝 <b>' + list.length + '</b>' + (list.length ? '' : ' +');
    F.classList.toggle('has', list.length > 0);
    W.querySelector('.ncount').textContent = '· this screen (' + list.length + ')';
    var ed = W.querySelector('.ned'), nl = W.querySelector('.nl');
    if (editor) renderEditor(ed); else ed.innerHTML = '';
    ed.classList.toggle('hidden', !editor);
    if (!open) return;
    nl.innerHTML = list.length ? '' : (editor ? '' : '<div class="nempty">No notes on this screen yet.<br>Press <b>＋</b>, select text and press <b>📝 NOTE THIS</b>, or paste a Windows snip (<b>Win+Shift+S</b>, then <b>Ctrl+V</b>).</div>');
    list.forEach(function (n) {
      var d = document.createElement('div'); d.className = 'nc'; d.style.background = n.color || COLORS[0]; d.setAttribute('data-id', n.id);
      d.innerHTML = (n.quote ? '<blockquote>' + esc(n.quote) + '</blockquote>' : '') + (n.text ? '<div class="nt">' + esc(n.text) + '</div>' : '') + (n.has_img ? '<img loading="lazy" src="/api/notes/' + n.id + '/img?v=' + n.updated + '" alt="screenshot">' : '') + '<div class="nm"><span>' + ago(n.updated) + '</span><span><button class="ned1" title="Edit">✎</button><button class="ndel" title="Delete">🗑</button></span></div>';
      d.querySelector('.ned1').onclick = function () { openEditor(n); };
      d.querySelector('.ndel').onclick = function () { twoStep(this, function () { del(n.id); }); };
      var im = d.querySelector('img'); if (im) im.onclick = function () { LB.innerHTML = '<img src="' + im.src + '">'; LB.classList.remove('hidden'); };
      nl.appendChild(d);
    });
  }
  function openEditor(n) { editor = { id: n.id, text: n.text || '', quote: n.quote || '', color: n.color || COLORS[0], img: n.id && n.has_img ? '/api/notes/' + n.id + '/img?v=' + n.updated : null, newImg: undefined, hadImg: !!n.has_img }; RAW.set(minKey(), '0'); widgetOpen = true; renderWidget(); var ta = $('#nx-text', W); ta && ta.focus(); }
  function renderEditor(ed) {
    var e = editor, canScreen = !!(navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia);
    var keep = $('#nx-text', ed) ? $('#nx-text', ed).value : null; if (keep !== null) e.text = keep;
    ed.innerHTML = '<textarea id="nx-text" rows="4" placeholder="Write your note… (you can paste an image with Ctrl+V)">' + esc(e.text) + '</textarea>' +
      (e.quote ? '<div class="nq"><blockquote>' + esc(e.quote) + '</blockquote><button class="nqx" title="Remove quote">✕</button></div>' : '') +
      ((e.newImg || e.img) ? '<div class="nim"><img src="' + (e.newImg || e.img) + '"><button class="nix" title="Remove image">✕</button></div>' : '') +
      '<div class="nrow"><button class="b-area" title="Drag a box on the screen, like the Windows snipping tool">✂ SELECT AREA</button><button class="b-snap" title="Screenshot of the whole screen">📸 FULL</button><button class="b-sel" title="Copy the text you have selected on the page">❝ TEXT</button>' + (canScreen ? '<button class="b-scr" title="Exact screen capture (browser asks permission)">🖥 SCREEN</button>' : '') + '<button class="b-img" title="Add an image file">🖼 IMAGE</button><input type="file" accept="image/*" class="nfile hidden"></div>' +
      '<div class="nrow"><span class="ncol">' + COLORS.map(function (c) { return '<i data-c="' + c + '" style="background:' + c + '" class="' + (c === e.color ? 'on' : '') + '"></i>'; }).join('') + '</span><span class="nbtns"><button class="b-cancel">CANCEL</button><button class="b-save">SAVE</button></span></div><div class="nerr"></div>';
    var ta = $('#nx-text', ed);
    ta.oninput = function () { e.text = ta.value; };
    ta.addEventListener('paste', function (ev) { var it = [].filter.call((ev.clipboardData && ev.clipboardData.items) || [], function (i) { return i.type.indexOf('image') === 0; })[0]; if (it) { ev.preventDefault(); fitFile(it.getAsFile()); } });
    var mdown = function (b) { b.addEventListener('mousedown', function (x) { x.preventDefault(); }); };
    [].forEach.call(ed.querySelectorAll('button'), mdown);
    ed.querySelector('.b-sel').onclick = function () { var t = (window.getSelection().toString() || '').trim(); if (!t) { err('Select some text on the page first, then press this.'); return; } e.quote = (e.quote ? e.quote + '\n' : '') + t; renderEditor(ed); };
    ed.querySelector('.b-area').onclick = function () { W.style.visibility = 'hidden'; F.style.visibility = 'hidden'; areaSnap().then(function (u) { e.newImg = u; }).catch(function (x) { if (x && x.message !== 'cancelled') err('Selection too small or failed. Drag a bigger box.'); }).then(function () { W.style.visibility = ''; F.style.visibility = ''; renderEditor(ed); }); };
    ed.querySelector('.b-snap').onclick = function () { busy('Taking screenshot…'); snap().then(function (u) { e.newImg = u; renderEditor(ed); }).catch(function (x) { err('Screenshot failed: ' + (x && x.message || 'try 🖥 SCREEN or paste an image')); }); };
    var bs = ed.querySelector('.b-scr'); if (bs) bs.onclick = function () { busy('Choose this tab in the browser prompt…'); screenCap().then(function (u) { e.newImg = u; renderEditor(ed); }).catch(function (x) { err('Capture cancelled or blocked.'); }); };
    var file = ed.querySelector('.nfile'); ed.querySelector('.b-img').onclick = function () { file.click(); }; file.onchange = function () { if (file.files[0]) fitFile(file.files[0]); };
    var qx = ed.querySelector('.nqx'); if (qx) qx.onclick = function () { e.quote = ''; renderEditor(ed); };
    var ix = ed.querySelector('.nix'); if (ix) ix.onclick = function () { e.newImg = null; e.img = null; renderEditor(ed); };
    [].forEach.call(ed.querySelectorAll('.ncol i'), function (i) { i.onclick = function () { e.color = i.getAttribute('data-c'); renderEditor(ed); }; });
    ed.querySelector('.b-cancel').onclick = function () { editor = null; renderWidget(); };
    ed.querySelector('.b-save').onclick = function () { e.text = ta.value; save(); };
  }
  function err(m) { var x = W && W.querySelector('.nerr'); if (x) x.textContent = m; }
  function busy(m) { err(m); }
  function fitFile(file) { var r = new FileReader(); r.onload = function () { var im = new Image(); im.onload = function () { editor.newImg = shrink(im, im.naturalWidth, im.naturalHeight); renderEditor(W.querySelector('.ned')); }; im.src = r.result; }; r.readAsDataURL(file); }
  function shrink(src, w, h) { var s = Math.min(1, 1200 / w), cv = document.createElement('canvas'); cv.width = Math.round(w * s); cv.height = Math.round(h * s); var c = cv.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, cv.width, cv.height); c.drawImage(src, 0, 0, cv.width, cv.height); return cv.toDataURL('image/jpeg', 0.82); }
  function save() {
    var e = editor; if (!e.text.trim() && !e.quote && !e.newImg && !e.img) { err('Write something, select text, or add an image.'); return; }
    var c = ctx(), body = { app: APP, route: route, section: c.section, topic: c.topic, text: e.text, quote: e.quote || '', color: e.color || COLORS[0] };
    if (e.id) { var old = notes.filter(function (n) { return n.id === e.id; })[0]; if (old) { body.route = old.route; body.section = old.section; body.topic = old.topic; } }
    if (e.newImg !== undefined) body.img = e.newImg; else if (e.hadImg && !e.img) body.img = null;
    var id = e.id || uid(); err('Saving…');
    api('PUT', '/api/notes/' + id, body).then(function () { editor = null; return load(); }).then(ping).catch(function () { err('Save failed. Check your connection and try again.'); });
  }
  // in-page confirm (no browser popup, so full screen is never exited)
  function twoStep(btn, fn) {
    if (btn.getAttribute('data-arm')) { clearTimeout(btn._t); fn(); return; }
    var old = btn.innerHTML; btn.setAttribute('data-arm', '1'); btn.innerHTML = 'SURE?'; btn.style.cssText += ';background:#c0392b;color:#fff;font-weight:bold';
    btn._t = setTimeout(function () { btn.removeAttribute('data-arm'); btn.innerHTML = old; btn.style.background = ''; btn.style.color = ''; btn.style.fontWeight = ''; }, 3000);
  }
  function del(id) { api('DELETE', '/api/notes/' + id).then(load).then(ping).catch(function () {}); }

  /* ------------- screenshot of the page (no library): DOM -> SVG foreignObject -> canvas ------------- */
  function snapCanvas() {
    return new Promise(function (resolve, reject) {
      try {
        var Wd = innerWidth, Hd = innerHeight, root = document.documentElement;
        var oEls = root.querySelectorAll('*'), clone = root.cloneNode(true), cEls = clone.querySelectorAll('*'), i;
        var drop = [];
        for (i = 0; i < oEls.length; i++) {
          var o = oEls[i], c = cEls[i], tg = o.tagName;
          if (!c) continue;
          if (o.matches('.arc-n,#arc-pill,#arc-toast,#arc-sb,script,noscript,link[rel=stylesheet],style,iframe,video,audio')) { drop.push(c); continue; }
          if (tg === 'INPUT') { if (o.type === 'checkbox' || o.type === 'radio') { if (o.checked) c.setAttribute('checked', 'checked'); else c.removeAttribute('checked'); } else c.setAttribute('value', o.value); }
          else if (tg === 'TEXTAREA') c.textContent = o.value;
          else if (tg === 'SELECT') { [].forEach.call(c.options, function (op, k) { if (k === o.selectedIndex) op.setAttribute('selected', 'selected'); else op.removeAttribute('selected'); }); }
          else if (tg === 'CANVAS') { try { var im = document.createElement('img'); im.setAttribute('src', o.toDataURL()); im.setAttribute('style', (o.getAttribute('style') || '') + ';width:' + o.clientWidth + 'px;height:' + o.clientHeight + 'px'); c.parentNode.replaceChild(im, c); } catch (e1) {} }
          else if (tg === 'IMG') { try { var cv = document.createElement('canvas'); cv.width = o.naturalWidth || 1; cv.height = o.naturalHeight || 1; cv.getContext('2d').drawImage(o, 0, 0); c.setAttribute('src', cv.toDataURL()); c.removeAttribute('srcset'); } catch (e2) {} }
          if ((o.scrollTop || o.scrollLeft) && o !== root && o !== document.body) { c.style.overflow = 'hidden'; shift(o, c, o.scrollLeft, o.scrollTop); }
        }
        var sx = window.scrollX || 0, sy = window.scrollY || 0;
        if (sx || sy) { shift(document.body, clone.querySelector('body'), sx, sy); clone.style.overflow = 'hidden'; }
        drop.forEach(function (d) { if (d.parentNode) d.parentNode.removeChild(d); });
        var css = '';
        [].forEach.call(document.styleSheets, function (sh) { try { [].forEach.call(sh.cssRules, function (r) { css += r.cssText + '\n'; }); } catch (e3) {} });
        var st = document.createElement('style'); st.textContent = css + '\n#arc-nfab,#arc-nw{display:none!important}'; var hd = clone.querySelector('head'); (hd || clone).appendChild(st);
        var xml = new XMLSerializer().serializeToString(clone);
        var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + Wd + '" height="' + Hd + '"><foreignObject x="0" y="0" width="100%" height="100%">' + xml + '</foreignObject></svg>';
        var img = new Image();
        img.onload = function () { try { var bg = getComputedStyle(document.body).backgroundColor, cv2 = document.createElement('canvas'); cv2.width = Wd; cv2.height = Hd; var cx = cv2.getContext('2d'); cx.fillStyle = bg && bg !== 'rgba(0, 0, 0, 0)' ? bg : '#f4efe1'; cx.fillRect(0, 0, Wd, Hd); cx.drawImage(img, 0, 0, Wd, Hd); resolve(cv2); } catch (e4) { reject(e4); } };
        img.onerror = function () { reject(new Error('could not render')); };
        img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
      } catch (e) { reject(e); }
    });
  }
  function cropTo(cv, r) { var s = Math.min(1, 1200 / r.w), o = document.createElement('canvas'); o.width = Math.max(1, Math.round(r.w * s)); o.height = Math.max(1, Math.round(r.h * s)); o.getContext('2d').drawImage(cv, r.x, r.y, r.w, r.h, 0, 0, o.width, o.height); return o.toDataURL('image/jpeg', 0.88); }
  function snap() { return snapCanvas().then(function (cv) { return cropTo(cv, { x: 0, y: 0, w: cv.width, h: cv.height }); }); }
  /* drag a box on the screen (like the Windows snipping tool) and keep only that area */
  function areaSnap() {
    return new Promise(function (resolve, reject) {
      var ov = document.createElement('div'); ov.id = 'arc-snip'; ov.className = 'arc-n';
      ov.innerHTML = '<div class="sh">✂ Drag a box around what you want · Esc to cancel</div><div class="sr"></div>';
      document.body.appendChild(ov); var box = ov.querySelector('.sr'), st = null;
      function done() { ov.remove(); document.removeEventListener('keydown', onk, true); }
      function onk(e) { if (e.key === 'Escape') { e.stopPropagation(); e.preventDefault(); done(); reject(new Error('cancelled')); } }
      document.addEventListener('keydown', onk, true);
      function upd(e) { var x = Math.max(0, Math.min(st.x, e.clientX)), y = Math.max(0, Math.min(st.y, e.clientY)), w = Math.min(innerWidth - x, Math.abs(e.clientX - st.x)), h = Math.min(innerHeight - y, Math.abs(e.clientY - st.y)); box.style.cssText = 'display:block;left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + h + 'px'; return { x: x, y: y, w: w, h: h }; }
      ov.addEventListener('pointerdown', function (e) { st = { x: e.clientX, y: e.clientY }; ov.setPointerCapture(e.pointerId); ov.classList.add('drag'); upd(e); });
      ov.addEventListener('pointermove', function (e) { if (st) upd(e); });
      ov.addEventListener('pointerup', function (e) {
        if (!st) return; var r = upd(e); done();
        if (r.w < 8 || r.h < 8) { reject(new Error('too small')); return; }
        setTimeout(function () { snapCanvas().then(function (cv) { resolve(cropTo(cv, r)); }).catch(reject); }, 60);
      });
    });
  }
  function shift(o, c, x, y) { [].forEach.call(c.children, function (ch, k) { var oc = o.children[k]; if (!oc || getComputedStyle(oc).position === 'fixed') return; ch.style.translate = (-x) + 'px ' + (-y) + 'px'; }); }
  function screenCap() {
    return navigator.mediaDevices.getDisplayMedia({ video: true, preferCurrentTab: true, selfBrowserSurface: 'include' }).then(function (stream) {
      return new Promise(function (resolve, reject) {
        var v = document.createElement('video'); v.muted = true; v.srcObject = stream;
        W.style.visibility = 'hidden'; F.style.visibility = 'hidden';
        v.onloadedmetadata = function () { v.play(); setTimeout(function () { try { var s = Math.min(1, 1400 / v.videoWidth), cv = document.createElement('canvas'); cv.width = Math.round(v.videoWidth * s); cv.height = Math.round(v.videoHeight * s); cv.getContext('2d').drawImage(v, 0, 0, cv.width, cv.height); resolve(cv.toDataURL('image/jpeg', 0.82)); } catch (e) { reject(e); } stream.getTracks().forEach(function (t) { t.stop(); }); W.style.visibility = ''; F.style.visibility = ''; }, 450); };
      });
    });
  }

  /* ------------- left column: Notes tab ------------- */
  var TABS, LIST;
  function ensureSide() {
    var side = $('#side'); if (!side) return;
    if (!document.getElementById('arc-tabs')) {
      TABS = document.createElement('div'); TABS.id = 'arc-tabs'; TABS.className = 'arc-n';
      TABS.innerHTML = '<button data-m="topics">📚 TOPICS</button><button data-m="notes">📝 NOTES <i></i></button>';
      LIST = document.createElement('div'); LIST.id = 'arc-nlist'; LIST.className = 'arc-n';
      var brand = side.querySelector(':scope > .brand'); if (brand && brand.nextSibling) side.insertBefore(TABS, brand.nextSibling); else side.insertBefore(TABS, side.firstChild);
      side.insertBefore(LIST, TABS.nextSibling);
      TABS.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; sideMode = b.getAttribute('data-m') === 'notes'; RAW.set('arcade-nmode', sideMode ? 'notes' : 'topics'); applyMode(); });
      ['keydown', 'keyup', 'keypress'].forEach(function (ev) { LIST.addEventListener(ev, function (e) { e.stopPropagation(); }); });
    } else { TABS = document.getElementById('arc-tabs'); LIST = document.getElementById('arc-nlist'); }
    applyMode();
  }
  function applyMode() {
    var side = $('#side'); if (!side || !TABS) return;
    side.classList.toggle('arc-nm', sideMode);
    [].forEach.call(TABS.querySelectorAll('button'), function (b) { b.classList.toggle('on', (b.getAttribute('data-m') === 'notes') === sideMode); });
    var cnt = TABS.querySelector('i'); if (cnt) cnt.textContent = notes.length ? '(' + notes.length + ')' : '';
    if (sideMode) renderList();
  }
  function snippet(n) { var t = (n.text || n.quote || '').replace(/\s+/g, ' ').trim(); return t ? t.slice(0, 90) : (n.has_img ? '📷 screenshot' : '(empty)'); }
  function renderList() {
    if (!LIST) return;
    var keepQ = LIST.querySelector('input') ? LIST.querySelector('input').value : q; q = keepQ;
    var ql = q.toLowerCase(), all = notes.filter(function (n) { return (scope === 'all' || n.app === APP) && (!ql || (n.text + ' ' + n.quote + ' ' + n.topic + ' ' + n.section).toLowerCase().indexOf(ql) >= 0); });
    var h = '<div class="nsr"><input type="search" placeholder="Search notes…" value="' + esc(q) + '"></div><div class="nsc"><button data-s="all" class="' + (scope === 'all' ? 'on' : '') + '">ALL GAMES</button><button data-s="here" class="' + (scope === 'here' ? 'on' : '') + '">THIS GAME</button></div>';
    if (!all.length) h += '<div class="nempty">' + (notes.length ? 'No notes match.' : 'No notes yet.<br>Open any topic, select some text and press <b>📝 NOTE THIS</b>, or use the floating <b>📝</b> button.') + '</div>';
    var byApp = {}; all.forEach(function (n) { (byApp[n.app] = byApp[n.app] || []).push(n); });
    var hue = 0;
    ORDER.forEach(function (ap) {
      var L = byApp[ap]; if (!L) { hue++; return; }
      var bySec = {}, secs = []; L.forEach(function (n) { var k = n.section || NAMES[ap]; if (!bySec[k]) { bySec[k] = {}; secs.push(k); } (bySec[k][n.topic || n.route] = bySec[k][n.topic || n.route] || []).push(n); });
      secs.sort(function (a, b) { return a.localeCompare(b, undefined, { numeric: true }); });
      h += '<details class="ng" open data-hue="' + (hue % 8) + '"><summary>' + NAMES[ap] + ' <i>' + L.length + '</i></summary>';
      secs.forEach(function (s) {
        var tops = Object.keys(bySec[s]).sort(function (a, b) { return a.localeCompare(b, undefined, { numeric: true }); }), cnt = 0; tops.forEach(function (t) { cnt += bySec[s][t].length; });
        h += '<details class="ns" open><summary>' + esc(s) + ' <i>' + cnt + '</i></summary>';
        tops.forEach(function (t) {
          h += '<div class="nto">' + esc(t) + '</div>';
          bySec[s][t].sort(function (a, b) { return a.created - b.created; }).forEach(function (n) { h += '<div class="nrw" data-id="' + n.id + '" style="border-left-color:' + (n.color || '#ccc') + '"><button class="ngo" title="Go to this screen">' + esc(snippet(n)) + '</button><small>' + ago(n.updated) + '</small><button class="nrd" title="Delete">🗑</button></div>'; });
        });
        h += '</details>';
      });
      h += '</details>'; hue++;
    });
    LIST.innerHTML = h;
    var inp = LIST.querySelector('input'); inp.oninput = function () { q = inp.value; var pos = inp.selectionStart; renderList(); var i2 = LIST.querySelector('input'); i2.focus(); i2.setSelectionRange(pos, pos); };
    [].forEach.call(LIST.querySelectorAll('.nsc button'), function (b) { b.onclick = function () { scope = b.getAttribute('data-s'); RAW.set('arcade-nscope', scope); renderList(); }; });
    [].forEach.call(LIST.querySelectorAll('.nrw'), function (r) {
      var id = r.getAttribute('data-id'), n = notes.filter(function (x) { return x.id === id; })[0];
      r.querySelector('.ngo').onclick = function () { goTo(n); };
      r.querySelector('.nrd').onclick = function () { twoStep(this, function () { del(id); }); };
    });
  }
  function goTo(n) {
    if (!n) return;
    if (n.app === APP) { if (curRoute() === n.route) { RAW.set('arcade-nmin:' + APP + n.route, '0'); widgetOpen = true; renderWidget(); } else { RAW.set('arcade-nmin:' + APP + n.route, '0'); location.hash = n.route; } }
    else if (fr) parent.postMessage({ arcade: 'open', app: n.app, route: n.route }, '*');
    else location.href = '/app/' + n.app + n.route;
  }
  window.addEventListener('message', function (e) { if (e.origin === location.origin && e.data && e.data.arcade === 'nav') { var r = e.data.route || '#/'; RAW.set('arcade-nmin:' + APP + r, '0'); if (r !== curRoute()) location.hash = r; } });

  function renderAll() { renderWidget(); ensureSide(); if (TABS) { var c = TABS.querySelector('i'); if (c) c.textContent = notes.length ? '(' + notes.length + ')' : ''; } if (sideMode) renderList(); }
  function init() {
    if (!document.body) return; build(); route = curRoute(); ensureSide(); load();
    setInterval(function () { var r = curRoute(); if (r !== route) { route = r; widgetOpen = false; editor = editor && editor.id ? null : editor; renderWidget(); } var sd = $('#side'); if (sd && (!document.getElementById('arc-tabs') || document.getElementById('arc-tabs').parentNode !== sd)) { ensureSide(); if (!sd._arcObs) { sd._arcObs = true; new MutationObserver(function () { var t = document.getElementById('arc-tabs'); if (!t || t.parentNode !== sd || !document.getElementById('arc-nlist')) ensureSide(); }).observe(sd, { childList: true }); } } }, 400);
    setInterval(function () { if (document.visibilityState === 'visible' && !editor) load(); }, 30000);
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible' && !editor) load(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else setTimeout(init, 0);
  window.__arcadeNotes = { snap: snap, reload: load, list: function () { return notes; } };
})();
