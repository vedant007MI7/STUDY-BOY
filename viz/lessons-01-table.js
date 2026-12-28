/* Table kit: DP tables / grids built on the graph kit. cells keyed "r,c". */
(function () {
  var V = window.ARCVIZ; if (!V || !V.graph) return;
  V.table = function (app, topic, d) {
    var R = d.rows, C = d.cols, pitch = Math.min(72, 600 / C), rp = Math.min(46, 270 / R), sc = pitch / 80, sr = rp / 40, nodes = {}, text = {};
    var u = -(C - 1) * sc, w = 8 - (R - 1) * sr, X0 = (u + w) / 2, Y0 = (w - u) / 2, sp = pitch / 56;
    function id(r, c) { return 'r' + r + 'c' + c; }
    for (var r = 0; r < R; r++) for (var c = 0; c < C; c++) { nodes[id(r, c)] = [X0 + c * sc + r * sr, Y0 - c * sc + r * sr]; text[id(r, c)] = d.blank == null ? '' : String(d.blank); }
    var vals = {};
    V.graph(app, topic, {
      title: d.title, sub: d.sub, nodes: nodes, edges: [], text: text, nw: sp * .9, noteTitle: d.noteTitle || 'TABLE', legend: d.legend || [['computing', 'terra'], ['used', 'gold'], ['filled', 'sage']],
      run: function (g) {
        var api = {
          set: function (r, c, v) { vals[id(r, c)] = v; },
          get: function (r, c) { return vals[id(r, c)]; },
          step: function (t, x, o) {
            o = o || {}; var tint = {}, txt = {}, bd = {};
            Object.keys(vals).forEach(function (k) { txt[k] = String(vals[k]); if (d.blank == null || txt[k] !== String(d.blank)) tint[k] = 'sage'; }); // a cell reset to blank is not "filled"
            (o.alt || []).forEach(function (p) { tint[id(p[0], p[1])] = 'lilac'; });
            (o.used || []).forEach(function (p) { tint[id(p[0], p[1])] = 'gold'; });
            (o.cur || []).forEach(function (p) { tint[id(p[0], p[1])] = 'terra'; });
            (o.dim || []).forEach(function (p) { tint[id(p[0], p[1])] = 'cream'; });
            Object.keys(o.txt || {}).forEach(function (k) { txt[k] = o.txt[k]; });
            (o.bd || []).forEach(function (b) { bd[id(b[0], b[1])] = b[2]; });
            g.step(t, x, { tint: tint, txt: txt, bd: bd, note: o.note, k: o.k, s: o.s, tag: o.tag });
          }
        };
        d.run(api);
      }
    });
  };
})();
