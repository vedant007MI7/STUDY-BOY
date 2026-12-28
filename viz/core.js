/* STUDY-BOY VIZ: isometric, step-through lessons that sit beside existing topics.
   Lessons are plain data (see lessons-*.js). Nothing here changes a topic's own text. */
(function () {
  'use strict';
  if (window.ARCVIZ) return;
  var NS = 'http://www.w3.org/2000/svg', C = 40, OX = 380, OY = 72, W = 760, H = 440;
  var LESSONS = {}, APP = (window.__ARCADE && window.__ARCADE.app) || '';
  var INK = '#34302b';
  var TINT = { // top, left face, right face
    cream: ['#faf3e6', '#eadfca', '#dccfb5'], white: ['#fffdf8', '#f1e8d8', '#e4d8c3'],
    terra: ['#f6cdb6', '#e8b093', '#d79774'], sage: ['#e0edd3', '#c8dcb7', '#b0cc9b'],
    sky: ['#dce8f4', '#c1d5e8', '#a8c1da'], lilac: ['#e9e1f3', '#d4c9e6', '#c0b2d7'],
    gold: ['#faeab8', '#f0d68f', '#e3c274'], ink: ['#7a736a', '#57514a', '#3d3833']
  };
  var TONE = { ok: ['#dcebd0', '#2f6b3d'], bad: ['#f6cdb6', '#8f3d1d'], info: ['#dce8f4', '#2f5a85'], warn: ['#faeab8', '#7a5a10'], idle: ['#eee3d3', '#6f6961'] };
  function tn(t) { return TINT[t] || TINT.cream; }
  function S(tag, at, par) { var e = document.createElementNS(NS, tag); if (at) for (var k in at) e.setAttribute(k, at[k]); if (par) par.appendChild(e); return e; }
  function P(x, y, z) { return [(x - y) * C, (x + y) * C / 2 - (z || 0)]; }
  function f1(n) { return n.toFixed(1); }
  function poly(g, ps, fill, cls) { return S('polygon', { points: ps.map(function (p) { return f1(p[0]) + ',' + f1(p[1]); }).join(' '), fill: fill, 'class': 'f' + (cls ? ' ' + cls : '') }, g); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ---------- shapes (all relative to the footprint centre at ground level) ---------- */
  function box(g, w, d, h, t, z0) {
    z0 = z0 || 0; var a = w / 2, b = d / 2, T = tn(t);
    poly(g, [P(-a, b, z0), P(a, b, z0), P(a, b, z0 + h), P(-a, b, z0 + h)], T[1]);
    poly(g, [P(a, -b, z0), P(a, b, z0), P(a, b, z0 + h), P(a, -b, z0 + h)], T[2]);
    poly(g, [P(-a, -b, z0 + h), P(a, -b, z0 + h), P(a, b, z0 + h), P(-a, b, z0 + h)], T[0]);
  }
  function led(g, x, y, z, col) { var p = P(x, y, z); S('circle', { cx: f1(p[0]), cy: f1(p[1]), r: 1.9, fill: col || '#7fc278', stroke: INK, 'stroke-width': 0.8 }, g); }
  var K = {};
  K.box = function (g, e) { var h = e.h == null ? 16 : e.h; box(g, e.w || 1, e.d || 1, h, e.tint); return h; };
  K.cube = function (g, e) { var h = e.h == null ? 14 : e.h; box(g, e.w || 0.7, e.d || 0.7, h, e.tint); return h; };
  K.flat = function (g, e) { var h = e.h == null ? 5 : e.h; box(g, e.w || 1, e.d || 1, h, e.tint); return h; };
  K.server = function (g, e) {
    var n = e.n || 3, h = 11, gap = 2, w = e.w || 1.1, d = e.d || 1.1;
    for (var i = 0; i < n; i++) { var z0 = i * (h + gap); box(g, w, d, h, e.tint || 'sky', z0); led(g, w / 2, -d / 4, z0 + h / 2, '#7fc278'); led(g, w / 2, d / 6, z0 + h / 2, '#e8a33a'); }
    return n * (h + gap) - gap;
  };
  K.db = function (g, e) {
    var r = (e.w || 1) / 2, rx = r * C * 1.414, ry = rx / 2, h = e.h || 28, T = tn(e.tint || 'lilac');
    S('path', { d: 'M' + f1(-rx) + ',' + f1(-h) + ' L' + f1(-rx) + ',0 A' + f1(rx) + ',' + f1(ry) + ' 0 0 0 ' + f1(rx) + ',0 L' + f1(rx) + ',' + f1(-h) + ' Z', fill: T[1], 'class': 'f' }, g);
    [1 / 3, 2 / 3].forEach(function (k) { S('path', { d: 'M' + f1(-rx) + ',' + f1(-h * k) + ' A' + f1(rx) + ',' + f1(ry) + ' 0 0 0 ' + f1(rx) + ',' + f1(-h * k), fill: 'none', 'class': 'f' }, g); });
    S('ellipse', { cx: 0, cy: f1(-h), rx: f1(rx), ry: f1(ry), fill: T[0], 'class': 'f' }, g);
    return h;
  };
  K.disc = function (g, e) {
    var r = (e.w || 0.8) / 2, rx = r * C * 1.414, ry = rx / 2, h = e.h || 8, T = tn(e.tint || 'cream');
    S('path', { d: 'M' + f1(-rx) + ',' + f1(-h) + ' L' + f1(-rx) + ',0 A' + f1(rx) + ',' + f1(ry) + ' 0 0 0 ' + f1(rx) + ',0 L' + f1(rx) + ',' + f1(-h) + ' Z', fill: T[1], 'class': 'f' }, g);
    S('ellipse', { cx: 0, cy: f1(-h), rx: f1(rx), ry: f1(ry), fill: T[0], 'class': 'f' }, g);
    if (e.text != null) { var t = S('text', { x: 0, y: f1(-h + 4), 'text-anchor': 'middle', 'class': 'tx' }, g); t.textContent = e.text; }
    return h;
  };
  K.chip = function (g, e) {
    var w = e.w || 2, d = e.d || 2, h = e.h || 9, a = w / 2, b = d / 2, T = tn(e.tint || 'terra');
    for (var i = -3; i <= 3; i++) { var u = i * w / 8; var p = P(u, b, 3), q = P(u, b + 0.2, 3); S('line', { x1: f1(p[0]), y1: f1(p[1]), x2: f1(q[0]), y2: f1(q[1]), 'class': 'pin' }, g); var p2 = P(a, i * d / 8, 3), q2 = P(a + 0.2, i * d / 8, 3); S('line', { x1: f1(p2[0]), y1: f1(p2[1]), x2: f1(q2[0]), y2: f1(q2[1]), 'class': 'pin' }, g); }
    box(g, w, d, h, e.tint || 'terra');
    var m = 0.28; poly(g, [P(-a + m, -b + m, h), P(a - m, -b + m, h), P(a - m, b - m, h), P(-a + m, b - m, h)], T[2]);
    return h;
  };
  K.laptop = function (g, e) {
    var w = e.w || 1.4, d = e.d || 1.1, a = w / 2, b = d / 2, hh = 34;
    box(g, w, d, 5, e.tint || 'cream');
    poly(g, [P(-a, -b + 0.06, 5), P(a, -b + 0.06, 5), P(a, -b + 0.06, 5 + hh), P(-a, -b + 0.06, 5 + hh)], '#40403f');
    poly(g, [P(-a + .12, -b + 0.07, 8), P(a - .12, -b + 0.07, 8), P(a - .12, -b + 0.07, 2 + hh), P(-a + .12, -b + 0.07, 2 + hh)], tn('sky')[0], 'nostroke');
    [0.3, 0.55, 0.75].forEach(function (k, i) { var z = 5 + hh * k, p = P(-a + .3, -b + 0.08, z), q = P(a - (i ? .7 : .35), -b + 0.08, z); S('line', { x1: f1(p[0]), y1: f1(p[1]), x2: f1(q[0]), y2: f1(q[1]), stroke: '#9bb4cf', 'stroke-width': 2, 'stroke-linecap': 'round' }, g); });
    return 5 + hh;
  };
  K.person = function (g, e) {
    var T = tn(e.tint || 'lilac');
    S('ellipse', { cx: 0, cy: -2, rx: 13, ry: 6.5, fill: T[1], 'class': 'f' }, g);
    S('path', { d: 'M-9,-4 C-9,-22 -5,-26 -4,-30 L4,-30 C5,-26 9,-22 9,-4 C5,0 -5,0 -9,-4Z', fill: T[0], 'class': 'f' }, g);
    S('circle', { cx: 0, cy: -38, r: 8.5, fill: T[0], 'class': 'f' }, g);
    return 48;
  };
  K.cloud = function (g, e) {
    var T = tn(e.tint || 'white'), sh = [['c', -26, -12, 15], ['c', 0, -22, 19], ['c', 27, -12, 15]];
    function draw(stroke, inset) {
      sh.forEach(function (s) { S('circle', { cx: s[1], cy: s[2], r: s[3] - inset, fill: T[0], stroke: stroke ? INK : 'none', 'stroke-width': 1.5 }, g); });
      S('rect', { x: -41 + inset, y: -12, width: 82 - inset * 2, height: 22 - inset, rx: 11, fill: T[0], stroke: stroke ? INK : 'none', 'stroke-width': 1.5 }, g);
    }
    draw(true, 0); draw(false, 0.8);
    if (e.globe) { S('circle', { cx: 0, cy: -8, r: 11, fill: 'none', stroke: INK, 'stroke-width': 1.3 }, g); S('ellipse', { cx: 0, cy: -8, rx: 5, ry: 11, fill: 'none', stroke: INK, 'stroke-width': 1.1 }, g); S('line', { x1: -11, y1: -8, x2: 11, y2: -8, stroke: INK, 'stroke-width': 1.1 }, g); }
    return 40;
  };
  K.lock = function (g, e) { var h = 12; box(g, .8, .8, h, e.tint || 'gold'); var p = P(0, 0, h); S('path', { d: 'M' + f1(p[0] - 6) + ',' + f1(p[1]) + ' v-7 a6,6 0 0 1 12,0 v7', fill: 'none', stroke: INK, 'stroke-width': 2 }, g); return h + 12; };
  K.text = function (g, e) { var t = S('text', { x: 0, y: 0, 'text-anchor': 'middle', 'class': 'cap' }, g); t.textContent = e.text || ''; return 0; };
  K.doc = function (g, e) { // a sheet of paper lying on the floor
    var w = e.w || 1, d = e.d || 1.25, h = e.h || 5, a = w / 2, b = d / 2;
    box(g, w, d, h, e.tint || 'cream');
    [-0.34, -0.11, 0.12, 0.35].forEach(function (k, i) {
      var p = P(-a + 0.16, k * d, h), q = P(a - (i === 3 ? 0.45 : 0.16), k * d, h);
      S('line', { x1: f1(p[0]), y1: f1(p[1]), x2: f1(q[0]), y2: f1(q[1]), stroke: INK, 'stroke-width': 1.3, 'stroke-linecap': 'round', opacity: 0.55 }, g);
    });
    return h;
  };
  K.note = function (g, e) { // screen-space card with up to a few lines
    var ls = e.lines || [''], wmax = 0; ls.forEach(function (l) { wmax = Math.max(wmax, String(l).length); });
    var w = Math.max(70, wmax * 6.7 + 20), h = ls.length * 15 + 14;
    S('rect', { x: 0, y: 0, width: w, height: h, rx: 9, 'class': 'notebox' }, g);
    ls.forEach(function (l, i) { var t = S('text', { x: 10, y: 19 + i * 15, 'class': 'nt' + (i === 0 && e.head ? ' nh' : '') }, g); t.textContent = l; });
    return 0;
  };
  /* label pill / badge */
  function pill(g, txt, x, y, cls, fill, ink) {
    var w = Math.max(22, String(txt).length * 6.6 + 14), r = S('rect', { x: f1(x - w / 2), y: f1(y - 10), width: f1(w), height: 20, rx: 10, 'class': 'pill ' + (cls || ''), style: fill ? 'fill:' + fill : '' }, g);
    var t = S('text', { x: f1(x), y: f1(y + 4), 'text-anchor': 'middle', 'class': 'pt', style: ink ? 'fill:' + ink : '' }, g); t.textContent = txt; return w;
  }

  /* ---------- scene ---------- */
  function Scene(lesson, host) {
    var self = this; this.l = lesson; this.E = {}; this.Ls = {}; this.fx = []; this.cur = -1; this.pending = [];
    var svg = this.svg = S('svg', { viewBox: '0 0 ' + W + ' ' + H, 'class': 'vsvg', role: 'img', 'aria-label': lesson.title }, host);
    var defs = S('defs', null, svg);
    var m = S('marker', { id: 'vzA', viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' }, defs); S('path', { d: 'M0,0 L10,5 L0,10 z', fill: INK }, m);
    this.floor = S('g', { 'class': 'floor' }, svg);
    this.world = S('g', { transform: 'translate(' + OX + ',' + OY + ')' }, svg);
    this.lines = S('g', { 'class': 'lines' }, this.world); this.ents = S('g', { 'class': 'ents' }, this.world); this.fxL = S('g', { 'class': 'fx' }, this.world);
    this.hud = S('g', { 'class': 'hud' }, svg);
    this.drawFloor();
    this.state = this.init();
    Object.keys(lesson.ents || {}).forEach(function (id) { self.mk(id, lesson.ents[id]); });
    Object.keys(lesson.lines || {}).forEach(function (id) { var l = lesson.lines[id]; var p = S('path', { 'class': 'ln' + (l.dash ? ' dash' : '') + (l.flow ? ' flow' : '') + (l.tint ? ' t-' + l.tint : ''), 'marker-end': l.arrow ? 'url(#vzA)' : '', fill: 'none' }, self.lines); p.style.opacity = 0; self.Ls[id] = { el: p, d: l }; });
  }
  Scene.prototype.drawFloor = function () {
    var g = this.l.grid || [0, 0, 8, 6], x0 = g[0], y0 = g[1], x1 = g[2], y1 = g[3], i, p, q;
    this.floor.setAttribute('transform', 'translate(' + OX + ',' + OY + ')');
    for (i = x0; i <= x1; i++) { p = P(i, y0, 0); q = P(i, y1, 0); S('line', { x1: f1(p[0]), y1: f1(p[1]), x2: f1(q[0]), y2: f1(q[1]) }, this.floor); }
    for (i = y0; i <= y1; i++) { p = P(x0, i, 0); q = P(x1, i, 0); S('line', { x1: f1(p[0]), y1: f1(p[1]), x2: f1(q[0]), y2: f1(q[1]) }, this.floor); }
  };
  Scene.prototype.init = function () {
    var s = { e: {}, ln: {}, glow: [] }, E = this.l.ents || {};
    Object.keys(E).forEach(function (id) { var e = E[id]; s.e[id] = { x: e.x || 0, y: e.y || 0, z: e.z || 0, vis: !!e.show, label: e.label || '', badge: e.badge || '', tone: e.tone || 'info', tint: e.tint, lines: e.lines, text: e.text }; });
    Object.keys(this.l.lines || {}).forEach(function (id) { s.ln[id] = false; });
    return s;
  };
  Scene.prototype.mk = function (id, e) {
    var g = S('g', { 'class': 'ent k-' + e.kind }, (e.kind === 'note') ? this.hud : this.ents);
    var inn = S('g', { 'class': 'in' }, g), lab = S('g', { 'class': 'lab' }, g);
    g.style.opacity = 0; g.style.transform = 'translate(0px,0px)';
    this.E[id] = { g: g, inn: inn, lab: lab, def: e, top: 0, cache: {} };
    this.draw(id, this.state.e[id]);
  };
  Scene.prototype.draw = function (id, st) {
    var o = this.E[id], e = o.def; while (o.inn.firstChild) o.inn.removeChild(o.inn.firstChild);
    var d = {}; for (var k in e) d[k] = e[k]; d.tint = st.tint || e.tint; if (st.lines) d.lines = st.lines; if (st.text != null) d.text = st.text;
    o.top = (K[e.kind] || K.box)(o.inn, d) || 0; o.cache.tint = st.tint; o.cache.text = st.text; o.cache.lines = st.lines;
    if (e.kind === 'text') o.top = 6;
  };
  Scene.prototype.drawLab = function (id, st) {
    var o = this.E[id], e = o.def; while (o.lab.firstChild) o.lab.removeChild(o.lab.firstChild);
    o.cache.label = st.label; o.cache.badge = st.badge; o.cache.tone = st.tone;
    if (e.kind === 'note' || e.kind === 'text') return;
    var pos = e.lp || 'top', x = 0, y, fp = (e.d || 1) * C / 2, step = -23;
    if (pos === 'bottom') { y = fp + 16; step = 23; }
    else if (pos === 'right') { x = (e.w || 1) * C * 0.8 + 26; y = -o.top / 2; }
    else if (pos === 'left') { x = -((e.w || 1) * C * 0.8 + 26); y = -o.top / 2; }
    else y = -o.top - 15;
    if (e.dx) x += e.dx; if (e.dy) y += e.dy;
    if (st.label) pill(o.lab, st.label, x, y, e.lcls || '');
    if (st.badge) { var tone = TONE[st.tone] || TONE.info; pill(o.lab, st.badge, x, st.label ? y + step : y, 'badge', tone[0], tone[1]); }
  };
  Scene.prototype.pos = function (id) {
    var o = this.E[id], st = this.state.e[id], e = o.def;
    if (e.kind === 'note') return [st.x, st.y];
    var p = P(st.x, st.y, 0); return [p[0], p[1] - (st.z || 0)];
  };
  Scene.prototype.anchor = function (id, dz) { var o = this.E[id], st = this.state.e[id], p = P(st.x, st.y, (st.z || 0) + (o.top || 0) + (dz || 0)); return [p[0], p[1]]; };
  Scene.prototype.setPos = function (id, instant, dropIn) {
    var o = this.E[id], p = this.pos(id), g = o.g;
    if (dropIn) { g.style.transition = 'none'; g.style.transform = 'translate(' + f1(p[0]) + 'px,' + f1(p[1] - 20) + 'px)'; g.style.opacity = 0; void g.getBoundingClientRect(); g.style.transition = ''; }
    g.style.transform = 'translate(' + f1(p[0]) + 'px,' + f1(p[1]) + 'px)';
  };
  Scene.prototype.linePath = function (id) {
    var l = this.Ls[id].d, a = this.anchor(l.a, l.za == null ? -4 : l.za), b = this.anchor(l.b, l.zb == null ? -4 : l.zb), via = l.via;
    var d = 'M' + f1(a[0]) + ',' + f1(a[1]), last = a;
    if (via) via.forEach(function (v) { var q = P(v[0], v[1], v[2] || 0); d += ' L' + f1(q[0]) + ',' + f1(q[1]); last = q; });
    if (l.arrow) b = this.trim(l.b, last) || b;
    return d + ' L' + f1(b[0]) + ',' + f1(b[1]);
  };
  // an arrow stops at the target's outline, so its head is not hidden underneath the shape
  Scene.prototype.trim = function (id, from) {
    var o = this.E[id], e = o.def, st = this.state.e[id], p = P(st.x, st.y, st.z || 0), h = o.top || 0;
    var rx = e.kind === 'disc' ? (e.w || 0.8) / 2 * C * 1.414 : ((e.w || 1) + (e.d || 1)) / 2 * C * 0.8;
    var ry = rx / 2 + h / 2, cx = p[0], cy = p[1] - h / 2, dx = cx - from[0], dy = cy - from[1], len = Math.sqrt(dx * dx + dy * dy);
    if (!len) return null;
    var ux = dx / len, uy = dy / len, t = 1 / Math.sqrt(ux * ux / (rx * rx) + uy * uy / (ry * ry)) + 3;
    return len > t + 10 ? [cx - ux * t, cy - uy * t] : null;
  };
  Scene.prototype.render = function (animate) {
    var self = this, s = this.state, order = [];
    Object.keys(this.E).forEach(function (id) { var o = self.E[id]; if (o.def.kind !== 'note') order.push([id, (s.e[id].x + s.e[id].y) * 100 + (s.e[id].z || 0) * 40 + (o.def.sort || 0)]); });
    order.sort(function (a, b) { return a[1] - b[1]; });
    var cur = Array.prototype.slice.call(this.ents.children), want = order.map(function (o) { return self.E[o[0]].g; }), changed = cur.some(function (n, i) { return n !== want[i]; });
    if (changed) { want.forEach(function (n) { self.ents.appendChild(n); }); void this.svg.getBoundingClientRect(); }
    this.svg.classList.toggle('noanim', !animate);
    Object.keys(this.E).forEach(function (id) {
      var o = self.E[id], st = s.e[id], c = o.cache;
      if (c.tint !== st.tint || c.text !== st.text || c.lines !== st.lines) self.draw(id, st);
      if (c.label !== st.label || c.badge !== st.badge || c.tone !== st.tone || !o.labDone) { self.drawLab(id, st); o.labDone = 1; }
      var wasVis = o.vis; o.vis = st.vis;
      self.setPos(id, !animate, animate && st.vis && !wasVis);
      o.g.style.opacity = st.vis ? 1 : 0;
      o.g.classList.toggle('glow', s.glow.indexOf(id) >= 0);
    });
    Object.keys(this.Ls).forEach(function (id) {
      var L = self.Ls[id]; L.el.setAttribute('d', self.linePath(id)); L.el.style.opacity = s.ln[id] ? 1 : 0;
    });
  };
  Scene.prototype.apply = function (step, animate) {
    var s = this.state, self = this; s.glow = [];
    (step.do || []).forEach(function (a) {
      var op = a[0], i;
      if (op === 'show') for (i = 1; i < a.length; i++) { if (s.e[a[i]]) s.e[a[i]].vis = true; }
      else if (op === 'hide') for (i = 1; i < a.length; i++) { if (s.e[a[i]]) s.e[a[i]].vis = false; }
      else if (op === 'move') { var m = s.e[a[1]]; m.x = a[2]; m.y = a[3]; if (a[4] != null) m.z = a[4]; }
      else if (op === 'sit') { var t = s.e[a[2]], o2 = self.E[a[2]], m2 = s.e[a[1]]; m2.x = t.x + (a[3] || 0); m2.y = t.y + (a[4] || 0); m2.z = (t.z || 0) + (o2.top || 0) + (a[5] || 0); }
      else if (op === 'tint') s.e[a[1]].tint = a[2];
      else if (op === 'label') s.e[a[1]].label = a[2];
      else if (op === 'badge') { s.e[a[1]].badge = a[2] || ''; if (a[3]) s.e[a[1]].tone = a[3]; }
      else if (op === 'text') s.e[a[1]].text = a[2];
      else if (op === 'note') s.e[a[1]].lines = a[2];
      else if (op === 'glow') s.glow = a.slice(1);
      else if (op === 'line') s.ln[a[1]] = true;
      else if (op === 'unline') s.ln[a[1]] = false;
      else if (op === 'send' && animate) self.pending.push(a);
      else if (op === 'pulse' && animate) self.pending.push(a);
    });
  };
  Scene.prototype.runFx = function () {
    var self = this; (this.pending || []).forEach(function (a) {
      var op = a[0];
      if (op === 'pulse') { a.slice(1).forEach(function (id) { var o = self.E[id]; if (o && o.inn.animate && !reduce()) o.inn.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.14)' }, { transform: 'scale(1)' }], { duration: 600, easing: 'ease-in-out' }); }); return; }
      var o = a[3] || {}, p0 = self.anchor(a[1], o.z0 == null ? 2 : o.z0), p1 = self.anchor(a[2], o.z1 == null ? 2 : o.z1);
      var g = S('g', { 'class': 'pk' }, self.fxL), inn = S('g', null, g); K.cube(inn, { tint: o.tint || 'terra', w: 0.5, d: 0.5, h: 10 });
      if (o.label) pill(g, o.label, 0, -26, 'pk-l');
      var mid = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2 - (o.arc == null ? 22 : o.arc)], ms = reduce() ? 1 : (o.ms || 900);
      g.style.transform = 'translate(' + f1(p0[0]) + 'px,' + f1(p0[1]) + 'px)';
      var an = g.animate([{ transform: 'translate(' + f1(p0[0]) + 'px,' + f1(p0[1]) + 'px)' }, { transform: 'translate(' + f1(mid[0]) + 'px,' + f1(mid[1]) + 'px)' }, { transform: 'translate(' + f1(p1[0]) + 'px,' + f1(p1[1]) + 'px)' }], { duration: ms, delay: o.delay || 0, easing: 'ease-in-out', fill: 'both' });
      self.fx.push(g);
      if (!o.stay) an.onfinish = function () { try { g.remove(); } catch (e) {} };
    }); this.pending = [];
  };
  Scene.prototype.clearFx = function () { this.fx.forEach(function (g) { try { g.remove(); } catch (e) {} }); this.fx = []; this.pending = []; };
  /* compute state after step n (instantly), optionally animating the last forward step */
  Scene.prototype.goto = function (n, first) {
    var steps = this.l.steps, forward = (n === this.cur + 1);
    this.clearFx(); this.pending = [];
    if (!forward || first) { this.state = this.init(); for (var k = 0; k < n; k++) this.apply(steps[k], false); }
    this.apply(steps[n], forward && !first);
    this.render(!first); this.cur = n; if (forward && !first) this.runFx();
  };
  function reduce() { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } }

  /* ---------- player UI ---------- */
  var ICON = {
    back: '<svg viewBox="0 0 20 20" width="14" height="14"><path d="M12 4l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    next: '<svg viewBox="0 0 20 20" width="14" height="14"><path d="M8 4l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    play: '<svg viewBox="0 0 20 20" width="15" height="15"><path d="M6 4l10 6-10 6z" fill="currentColor"/></svg>',
    pause: '<svg viewBox="0 0 20 20" width="15" height="15"><path d="M6 4h3v12H6zM11 4h3v12h-3z" fill="currentColor"/></svg>',
    replay: '<svg viewBox="0 0 20 20" width="15" height="15"><path d="M4 10a6 6 0 1 0 2-4.5M4 3v4h4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    cube: '<svg viewBox="0 0 20 20" width="16" height="16"><path d="M10 2l7 4v8l-7 4-7-4V6z M3 6l7 4 7-4 M10 10v8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',
    spark: '<svg viewBox="0 0 20 20" width="15" height="15"><path d="M10 2l1.6 5.4L17 9l-5.4 1.6L10 16l-1.6-5.4L3 9l5.4-1.6z" fill="currentColor"/></svg>'
  };
  var KEYOPEN = 'arc-viz-open', lastStep = {}, active = null;
  function raw(k, v) { try { var r = window.__arcadeRaw; if (v === undefined) return r ? r.get(k) : localStorage.getItem(k); if (r) r.set(k, v); else localStorage.setItem(k, v); } catch (e) {} }

  function Player(lesson, key) {
    var self = this, steps = lesson.steps; this.l = lesson; this.key = key; this.cur = 0;
    var root = this.root = document.createElement('section'); root.className = 'viz'; root.setAttribute('data-lesson', key); root.tabIndex = 0;
    var mins = Math.max(1, Math.round(steps.length * 0.45));
    root.innerHTML =
      '<header class="vh"><div class="vt"><span class="veye">' + ICON.cube + ' VISUAL LESSON</span><h3>' + esc(lesson.title) + '</h3>' + (lesson.sub ? '<p>' + esc(lesson.sub) + '</p>' : '') + '</div>' +
      '<div class="vchips"><span class="vc">' + steps.length + ' steps</span><span class="vc">~' + mins + ' min</span><button type="button" class="vtog" aria-expanded="true" title="Hide or show the animation">Hide</button></div></header>' +
      '<div class="vbody"><div class="vcanvas"><div class="vcv"></div>' +
      '<div class="vleg">' + (lesson.legend || []).map(function (l) { return '<span><i class="d t-' + l[1] + '"></i>' + esc(l[0]) + '</span>'; }).join('') + '</div>' +
      '<div class="vtools"><button type="button" class="vi vrep" title="Replay (R)" aria-label="Replay">' + ICON.replay + '</button><button type="button" class="vi vplay" title="Auto-play (Space)" aria-label="Auto-play">' + ICON.play + '</button></div></div>' +
      '<aside class="vside"><div class="vsc"><div class="vstep"><span class="vsn"></span><span class="vtag"></span></div><h4 class="vst"></h4><div class="vtx" aria-live="polite"></div><div class="vkey"><b>' + ICON.spark + ' KEY IDEA</b><span></span></div></div>' +
      '<div class="vnav"><button type="button" class="vb vback">' + ICON.back + ' Back</button><button type="button" class="vb vnext pri"><span class="nl">Next</span>' + ICON.next + '</button></div>' +
      '<div class="vhint"><kbd>←</kbd><kbd>→</kbd> step · <kbd>R</kbd> replay · <kbd>Space</kbd> play</div>' +
      (lesson.learn && lesson.learn.length ? '<div class="vlearn"><b>YOU’LL LEARN</b><ul>' + lesson.learn.map(function (x) { return '<li data-at="' + x[1] + '"><i></i>' + esc(x[0]) + '</li>'; }).join('') + '</ul></div>' : '') + '</aside></div>' +
      '<footer class="vf"><b>IN THIS LESSON</b><ol>' + steps.map(function (s, i) { return '<li><button type="button" data-i="' + i + '" aria-label="Step ' + (i + 1) + ': ' + esc(s.title) + '"><span>' + (i + 1) + '</span></button><em>' + esc(s.short || s.title) + '</em></li>'; }).join('') + '</ol></footer>';
    this.q = function (s) { return root.querySelector(s); };
    this.scene = new Scene(lesson, this.q('.vcv'));
    this.q('.vback').onclick = function () { self.step(-1); };
    this.q('.vnext').onclick = function () { if (self.cur >= steps.length - 1) self.go(0); else self.step(1); };
    this.q('.vrep').onclick = function () { self.go(0); };
    this.q('.vplay').onclick = function () { self.toggle(); };
    this.q('.vtog').onclick = function () { var open = !root.classList.contains('closed'); root.classList.toggle('closed', open); this.textContent = open ? 'Show' : 'Hide'; this.setAttribute('aria-expanded', open ? 'false' : 'true'); raw(KEYOPEN, open ? '0' : '1'); if (open) self.pause(); };
    Array.prototype.forEach.call(root.querySelectorAll('.vf button'), function (b) { b.onclick = function () { self.pause(); self.go(+b.getAttribute('data-i')); }; });
    root.addEventListener('mouseenter', function () { active = self; }); root.addEventListener('focusin', function () { active = self; });
    if (raw(KEYOPEN) === '0') { root.classList.add('closed'); this.q('.vtog').textContent = 'Show'; this.q('.vtog').setAttribute('aria-expanded', 'false'); }
    var start = Math.min(lastStep[key] || 0, steps.length - 1); this.go(start, true);
  }
  Player.prototype.go = function (n, first) {
    var steps = this.l.steps; n = Math.max(0, Math.min(steps.length - 1, n)); this.scene.goto(n, first); this.cur = n; lastStep[this.key] = n; this.ui();
  };
  Player.prototype.step = function (d) { this.pause(); this.go(this.cur + d); };
  Player.prototype.ui = function () {
    var s = this.l.steps[this.cur], n = this.l.steps.length, q = this.q, root = this.root;
    q('.vsn').textContent = 'STEP ' + (this.cur + 1) + ' / ' + n;
    var tg = q('.vtag'); tg.textContent = (s.tag || 'Concept'); tg.className = 'vtag g-' + String(s.tag || 'Concept').toLowerCase().replace(/[^a-z]/g, '');
    q('.vst').textContent = s.title; q('.vtx').innerHTML = s.text;
    var k = q('.vkey'); k.style.display = s.key ? '' : 'none'; if (s.key) k.querySelector('span').innerHTML = s.key;
    q('.vback').disabled = this.cur === 0;
    var last = this.cur === n - 1, nx = this.l.steps[this.cur + 1];
    q('.nl').textContent = last ? 'Replay' : 'Next: ' + (nx.short || nx.title); q('.vnext').classList.toggle('done', last);
    Array.prototype.forEach.call(root.querySelectorAll('.vf li'), function (li, i) { li.className = i < this.cur ? 'done' : i === this.cur ? 'on' : ''; }, this);
    Array.prototype.forEach.call(root.querySelectorAll('.vlearn li'), function (li) { li.classList.toggle('ok', this.cur >= +li.getAttribute('data-at')); }, this);
    var sc = q('.vsc'); if (sc) sc.scrollTop = 0;
  };
  Player.prototype.toggle = function () { if (this.playing) this.pause(); else this.play(); };
  Player.prototype.play = function () {
    var self = this; this.playing = true; this.q('.vplay').innerHTML = ICON.pause; this.root.classList.add('playing');
    if (this.cur >= this.l.steps.length - 1) this.go(0);
    (function tick() {
      if (!self.playing) return; var s = self.l.steps[self.cur], dwell = Math.min(7500, 2600 + String(s.text).length * 22);
      self.timer = setTimeout(function () { if (!self.playing) return; if (self.cur >= self.l.steps.length - 1) { self.pause(); return; } self.go(self.cur + 1); tick(); }, dwell);
    })();
  };
  Player.prototype.pause = function () { this.playing = false; clearTimeout(this.timer); var b = this.q('.vplay'); if (b) b.innerHTML = ICON.play; this.root.classList.remove('playing'); };
  Player.prototype.destroy = function () { this.pause(); if (active === this) active = null; };

  document.addEventListener('keydown', function (e) {
    var p = active; if (!p || !p.root.isConnected || e.ctrlKey || e.metaKey || e.altKey) return;
    var t = e.target; if (t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable)) return;
    if (!(p.root.matches(':hover') || p.root.contains(document.activeElement))) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); if (p.cur < p.l.steps.length - 1) p.step(1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); p.step(-1); }
    else if (e.key === 'r' || e.key === 'R') { e.preventDefault(); p.pause(); p.go(0); }
    else if (e.key === ' ' && !(t && /^(BUTTON|A)$/.test(t.tagName))) { e.preventDefault(); p.toggle(); }
  });

  /* ---------- attach to the topic that is on screen ---------- */
  var mounted = null, mo = null, sched = 0;
  function topicId() { var m = /^#\/t\/([^?]+)/.exec(location.hash || ''); return m ? decodeURIComponent(m[1]) : ''; }
  function sync() {
    sched = 0; var id = topicId(), key = APP + ':' + id, main = document.querySelector('main#main') || document.querySelector('main') || document.getElementById('main');
    var lesson = id && LESSONS[key];
    if (!lesson || !main) { if (mounted) { mounted.destroy(); if (mounted.root.parentNode) mounted.root.remove(); mounted = null; } return; }
    if (mounted && mounted.key === key && mounted.root.isConnected) return;
    if (mounted) { mounted.destroy(); if (mounted.root.parentNode) mounted.root.remove(); mounted = null; }
    var h1 = main.querySelector('h1'); if (!h1) return;
    var anchorEl = null, h2 = main.querySelector('h2'); if (h2 && h2.parentNode === main) anchorEl = h2;
    var p = new Player(lesson, key); mounted = p;
    if (anchorEl) main.insertBefore(p.root, anchorEl); else h1.insertAdjacentElement('afterend', p.root);
  }
  function queue() { if (!sched) sched = requestAnimationFrame(sync); }
  function boot() {
    window.addEventListener('hashchange', function () { setTimeout(queue, 30); });
    mo = new MutationObserver(function () { if (mounted && mounted.root.isConnected && mounted.key === APP + ':' + topicId()) return; queue(); });
    var tgt = document.querySelector('main#main') || document.body; mo.observe(document.body, { childList: true, subtree: true });
    queue();
  }
  window.ARCVIZ = {
    lesson: function (app, topic, def) { LESSONS[app + ':' + topic] = def; if (document.readyState !== 'loading') queue(); },
    has: function (app, topic) { return !!LESSONS[app + ':' + topic]; },
    all: function () { return Object.keys(LESSONS); }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
