/* DSA LAB batch 2: trees and graphs (graph kit, real algorithm runs where practical) */
(function () {
  var V = window.ARCVIZ; if (!V || !V.graph) return;
  function each(o, f) { Object.keys(o).forEach(function (k) { f(k, o[k]); }); }

  /* 17.1 Memoization: fib call tree */
  var FN = { f4: [4, .6], f3: [2.2, 2.6], f2b: [5.8, 2.6], f2: [1.2, 4.8], f1a: [3.4, 4.8], f1c: [4.8, 4.8], f0b: [6.8, 4.8], f1b: [.4, 7], f0a: [2, 7] };
  var FE = [['f4', 'f3'], ['f4', 'f2b'], ['f3', 'f2'], ['f3', 'f1a'], ['f2', 'f1b'], ['f2', 'f0a'], ['f2b', 'f1c'], ['f2b', 'f0b']];
  var FT = { f4: 'f(4)', f3: 'f(3)', f2b: 'f(2)', f2: 'f(2)', f1a: 'f(1)', f1c: 'f(1)', f0b: 'f(0)', f1b: 'f(1)', f0a: 'f(0)' };
  V.graph('dsalab', '17.1', {
    title: 'Memoization: stop recomputing the same subproblem', sub: 'Plain recursion for fib(4) makes 9 calls. Many repeat. Cache each answer and most disappear.', nodes: FN, edges: FE, text: FT, noteTitle: 'CALLS', nw: .95,
    legend: [['repeated work', 'lilac'], ['cache hit', 'sage'], ['current', 'terra']],
    run: function (c) {
      c.step('The call tree of fib(4)', 'fib(n) = fib(n−1) + fib(n−2). Each node is a recursive call. Count them: <b>9 calls</b> for n = 4, and the count roughly doubles as n grows, which is <b>O(2ⁿ)</b>.', { note: ['calls so far: 9 (naive)'] });
      c.step('Evaluation goes depth first', 'The recursion first dives to the left-most leaf f(1), then climbs back up adding results.', { cur: 'f1b', q: ['f4', 'f3', 'f2'], note: ['stack depth: 4'] });
      c.step('Spot the repeats', 'f(2) appears <b>twice</b> and f(1) three times, each with its own full subtree. Identical inputs always give identical outputs, so recomputing is pure waste. These are <b>overlapping subproblems</b>.', { tint: { f2: 'lilac', f2b: 'lilac', f1a: 'gold', f1b: 'gold', f1c: 'gold' }, note: ['f(2) x2, f(1) x3, f(0) x2'], k: 'DP applies when subproblems overlap and the best answer is built from sub-answers.' });
      c.step('Memoize: store results in a map', 'After f(2) is computed the first time, save <b>memo[2] = 1</b>. When the right branch asks for f(2) again it is a <b>cache hit</b>: return immediately, no subtree.', { tint: { f2: 'terra', f2b: 'sage' }, hide: ['f1c', 'f0b'], edges: FE.filter(function (e) { return e[1] !== 'f1c' && e[1] !== 'f0b'; }), txt: { f2b: 'memo' }, note: ['memo = {1:1, 2:1}'] });
      c.step('7 calls become 5 distinct computations', 'Each value fib(0..n) is computed once, so time drops from O(2ⁿ) to <b>O(n)</b> with O(n) memory. <b>Top-down</b> = recursion + memo (this lesson). <b>Bottom-up</b> = fill a table from the base cases (see the tabulation lessons). Both give the same answer.', { tint: { f4: 'sage', f3: 'sage', f2: 'sage', f1a: 'sage', f1b: 'sage', f0a: 'sage', f2b: 'sage' }, hide: ['f1c', 'f0b'], edges: FE.filter(function (e) { return e[1] !== 'f1c' && e[1] !== 'f0b'; }), txt: { f2b: 'memo' }, note: ['unique states: n + 1'] });
    }
  });

  /* 9.2 Subsets */
  var SN = { s0: [4, .8], s1: [1.6, 3], s2: [4, 3], s3: [6.4, 3], s12: [.8, 5.2], s13: [2.8, 5.2], s23: [4.8, 5.2], s123: [.8, 7.2] };
  var SE = [['s0', 's1'], ['s0', 's2'], ['s0', 's3'], ['s1', 's12'], ['s1', 's13'], ['s2', 's23'], ['s12', 's123']];
  var ST = { s0: '{}', s1: '{1}', s2: '{2}', s3: '{3}', s12: '{1,2}', s13: '{1,3}', s23: '{2,3}', s123: '{1,2,3}' };
  V.graph('dsalab', '9.2', {
    title: 'Subsets by backtracking', sub: 'Each recursion node is a subset. At each node, try adding each later element, recurse, then undo.', nodes: SN, edges: SE, text: ST, noteTitle: 'SUBSETS FOUND', nw: 1.05,
    legend: [['current', 'terra'], ['recorded', 'sage']],
    run: function (c) {
      var kids = { s0: ['s1', 's2', 's3'], s1: ['s12', 's13'], s2: ['s23'], s3: [], s12: ['s123'], s13: [], s23: [], s123: [] }, par = {}; each(kids, function (k, v) { v.forEach(function (x) { par[x] = k; }); });
      var out = [], vis = [];
      function path(n) { var p = [], e = []; while (par[n]) { e.push([par[n], n]); n = par[n]; } return e; }
      c.step('Array [1, 2, 3]', 'There are 2³ = 8 subsets. Backtracking template: <b>record</b> the current subset, then for each element after the last chosen one: <b>choose</b> it, <b>explore</b>, <b>un-choose</b>.', { note: ['found: (none yet)'] });
      (function dfs(n) {
        out.push(ST[n]); vis.push(n);
        c.step('Visit ' + ST[n], 'Record ' + ST[n] + ' as an answer. ' + (kids[n].length ? 'Then extend it with each larger element: ' + kids[n].map(function (k) { return ST[k]; }).join(', ') + '.' : 'No larger element remains, so return and <b>undo</b> the last choice.'), { cur: n, vis: vis.slice(0, -1), tree: path(n), note: ['found: ' + out.join(' ')] });
        kids[n].forEach(dfs);
      })('s0');
      c.step('All 8 subsets', 'Visiting every node gives each subset exactly once. Time <b>O(n · 2ⁿ)</b> (2ⁿ subsets, up to n to copy each). With duplicates, sort first and skip equal siblings at the same depth. Permutations and combinations use the same choose / explore / undo shape.', { vis: Object.keys(SN), note: ['found: ' + out.join(' ')] });
    }
  });

  /* 9.11 Generate parentheses */
  var PN = { p0: [4, .6], p1: [4, 2.2], p2: [2.4, 3.8], p3: [5.6, 3.8], p4: [2.4, 5.4], p5: [5.6, 5.4], p6: [2.4, 7], p7: [5.6, 7] };
  var PE = [['p0', 'p1'], ['p1', 'p2'], ['p1', 'p3'], ['p2', 'p4'], ['p3', 'p5'], ['p4', 'p6'], ['p5', 'p7']];
  var PT = { p0: '""', p1: '(', p2: '((', p3: '()', p4: '(()', p5: '()(', p6: '(())', p7: '()()' };
  V.graph('dsalab', '9.11', {
    title: 'Generate parentheses (n = 2)', sub: 'Add "(" while fewer than n are open; add ")" only if it closes something. Invalid branches are never built.', nodes: PN, edges: PE, text: PT, noteTitle: 'VALID RESULTS', nw: 1.05,
    legend: [['current', 'terra'], ['complete answer', 'sage']],
    run: function (c) {
      var res = [], vis = [], par = { p1: 'p0', p2: 'p1', p3: 'p1', p4: 'p2', p5: 'p3', p6: 'p4', p7: 'p5' };
      function path(n) { var e = []; while (par[n]) { e.push([par[n], n]); n = par[n]; } return e; }
      c.step('Two rules prune the search', 'Keep counts of opens and closes. You may add <b>"("</b> if opens &lt; n, and <b>")"</b> if closes &lt; opens. Anything else could never become balanced, so we do not even try it.', { note: ['n = 2', 'results: (none yet)'] });
      var ids = ['p0', 'p1', 'p2', 'p4', 'p6', 'p3', 'p5', 'p7'], why = { p0: 'Start with the empty string.', p1: 'opens 0 &lt; 2, so add "(". (A leading ")" is rejected: nothing to close.)', p2: 'opens 1 &lt; 2, so add another "(".', p4: 'opens are used up (2), so only ")" is allowed.', p6: 'length 4 = 2n and balanced: record <b>"(())"</b>.', p3: 'Backtrack to "(" and take the other branch: close it, giving "()".', p5: 'After "()", opens 1 &lt; 2, so add "(" again.', p7: 'Close it: length 4, balanced, record <b>"()()"</b>.' };
      ids.forEach(function (n) { if (n === 'p6' || n === 'p7') res.push(PT[n]); vis.push(n); c.step(n === 'p0' ? 'Start' : 'Build ' + PT[n], why[n], { cur: n, vis: vis.slice(0, -1).filter(function (x) { return x === 'p6' || x === 'p7'; }), tree: path(n), note: ['results: ' + (res.join(' ') || '(none yet)')] }); });
      c.step('2 answers = Catalan(2)', 'The number of valid strings is the Catalan number C(n): 1, 2, 5, 14, 42… Pruning means every branch we explore is a <b>valid prefix</b>, so the work is proportional to the output size rather than 2^(2n).', { vis: ['p6', 'p7'], note: ['results: ' + res.join(' ')] });
    }
  });

  /* 18.1 Segment tree */
  var GN = { r: [4, .8], l: [2, 3.2], rr: [6, 3.2], a: [.8, 5.8], b: [3.2, 5.8], c2: [4.8, 5.8], d: [7.2, 5.8] }, GE = [['r', 'l'], ['r', 'rr'], ['l', 'a'], ['l', 'b'], ['rr', 'c2'], ['rr', 'd']];
  V.graph('dsalab', '18.1', {
    title: 'Segment tree: range sums with updates', sub: 'Each node stores the sum of a range of the array [2, 1, 5, 3]. Queries and updates touch only O(log n) nodes.', nodes: GN, edges: GE, text: { r: '11', l: '3', rr: '8', a: '2', b: '1', c2: '5', d: '3' }, noteTitle: 'SEGMENT TREE', nw: .95,
    legend: [['visited', 'terra'], ['fully inside range', 'gold'], ['updated', 'lilac']],
    run: function (c) {
      var T0 = { r: '11', l: '3', rr: '8', a: '2', b: '1', c2: '5', d: '3' };
      c.step('Ranges as a tree', 'Leaves hold the array values. Every internal node holds the <b>sum of its two children</b>: root = sum[0..3] = 11, left = sum[0..1] = 3, right = sum[2..3] = 8. Building costs O(n).', { note: ['array: [2, 1, 5, 3]', 'root = sum[0..3]'] });
      c.step('Query sum[1..2]: start at the root', 'The root covers [0..3], which is <b>partly</b> inside the query [1..2]. A partly-covered node must ask both children.', { cur: 'r', note: ['query: [1..2]'] });
      c.step('Left child [0..1]: still partial', 'Only index 1 of this node\'s range is wanted. Descend again: the left leaf (index 0) is outside, so skip it; the leaf at index 1 is fully inside.', { cur: 'l', q: ['b'], tint: { r: 'terra' }, note: ['partial nodes: root, [0..1]'] });
      c.step('Take leaf 1 and leaf 2', 'A node <b>completely inside</b> the query contributes its stored sum without going deeper: 1 from index 1, and 5 from index 2 (after descending the right side the same way).', { tint: { b: 'gold', c2: 'gold', r: 'terra', l: 'terra', rr: 'terra' }, note: ['1 + 5 = 6', 'visited ≈ 2 log n nodes'] });
      c.step('Update a[1] = 4', 'Change the leaf, then recompute <b>only its ancestors</b>: the parent [0..1] becomes 2 + 4 = 6, and the root becomes 6 + 8 = 14. That is one leaf-to-root path: O(log n).', { txt: { b: '4', l: '6', r: '14' }, tint: { b: 'lilac', l: 'lilac', r: 'lilac' }, note: ['array: [2, 4, 5, 3]', 'path updated: 3 nodes'] });
      c.step('When to choose it', 'Segment trees handle <b>any associative operation</b> (sum, min, max, gcd) plus <b>lazy propagation</b> for range updates. Fenwick trees are shorter but only do prefix sums; sparse tables are faster but static. Memory is about 4n.', { txt: { b: '4', l: '6', r: '14' }, note: ['query O(log n)', 'update O(log n)', 'build O(n)'] });
    }
  });

  /* 12.3 AVL rotation (slot based) */
  var AN = { P0: [4, 1], P1: [2.4, 3.4], P2: [5.6, 3.4], P3: [1, 5.8] };
  V.graph('dsalab', '12.3', {
    title: 'AVL tree: rotate to stay balanced', sub: 'Insert 30, 20, 10 in order. A plain BST becomes a stick; the AVL tree fixes it with one rotation.', nodes: AN, edges: [], text: { P0: '30', P1: '20', P2: '', P3: '10' }, noteTitle: 'BALANCE FACTORS', nw: .95,
    legend: [['unbalanced node', 'terra'], ['balanced', 'sage']],
    run: function (c) {
      c.step('Insert 30, then 20', 'AVL rule: for every node, <b>height(left) − height(right) ∈ {−1, 0, +1}</b>. 20 goes left of 30; balance factors are +1 and 0, so far fine.', { edges: [['P0', 'P1']], hide: ['P2', 'P3'], tint: { P0: 'sage', P1: 'sage' }, bd: { P0: 'bf +1', P1: 'bf 0' }, note: ['30 (bf +1)', '  20 (bf 0)'] });
      c.step('Insert 10: a left-left chain', '10 goes left of 20. Now 30 has bf = <b>+2</b> (left side two levels taller): the tree has degenerated into a line, so searches would be O(n).', { edges: [['P0', 'P1'], ['P1', 'P3']], hide: ['P2'], tint: { P0: 'terra', P1: 'gold', P3: 'sage' }, bd: { P0: 'bf +2', P1: 'bf +1', P3: 'bf 0' }, note: ['30 is unbalanced', 'case: Left-Left'], k: 'Find the lowest unbalanced ancestor of the inserted node; its shape (LL, RR, LR, RL) picks the fix.' });
      c.step('Right rotation at 30', 'For the <b>Left-Left</b> case rotate right: the middle value 20 becomes the root, 30 becomes its right child, 10 stays on the left. Order of keys is preserved (10 &lt; 20 &lt; 30).', { edges: [['P0', 'P1'], ['P0', 'P2']], hide: ['P3'], txt: { P0: '20', P1: '10', P2: '30' }, tint: { P0: 'lilac', P1: 'lilac', P2: 'lilac' }, bd: { P0: 'rotated' }, note: ['rotate right(30)', 'O(1) pointer changes'] });
      c.step('Balanced again', 'All balance factors are 0, height dropped from 3 to 2. Mirror cases: <b>RR</b> needs a left rotation; <b>LR</b> needs a left rotation on the child then a right rotation; <b>RL</b> is its mirror. At most 2 rotations per insert.', { edges: [['P0', 'P1'], ['P0', 'P2']], hide: ['P3'], txt: { P0: '20', P1: '10', P2: '30' }, tint: { P0: 'sage', P1: 'sage', P2: 'sage' }, bd: { P0: 'bf 0', P1: 'bf 0', P2: 'bf 0' }, note: ['height 2', 'search O(log n)'] });
      c.step('AVL vs red-black', 'AVL trees stay <b>stricter</b> (height ≤ 1.44 log n), so lookups are slightly faster but inserts and deletes rotate more. Red-black trees (Java TreeMap, C++ std::map) allow more imbalance for cheaper updates. Both guarantee O(log n).', { edges: [['P0', 'P1'], ['P0', 'P2']], hide: ['P3'], txt: { P0: '20', P1: '10', P2: '30' }, note: ['insert / delete / search: O(log n)'] });
    }
  });

  /* 12.6 B+ tree */
  var BP = { rt: [4, 1], l0: [.8, 4.6], l1: [3, 4.6], l2: [5.2, 4.6], l3: [7.4, 4.6] };
  V.graph('dsalab', '12.6', {
    title: 'B+ tree: the index inside databases', sub: 'Wide nodes keep the tree shallow (few disk reads). All keys live in linked leaves.', nodes: BP, edges: [['rt', 'l0'], ['rt', 'l1'], ['rt', 'l2']], text: { rt: '30', l0: '10 20', l1: '30 40', l2: '50 60', l3: '45' }, noteTitle: 'B+ TREE', nw: 1.25,
    legend: [['current node', 'terra'], ['found / touched', 'gold']],
    run: function (c) {
      var base = [['rt', 'l0'], ['rt', 'l1'], ['rt', 'l2']], chain = [['l0', 'l1'], ['l1', 'l2']];
      c.step('A shallow, wide tree', 'Internal nodes hold <b>separator keys</b> only; leaves hold the real keys (and row pointers). Each node is one disk page, holding hundreds of keys in real systems, so a table with millions of rows is only 3 to 4 levels deep.', { hide: ['l3'], edges: base, note: ['root: [30]', 'leaves: 10 20 | 30 40 | 50 60'] });
      c.step('Point lookup: key 40', 'At the root compare 40 with 30: keys ≥ 30 go right of it, so follow the <b>middle</b> pointer to the leaf <b>[30 40]</b>. One read per level.', { hide: ['l3'], edges: base, cur: 'rt', q: ['l1'], note: ['40 ≥ 30 → middle child'] });
      c.step('Found in the leaf', 'Scan the leaf and find 40. Cost = tree height (about 3 page reads) instead of scanning the whole table.', { hide: ['l3'], edges: base, tint: { rt: 'sage', l1: 'gold' }, note: ['found 40', 'height = 2'] });
      c.step('Range scan: 20..50 via leaf links', 'Locate 20 in the first leaf, then walk the <b>linked leaf list</b> sideways (10 20 → 30 40 → 50 60) without climbing back up. This is why B+ trees beat B-trees for <b>range queries and ORDER BY</b>.', { hide: ['l3'], edges: base.concat(chain), tint: { l0: 'gold', l1: 'gold', l2: 'gold' }, note: ['sequential leaf walk', 'no re-descent'] });
      c.step('Insert 45 into a full leaf', 'Leaf [30 40] is full (capacity 2 here). Adding 45 makes it overflow.', { hide: ['l3'], edges: base, cur: 'l1', txt: { l1: '30 40 45?' }, note: ['leaf overflows'] });
      c.step('Split and promote', 'Split into <b>[30]</b> and <b>[40 45]</b>; copy the first key of the new leaf (40) up into the parent: root becomes [30 | 40]. If the root were full it would split too, and the tree grows <b>one level taller from the top</b>, which keeps all leaves at the same depth.', { edges: [['rt', 'l0'], ['rt', 'l1'], ['rt', 'l3'], ['rt', 'l2']], txt: { rt: '30 40', l1: '30', l3: '40 45', l2: '50 60' }, tint: { l1: 'lilac', l3: 'lilac', rt: 'lilac' }, note: ['root [30 | 40]', 'insert cost O(log n) page writes'] });
    }
  });

  /* 18.3 LRU cache */
  var LN = { s0: [1.2, 4], s1: [3.6, 4], s2: [6, 4] };
  V.graph('dsalab', '18.3', {
    title: 'LRU cache: hash map + doubly linked list', sub: 'Capacity 3. The list orders keys from most recently used (left) to least recently used (right).', nodes: LN, edges: [['s0', 's1'], ['s1', 's2']], text: { s0: '', s1: '', s2: '' }, noteTitle: 'ORDER (MRU → LRU)', nw: 1.1,
    legend: [['just used', 'terra'], ['next to evict', 'gold']],
    run: function (c) {
      var list = [], cap = 3, ids = ['s0', 's1', 's2'];
      function view(extra, o) {
        var txt = {}, hide = [], tint = {}, bd = {}; ids.forEach(function (id, i) { if (i < list.length) { txt[id] = String(list[i]); } else { hide.push(id); } });
        if (list.length) { tint.s0 = 'terra'; bd.s0 = 'MRU'; } if (list.length === cap) { tint['s' + (cap - 1)] = 'gold'; bd['s' + (cap - 1)] = 'LRU'; }
        var e = []; for (var i = 0; i + 1 < list.length; i++) e.push([ids[i], ids[i + 1]]);
        var o2 = { txt: txt, hide: hide, tint: tint, bd: bd, edges: e, note: ['[' + list.join(', ') + ']'].concat(extra || []) }; for (var k in (o || {})) o2[k] = o[k]; return o2;
      }
      function use(k) { var i = list.indexOf(k); if (i >= 0) list.splice(i, 1); list.unshift(k); }
      c.step('Two structures, O(1) each', 'A <b>hash map</b> finds a key\'s list node in O(1). A <b>doubly linked list</b> keeps usage order, so moving a node to the front and removing the tail are also O(1). Together they give O(1) get and put.', view(['cache is empty']));
      [1, 2, 3].forEach(function (k) { use(k); c.step('put(' + k + ')', 'New key goes to the <b>front</b> (most recently used).', view()); });
      use(1); c.step('get(1): move to front', 'Reading a key counts as using it: unlink its node and re-insert at the front. 1 is no longer the oldest.', view(['LRU is now 2']));
      var ev = list[list.length - 1]; list.pop(); use(4);
      c.step('put(4): evict ' + ev, 'The cache is full, so remove the <b>tail</b> (least recently used = ' + ev + ') and delete it from the map, then add 4 at the front.', view(['evicted ' + ev]));
      c.step('Why both structures', 'A map alone cannot find the oldest key; a list alone cannot find a key quickly. In JS a <code>Map</code> keeps insertion order, so delete + set achieves the same. LFU swaps recency for a hit counter; production caches also add TTLs and sharding.', view(['get / put: O(1)']));
    }
  });

  /* 15.12 Bellman-Ford */
  var BFN = { A: [.8, 4], B: [3, 1.4], C: [3, 6.6], D: [5.4, 4], E: [7.4, 4] };
  var BFE = [['B', 'E', -4], ['A', 'B', 6], ['A', 'C', 7], ['B', 'C', 8], ['B', 'D', 5], ['C', 'D', -3], ['C', 'E', 9], ['D', 'B', -2], ['E', 'D', 7]];
  V.graph('dsalab', '15.12', {
    title: 'Bellman-Ford: shortest paths with negative edges', sub: 'Relax every edge, V−1 times. Each round locks in paths that use one more edge.', nodes: BFN, edges: BFE, dir: 1, noteTitle: 'DISTANCES FROM A', nw: .95,
    legend: [['relaxed this round', 'terra'], ['source', 'sage']],
    run: function (c) {
      var names = Object.keys(BFN), dist = { A: 0 }, par = {}, n = 5;
      function bd() { var o = {}; names.forEach(function (k) { o[k] = dist[k] == null ? '∞' : dist[k]; }); return o; }
      function tree() { return Object.keys(par).map(function (k) { return [par[k], k]; }); }
      c.step('Edges, some negative', '<b>Relaxing</b> edge u→v means: if dist[u] + w &lt; dist[v], update dist[v]. Dijkstra breaks on negative weights; Bellman-Ford does not, because any shortest path has at most <b>V−1 edges</b>.', { bd: bd(), tint: { A: 'sage' }, note: ['dist[A] = 0, others ∞', 'rounds needed: ≤ ' + (n - 1)] });
      for (var r = 1; r <= n - 1; r++) {
        var ch = [], hit = [];
        BFE.forEach(function (e) { if (dist[e[0]] != null && dist[e[0]] + e[2] < (dist[e[1]] == null ? 1e9 : dist[e[1]])) { dist[e[1]] = dist[e[0]] + e[2]; par[e[1]] = e[0]; ch.push(e[0] + '→' + e[1] + ' (' + dist[e[1]] + ')'); hit.push(e[1]); } });
        var t = { A: 'sage' }; hit.forEach(function (h) { t[h] = 'terra'; });
        c.step('Round ' + r + (ch.length ? ': ' + ch.length + ' update' + (ch.length > 1 ? 's' : '') : ': nothing changes'), ch.length ? 'Relaxations in edge order: ' + ch.join(', ') + '. Notice values can improve again later when a negative edge feeds them.' : 'No distance changed, so we can <b>stop early</b>: further rounds cannot help.', { bd: bd(), tint: t, tree: tree(), note: names.map(function (k) { return k + ' = ' + (dist[k] == null ? '∞' : dist[k]); }) });
        if (!ch.length) break;
      }
      c.step('Negative-cycle check', 'Run one more round: if <b>any</b> edge still relaxes, a negative cycle is reachable and shortest paths are undefined. Here nothing changes, so the answer is A=0, B=2, C=7, D=4, E=−2. Cost <b>O(V·E)</b>; SPFA is a queue-based speed-up.', { bd: bd(), tint: { A: 'sage' }, tree: tree(), note: ['no negative cycle', 'O(V · E)'] });
    }
  });

  /* 15.22 Kosaraju SCC */
  var KP = { A: [1, 1.5], B: [3.4, 1.5], C: [2.2, 4.4], D: [5.2, 1.5], E: [7.4, 1.5], F: [6.3, 4.4] };
  var KE2 = [['A', 'B'], ['B', 'C'], ['C', 'A'], ['B', 'D'], ['D', 'E'], ['E', 'F'], ['F', 'D']];
  V.graph('dsalab', '15.22', {
    title: 'Strongly connected components (Kosaraju)', sub: 'An SCC is a group where every node can reach every other. Two DFS passes find them all.', nodes: KP, edges: KE2, dir: 1, noteTitle: 'KOSARAJU', nw: .95,
    legend: [['component 1', 'sky'], ['component 2', 'lilac'], ['current', 'terra']],
    run: function (c) {
      var rev = KE2.map(function (e) { return [e[1], e[0]]; });
      c.step('Two clusters joined by one edge', 'In {A, B, C} you can walk around the cycle A→B→C→A; {D, E, F} is another cycle. The edge B→D only goes one way, so they are <b>different</b> SCCs.', { note: ['goal: label each node', 'with its component'] });
      c.step('Pass 1: DFS, record finish order', 'DFS from A on the <b>original</b> graph: A→B→C (C finishes first), back to B→D→E→F (F, E, D finish), then B, then A. Finish order: <b>C, F, E, D, B, A</b>. Nodes that finish last are in "upstream" components.', { vis: ['A', 'B', 'C', 'D', 'E', 'F'], bd: { C: '1', F: '2', E: '3', D: '4', B: '5', A: '6' }, note: ['finish order:', 'C F E D B A'], k: 'The node that finishes last belongs to a source component of the condensation DAG.' });
      c.step('Reverse every edge', 'Build the <b>transpose graph</b>. SCCs are unchanged by reversal, but the one-way bridge now points from D back to B, so a DFS can no longer escape from one SCC into another.', { edges: rev, bd: { C: '1', F: '2', E: '3', D: '4', B: '5', A: '6' }, note: ['edges reversed', 'SCCs stay the same'] });
      c.step('Pass 2: start from the last finisher (A)', 'On the reversed graph, DFS from A reaches A, C, B and nothing else: the arrow B→D is now D→B. That tree <b>is</b> the first SCC: {A, B, C}.', { edges: rev, tint: { A: 'sky', B: 'sky', C: 'sky' }, cur: 'A', note: ['SCC 1 = {A, B, C}'] });
      c.step('Next unvisited in finish order: D', 'D has not been visited, so DFS from D on the reversed graph reaches D, F, E. Second SCC: <b>{D, E, F}</b>.', { edges: rev, tint: { A: 'sky', B: 'sky', C: 'sky', D: 'lilac', E: 'lilac', F: 'lilac' }, cur: 'D', note: ['SCC 1 = {A, B, C}', 'SCC 2 = {D, E, F}'] });
      c.step('Linear time, many uses', 'Two DFS passes: <b>O(V + E)</b>. Tarjan\'s algorithm gets the same result in one pass with low-link values. Used for 2-SAT, finding cycles of dependencies, and compressing a graph into a DAG of components.', { edges: KE2, tint: { A: 'sky', B: 'sky', C: 'sky', D: 'lilac', E: 'lilac', F: 'lilac' }, note: ['condensation: SCC1 → SCC2'] });
    }
  });

  /* 15.4 Connected components */
  var CN = { A: [1, 1.6], B: [3.4, 1], C: [2.2, 4], D: [5, 4.6], E: [7, 3.4], F: [4.6, 7], G: [7, 7] }, CE = [['A', 'B'], ['B', 'C'], ['D', 'E'], ['F', 'G']];
  V.graph('dsalab', '15.4', {
    title: 'Connected components: one DFS per component', sub: 'Loop over all nodes; every time you meet an unvisited node you have found a new component.', nodes: CN, edges: CE, noteTitle: 'COMPONENTS', nw: .9,
    legend: [['component 1', 'sky'], ['component 2', 'lilac'], ['component 3', 'gold']],
    run: function (c) {
      var adj = {}; CE.forEach(function (e) { (adj[e[0]] = adj[e[0]] || []).push(e[1]); (adj[e[1]] = adj[e[1]] || []).push(e[0]); });
      var tints = ['sky', 'lilac', 'gold'], seen = {}, tint = {}, cnt = 0;
      c.step('Seven nodes, some disconnected', 'Two nodes are in the same component if a path joins them. Visit nodes in order A…G; if one is unvisited, start a DFS there and mark everything it reaches.', { note: ['components: 0'] });
      Object.keys(CN).forEach(function (s) {
        if (seen[s]) return;
        var st = [s], got = []; seen[s] = 1;
        while (st.length) { var u = st.pop(); got.push(u); (adj[u] || []).forEach(function (v) { if (!seen[v]) { seen[v] = 1; st.push(v); } }); }
        got.forEach(function (x) { tint[x] = tints[cnt]; }); cnt++;
        var t2 = {}; for (var k in tint) t2[k] = tint[k];
        c.step('New component from ' + s, 'Node ' + s + ' was unvisited, so start a DFS. It reaches ' + got.join(', ') + ' and no more: component <b>' + cnt + '</b>.' + (got.length === 1 ? ' (A lone node is its own component.)' : ''), { tint: t2, cur: s, note: ['components: ' + cnt] });
      });
      c.step('Answer = ' + cnt, 'Each node and edge is touched once: <b>O(V + E)</b>. For a stream of new edges, <b>union-find</b> maintains the count incrementally. Directed graphs need SCC algorithms instead (see Kosaraju).', { tint: tint, note: ['components: ' + cnt] });
    }
  });

  /* 15.6 Cycle detection (directed) */
  var YN = { A: [1, 2], B: [3.6, 1], C: [6.2, 2], D: [3.6, 5.4] }, YE = [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'B'], ['A', 'D']];
  V.graph('dsalab', '15.6', {
    title: 'Detecting a cycle in a directed graph', sub: 'DFS with three colours: white (unseen), grey (on the current path), black (finished).', nodes: YN, edges: YE, dir: 1, noteTitle: 'DFS STACK', nw: .95,
    legend: [['on current path (grey)', 'gold'], ['finished (black)', 'sage'], ['current', 'terra']],
    run: function (c) {
      var adj = { A: ['B', 'D'], B: ['C'], C: ['D'], D: ['B'] }, col = {}, path = [], found = false;
      function T(cur) { var t = {}; Object.keys(col).forEach(function (k) { t[k] = col[k] === 1 ? 'gold' : 'sage'; }); if (cur) t[cur] = 'terra'; return t; }
      c.step('Why one "visited" flag is not enough', 'In a <b>directed</b> graph, reaching an already-visited node is fine if it finished earlier (a cross edge). It is a cycle only if the node is <b>still on the current DFS path</b> (a back edge). So track three states.', { note: ['stack: (empty)'] });
      (function dfs(u) {
        if (found) return; col[u] = 1; path.push(u);
        c.step('Enter ' + u, u + ' becomes <b>grey</b>: it is on the current path [' + path.join(' → ') + '].', { tint: T(u), cur: u, tree: path.slice(1).map(function (x, i) { return [path[i], x]; }), note: ['stack: ' + path.join(' → ')] });
        for (var i = 0; i < adj[u].length && !found; i++) {
          var v = adj[u][i];
          if (col[v] === 1) { found = true; c.step('Back edge ' + u + ' → ' + v + ': cycle!', v + ' is <b>grey</b>, meaning it is an ancestor still being explored. Following ' + u + ' → ' + v + ' closes a loop: <b>' + v + ' → … → ' + u + ' → ' + v + '</b>.', { tint: T(u), cur: v, tree: path.slice(path.indexOf(v)).map(function (x, j, arr) { return j ? [arr[j - 1], x] : null; }).filter(Boolean).concat([[u, v]]), note: ['cycle: ' + path.slice(path.indexOf(v)).join(' → ') + ' → ' + v], k: 'Grey neighbour = back edge = cycle.' }); }
          else if (col[v] === 2) c.step(u + ' → ' + v + ' is harmless', v + ' is already <b>black</b> (fully explored and cycle-free), so this edge cannot form a loop.', { tint: T(u), cur: u, note: ['stack: ' + path.join(' → ')] });
          else dfs(v);
        }
        if (!found) { col[u] = 2; path.pop(); c.step('Leave ' + u, u + ' has no more neighbours: mark it <b>black</b> and pop it.', { tint: T(), note: ['stack: ' + (path.join(' → ') || '(empty)')] }); }
      })('A');
      c.step('Cycle found: O(V + E)', 'One DFS settles it. In an undirected graph the rule is simpler (a visited non-parent neighbour means a cycle). <b>Kahn\'s topological sort</b> also detects cycles: if fewer than V nodes get sorted, a cycle exists.', { tint: T(), note: ['result: has a cycle'] });
    }
  });

  /* 15.27 Max flow (Edmonds-Karp) */
  var MN = { S: [1, 4], A: [3.6, 1.6], B: [3.6, 6.4], T: [7, 4] }, ME = [['S', 'A', 3], ['S', 'B', 2], ['A', 'B', 1], ['A', 'T', 2], ['B', 'T', 3]];
  V.graph('dsalab', '15.27', {
    title: 'Max flow: push flow along augmenting paths', sub: 'Edge labels are capacities. Repeatedly find any S→T path with spare capacity (BFS) and push the bottleneck amount.', nodes: MN, edges: ME, dir: 1, noteTitle: 'FLOW', nw: .95,
    legend: [['augmenting path', 'terra'], ['source / sink', 'sage']],
    run: function (c) {
      var cap = {}, flow = {}, tot = 0, adj = { S: ['A', 'B'], A: ['S', 'B', 'T'], B: ['S', 'A', 'T'], T: ['A', 'B'] };
      ME.forEach(function (e) { cap[e[0] + e[1]] = e[2]; });
      function res(u, v) { return (cap[u + v] || 0) - (flow[u + v] || 0) + (flow[v + u] || 0); }
      function fl() { return ME.map(function (e) { return e[0] + '→' + e[1] + ': ' + (flow[e[0] + e[1]] || 0) + '/' + e[2]; }); }
      c.step('Capacities on every edge', 'Goal: the largest total flow from <b>S</b> to <b>T</b> without exceeding any edge capacity. Greedy pushing can get stuck, so the algorithm also allows <b>undoing</b> flow through residual (reverse) edges.', { tint: { S: 'sage', T: 'sage' }, note: fl() });
      for (var it = 1; it < 6; it++) {
        var prev = { S: null }, q = ['S'];
        while (q.length && prev.T === undefined) { var u = q.shift(); adj[u].forEach(function (v) { if (prev[v] === undefined && res(u, v) > 0) { prev[v] = u; q.push(v); } }); }
        if (prev.T === undefined) break;
        var p = ['T']; while (p[0] !== 'S') p.unshift(prev[p[0]]);
        var b = 1e9; for (var i = 0; i + 1 < p.length; i++) b = Math.min(b, res(p[i], p[i + 1]));
        for (i = 0; i + 1 < p.length; i++) { var x = p[i], y = p[i + 1]; if ((cap[x + y] || 0) - (flow[x + y] || 0) >= b) flow[x + y] = (flow[x + y] || 0) + b; else flow[y + x] = (flow[y + x] || 0) - b; }
        tot += b;
        c.step('Augmenting path ' + p.join(' → ') + ', push ' + b, 'BFS finds the <b>shortest</b> path with spare capacity. The <b>bottleneck</b> (smallest residual on the path) is ' + b + ', so push exactly that much. Total flow is now <b>' + tot + '</b>.', { tint: { S: 'sage', T: 'sage' }, tree: p.slice(1).map(function (z, k) { return [p[k], z]; }), note: ['total flow: ' + tot].concat(fl()) });
      }
      c.step('No more augmenting path: max flow = ' + tot, 'When BFS cannot reach T through residual edges, the flow is maximum. By the <b>max-flow min-cut theorem</b> it equals the capacity of the cheapest set of edges whose removal disconnects S from T (here the two edges into T: 2 + 3 = 5). Edmonds-Karp runs in O(V·E²); bipartite matching and project selection reduce to this.', { tint: { S: 'sage', T: 'sage' }, note: ['max flow = ' + tot].concat(fl()) });
    }
  });

  /* 11.6 LCA */
  var LCN = { n1: [4, 1], n2: [2, 3.4], n3: [6, 3.4], n4: [1, 6.2], n5: [3.2, 6.2], n6: [5, 6.2], n7: [7, 6.2] }, LCE = [['n1', 'n2'], ['n1', 'n3'], ['n2', 'n4'], ['n2', 'n5'], ['n3', 'n6'], ['n3', 'n7']];
  V.graph('dsalab', '11.6', {
    title: 'Lowest common ancestor (LCA)', sub: 'The deepest node that has both p and q below it. Recursion returns a node when it finds p or q.', nodes: LCN, edges: LCE, text: { n1: '1', n2: '2', n3: '3', n4: '4', n5: '5', n6: '6', n7: '7' }, noteTitle: 'LCA(5, 7)', nw: .9,
    legend: [['p / q', 'gold'], ['visiting', 'terra'], ['LCA', 'sage']],
    run: function (c) {
      var kids = { n1: ['n2', 'n3'], n2: ['n4', 'n5'], n3: ['n6', 'n7'], n4: [], n5: [], n6: [], n7: [] }, P = 'n5', Q = 'n7', seen = [];
      c.step('Find the LCA of 5 and 7', 'Recursive rule for a node: if it is p or q, return it. Otherwise look in the left and right subtrees. If <b>both</b> sides return something, this node is the LCA; if only one does, pass that result up.', { tint: { n5: 'gold', n7: 'gold' }, note: ['p = 5, q = 7'] });
      function go(u) {
        seen.push(u);
        var t = { n5: 'gold', n7: 'gold' }; seen.forEach(function (x) { if (!t[x]) t[x] = 'cream'; });
        if (u === P || u === Q) { c.step('Reach ' + LCN[u] && ('node ' + u.slice(1)) + ': found one', 'This node is ' + (u === P ? 'p' : 'q') + ', so return it immediately (no need to look below it).', { tint: t, cur: u, note: ['returns ' + u.slice(1)] }); return u; }
        var r = kids[u].map(go).filter(Boolean);
        if (r.length === 2) { c.step('Node ' + u.slice(1) + ': both sides returned', 'Left subtree found <b>' + r[0].slice(1) + '</b> and right subtree found <b>' + r[1].slice(1) + '</b>, so p and q are on different sides: this node is the <b>LCA</b>.', { tint: { n5: 'gold', n7: 'gold', n1: 'sage' }, cur: u, note: ['LCA = ' + u.slice(1)], k: 'Both subtrees non-null means this node is where the paths split.' }); return u; }
        c.step('Node ' + u.slice(1) + ': ' + (r.length ? 'one side returned ' + r[0].slice(1) : 'nothing found below'), r.length ? 'Only one subtree contained p or q, so pass that result upward.' : 'Neither p nor q is below this node: return null.', { tint: t, cur: u, note: ['returns ' + (r[0] ? r[0].slice(1) : 'null')] });
        return r[0] || null;
      }
      var ans = go('n1');
      c.step('LCA(5, 7) = ' + ans.slice(1), 'The paths from 5 and 7 up to the root first meet at node 1. O(n) time, O(h) stack for a general tree. In a <b>BST</b> it is faster: walk down from the root, going left if both keys are smaller and right if both are larger; the first split point is the LCA (O(h)). Binary lifting answers many queries in O(log n) each.', { tint: { n5: 'gold', n7: 'gold', n1: 'sage' }, note: ['LCA = 1'] });
    }
  });

  /* 16.9 Huffman coding */
  var HN = { rt: [3, .4], f: [1.2, 2.1], m55: [5, 2.1], m25: [3.6, 3.8], m30: [6.4, 3.8], c: [2.6, 5.5], d: [4.6, 5.5], m14: [5.8, 5.5], e: [7.6, 5.5], a: [5, 7.2], b: [6.6, 7.2] };
  var HE = [['rt', 'f'], ['rt', 'm55'], ['m55', 'm25'], ['m55', 'm30'], ['m25', 'c'], ['m25', 'd'], ['m30', 'm14'], ['m30', 'e'], ['m14', 'a'], ['m14', 'b']];
  var HT = { rt: '100', f: 'f:45', m55: '55', m25: '25', m30: '30', c: 'c:12', d: 'd:13', m14: '14', e: 'e:16', a: 'a:5', b: 'b:9' };
  V.graph('dsalab', '16.9', {
    title: 'Huffman coding: shorter codes for common symbols', sub: 'Repeatedly merge the two least frequent nodes. Frequent symbols end up near the root.', nodes: HN, edges: [], text: HT, noteTitle: 'HUFFMAN', nw: 1,
    legend: [['merged node', 'terra'], ['leaf symbol', 'gold']],
    run: function (c) {
      var leaves = ['a', 'b', 'c', 'd', 'e', 'f'], inner = ['m14', 'm25', 'm30', 'm55', 'rt'];
      var shown = leaves.slice(), edges = [];
      function hideRest() { return Object.keys(HN).filter(function (k) { return shown.indexOf(k) < 0; }); }
      function T() { var t = {}; shown.forEach(function (k) { t[k] = leaves.indexOf(k) >= 0 ? 'gold' : 'sage'; }); return t; }
      c.step('Six symbols with frequencies', 'Fixed-length codes spend 3 bits on each of the 6 symbols. Huffman gives <b>frequent symbols short codes</b> and rare ones long codes, with no code being the prefix of another, so decoding is unambiguous.', { hide: hideRest(), tint: T(), note: ['a5 b9 c12 d13 e16 f45'] });
      [[['a', 'b'], 'm14', 'merge a:5 + b:9 = 14'], [['c', 'd'], 'm25', 'merge c:12 + d:13 = 25'], [['m14', 'e'], 'm30', 'merge 14 + e:16 = 30'], [['m25', 'm30'], 'm55', 'merge 25 + 30 = 55'], [['f', 'm55'], 'rt', 'merge f:45 + 55 = 100']].forEach(function (m, i) {
        shown.push(m[1]); m[0].forEach(function (k) { edges.push([m[1], k]); });
        var t = T(); t[m[1]] = 'terra';
        c.step('Merge #' + (i + 1) + ': ' + m[2], 'Take the <b>two smallest</b> frequencies (a min-heap makes this O(log n)), join them under a new node whose weight is their sum, and put that node back in the pool.', { hide: hideRest(), edges: edges.slice(), tint: t, cur: m[1], note: ['merges done: ' + (i + 1) + ' / 5'] });
      });
      c.step('Read codes off the edges', 'Label left edges 0 and right edges 1. Codes: <b>f = 0</b>, c = 100, d = 101, a = 1100, b = 1101, e = 111. The most frequent symbol uses 1 bit, rare ones use 4: 224 bits total instead of 300 for the same data.', { edges: HE, bd: { f: '0', c: '100', d: '101', a: '1100', b: '1101', e: '111' }, tint: T(), note: ['f=0  c=100  d=101', 'a=1100  b=1101  e=111'] });
      c.step('Why it is optimal', 'A greedy exchange argument shows the two rarest symbols can always be siblings at the deepest level, and merging them leaves a smaller problem of the same kind. Used in ZIP/gzip (DEFLATE), JPEG and MP3. Build the tree in O(n log n); decoding walks the tree bit by bit.', { edges: HE, tint: T(), note: ['optimal prefix code', 'O(n log n) build'] });
    }
  });
})();
