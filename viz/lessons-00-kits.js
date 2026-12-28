/* Lesson kits: flow (message sequences), bars (array algorithms run as real code), graph (graph/tree/list algorithms run as real code) */
(function () {
  var V = window.ARCVIZ; if (!V) return;
  function pickLearn(steps, given) {
    if (given) return given;
    var n = steps.length, out = [], idx = n <= 4 ? steps.map(function (_, i) { return i; }) : [0, Math.round(n / 3), Math.round(2 * n / 3), n - 1];
    idx.forEach(function (i) { if (!out.some(function (o) { return o[1] === i; })) out.push([steps[i].title, i]); });
    return out;
  }
  function tagOf(i, n, t) { return t || (i === 0 ? 'Setup' : i === n - 1 ? 'Result' : 'Concept'); }

  /* ---------------- FLOW ---------------- */
  var DEF = { server: { w: 1.2, d: 1.2, n: 2 }, db: { w: 1.1, h: 30 }, box: { w: 1.4, d: 1.4, h: 14 }, chip: { w: 1.4, d: 1.4, h: 8 }, cube: { w: .8, d: .8, h: 18 }, disc: { w: 1, h: 8 }, flat: { w: 1.5, d: 1.5 }, laptop: {}, person: {}, cloud: {}, lock: {} };
  function layout(n) {
    var p = [], i;
    if (n <= 3) { for (i = 0; i < n; i++) p.push([n === 1 ? 4 : 1 + i * (6 / (n - 1)), 4, 'bottom']); }
    else { for (i = 0; i < n; i++) p.push([0.8 + i * (6.4 / (n - 1)), i % 2 ? 5.7 : 2.3, i % 2 ? 'bottom' : 'top']); }
    return p;
  }
  V.flow = function (app, topic, d) {
    var pos = layout(d.actors.length), ents = {}, lines = {}, tints = {}, hasNote = d.steps.some(function (s) { return s.n; });
    d.actors.forEach(function (a, i) {
      var kind = a[1] === 'note' ? 'doc' : a[1]; // an actor called 'note' means a document in the scene, not the state panel
      var e = { kind: kind, x: pos[i][0], y: pos[i][1], tint: a[3] || 'sky', label: a[2], lp: pos[i][2], show: a[4] === 0 ? 0 : 1 };
      var df = DEF[kind] || {}; for (var k in df) e[k] = df[k];
      ents[a[0]] = e; tints[a[3] || 'sky'] = a[3] === 'cream' ? 'neutral' : (a[2] || a[0]);
    });
    if (hasNote) ents.info = { kind: 'note', x: 16, y: 14, head: 1, lines: [d.noteTitle || 'STATE', ''], show: 1 };
    var steps = d.steps.map(function (s, i) {
      var op = [], j = 0;
      (s.m || []).forEach(function (m) {
        var key = [m[0], m[1]].sort().join('~');
        if (!lines[key]) lines[key] = { a: m[0], b: m[1], flow: 1, za: 6, zb: 6 };
        op.push(['line', key]);
        var o = { label: m[2], tint: m[3] || 'gold', delay: j * 750, ms: 700 }; if (m[4]) for (var k in m[4]) o[k] = m[4][k];
        op.push(['send', m[0], m[1], o]); j++;
      });
      (s.show || []).forEach(function (id) { op.push(['show', id]); });
      (s.hide || []).forEach(function (id) { op.push(['hide', id]); });
      (s.c || []).forEach(function (c) { op.push(['tint', c[0], c[1]]); });
      Object.keys(ents).forEach(function (id) { if (id !== 'info' && (s.b || []).every(function (b) { return b[0] !== id; })) op.push(['badge', id, '']); });
      (s.b || []).forEach(function (b) { op.push(['badge', b[0], b[1], b[2] || 'info']); });
      if (s.g) op.push(['glow'].concat(s.g));
      if (s.n && hasNote) op.push(['note', 'info', [d.noteTitle || 'STATE'].concat(s.n)]);
      return { tag: tagOf(i, d.steps.length, s.tag), title: s.t, short: s.s || (s.t.length > 14 ? s.t.slice(0, 13) + '…' : s.t), text: s.x, key: s.k, do: op };
    });
    var legend = d.legend || Object.keys(tints).filter(function (t) { return tints[t] !== 'neutral'; }).slice(0, 4).map(function (t) { return [tints[t], t]; });
    V.lesson(app, topic, { title: d.title, sub: d.sub, grid: [0, 0, 8, 8], legend: legend, learn: pickLearn(steps, d.learn), ents: ents, lines: lines, steps: steps });
  };

  /* ---------------- BARS ---------------- */
  V.bars = function (app, topic, d) {
    var n = d.arr.length, sp = Math.min(1.1, 7.4 / n), x0 = 4 - (n - 1) * sp / 2, mx = Math.max.apply(null, d.arr), mn = Math.min.apply(null, d.arr), ents = {}, rec = [];
    var cells = d.arr.map(function (v, i) { return { id: 'c' + i, v: v, lab: d.labels ? d.labels[i] : null }; });
    cells.forEach(function (c, i) { ents[c.id] = { kind: 'cube', x: x0 + i * sp, y: 4, w: sp * .78, d: .8, h: d.flat ? 22 : 10 + (c.v - Math.min(0, mn)) / (mx - Math.min(0, mn) || 1) * 70, tint: 'sky', label: String(c.lab != null ? c.lab : c.v), lp: 'top', show: 1 }; });
    ents.info = { kind: 'note', x: 16, y: 14, head: 1, lines: [d.noteTitle || 'STATE', ''], show: 1 };
    var c = { a: cells, n: n, swap: function (i, j) { var t = cells[i]; cells[i] = cells[j]; cells[j] = t; }, step: function (t, x, o) { rec.push({ t: t, x: x, o: o || {}, ord: cells.map(function (z) { return z.id; }), vals: cells.map(function (z) { return z.v; }), labs: cells.map(function (z) { return String(z.lab != null ? z.lab : z.v); }) }); } };
    d.run(c);
    var steps = rec.map(function (r, i) {
      var o = r.o, op = [], ptr = {}, g = [];
      Object.keys(o.ptr || {}).forEach(function (k) { var ix = o.ptr[k]; if (ix == null || ix < 0 || ix >= n) return; ptr[ix] = (ptr[ix] ? ptr[ix] + ',' : '') + k; });
      r.ord.forEach(function (id, s) {
        var t = 'sky';
        if ((o.dim || []).indexOf(s) >= 0) t = 'cream';
        if ((o.done || []).indexOf(s) >= 0) t = 'sage';
        if ((o.alt || []).indexOf(s) >= 0) t = 'lilac';
        if ((o.found || []).indexOf(s) >= 0) t = 'gold';
        if ((o.hi || []).indexOf(s) >= 0) { t = 'terra'; g.push(id); }
        op.push(['move', id, x0 + s * sp, 4, (o.lift || []).indexOf(s) >= 0 ? 14 : 0]); op.push([(o.hide || []).indexOf(id) >= 0 ? 'hide' : 'show', id]); if (o.txt && o.txt[id] != null) op.push(['text', id, String(o.txt[id])]); op.push(['tint', id, t]); op.push(['badge', id, ptr[s] || '', 'info']); op.push(['label', id, r.labs[s]]);
      });
      if (g.length) op.push(['glow'].concat(g));
      var lines = (o.note || []).slice(); lines.unshift(d.noteTitle || 'STATE'); if (!o.note) lines.push('[' + r.vals.join(', ') + ']');
      op.push(['note', 'info', lines]);
      return { tag: tagOf(i, rec.length, o.tag), title: r.t, short: o.s || (r.t.length > 14 ? r.t.slice(0, 13) + '…' : r.t), text: r.x, key: o.k, do: op };
    });
    V.lesson(app, topic, { title: d.title, sub: d.sub, grid: [0, 0, 8, 8], legend: d.legend || [['current', 'terra'], ['sorted / done', 'sage'], ['found', 'gold']], learn: pickLearn(steps, d.learn), ents: ents, lines: {}, steps: steps });
  };

  /* ---------------- GRAPH ---------------- */
  V.graph = function (app, topic, d) {
    var ents = {}, rec = [], keys = {}, lines = {};
    var dir = !!d.dir;
    Object.keys(d.nodes).forEach(function (id) { var p = d.nodes[id]; ents[id] = { kind: 'disc', x: p[0], y: p[1], w: d.nw || .9, h: 8, tint: 'cream', text: d.text && d.text[id] != null ? d.text[id] : id, show: 1 }; });
    var wl = {};
    (d.edges || []).forEach(function (e, i) { keys['b:' + e[0] + '>' + e[1]] = [e[0], e[1]]; if (e[2] != null) { var a = d.nodes[e[0]], b = d.nodes[e[1]]; ents['w' + i] = { kind: 'text', x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, z: 16, text: String(e[2]), show: 1 }; } });
    ents.info = { kind: 'note', x: 16, y: 14, head: 1, lines: [d.noteTitle || 'STATE', ''], show: 1 };
    function find(a, b) { var f = dir ? [[a, b]] : [[a, b], [b, a]]; for (var i = 0; i < f.length; i++) { if (keys['b:' + f[i][0] + '>' + f[i][1]] || lines['p:' + f[i][0] + '>' + f[i][1]]) return f[i]; } return [a, b]; }
    var c = { step: function (t, x, o) { rec.push({ t: t, x: x, o: o || {} }); } };
    d.run(c);
    rec.forEach(function (r) { (r.o.edges || []).concat(r.o.tree || []).forEach(function (e) { if (!keys['b:' + e[0] + '>' + e[1]] && (dir || !keys['b:' + e[1] + '>' + e[0]])) keys['b:' + e[0] + '>' + e[1]] = [e[0], e[1]]; }); }); // in a directed graph b→a is its own line
    Object.keys(keys).forEach(function (k) { var e = keys[k]; lines[k] = { a: e[0], b: e[1], za: 4, zb: 4, arrow: dir ? 1 : 0 }; lines['p' + k.slice(1)] = { a: e[0], b: e[1], za: 5, zb: 5, arrow: dir ? 1 : 0, tint: 'terra', flow: 1 }; });
    var steps = rec.map(function (r, i) {
      var o = r.o, op = [], cur = [].concat(o.cur || []);
      var shown = {}, tree = {};
      (o.edges ? o.edges : (d.edges || [])).forEach(function (e) { var f = find(e[0], e[1]); shown['b:' + f[0] + '>' + f[1]] = 1; });
      (o.tree || []).forEach(function (e) { var f = find(e[0], e[1]); tree['p:' + f[0] + '>' + f[1]] = 1; });
      Object.keys(lines).forEach(function (k) { var on = k.charAt(0) === 'b' ? shown[k] : tree[k]; op.push([on ? 'line' : 'unline', k]); });
      Object.keys(d.nodes).forEach(function (id) {
        var t = (o.tint || {})[id] || (cur.indexOf(id) >= 0 ? 'terra' : (o.vis || []).indexOf(id) >= 0 ? 'sage' : (o.q || []).indexOf(id) >= 0 ? 'gold' : (o.alt || []).indexOf(id) >= 0 ? 'lilac' : 'cream');
        op.push([(o.hide || []).indexOf(id) >= 0 ? 'hide' : 'show', id]); if (o.txt && o.txt[id] != null) op.push(['text', id, String(o.txt[id])]); op.push(['tint', id, t]); op.push(['badge', id, (o.bd || {})[id] != null ? String((o.bd || {})[id]) : '', (o.tone || {})[id] || 'info']);
      });
      if (cur.length) op.push(['glow'].concat(cur));
      op.push(['note', 'info', [d.noteTitle || 'STATE'].concat(o.note || [])]);
      return { tag: tagOf(i, rec.length, o.tag), title: r.t, short: o.s || (r.t.length > 14 ? r.t.slice(0, 13) + '…' : r.t), text: r.x, key: o.k, do: op };
    });
    V.lesson(app, topic, { title: d.title, sub: d.sub, grid: [0, 0, 8, 8], legend: d.legend || [['current', 'terra'], ['in queue/stack', 'gold'], ['visited', 'sage']], learn: pickLearn(steps, d.learn), ents: ents, lines: lines, steps: steps });
  };
})();
