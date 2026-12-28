/* Compact authoring helpers used by the later lesson batches */
(function () {
  var V = window.ARCVIZ; if (!V || !V.flow || !V.bars || !V.graph || !V.table) return;
  var H = V.h = {};
  function iso(u, w) { return [4 + u + w, 4 - u + w]; }
  H.iso = iso;
  // array trace: run(c, s, vals)
  H.arr = function (app, topic, title, sub, arr, run, o) {
    o = o || {};
    V.bars(app, topic, { title: title, sub: sub, arr: arr, labels: o.labels, flat: o.flat, noteTitle: o.nt || 'STATE', legend: o.legend, run: function (c) {
      run(c, function (t, x, p) { c.step(t, x, p || {}); }, function () { return '[' + c.a.map(function (z) { return z.lab != null ? z.lab : z.v; }).join(', ') + ']'; });
    } });
  };
  // graph in screen coordinates {id:[right, down]}: run(s)
  H.graph = function (app, topic, title, sub, nodes, edges, run, o) {
    o = o || {}; var N = {}; Object.keys(nodes).forEach(function (k) { N[k] = iso(nodes[k][0], nodes[k][1]); });
    V.graph(app, topic, { title: title, sub: sub, nodes: N, edges: edges, dir: o.dir, text: o.text, nw: o.nw, noteTitle: o.nt, legend: o.legend, run: function (c) { run(function (t, x, p) { c.step(t, x, p); }); } });
  };
  // binary tree from a level-order array (null = missing); node ids n0, n1, ...
  H.tree = function (app, topic, title, sub, vals, run, o) {
    o = o || {}; var nodes = {}, edges = [], text = {}, L = Math.floor(Math.log2(vals.length)) + 1;
    vals.forEach(function (v, i) {
      if (v == null) return;
      var d = Math.floor(Math.log2(i + 1)), p = i + 1 - (1 << d);
      nodes['n' + i] = [-3.6 + (p + .5) * (7.2 / (1 << d)), L === 1 ? 0 : -2.3 + d * (4.6 / (L - 1))];
      text['n' + i] = String(v);
      if (i) edges.push(['n' + ((i - 1) >> 1), 'n' + i]);
    });
    H.graph(app, topic, title, sub, nodes, edges, run, { text: text, nt: o.nt, nw: o.nw || .9, legend: o.legend });
  };
  // table / grid: run(t) with t.set, t.get, t.step, t.row(r, values, firstCol)
  H.tbl = function (app, topic, title, sub, rows, cols, run, o) {
    o = o || {};
    V.table(app, topic, { title: title, sub: sub, rows: rows, cols: cols, noteTitle: o.nt, legend: o.legend, run: function (t) {
      t.row = function (r, vals, c0) { for (var i = 0; i < vals.length; i++) t.set(r, i + (c0 || 0), vals[i]); };
      run(t);
    } });
  };
  // flow scene. actors 'id|kind|label|tint|0(hidden)'; steps [title, text, ['a>b|label|tint'], ['id|badge|tone'], [note lines], key idea]
  H.flow = function (app, topic, title, sub, actors, steps, nt) {
    V.flow(app, topic, {
      title: title, sub: sub, noteTitle: nt || 'KEY POINTS',
      actors: actors.map(function (a) { var p = a.split('|'); return [p[0], p[1], p[2], p[3], p[4] === '0' ? 0 : 1]; }),
      steps: steps.map(function (s) {
        // a message entry is 'a>b|label|tint'; '+id' reveals an actor and '-id' hides it
        var all = s[2] || [], pick = function (c) { return all.filter(function (m) { return m.charAt(0) === c; }).map(function (m) { return m.slice(1); }); };
        return { t: s[0], x: s[1], show: pick('+'), hide: pick('-'),
          m: all.filter(function (m) { return m.charAt(0) !== '+' && m.charAt(0) !== '-'; }).map(function (m) { var p = m.split('|'), e = p[0].split('>'); return [e[0], e[1], p[1], p[2]]; }),
          b: (s[3] || []).map(function (b) { return typeof b === 'string' ? b.split('|') : b; }),
          n: s[4], k: s[5] };
      })
    });
  };
  // concept map built up one idea per step. items: ['kind:label' | label, step title, text, edge label, [note lines]]
  // layout: 'chain' | 'hub' | 'cycle' | 'vs' | 'stack'
  var SIZE = { server: { w: 1.1, d: 1.1, n: 2 }, db: { w: 1, h: 28 }, box: { w: 1.2, d: 1.2, h: 14 }, chip: { w: 1.2, d: 1.2, h: 8 }, cube: { w: .8, d: .8, h: 18 }, disc: { w: 1, h: 8 }, flat: { w: 1.3, d: 1.3 }, laptop: {}, person: {}, cloud: {}, lock: {} };
  var BASE = ['sky', 'gold', 'lilac', 'sage', 'white', 'sky', 'gold', 'lilac'];
  function spot(layout, i, n) {
    var a;
    if (layout === 'hub') { if (!i) return [0, .1]; a = -Math.PI + (i - 1) * 2 * Math.PI / (n - 1) + (n === 3 ? 0 : 0); return [3 * Math.cos(a), 2.1 * Math.sin(a)]; }
    if (layout === 'cycle') { a = -Math.PI / 2 + i * 2 * Math.PI / n; return [2.9 * Math.cos(a), 2.1 * Math.sin(a)]; }
    if (layout === 'vs') { var rows = Math.ceil(n / 2); return [i % 2 ? 2 : -2, rows === 1 ? 0 : -1.9 + Math.floor(i / 2) * (3.7 / (rows - 1))]; }
    if (layout === 'stack') return [-1.3, n === 1 ? 0 : -2.2 + i * (4.5 / (n - 1))];
    return [n === 1 ? 0 : -3.2 + i * (6.4 / (n - 1)), n < 3 ? 0 : i % 2 ? 1.1 : -1];
  }
  H.map = function (app, topic, title, sub, layout, items, key, nt) {
    var n = items.length, ents = {}, lines = {}, ids = [], src = [];
    items.forEach(function (it, i) {
      var m = /^(server|db|box|chip|cube|disc|flat|laptop|person|cloud|lock):(.*)$/.exec(it[0]), kind = m ? m[1] : 'box', label = m ? m[2] : it[0], p = spot(layout, i, n), w = iso(p[0], p[1]);
      var e = { kind: kind, x: w[0], y: w[1], tint: BASE[i % BASE.length], label: label, lp: layout === 'stack' ? 'right' : (layout === 'hub' && !i) ? 'bottom' : p[1] <= 0 ? 'top' : 'bottom', show: 0 };
      var sz = SIZE[kind] || {}; for (var k in sz) e[k] = sz[k];
      var id = 'n' + i; ids.push(id); ents[id] = e;
      var from = layout === 'hub' ? (i ? 0 : null) : layout === 'vs' ? (i >= 2 ? i - 2 : null) : layout === 'stack' ? null : (i ? i - 1 : null);
      src.push(from);
      if (from != null) lines['l' + i] = { a: 'n' + from, b: id, flow: 1, za: 6, zb: 6, arrow: layout === 'hub' ? 0 : 1 };
    });
    if (layout === 'cycle' && n > 2) lines.back = { a: 'n' + (n - 1), b: 'n0', flow: 1, za: 6, zb: 6, arrow: 1 };
    var hasNote = items.some(function (it) { return it[4]; });
    if (hasNote) ents.info = { kind: 'note', x: 16, y: 14, head: 1, lines: [nt || 'REMEMBER', ''], show: 0 };
    var steps = items.map(function (it, i) {
      var op = [];
      for (var j = 0; j <= i; j++) { op.push(['show', ids[j]]); op.push(['tint', ids[j], j === i ? 'terra' : 'sage']); if (lines['l' + j]) op.push(['line', 'l' + j]); }
      if (src[i] != null) op.push(['send', 'n' + src[i], ids[i], { label: it[3] || '', tint: 'gold', ms: 700 }]);
      if (layout === 'cycle' && i === n - 1 && lines.back) { op.push(['line', 'back']); }
      op.push(['glow', ids[i]]);
      if (hasNote) { if (it[4]) { op.push(['show', 'info']); op.push(['note', 'info', [nt || 'REMEMBER'].concat(it[4])]); } else op.push(['hide', 'info']); }
      return { tag: i === 0 ? 'Setup' : i === n - 1 ? 'Result' : 'Concept', title: it[1], short: it[1].length > 14 ? it[1].slice(0, 13) + '…' : it[1], text: it[2], key: i === n - 1 ? key : undefined, do: op };
    });
    var learn = (n <= 4 ? items.map(function (_, i) { return i; }) : [0, Math.round(n / 3), Math.round(2 * n / 3), n - 1]).filter(function (v, i, a) { return a.indexOf(v) === i; }).map(function (i) { return [items[i][1], i]; });
    V.lesson(app, topic, { title: title, sub: sub, grid: [0, 0, 8, 8], legend: [['current', 'terra'], ['covered', 'sage']], learn: learn, ents: ents, lines: lines, steps: steps });
  };
})();
