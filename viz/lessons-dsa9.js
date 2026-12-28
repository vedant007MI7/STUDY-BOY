/* DSA LAB batch: balanced trees, heaps, tries, advanced graphs */
(function () {
  var V = window.ARCVIZ; if (!V || !V.h) return;
  var H = V.h, D = 'dsalab';
  function rng(a, b) { var r = []; for (var i = a; i <= b; i++) r.push(i); return r; }
  function cells(r, c0, c1) { var o = []; for (var i = c0; i <= c1; i++) o.push([r, i]); return o; }
  function chars(s) { return s.split(''); }

  H.tree(D, '12.2', 'BST iterator and two-sum', 'A stack of left spines yields values in sorted order, one at a time.', [8, 4, 12, 2, 6, 10, 14], function (s) {
    s('Iterator setup', 'Push the left spine: 8, 4, 2. next() pops the top.', { q: ['n0', 'n1', 'n3'], note: ['stack: 8 4 2'] });
    s('next() → 2', 'Pop 2. It has no right child.', { cur: 'n3', q: ['n0', 'n1'], note: ['stack: 8 4'] });
    s('next() → 4', 'Pop 4, then push the left spine of its right child (6).', { cur: 'n1', q: ['n0', 'n4'], vis: ['n3'], note: ['stack: 8 6'] });
    s('Cost', 'Each node is pushed and popped once: <b>O(1) amortised</b> per next(), O(h) memory instead of copying the whole tree.', { q: ['n0', 'n4'], vis: ['n3', 'n1'], note: ['O(h) space'] });
    s('Two sum = 18', 'Run one iterator forwards (smallest) and one backwards (largest): 2 + 14 = 16 < 18.', { cur: ['n3', 'n6'], note: ['2 + 14 = 16'] });
    s('Advance the small one', '4 + 14 = <b>18</b>. Found. If the sum were too big, we would move the large iterator down instead.', { cur: ['n1', 'n6'], note: ['4 + 14 = 18'], k: 'A BST is a sorted array you can walk from both ends.' });
  }, { nt: 'ITERATOR' });

  (function () {
    var N = { P0: [0, -2.2], P1: [-1.8, -.4], P2: [1.8, -.4], P4: [-.8, 1.4], P6: [2.8, 1.4] };
    var E = [['P0', 'P1'], ['P0', 'P2'], ['P1', 'P4'], ['P2', 'P6']];
    H.graph(D, '12.4', 'Red-black tree insertion', 'Colours plus two repair moves keep the height within 2·log n.', N, E, function (s) {
      var R = 'terra', B = 'sky';
      function ed(list) { return list; }
      s('The rules', 'Root is black, a red node has black children, and every path to a null has the same number of black nodes. Here red = orange, black = blue.', { hide: ['P1', 'P2', 'P4', 'P6'], edges: [], tint: { P0: B }, txt: { P0: '10' }, note: ['new nodes are red'] });
      s('Insert 20', 'It goes right of 10 as a red node. No rule is broken.', { hide: ['P1', 'P4', 'P6'], edges: ed([['P0', 'P2']]), tint: { P0: B, P2: R }, txt: { P0: '10', P2: '20' }, note: ['ok'] });
      s('Insert 30: red-red', '30 under red 20, and the uncle is null (black). Recolouring is not enough.', { hide: ['P1', 'P4'], edges: ed([['P0', 'P2'], ['P2', 'P6']]), tint: { P0: B, P2: R, P6: R }, txt: { P0: '10', P2: '20', P6: '30' }, note: ['violation'] });
      s('Rotate left and recolour', '20 moves up and turns black; 10 and 30 become its red children.', { hide: ['P4', 'P6'], edges: ed([['P0', 'P1'], ['P0', 'P2']]), tint: { P0: B, P1: R, P2: R }, txt: { P0: '20', P1: '10', P2: '30' }, note: ['rotation fixed it'] });
      s('Insert 15: red uncle', '15 goes under red 10. The uncle 30 is also red.', { hide: ['P6'], edges: ed([['P0', 'P1'], ['P0', 'P2'], ['P1', 'P4']]), tint: { P0: B, P1: R, P2: R, P4: R }, txt: { P0: '20', P1: '10', P2: '30', P4: '15' }, note: ['uncle is red'] });
      s('Recolour', 'Parent and uncle turn black, grandparent turns red. The root must be black, so 20 stays black.', { hide: ['P6'], edges: ed([['P0', 'P1'], ['P0', 'P2'], ['P1', 'P4']]), tint: { P0: B, P1: B, P2: B, P4: R }, txt: { P0: '20', P1: '10', P2: '30', P4: '15' }, note: ['only colours changed'] });
      s('Why use it', 'At most 2 rotations per insert, so it is cheaper to update than AVL, which is slightly more balanced. Used in <code>std::map</code>, Java TreeMap and the Linux scheduler.', { hide: ['P6'], edges: ed([['P0', 'P1'], ['P0', 'P2'], ['P1', 'P4']]), tint: { P0: B, P1: B, P2: B, P4: R }, txt: { P0: '20', P1: '10', P2: '30', P4: '15' }, note: ['O(log n) always'], k: 'Red uncle: recolour. Black uncle: rotate.' });
    }, { text: { P0: '10', P1: '', P2: '', P4: '', P6: '' }, nt: 'RED-BLACK', legend: [['red node', 'terra'], ['black node', 'sky']] });
  })();

  H.map(D, '12.5', 'Splay tree, treap and scapegoat', 'Three other ways to keep a BST healthy.', 'chain', [
    ['box:Splay', 'Splay: move what you use to the root', 'Every access rotates the node up (zig, zig-zig, zig-zag). No balance data; <b>amortised</b> O(log n), and hot keys become cheap.', ''],
    ['chip:Zig-zig', 'Why pairs of rotations', 'Rotating the grandparent first roughly halves the depth of the whole access path.', 'access 1'],
    ['cube:Treap', 'Treap: key order + random priority', 'A BST by key and a heap by a random priority. Randomness gives expected O(log n) height; split and merge are very simple.', 'randomise'],
    ['server:Scapegoat', 'Scapegoat: rebuild when too deep', 'Store no colours. If an insert goes too deep, find the unbalanced ancestor and rebuild its subtree perfectly in O(size).', 'rebuild'],
    ['laptop:Choose', 'When to use which', 'Caches and ropes: splay. Contest code with split/merge: treap. Lowest memory per node: scapegoat.', '']
  ], 'Balance can be enforced, random, amortised or repaired by rebuilding.');

  H.tbl(D, '12.7', 'LSM tree: fast writes to disk', 'Buffer writes in memory, flush sorted files, merge them later.', 4, 5, function (t) {
    function row(r, label, vals) { t.set(r, 0, label); for (var i = 0; i < 4; i++) t.set(r, i + 1, vals[i] || ''); }
    row(0, 'mem', []); row(1, 'L0 new', []); row(2, 'L0 old', []); row(3, 'L1', []);
    t.step('Writes go to memory', 'A sorted <b>memtable</b> takes writes; a write-ahead log on disk makes them durable.', { note: ['sequential I/O only'] });
    row(0, 'mem', ['a=1', 'c=3', 'e=5']); t.step('put a, c, e', 'The memtable fills up.', { cur: cells(0, 1, 3), note: ['memtable full'] });
    row(2, 'L0 old', ['a=1', 'c=3', 'e=5']); row(0, 'mem', []); t.step('Flush to an SSTable', 'The sorted contents are written once as an immutable file.', { cur: cells(2, 1, 3), note: ['never modified'] });
    row(1, 'L0 new', ['a=9', 'b=2', 'c=✝']); t.step('More writes and a delete', 'a is updated, b added, c deleted with a <b>tombstone</b>. Flushed as a newer file.', { cur: cells(1, 1, 3), note: ['✝ = tombstone'] });
    t.step('Read a', 'Check memtable, then files from newest to oldest; stop at the first hit: <b>a = 9</b>. Bloom filters skip files that cannot contain the key.', { cur: [[1, 1]], used: [[2, 1]], note: ['newest wins'] });
    row(3, 'L1', ['a=9', 'b=2', 'e=5']); row(1, 'L0 new', []); row(2, 'L0 old', []); t.step('Compaction', 'Merge the files (like merge sort): keep the newest value, drop overwritten entries and tombstoned keys.', { cur: cells(3, 1, 3), note: ['space reclaimed'] });
    t.step('Trade-off', 'Great write throughput (Cassandra, RocksDB, LevelDB). Costs: <b>read</b> and <b>write amplification</b>, tuned by the compaction strategy. B-trees favour reads.', { used: cells(3, 1, 3), note: ['LSM vs B-tree'], k: 'Never update in place; merge in the background.' });
  }, { nt: 'LSM' });

  H.tbl(D, '12.8', 'Skip list: express lanes over a linked list', 'Random levels give O(log n) search without rotations.', 4, 9, function (t) {
    var base = [3, 6, 7, 9, 12, 19, 21, 25], L1 = [1, 3, 5, 7], L2 = [3, 7];
    t.set(0, 0, 'L2'); t.set(1, 0, 'L1'); t.set(2, 0, 'L0');
    base.forEach(function (v, i) { t.set(2, i + 1, v); if (L1.indexOf(i) >= 0) t.set(1, i + 1, v); if (L2.indexOf(i) >= 0) t.set(0, i + 1, v); });
    t.step('Levels of shortcuts', 'L0 holds everything. Each higher level keeps about half of the one below, chosen by coin flips.', { note: ['sorted'] });
    t.step('Search 19: start at the top', '9 ≤ 19, move to it.', { cur: [[0, 4]], note: ['on L2'] });
    t.step('Next on L2 is 25', '25 > 19, so <b>drop down</b> a level.', { cur: [[1, 4]], alt: [[0, 8]], used: [[0, 4]], note: ['down to L1'] });
    t.step('On L1: move to 19', 'Found, after very few hops.', { cur: [[1, 6]], used: [[0, 4], [1, 4]], note: ['found 19'] });
    t.step('Insert', 'Search for the position, splice into L0, then flip coins to decide how many levels it also joins. Only local pointers change.', { cur: [[2, 6]], note: ['no rebalancing'] });
    t.step('Complexity', 'Expected <b>O(log n)</b> search, insert and delete. Easy to make concurrent; Redis sorted sets and LevelDB memtables use it.', { used: cells(2, 1, 8), note: ['expected O(log n)'], k: 'Randomness replaces balancing code.' });
  }, { nt: 'SKIP LIST' });

  /* ---------- heaps ---------- */
  H.arr(D, '13.2', 'Top-K with a min-heap of size K', 'Keep the K largest seen so far; the smallest of them is at the top.', [5, 1, 9, 3, 14, 7], function (c, s) {
    var heap = [], k = 3;
    function show() { return 'heap: [' + heap.map(function (i) { return c.a[i].v; }).join(', ') + ']'; }
    s('Find the 3 largest', 'Sorting everything costs O(n log n). A heap of size k costs O(n log k).', { note: [show()] });
    for (var i = 0; i < c.n; i++) {
      var msg;
      if (heap.length < k) { heap.push(i); msg = 'Heap not full: add it.'; }
      else if (c.a[i].v > c.a[heap[0]].v) { msg = 'Bigger than the smallest kept (' + c.a[heap[0]].v + '): replace it.'; heap[0] = i; }
      else msg = 'Not bigger than ' + c.a[heap[0]].v + ': ignore.';
      heap.sort(function (a, b) { return c.a[a].v - c.a[b].v; });
      s('See ' + c.a[i].v, msg, { hi: [i], found: heap.slice(), note: [show()] });
    }
    s('Top 3: 14, 9, 7', 'Memory is O(k), so it works on endless streams. <b>K closest points</b> uses a max-heap of size k keyed by squared distance; quickselect gives O(n) average when all data is in memory.', { found: heap.slice(), note: [show()], k: 'For the largest K, use a min-heap.' });
  }, { nt: 'TOP-K' });

  H.tbl(D, '13.3', 'Merge K sorted lists', 'A heap holds one head per list.', 4, 10, function (t) {
    var L = [[1, 4, 7], [2, 5, 8], [3, 6, 9]], at = [0, 0, 0];
    L.forEach(function (l, i) { t.set(i, 0, 'L' + (i + 1)); t.row(i, l, 1); }); t.set(3, 0, 'out');
    t.step('Three sorted lists', 'Concatenating and sorting costs O(N log N). The lists are already sorted, so use that.', { used: [[0, 1], [1, 1], [2, 1]], note: ['heap: 1 2 3'] });
    for (var k = 0; k < 9; k++) {
      var best = -1; for (var q = 0; q < 3; q++) if (at[q] < 3 && (best < 0 || L[q][at[q]] < L[best][at[best]])) best = q;
      var v = L[best][at[best]]; t.set(3, k + 1, v); at[best]++;
      var heads = [0, 1, 2].filter(function (q) { return at[q] < 3; });
      t.step('Pop ' + v, 'Output the heap top, then push the next node from list ' + (best + 1) + (at[best] < 3 ? ' (' + L[best][at[best]] + ').' : ' (it is empty).'), { cur: [[3, k + 1], [best, at[best]]], used: heads.map(function (q) { return [q, at[q] + 1]; }), note: ['heap: ' + heads.map(function (q) { return L[q][at[q]]; }).sort().join(' ')] });
    }
    t.step('O(N log K)', 'N items, a heap of K entries. Merging lists pairwise (divide and conquer) achieves the same bound.', { cur: cells(3, 1, 9), note: ['N = 9, K = 3'], k: 'The next output is always one of the K heads.' });
  }, { nt: 'K-WAY MERGE' });

  H.tbl(D, '13.4', 'Running median with two heaps', 'A max-heap holds the lower half, a min-heap the upper half.', 4, 6, function (t) {
    var st = [5, 15, 1, 3, 8], lo = [], hi = [];
    t.set(0, 0, 'in'); t.row(0, st, 1); t.set(1, 0, 'low'); t.set(2, 0, 'high'); t.set(3, 0, 'median');
    t.step('Balance two halves', 'Keep sizes equal, or low one larger. The median is at the tops.', { note: ['low: max-heap', 'high: min-heap'] });
    st.forEach(function (x, i) {
      if (!lo.length || x <= lo[0]) lo.push(x); else hi.push(x);
      lo.sort(function (a, b) { return b - a; }); hi.sort(function (a, b) { return a - b; });
      var moved = '';
      if (lo.length > hi.length + 1) { moved = ' Rebalance: move ' + lo[0] + ' to high.'; hi.unshift(lo.shift()); hi.sort(function (a, b) { return a - b; }); }
      else if (hi.length > lo.length) { moved = ' Rebalance: move ' + hi[0] + ' to low.'; lo.unshift(hi.shift()); lo.sort(function (a, b) { return b - a; }); }
      var med = lo.length > hi.length ? lo[0] : (lo[0] + hi[0]) / 2;
      t.set(1, i + 1, lo.join(' ')); t.set(2, i + 1, hi.join(' ') || '-'); t.set(3, i + 1, med);
      t.step('Add ' + x + ' → median ' + med, 'Put it in the half it belongs to.' + moved, { cur: [[0, i + 1], [3, i + 1]], used: [[1, i + 1], [2, i + 1]], note: ['median = ' + med] });
    });
    t.step('Cost', '<b>O(log n)</b> per number, O(1) to read the median. For a sliding window, add lazy deletion.', { cur: cells(3, 1, 5), note: ['O(log n) insert'], k: 'The middle of the data is where the two heaps meet.' });
  }, { nt: 'MEDIAN' });

  H.tbl(D, '13.5', 'Task scheduler with a cooldown', 'Always run the most frequent available task.', 3, 9, function (t) {
    var cnt = { A: 3, B: 3 }, ready = { A: 1, B: 1 }, n = 2, slots = [];
    t.set(0, 0, 'time'); t.row(0, rng(1, 8), 1); t.set(1, 0, 'run'); t.set(2, 0, 'left');
    t.step('Tasks A×3, B×3, cooldown 2', 'The same task needs at least 2 other slots between runs.', { note: ['max-heap by count'] });
    for (var time = 1; time <= 8; time++) {
      var avail = Object.keys(cnt).filter(function (k) { return cnt[k] > 0 && ready[k] <= time; }).sort(function (a, b) { return cnt[b] - cnt[a]; });
      var x = avail[0]; if (x) { cnt[x]--; ready[x] = time + n + 1; }
      slots.push(x || '_'); t.set(1, time, x || 'idle'); t.set(2, time, cnt.A + cnt.B);
      t.step('Time ' + time + ': ' + (x || 'idle'), x ? 'Run ' + x + ' (most remaining among the ready ones). It is blocked until time ' + ready[x] + '.' : 'Every remaining task is cooling down: the CPU idles.', { cur: [[1, time]], note: ['schedule: ' + slots.join(' ')] });
    }
    t.step('Length 8', 'Formula: max(tasks, (maxCount−1)·(n+1) + number of tasks with maxCount) = max(6, 2·3+2) = 8. <b>Reorganize string</b> is the same greedy with n = 1.', { note: ['answer 8'], k: 'Spend the biggest pile first.' });
  }, { nt: 'SCHEDULER' });

  H.arr(D, '13.6', 'Heap with lazy deletion', 'Do not remove expired items at once; discard them when they reach the top.', [4, 2, 3, 1, 5, 2], function (c, s) {
    var heap = [], k = 3, out = [];
    s('Window maximum with a max-heap', 'A heap cannot delete from the middle cheaply, so we store (value, index) and clean up lazily.', { note: ['k = 3'] });
    for (var i = 0; i < c.n; i++) {
      heap.push(i); heap.sort(function (a, b) { return c.a[b].v - c.a[a].v; });
      var drop = []; while (heap[0] <= i - k) drop.push(c.a[heap.shift()].v);
      if (i >= k - 1) out.push(c.a[heap[0]].v);
      s('Push ' + c.a[i].v, (drop.length ? 'The top was outside the window: discard <b>' + drop.join(', ') + '</b> now. ' : 'The top is still inside the window. ') + (i >= k - 1 ? 'Max = ' + c.a[heap[0]].v + '.' : ''), { hi: [i], found: i >= k - 1 ? [heap[0]] : [], dim: rng(0, i - k), note: ['heap: ' + heap.map(function (j) { return c.a[j].v; }).join(' '), 'max: ' + out.join(' ')] });
    }
    s('Amortised O(log n)', 'Each item is pushed and popped at most once. Lazy deletion also powers Dijkstra (stale entries) and the sliding-window median.', { note: ['max: ' + out.join(' ')], k: 'Clean up only when the stale item gets in your way.' });
  }, { nt: 'LAZY HEAP' });

  H.map(D, '13.7', 'Binomial, Fibonacci and pairing heaps', 'Heaps that can also merge quickly.', 'chain', [
    ['disc:B0', 'Binomial tree B0', 'A single node.'],
    ['disc:B1', 'B1 = two B0', 'Link two trees of the same order: the larger root becomes a child.', 'link'],
    ['disc:B2', 'B2 = two B1', 'A tree of order k has exactly 2ᵏ nodes. A binomial heap is a list of such trees, like the bits of n.', 'link'],
    ['box:Merge', 'Merging is binary addition', 'Two trees of order k carry into one of order k+1: <b>O(log n)</b> meld.', 'carry'],
    ['cloud:Fibonacci', 'Fibonacci heap: be lazy', 'Insert, meld and decrease-key are O(1) amortised; extract-min O(log n) does the tidying. Great in theory for Dijkstra.', 'lazy'],
    ['cube:Pairing', 'Pairing heap: simple and fast', 'A multiway tree; extract-min pairs children left to right, then merges back. Usually beats Fibonacci heaps in practice.', 'practical']
  ], 'Choose them only when meld or decrease-key dominates.');

  H.map(D, '13.8', 'Leftist and d-ary heaps', 'Two variations on the binary heap.', 'vs', [
    ['box:Leftist', 'Leftist heap: a mergeable tree', 'Each node keeps the distance to the nearest null (npl). The <b>right spine is always the short one</b>.'],
    ['server:d-ary', 'd-ary heap: wider nodes', 'Children of i are d·i+1 … d·i+d, parent is (i−1)/d. The tree is shallower.'],
    ['chip:Merge', 'Merge down the right spine', 'Compare roots, recurse into the right child, then swap children if npl breaks the rule: <b>O(log n)</b>. Push and pop are just merges.'],
    ['db:Trade-off', 'Faster insert, slower pop', 'Push and decrease-key cost O(log_d n); pop costs O(d·log_d n). d = 4 is often fastest thanks to cache locality.']
  ], 'The binary heap is just one point in a family.');

  /* ---------- tries ---------- */
  (function () {
    var N = { r: [0, -2.4], c: [-1.6, -1.2], d: [1.8, -1.2], ca: [-1.6, 0], 'do': [1.8, 0], car: [-2.8, 1.2], cat: [-.4, 1.2], dog: [1.8, 1.2], cart: [-2.8, 2.4] };
    var E = [['r', 'c'], ['r', 'd'], ['c', 'ca'], ['d', 'do'], ['ca', 'car'], ['ca', 'cat'], ['do', 'dog'], ['car', 'cart']];
    H.graph(D, '14.2', 'Trie applications: autocomplete and wildcards', 'Words share prefixes, so a prefix query is just a walk.', N, E, function (s) {
      var ends = ['car', 'cat', 'dog', 'cart'];
      s('Dictionary in a trie', 'car, cart, cat, dog. Gold nodes end a word.', { q: ends, note: ['4 words'] });
      s('Autocomplete "ca"', 'Walk c → a: 2 steps, independent of dictionary size.', { cur: 'ca', tree: [['r', 'c'], ['c', 'ca']], q: ends, note: ['prefix: ca'] });
      s('Collect the subtree', 'DFS below "ca" lists <b>car, cart, cat</b>. Store a top-k list per node to answer instantly.', { cur: ['car', 'cat', 'cart'], vis: ['ca'], tree: [['ca', 'car'], ['ca', 'cat'], ['car', 'cart']], note: ['car cart cat'] });
      s('Wildcard "c.t"', 'A dot means "try every child". Here only "a" then "t" succeeds: <b>cat</b>.', { cur: 'cat', tree: [['r', 'c'], ['c', 'ca'], ['ca', 'cat']], q: ['car', 'dog', 'cart'], note: ['match: cat'] });
      s('Replace words with roots', 'Walking "carton" stops at the first word end, "car".', { cur: 'car', tree: [['r', 'c'], ['c', 'ca'], ['ca', 'car']], q: ends, note: ['carton → car'] });
      s('Cost', 'Insert and search are <b>O(length)</b>. Memory is the weak point: use maps for sparse children or compress chains (radix tree).', { q: ends, vis: ['r', 'c', 'd', 'ca', 'do'], note: ['O(L) per query'], k: 'Prefix questions → trie.' });
    }, { text: { r: '•', c: 'c', d: 'd', ca: 'a', 'do': 'o', car: 'r', cat: 't', dog: 'g', cart: 't' }, dir: true, nt: 'TRIE' });
  })();

  H.tbl(D, '14.3', 'Word search II: many words at once', 'One DFS over the board, guided by a trie of all the words.', 4, 4, function (t) {
    var B = ['oaan', 'etae', 'ihkr', 'iflv'], words = ['oath', 'pea', 'eat', 'rain'], pre = {}, found = [];
    words.forEach(function (w) { for (var i = 1; i <= w.length; i++) pre[w.slice(0, i)] = 1; });
    for (var r = 0; r < 4; r++) for (var c = 0; c < 4; c++) t.set(r, c, B[r][c]);
    t.step('Words: oath, pea, eat, rain', 'Searching each word separately repeats work. A trie tells us at once whether any word continues this way.', { note: ['prune with the trie'] });
    var used = {}, path = [], pruned = 0;
    function go(r, c, str) {
      if (r < 0 || c < 0 || r > 3 || c > 3 || used[r + ',' + c]) return;
      str += B[r][c];
      if (!pre[str]) { pruned++; return; }
      used[r + ',' + c] = 1; path.push([r, c]);
      if (words.indexOf(str) >= 0 && found.indexOf(str) < 0) { found.push(str); t.step('Found "' + str + '"', 'The path spells a word at a trie end node. Record it and keep exploring.', { cur: path.slice(), note: ['found: ' + found.join(', ')] }); }
      else if (str.length === 2) t.step('Prefix "' + str + '" is alive', 'The trie has words starting this way, so go deeper.', { used: path.slice(), note: ['found: ' + (found.join(', ') || '-')] });
      go(r - 1, c, str); go(r + 1, c, str); go(r, c - 1, str); go(r, c + 1, str);
      delete used[r + ',' + c]; path.pop();
    }
    for (var i = 0; i < 4; i++) for (var j = 0; j < 4; j++) go(i, j, '');
    t.step('Result: ' + found.join(', '), 'Remove found words from the trie to avoid repeats and prune harder. Without the trie this would be one full search per word.', { note: ['dead branches cut: ' + pruned], k: 'Share the prefix work across all words.' });
  }, { nt: 'TRIE + DFS' });

  H.tbl(D, '14.4', 'Maximum XOR of two numbers', 'For each number, walk a binary trie choosing the opposite bit.', 8, 7, function (t) {
    var a = [3, 10, 5, 25, 2, 8];
    function bits(x) { return ('0000' + x.toString(2)).slice(-5).split(''); }
    t.row(0, ['num', 'b4', 'b3', 'b2', 'b1', 'b0']); a.forEach(function (x, i) { t.set(i + 1, 0, x); t.row(i + 1, bits(x), 1); });
    t.step('Numbers as 5-bit paths', 'Each number is inserted into a trie from the high bit down.', { note: ['max XOR = ?'] });
    t.step('Query with 5 = 00101', 'We want the opposite bits: 1, 1, 0, 1, 0.', { cur: cells(3, 1, 5), note: ['want 11010'] });
    var path = '', cands = a.slice();
    var x = 5, res = 0;
    for (var b = 4; b >= 0; b--) {
      var want = 1 - ((x >> b) & 1), m = cands.filter(function (y) { return ((y >> b) & 1) === want; });
      var got = m.length > 0; if (got) { cands = m; res |= 1 << b; } else cands = cands.filter(function (y) { return ((y >> b) & 1) !== want; });
      t.step('Bit ' + b + ': want ' + want, got ? 'A branch exists, take it: this XOR bit is <b>1</b>.' : 'No such branch, follow the other one: this XOR bit is 0.', { cur: cands.map(function (y) { return [a.indexOf(y) + 1, 5 - b]; }), note: ['XOR so far: ' + res, 'candidates: ' + cands.join(' ')] });
    }
    t.step('Best partner of 5 is 25', '5 XOR 25 = <b>28</b>, the maximum over all pairs. Total <b>O(n · bits)</b> instead of O(n²).', { cur: [[3, 0], [4, 0]], note: ['answer 28'], k: 'Greedy from the highest bit.' });
  }, { nt: 'BINARY TRIE' });

  H.graph(D, '14.5', 'Radix tree and longest-prefix match', 'Routers pick the most specific route that matches an address.', { r: [0, -2.2], a: [-1.8, -.5], b: [1.8, -.5], c: [-2.6, 1.2], d: [-.6, 1.2] }, [['r', 'a'], ['r', 'b'], ['a', 'c'], ['a', 'd']], function (s) {
    s('A compressed trie of routes', 'Chains are merged into one edge. Routes: 10/8, 10.1/16, 10.2/16, 192.168/16 and a default.', { note: ['5 routes'] });
    s('Look up 10.1.2.3', 'Start at the root (default route).', { cur: 'r', note: ['best: default'] });
    s('Match 10.', 'A more specific route. Remember it and go deeper.', { cur: 'a', tree: [['r', 'a']], note: ['best: 10/8'] });
    s('Match .1', '10.1/16 also matches and is longer.', { cur: 'c', tree: [['r', 'a'], ['a', 'c']], note: ['best: 10.1/16'] });
    s('Longest prefix wins', 'No deeper child: use <b>10.1/16</b>. An address 10.9.x.x would fall back to 10/8, and 8.8.8.8 to the default.', { cur: 'c', alt: ['a', 'r'], tree: [['r', 'a'], ['a', 'c']], note: ['next hop of 10.1/16'] });
    s('Where else', 'Lookup is O(key length). Used in the Linux routing table (LC-trie), HTTP routers (URL paths) and memory page tables.', { vis: ['r', 'a', 'b', 'c', 'd'], note: ['bits, not strings'], k: 'Compression removes single-child chains.' });
  }, { text: { r: '*', a: '10.', b: '192.168', c: '10.1', d: '10.2' }, dir: true, nt: 'ROUTES', nw: 1.3 });

  H.graph(D, '14.6', 'Ternary search tree', 'Each node has three children: less, equal, greater.', { c: [0, -2.3], b: [-2.2, -.8], a: [0, -.8], u1: [-2.2, .7], t: [-.6, .7], u2: [1.6, .7], g: [-2.2, 2.2], p: [1.6, 2.2] }, [['c', 'b'], ['c', 'a'], ['b', 'u1'], ['a', 't'], ['a', 'u2'], ['u1', 'g'], ['u2', 'p']], function (s) {
    var hide = function (l) { return ['b', 'a', 'u1', 't', 'u2', 'g', 'p'].filter(function (x) { return l.indexOf(x) < 0; }); };
    s('Insert "cat"', 'A straight line of <b>equal</b> children: c, a, t.', { hide: hide(['a', 't']), cur: ['c', 'a', 't'], edges: [['c', 'a'], ['a', 't']], note: ['cat'] });
    s('Insert "bug"', 'b < c, so go <b>left</b>, then u and g as equal children.', { hide: hide(['a', 't', 'b', 'u1', 'g']), cur: ['b', 'u1', 'g'], edges: [['c', 'a'], ['a', 't'], ['c', 'b'], ['b', 'u1'], ['u1', 'g']], note: ['cat, bug'] });
    s('Insert "cup"', 'c matches. Next letter u > a, so go <b>right</b> of a, then p.', { cur: ['u2', 'p'], vis: ['c'], note: ['cat, bug, cup'] });
    s('Search "cup"', 'Compare, move left/right until equal, then advance to the next letter.', { cur: ['c', 'a', 'u2', 'p'], tree: [['c', 'a'], ['a', 'u2'], ['u2', 'p']], note: ['found'] });
    s('Trade-off', 'Uses far less memory than a 26-way trie and supports prefix and near-match queries; each step is a comparison, so it is a bit slower. Insert in random order to stay balanced.', { vis: ['c', 'b', 'a', 'u1', 't', 'u2', 'g', 'p'], note: ['3 pointers per node'], k: 'A trie whose children are organised as a BST.' });
  }, { text: { c: 'c', b: 'b', a: 'a', u1: 'u', t: 't', u2: 'u', g: 'g', p: 'p' }, dir: true, nt: 'TST', nw: .85 });

  /* ---------- graphs ---------- */
  H.tbl(D, '15.1', 'Representing a graph', 'Adjacency matrix or adjacency list?', 5, 9, function (t) {
    var names = ['A', 'B', 'C', 'D'], E = [[0, 1], [0, 2], [1, 2], [2, 3]];
    t.row(0, [''].concat(names)); names.forEach(function (n, i) { t.set(i + 1, 0, n); for (var j = 0; j < 4; j++) t.set(i + 1, j + 1, 0); });
    t.step('Graph: A–B, A–C, B–C, C–D', 'First representation: a V×V matrix of 0s and 1s.', { note: ['V = 4, E = 4'] });
    E.forEach(function (e) { t.set(e[0] + 1, e[1] + 1, 1); t.set(e[1] + 1, e[0] + 1, 1); t.step('Edge ' + names[e[0]] + '–' + names[e[1]], 'Undirected, so set both cells.', { cur: [[e[0] + 1, e[1] + 1], [e[1] + 1, e[0] + 1]] }); });
    ['B C', 'A C', 'A B D', 'C'].forEach(function (l, i) { t.set(i + 1, 6, names[i] + ':'); t.set(i + 1, 7, l); });
    t.step('Adjacency list', 'Each vertex keeps just its neighbours.', { cur: cells(1, 6, 7).concat(cells(2, 6, 7), cells(3, 6, 7), cells(4, 6, 7)), note: ['O(V + E) space'] });
    t.step('Which to use', 'Matrix: O(1) edge test, O(V²) memory, good for dense graphs and Floyd-Warshall. List: O(V+E), fast neighbour loops: the default. Edge list suits Kruskal and Bellman-Ford. Grids are implicit graphs.', { note: ['sparse → list'], k: 'Choose by the operation you do most.' });
  }, { nt: 'GRAPH FORMS' });

  (function () {
    var N = { s: [-3.2, 0], a: [-1.2, -1.6], b: [-1.2, 1.6], c: [1.2, 0], t: [3.2, 0] };
    var E = [['s', 'a', 1], ['s', 'b', 0], ['b', 'a', 0], ['a', 'c', 1], ['b', 'c', 1], ['c', 't', 0]];
    H.graph(D, '15.8', '0-1 BFS with a deque', 'Weight 0 edges jump to the front of the queue, weight 1 go to the back.', N, E, function (s) {
      var adj = {}; E.forEach(function (e) { (adj[e[0]] = adj[e[0]] || []).push([e[1], e[2]]); });
      var dist = { s: 0 }, dq = ['s'], done = [], tree = {};
      function bd() { var o = {}; for (var k in dist) o[k] = dist[k]; return o; }
      s('Edges weigh 0 or 1', 'Dijkstra works but costs a log factor. A deque is enough.', { bd: bd(), q: ['s'], note: ['deque: s'] });
      while (dq.length) {
        var u = dq.shift(); if (done.indexOf(u) >= 0) continue; done.push(u);
        var msg = [];
        (adj[u] || []).forEach(function (e) { var v = e[0], nd = dist[u] + e[1]; if (dist[v] == null || nd < dist[v]) { dist[v] = nd; tree[v] = u; if (e[1] === 0) { dq.unshift(v); msg.push(v.toUpperCase() + ' = ' + nd + ' (front)'); } else { dq.push(v); msg.push(v.toUpperCase() + ' = ' + nd + ' (back)'); } } });
        s('Pop ' + u.toUpperCase(), msg.join(', ') || 'Nothing improves.', { cur: u, vis: done.slice(0, -1), q: dq.slice(), bd: bd(), tree: Object.keys(tree).map(function (v) { return [tree[v], v]; }), note: ['deque: ' + dq.join(' ')] });
      }
      s('Shortest distance to T = ' + dist.t, '<b>O(V + E)</b>. <b>Bidirectional BFS</b> instead grows from both ends and stops when the frontiers meet: about b^(d/2) nodes instead of b^d.', { vis: done, bd: bd(), tree: [['s', 'b'], ['b', 'a'], ['a', 'c'], ['c', 't']], note: ['dist(T) = ' + dist.t], k: 'The deque stays sorted by distance.' });
    }, { dir: true, text: { s: 'S', a: 'A', b: 'B', c: 'C', t: 'T' }, nt: '0-1 BFS' });
  })();

  (function () {
    var N = { w: [-3.2, 0], e: [-1.6, -1.6], r: [.2, 0], t: [1.8, -1.6], f: [3.2, 0] };
    H.graph(D, '15.10', 'Alien dictionary: recover the letter order', 'Adjacent words give ordering rules; a topological sort puts them together.', N, [['t', 'f'], ['w', 'e'], ['r', 't'], ['e', 'r']], function (s) {
      var rules = [['t', 'f', '"wrt" < "wrf"'], ['w', 'e', '"wrf" < "er"'], ['r', 't', '"er" < "ett"'], ['e', 'r', '"ett" < "rftt"']], sofar = [];
      s('Sorted words', 'wrt, wrf, er, ett, rftt. Compare neighbours only.', { edges: [], note: ['unknown alphabet'] });
      rules.forEach(function (r) { sofar.push([r[0], r[1]]); s('Rule ' + r[0] + ' → ' + r[1], 'In ' + r[2] + ' the first differing letters are ' + r[0] + ' and ' + r[1] + '.', { edges: sofar.slice(), cur: [r[0], r[1]], note: [sofar.map(function (x) { return x[0] + '<' + x[1]; }).join('  ')] }); });
      var out = [];
      ['w', 'e', 'r', 't', 'f'].forEach(function (x) { out.push(x); s('Output "' + x + '"', 'It has no remaining incoming edges (in-degree 0). Remove its outgoing edges.', { edges: sofar, cur: x, vis: out.slice(0, -1), note: ['order: ' + out.join('')] }); });
      s('Order: wertf', 'Invalid if there is a cycle, or if a word comes before its own prefix ("abc" before "ab"). <b>O(total characters)</b>.', { edges: sofar, vis: out, note: ['wertf'], k: 'Ordering constraints are a DAG.' });
    }, { dir: true, text: { w: 'w', e: 'e', r: 'r', t: 't', f: 'f' }, nt: 'ORDER' });

    var M = { a: [-3.2, 0], b: [-1.4, -1.5], c: [-.2, 1.4], d: [1.6, -1.2], e: [3.2, .4] };
    var E = [['a', 'b', 2], ['a', 'c', 4], ['b', 'c', 1], ['b', 'd', 7], ['c', 'e', 5], ['c', 'd', 2], ['d', 'e', 1]];
    H.graph(D, '15.14', 'Shortest and longest paths in a DAG', 'Process vertices in topological order and relax each edge once.', M, E, function (s) {
      var order = ['a', 'b', 'c', 'd', 'e'];
      function run(long) {
        var dist = { a: 0 }, par = {};
        s((long ? 'Longest' : 'Shortest') + ' from A', long ? 'Same order, keep the maximum instead. This is the <b>critical path</b> of a project.' : 'Topological order: A B C D E. When we reach a vertex its distance is final.', { bd: { a: 0 }, note: ['order: a b c d e'] });
        order.forEach(function (u) {
          E.filter(function (e) { return e[0] === u; }).forEach(function (e) { var nd = dist[u] + e[2]; if (dist[e[1]] == null || (long ? nd > dist[e[1]] : nd < dist[e[1]])) { dist[e[1]] = nd; par[e[1]] = u; } });
          if (u === 'e') return;
          var bd = {}; for (var k in dist) bd[k] = dist[k];
          s('Relax edges of ' + u.toUpperCase(), 'Update each neighbour: dist[u] + weight ' + (long ? '>' : '<') + ' current value.', { cur: u, bd: bd, tree: Object.keys(par).map(function (v) { return [par[v], v]; }), note: [(long ? 'longest' : 'shortest')] });
        });
        var bd2 = {}; for (var k in dist) bd2[k] = dist[k];
        var path = ['e']; while (par[path[0]]) path.unshift(par[path[0]]);
        var tr = []; for (var i = 0; i + 1 < path.length; i++) tr.push([path[i], path[i + 1]]);
        s('To E: ' + dist.e, 'Path ' + path.join('-').toUpperCase() + '. <b>O(V+E)</b>, and negative weights are fine because there are no cycles.', { bd: bd2, tree: tr, vis: order, note: [path.join(' ').toUpperCase() + ' = ' + dist.e], k: 'In a DAG, order replaces the priority queue.' });
      }
      run(false); run(true);
    }, { dir: true, text: { a: 'A', b: 'B', c: 'C', d: 'D', e: 'E' }, nt: 'DAG PATHS' });
  })();

  H.tbl(D, '15.15', 'A* search on a grid', 'Expand the cell with the smallest f = g (cost so far) + h (estimate to goal).', 5, 6, function (t) {
    var W = { '0,2': 1, '1,2': 1, '2,2': 1, '3,2': 1, '3,4': 1 }, goal = [2, 5], start = [2, 0];
    for (var r = 0; r < 5; r++) for (var c = 0; c < 6; c++) t.set(r, c, W[r + ',' + c] ? '■' : '');
    t.set(2, 0, 'S'); t.set(2, 5, 'G');
    function h(r, c) { return Math.abs(r - goal[0]) + Math.abs(c - goal[1]); }
    t.step('Heuristic = Manhattan distance', 'It never overestimates on a 4-way grid, so A* still finds a shortest path.', { note: ['f = g + h'] });
    var open = [[start[0], start[1], 0]], g = { '2,0': 0 }, par = {}, closed = [], n = 0;
    while (open.length) {
      open.sort(function (a, b) { return (a[2] + h(a[0], a[1])) - (b[2] + h(b[0], b[1])) || h(a[0], a[1]) - h(b[0], b[1]); });
      var cur = open.shift(), r0 = cur[0], c0 = cur[1];
      if (closed.some(function (x) { return x[0] === r0 && x[1] === c0; })) continue;
      closed.push([r0, c0]);
      if (r0 === goal[0] && c0 === goal[1]) break;
      [[0, 1], [1, 0], [-1, 0], [0, -1]].forEach(function (d) { var a = r0 + d[0], b = c0 + d[1], k = a + ',' + b; if (a < 0 || b < 0 || a > 4 || b > 5 || W[k]) return; var ng = cur[2] + 1; if (g[k] == null || ng < g[k]) { g[k] = ng; par[k] = [r0, c0]; open.push([a, b, ng]); if (!(a === goal[0] && b === goal[1])) t.set(a, b, ng + h(a, b)); } });
      if (n++ % 2 === 0) t.step('Expand (' + r0 + ',' + c0 + '): g=' + cur[2] + ', h=' + h(r0, c0), 'It has the smallest f in the open set. Neighbours get their f values (shown in cells).', { cur: [[r0, c0]], used: closed.slice(0, -1), note: ['expanded: ' + closed.length] });
    }
    var path = [goal]; while (par[path[0][0] + ',' + path[0][1]]) path.unshift(par[path[0][0] + ',' + path[0][1]]);
    t.step('Path found: ' + (path.length - 1) + ' moves', 'With h = 0 this is Dijkstra and explores far more. A better (still admissible) heuristic means fewer expansions.', { used: path, note: ['cells expanded: ' + closed.length], k: 'Guide the search toward the goal without overestimating.' });
  }, { nt: 'A*' });

  (function () {
    var N = { a: [-3, 0], b: [-1, -1.6], c: [-1, 1.6], d: [1.2, -1.2], e: [3, .6] };
    var E = [['a', 'b', 4], ['a', 'c', 2], ['c', 'b', 1], ['b', 'd', 5], ['c', 'd', 8], ['d', 'e', 2], ['c', 'e', 10]];
    H.graph(D, '15.16', "SPFA and Dial's algorithm", 'Two alternatives to the priority queue.', N, E, function (s) {
      var dist = { a: 0 }, q = ['a'], par = {}, n = 0;
      function bd() { var o = {}; for (var k in dist) o[k] = dist[k]; return o; }
      function tr() { return Object.keys(par).map(function (v) { return [par[v], v]; }); }
      s('SPFA: queue-based Bellman-Ford', 'Only vertices whose distance changed can improve others, so queue just those.', { bd: bd(), q: q.slice(), note: ['queue: a'] });
      while (q.length && n++ < 9) {
        var u = q.shift(), up = [];
        E.filter(function (e) { return e[0] === u; }).forEach(function (e) { var nd = dist[u] + e[2]; if (dist[e[1]] == null || nd < dist[e[1]]) { dist[e[1]] = nd; par[e[1]] = u; up.push(e[1].toUpperCase() + '=' + nd); if (q.indexOf(e[1]) < 0) q.push(e[1]); } });
        s('Pop ' + u.toUpperCase(), up.length ? 'Improved ' + up.join(', ') + '; queue them again.' : 'No edge improves anything.', { cur: u, q: q.slice(), bd: bd(), tree: tr(), note: ['queue: ' + (q.join(' ') || 'empty')] });
      }
      s('Fast on average, O(VE) worst', 'It handles negative edges and detects negative cycles (a vertex queued V times). Adversarial inputs make it slow.', { bd: bd(), tree: tr(), note: ['worst O(VE)'] });
      s("Dial's algorithm", 'For small integer weights ≤ C, keep an array of <b>buckets</b> indexed by distance and scan them in order: O(E + V·C), no heap.', { bd: bd(), tree: tr(), vis: ['a', 'b', 'c', 'd', 'e'], note: ['bucket queue'], k: 'Exploit what you know about the weights.' });
    }, { dir: true, text: { a: 'A', b: 'B', c: 'C', d: 'D', e: 'E' }, nt: 'SPFA' });
  })();

  H.graph(D, '15.17', "Johnson's algorithm: all pairs, sparse graph", 'Reweight edges so none is negative, then run Dijkstra from every vertex.', { q: [-3.2, 0], a: [-1, -1.6], b: [1.6, -.6], c: [.2, 1.6] }, [['a', 'b', -2], ['b', 'c', 3], ['a', 'c', 4], ['q', 'a', 0], ['q', 'b', 0], ['q', 'c', 0]], function (s) {
    var real = [['a', 'b', -2], ['b', 'c', 3], ['a', 'c', 4]], all = real.concat([['q', 'a', 0], ['q', 'b', 0], ['q', 'c', 0]]);
    s('A negative edge', 'A→B = −2 breaks Dijkstra. Floyd-Warshall is O(V³), too slow for big sparse graphs.', { edges: real, hide: ['q'], note: ['A→B = −2'] });
    s('Add a super source q', 'q has a 0-weight edge to every vertex.', { edges: all, cur: 'q', note: ['new vertex q'] });
    s('Bellman-Ford from q', 'Potentials h: h(A)=0, h(B)=−2, h(C)=0 (via q or A).', { edges: all, bd: { a: 'h=0', b: 'h=−2', c: 'h=0' }, tree: [['q', 'a'], ['a', 'b'], ['q', 'c']], note: ['run once: O(VE)'] });
    s('Reweight', "w'(u,v) = w + h(u) − h(v): A→B = 0, B→C = 1, A→C = 4. All are now <b>≥ 0</b>, and shortest paths are unchanged.", { edges: [['a', 'b', -2], ['b', 'c', 3], ['a', 'c', 4]], hide: ['q'], bd: { a: 'A→B 0', b: 'B→C 1', c: 'A→C 4' }, note: ['non-negative'] });
    s('Dijkstra from every vertex', "Then convert back: d(u,v) = d'(u,v) − h(u) + h(v). From A: B = −2, C = 1.", { edges: real, hide: ['q'], cur: 'a', tree: [['a', 'b'], ['b', 'c']], bd: { a: 0, b: -2, c: 1 }, note: ['d(A,C) = 1'] });
    s('Cost', '<b>O(VE + V·E log V)</b>: beats O(V³) on sparse graphs. A negative cycle is reported by the Bellman-Ford step.', { edges: real, hide: ['q'], vis: ['a', 'b', 'c'], note: ['sparse winner'], k: 'Potentials shift every path by the same amount.' });
  }, { dir: true, text: { q: 'q', a: 'A', b: 'B', c: 'C' }, nt: 'JOHNSON' });

  H.graph(D, '15.18', "Yen's K shortest paths", 'Each new path branches off an earlier one at some node.', { C: [-3.3, 0], D: [-1.3, -1.7], E: [-1.3, 1.1], F: [1.1, -.6], G: [1.1, 2], H: [3.3, .2] }, [['C', 'D', 3], ['C', 'E', 2], ['D', 'F', 4], ['E', 'D', 1], ['E', 'F', 2], ['E', 'G', 3], ['F', 'G', 2], ['F', 'H', 1], ['G', 'H', 2]], function (s) {
    var p1 = [['C', 'E'], ['E', 'F'], ['F', 'H']], p2 = [['C', 'E'], ['E', 'G'], ['G', 'H']], p3 = [['C', 'D'], ['D', 'F'], ['F', 'H']];
    s('Want the 3 shortest C → H', 'First run Dijkstra.', { cur: ['C', 'H'], note: ['K = 3'] });
    s('A1 = C-E-F-H (5)', 'The shortest path.', { tree: p1, vis: ['C', 'E', 'F', 'H'], note: ['A1 = 5'] });
    s('Spur from C', 'Ban the edge C→E (used by A1) and search again: C-D-F-H costs 8. Keep it as a candidate.', { cur: 'C', tree: p3, note: ['candidate: 8'] });
    s('Spur from E', 'Keep root C-E, ban E→F: C-E-G-H costs 7.', { cur: 'E', tree: p2, note: ['candidates: 7, 8'] });
    s('Spur from F, choose A2', 'Root C-E-F, ban F→H: C-E-F-G-H = 8. The cheapest candidate is <b>7</b>.', { tree: p2, vis: ['C', 'E', 'G', 'H'], note: ['A2 = 7', 'candidates: 8, 8'] });
    s('Choose A3', 'Spurs from A2 add nothing cheaper, so A3 is a cost-8 path: C-D-F-H.', { tree: p3, vis: ['C', 'D', 'F', 'H'], note: ['A3 = 8'] });
    s('Cost', '<b>O(K·V·(E + V log V))</b> for loopless paths. Used when you need alternative routes.', { tree: p1, note: ['5, 7, 8'], k: 'Deviate from known paths, keep the best deviation.' });
  }, { dir: true, nt: "YEN" });

  (function () {
    var N = { a: [-3, -1.2], b: [-1.2, -1.6], c: [-2, 1.2], d: [.8, -.6], e: [2.8, -1.4], f: [2.2, 1.4] };
    var E = [['a', 'b', 1], ['a', 'c', 3], ['b', 'c', 4], ['b', 'd', 6], ['c', 'd', 5], ['d', 'e', 2], ['d', 'f', 7], ['e', 'f', 4]];
    H.graph(D, '15.20', "Borůvka's MST algorithm", 'Every component grabs its cheapest outgoing edge, all at once.', N, E, function (s) {
      var par = {}; 'abcdef'.split('').forEach(function (x) { par[x] = x; });
      function f(x) { while (par[x] !== x) x = par[x]; return x; }
      var mst = [], total = 0, round = 0;
      s('Each vertex is its own component', 'Six components.', { note: ['components: 6'] });
      while (true) {
        var best = {};
        E.forEach(function (e) { var x = f(e[0]), y = f(e[1]); if (x === y) return; [x, y].forEach(function (k) { if (!best[k] || e[2] < best[k][2]) best[k] = e; }); });
        var picks = Object.keys(best).map(function (k) { return best[k]; }); if (!picks.length) break; round++;
        s('Round ' + round + ': choose edges', 'Each component marks its cheapest edge to another component.', { cur: picks.reduce(function (a, e) { return a.concat([e[0], e[1]]); }, []), tree: mst.concat(picks.map(function (e) { return [e[0], e[1]]; })), note: ['picked: ' + picks.map(function (e) { return (e[0] + e[1]).toUpperCase(); }).filter(function (v, i, a) { return a.indexOf(v) === i; }).join(' ')] });
        picks.forEach(function (e) { var x = f(e[0]), y = f(e[1]); if (x !== y) { par[x] = y; mst.push([e[0], e[1]]); total += e[2]; } });
        var comps = {}; 'abcdef'.split('').forEach(function (x) { comps[f(x)] = 1; });
        s('Merge', 'Components joined by those edges become one.', { tree: mst.slice(), vis: 'abcdef'.split(''), note: ['components: ' + Object.keys(comps).length, 'weight: ' + total] });
      }
      s('MST weight ' + total, 'Components at least halve each round: <b>O(E log V)</b>. It parallelises well. Use distinct weights (or a tie rule) to avoid cycles.', { tree: mst, vis: 'abcdef'.split(''), note: ['weight ' + total], k: 'Cut property, applied to every component at once.' });
    }, { text: { a: 'A', b: 'B', c: 'C', d: 'D', e: 'E', f: 'F' }, nt: 'BORŮVKA' });
  })();

  (function () {
    var N = { a: [-3.2, -1.3], b: [-1.8, .2], c: [-3.2, 1.6], d: [.4, .2], e: [2.4, -1.3], f: [2.4, 1.6] };
    var E = [['a', 'b'], ['b', 'c'], ['c', 'a'], ['b', 'd'], ['d', 'e'], ['e', 'f'], ['f', 'd']];
    H.graph(D, '15.23', 'Bridges and articulation points', 'low[v] = earliest discovered vertex reachable from v\'s subtree using one back edge.', N, E, function (s) {
      var adj = {}; E.forEach(function (e) { (adj[e[0]] = adj[e[0]] || []).push(e[1]); (adj[e[1]] = adj[e[1]] || []).push(e[0]); });
      var tin = {}, low = {}, T = 0, tree = [], bridges = [], cuts = [];
      function bd() { var o = {}; for (var k in tin) o[k] = tin[k] + '/' + low[k]; return o; }
      s('DFS with two numbers', 'Each vertex gets tin (when found) and low. Shown as tin/low.', { note: ['bridge: low[v] > tin[u]'] });
      (function go(u, p) {
        tin[u] = low[u] = ++T;
        s('Discover ' + u.toUpperCase(), 'tin = low = ' + T + '.', { cur: u, bd: bd(), tree: tree.slice(), note: ['time ' + T] });
        var kids = 0;
        adj[u].forEach(function (v) {
          if (v === p) return;
          if (tin[v]) { if (tin[v] < low[u]) { low[u] = tin[v]; s('Back edge ' + u.toUpperCase() + '→' + v.toUpperCase(), 'It reaches an earlier vertex, so low[' + u.toUpperCase() + '] = ' + low[u] + '.', { cur: u, q: [v], bd: bd(), tree: tree.slice() }); } return; }
          tree.push([u, v]); kids++; go(v, u); low[u] = Math.min(low[u], low[v]);
          if (low[v] > tin[u]) { bridges.push([u, v]); s('Bridge ' + u.toUpperCase() + '–' + v.toUpperCase(), 'low[' + v.toUpperCase() + '] = ' + low[v] + ' > tin[' + u.toUpperCase() + '] = ' + tin[u] + ': the subtree has no other way back.', { cur: [u, v], bd: bd(), tree: tree.slice(), note: ['bridge found'] }); }
          if ((p && low[v] >= tin[u]) || (!p && kids > 1)) if (cuts.indexOf(u) < 0) cuts.push(u);
        });
      })('a', null);
      s('Results', 'Bridge: <b>' + bridges.map(function (e) { return (e[0] + '–' + e[1]).toUpperCase(); }).join(', ') + '</b>. Articulation points: <b>' + cuts.sort().join(', ').toUpperCase() + '</b> (removing one disconnects the graph). O(V+E).', { alt: cuts, bd: bd(), tree: bridges, note: ['cut vertices: ' + cuts.join(' ').toUpperCase()], k: 'Used to find single points of failure in networks.' });
    }, { text: { a: 'A', b: 'B', c: 'C', d: 'D', e: 'E', f: 'F' }, nt: 'LOW-LINK' });
  })();

  H.graph(D, '15.24', '2-SAT with an implication graph', 'Each clause (a or b) means: not a → b, and not b → a.', { x: [-2.6, -1.5], y: [0, -1.5], z: [2.6, -1.5], X: [-2.6, 1.5], Y: [0, 1.5], Z: [2.6, 1.5] }, [['X', 'y'], ['Y', 'x'], ['x', 'y'], ['Y', 'X'], ['y', 'z'], ['Z', 'Y']], function (s) {
    var c1 = [['X', 'y'], ['Y', 'x']], c2 = c1.concat([['x', 'y'], ['Y', 'X']]), c3 = c2.concat([['y', 'z'], ['Z', 'Y']]);
    s('Variables and negations', 'Top row: x, y, z. Bottom: ¬x, ¬y, ¬z.', { edges: [], note: ['6 literals'] });
    s('Clause (x ∨ y)', 'If x is false then y must be true, and vice versa.', { edges: c1, note: ['¬x→y, ¬y→x'] });
    s('Clause (¬x ∨ y)', 'x → y and ¬y → ¬x.', { edges: c2, note: ['x→y, ¬y→¬x'] });
    s('Clause (¬y ∨ z)', 'y → z and ¬z → ¬y.', { edges: c3, note: ['y→z, ¬z→¬y'] });
    s('Find strongly connected components', 'Unsatisfiable only if some x and ¬x are in the same SCC. Here every literal is alone.', { edges: c3, tree: [['Y', 'x'], ['x', 'y'], ['y', 'z']], note: ['satisfiable'] });
    s('Assign by topological order', 'Set each variable to whichever literal comes <b>later</b> in topological order: y = true, z = true, x = either. All clauses hold.', { edges: c3, cur: ['y', 'z'], note: ['y = T, z = T'] });
    s('Biconnected components', 'The related low-link DFS keeps a stack of edges; at each articulation point it pops one <b>biconnected component</b>, a maximal part that survives removing any one vertex.', { edges: c3, vis: ['x', 'y', 'z', 'X', 'Y', 'Z'], note: ['both are O(V + E)'], k: '2-SAT is solvable in linear time; 3-SAT is NP-complete.' });
  }, { dir: true, text: { x: 'x', y: 'y', z: 'z', X: '¬x', Y: '¬y', Z: '¬z' }, nt: '2-SAT' });

  (function () {
    var N = { a: [0, -2.1], b: [-2.6, -.6], c: [2.6, -.6], d: [-1.6, 1.8], e: [1.6, 1.8] };
    var E = [['a', 'b'], ['b', 'd'], ['d', 'a'], ['a', 'c'], ['c', 'e'], ['e', 'a']];
    H.graph(D, '15.25', 'Euler circuit (Hierholzer)', 'Use every edge exactly once and return to the start.', N, E, function (s) {
      var used = {}, adj = {}; E.forEach(function (e, i) { (adj[e[0]] = adj[e[0]] || []).push([e[1], i]); (adj[e[1]] = adj[e[1]] || []).push([e[0], i]); });
      var stack = ['a'], circ = [], walk = [];
      s('Check degrees', 'A circuit exists iff every vertex has even degree (and edges are connected). A has 4, others 2. A <b>path</b> allows exactly two odd vertices.', { bd: { a: 'deg 4', b: 'deg 2', c: 'deg 2', d: 'deg 2', e: 'deg 2' }, note: ['all even ✓'] });
      while (stack.length) {
        var u = stack[stack.length - 1], nx = (adj[u] || []).filter(function (x) { return !used[x[1]]; })[0];
        if (nx) { used[nx[1]] = 1; stack.push(nx[0]); walk.push([u, nx[0]]); s('Walk ' + u.toUpperCase() + ' → ' + nx[0].toUpperCase(), 'Follow any unused edge and push the vertex.', { cur: nx[0], tree: walk.slice(), note: ['stack: ' + stack.join(' ').toUpperCase()] }); }
        else { circ.push(stack.pop()); }
      }
      s('Unwind into the circuit', 'When a vertex has no unused edge, pop it into the answer. Side loops get spliced in automatically.', { vis: circ, tree: walk, note: [circ.reverse().join(' ').toUpperCase()] });
      s('O(E)', 'Each edge is used once. Applications: de Bruijn sequences, "reconstruct itinerary", route inspection.', { vis: circ, tree: walk, note: ['every edge once'], k: 'Edges once = easy; vertices once = NP-hard.' });
    }, { text: { a: 'A', b: 'B', c: 'C', d: 'D', e: 'E' }, nt: 'EULER' });
  })();

  H.tbl(D, '15.26', 'TSP with bitmask DP', 'dp[set][last] = cheapest route from city 0 visiting the set and ending at last.', 9, 5, function (t) {
    var d = [[0, 10, 15, 20], [10, 0, 35, 25], [15, 35, 0, 30], [20, 25, 30, 0]], dp = {};
    t.row(0, ['set', 'end 0', 'end 1', 'end 2', 'end 3']);
    var masks = [1, 3, 5, 9, 7, 11, 13, 15];
    function name(m) { return [0, 1, 2, 3].filter(function (i) { return m >> i & 1; }).join(''); }
    masks.forEach(function (m, r) { t.set(r + 1, 0, name(m)); });
    dp['1,0'] = 0; t.set(1, 1, 0);
    t.step('4 cities', 'Distances: 0-1:10, 0-2:15, 0-3:20, 1-2:35, 1-3:25, 2-3:30. Start at 0.', { cur: [[1, 1]], note: ['brute force: (n−1)!'] });
    masks.slice(1).forEach(function (m, k) {
      var r = k + 2, curc = [];
      for (var last = 1; last < 4; last++) { if (!(m >> last & 1)) continue; var pm = m ^ (1 << last), best = Infinity; for (var p = 0; p < 4; p++) if (pm >> p & 1 && dp[pm + ',' + p] != null) best = Math.min(best, dp[pm + ',' + p] + d[p][last]); if (best < Infinity) { dp[m + ',' + last] = best; t.set(r, last + 1, best); curc.push([r, last + 1]); } }
      t.step('Set {' + name(m).split('').join(',') + '}', 'For each end city, take the best previous end in the set without it, plus the last hop.', { cur: curc, note: ['subset DP'] });
    });
    var ans = Math.min(dp['15,1'] + d[1][0], dp['15,2'] + d[2][0], dp['15,3'] + d[3][0]);
    t.step('Close the tour: ' + ans, 'Add the edge back to 0 and take the minimum. <b>O(2ⁿ·n²)</b>: fine up to n ≈ 18–20. A Hamiltonian path uses the same table without the return.', { cur: cells(8, 2, 4), note: ['answer ' + ans], k: 'The set visited, not the order, is the state.' });
  }, { nt: 'HELD-KARP' });

  H.graph(D, '15.28', 'Bipartite matching with augmenting paths', 'Flip a path that alternates unmatched and matched edges to gain one pair.', { l1: [-2, -1.8], l2: [-2, 0], l3: [-2, 1.8], r1: [2, -1.8], r2: [2, 0], r3: [2, 1.8] }, [['l1', 'r1'], ['l1', 'r2'], ['l2', 'r1'], ['l3', 'r2'], ['l3', 'r3']], function (s) {
    s('Workers and jobs', 'Edges show who can do what. We want the most pairs.', { note: ['matched: 0'] });
    s('Greedy first pass', 'Match W1–J1 and W3–J2. W2 wants only J1, which is taken.', { tree: [['l1', 'r1'], ['l3', 'r2']], cur: 'l2', note: ['matched: 2'] });
    s('Search an augmenting path', 'From free W2: → J1 (unmatched edge) → W1 (matched) → J2 (unmatched) → W3 (matched) → J3, which is free.', { cur: ['l2', 'r3'], q: ['r1', 'l1', 'r2', 'l3'], tree: [['l1', 'r1'], ['l3', 'r2']], note: ['W2-J1-W1-J2-W3-J3'] });
    s('Flip the path', 'Unmatched edges become matched and vice versa: one more pair.', { tree: [['l2', 'r1'], ['l1', 'r2'], ['l3', 'r3']], vis: ['l1', 'l2', 'l3', 'r1', 'r2', 'r3'], note: ['matched: 3'] });
    s('Maximum', 'By Berge\'s theorem a matching is maximum when no augmenting path exists. Repeated DFS is O(V·E).', { tree: [['l2', 'r1'], ['l1', 'r2'], ['l3', 'r3']], note: ['perfect matching'] });
    s('Hopcroft-Karp', 'Each phase uses BFS to layer the graph, then finds <b>many</b> shortest augmenting paths at once: <b>O(E·√V)</b>.', { tree: [['l2', 'r1'], ['l1', 'r2'], ['l3', 'r3']], vis: ['l1', 'l2', 'l3', 'r1', 'r2', 'r3'], note: ['√V phases'], k: 'Augment until you cannot.' });
  }, { text: { l1: 'W1', l2: 'W2', l3: 'W3', r1: 'J1', r2: 'J2', r3: 'J3' }, nt: 'MATCHING' });

  H.tbl(D, '15.29', 'Hungarian algorithm: cheapest assignment', 'Subtract constants from rows and columns until zeros give a full assignment.', 4, 4, function (t) {
    function fill(m) { m.forEach(function (row, r) { t.row(r + 1, row, 1); }); }
    t.row(0, ['', 'J1', 'J2', 'J3']); ['W1', 'W2', 'W3'].forEach(function (w, i) { t.set(i + 1, 0, w); });
    fill([[4, 1, 3], [2, 0, 5], [3, 2, 2]]); t.step('Cost matrix', 'Give each worker a different job at minimum total cost. 3! options by brute force; n! in general.', { note: ['minimise cost'] });
    fill([[3, 0, 2], [2, 0, 5], [1, 0, 0]]); t.step('Subtract each row minimum', 'The optimal assignment does not change, since every assignment uses one cell per row.', { cur: [[1, 2], [2, 2], [3, 2], [3, 3]], note: ['rows: −1, −0, −2'] });
    fill([[2, 0, 2], [1, 0, 5], [0, 0, 0]]); t.step('Subtract each column minimum', 'Column J1 loses 1.', { cur: [[1, 2], [2, 2], [3, 1], [3, 2], [3, 3]], note: ['col J1: −1'] });
    t.step('Cover zeros with few lines', 'Two lines (column J2 and row W3) cover all zeros. Fewer than 3, so no full assignment yet.', { used: [[1, 2], [2, 2], [3, 1], [3, 2], [3, 3]], note: ['2 lines < 3'] });
    fill([[1, 0, 1], [0, 0, 4], [0, 1, 0]]); t.step('Create new zeros', 'Smallest uncovered value is 1: subtract it from uncovered cells and add it where the lines cross.', { cur: [[2, 1]], note: ['adjust by 1'] });
    t.step('Choose independent zeros', 'W1→J2, W2→J1, W3→J3: one zero per row and column.', { cur: [[1, 2], [2, 1], [3, 3]], note: ['3 zeros chosen'] });
    fill([[4, 1, 3], [2, 0, 5], [3, 2, 2]]); t.step('Total cost 5', 'In the original: 1 + 2 + 2 = <b>5</b>. The full algorithm runs in <b>O(n³)</b>.', { cur: [[1, 2], [2, 1], [3, 3]], note: ['cost 5'], k: 'Potentials turn a costly search into finding zeros.' });
  }, { nt: 'HUNGARIAN' });

  H.graph(D, '15.30', "Karger's randomised min cut", 'Contract random edges until two groups remain.', { a: [-2.6, -1.4], b: [-2.6, 1.4], c: [-.4, 0], d: [1.8, 0], e: [3.2, -1.6] }, [['a', 'b'], ['a', 'c'], ['b', 'c'], ['c', 'd'], ['d', 'e']], function (s) {
    var E = [['a', 'b'], ['a', 'c'], ['b', 'c'], ['c', 'd'], ['d', 'e']];
    s('Cut the graph in two', 'A min cut removes the fewest edges. Here edge C–D or D–E alone does it.', { note: ['min cut = 1'] });
    s('Contract A–B', 'Pick a random edge and merge its ends into one super-vertex.', { hide: ['b'], txt: { a: 'AB' }, cur: 'a', edges: [['a', 'c'], ['c', 'd'], ['d', 'e']], note: ['2 edges AB–C'] });
    s('Contract AB–C', 'Self-loops are removed.', { hide: ['b', 'c'], txt: { a: 'ABC' }, cur: 'a', edges: [['a', 'd'], ['d', 'e']], note: ['3 → groups left'] });
    s('Contract D–E', 'Only two super-vertices remain.', { hide: ['b', 'c', 'e'], txt: { a: 'ABC', d: 'DE' }, cur: 'd', edges: [['a', 'd']], note: ['2 vertices'] });
    s('The cut: 1 edge', 'The edges between the two groups are the cut: C–D. This run found the minimum.', { txt: {}, q: ['a', 'b', 'c'], alt: ['d', 'e'], edges: E, tree: [['c', 'd']], note: ['cut size 1'] });
    s('Why repeat', 'One run succeeds with probability at least 2/(n(n−1)). Run it O(n² log n) times and keep the best; Karger–Stein recursion is faster.', { edges: E, vis: ['a', 'b', 'c', 'd', 'e'], note: ['Monte Carlo'], k: 'Edges of a small cut are unlikely to be picked.' });
  }, { text: { a: 'A', b: 'B', c: 'C', d: 'D', e: 'E' }, nt: 'CONTRACTION' });

  H.tbl(D, '15.31', 'Gale-Shapley stable matching', 'Proposers ask in order of preference; receivers keep the best offer so far.', 4, 5, function (t) {
    var P = { A: ['X', 'Y', 'Z'], B: ['Y', 'X', 'Z'], C: ['X', 'Y', 'Z'] }, R = { X: ['B', 'A', 'C'], Y: ['A', 'B', 'C'], Z: ['A', 'B', 'C'] }, hold = {}, next = { A: 0, B: 0, C: 0 }, free = ['A', 'B', 'C'];
    t.row(0, ['who', '1st', '2nd', '3rd', 'match']); ['A', 'B', 'C'].forEach(function (p, i) { t.set(i + 1, 0, p); t.row(i + 1, P[p], 1); });
    t.step('Preferences', 'Students A, B, C rank companies X, Y, Z. Companies rank: X: B>A>C, Y: A>B>C, Z: A>B>C.', { note: ['students propose'] });
    function row(p) { return 'ABC'.indexOf(p) + 1; }
    var n = 0;
    while (free.length && n++ < 12) {
      var p = free.shift(), w = P[p][next[p]++], msg, col = next[p];
      if (!hold[w]) { hold[w] = p; t.set(row(p), 4, w); msg = w + ' is free and holds ' + p + ' tentatively.'; }
      else if (R[w].indexOf(p) < R[w].indexOf(hold[w])) { var old = hold[w]; t.set(row(old), 4, ''); free.push(old); hold[w] = p; t.set(row(p), 4, w); msg = w + ' prefers ' + p + ' over ' + old + ', so ' + old + ' is free again.'; }
      else { free.push(p); msg = w + ' prefers its current ' + hold[w] + ': ' + p + ' is rejected.'; }
      t.step(p + ' proposes to ' + w, msg, { cur: [[row(p), col]], used: [[row(p), 4]], note: ['free: ' + (free.join(' ') || 'none')] });
    }
    t.step('Stable', 'No student and company both prefer each other over their partners. <b>O(n²)</b>; the result is best possible for the proposing side. Used to place medical residents.', { cur: cells(1, 4, 4).concat(cells(2, 4, 4), cells(3, 4, 4)), note: ['always terminates'], k: 'Tentative acceptance allows upgrades.' });
  }, { nt: 'PROPOSALS' });

  H.graph(D, '15.32', 'PageRank', 'A page is important if important pages link to it.', { a: [-2.4, -1.2], b: [2.4, -1.2], c: [0, 1.4], d: [-3, 1.6] }, [['a', 'b'], ['a', 'c'], ['b', 'c'], ['c', 'a'], ['d', 'c']], function (s) {
    var out = { a: ['b', 'c'], b: ['c'], c: ['a'], d: ['c'] }, pr = { a: .25, b: .25, c: .25, d: .25 }, d = .85;
    function bd() { var o = {}; for (var k in pr) o[k] = pr[k].toFixed(2); return o; }
    s('Start equal', 'Four pages, each 0.25. A random surfer follows links, and sometimes jumps anywhere.', { bd: bd(), note: ['damping 0.85'] });
    for (var it = 1; it <= 4; it++) {
      var nx = { a: 0, b: 0, c: 0, d: 0 }; for (var u in out) out[u].forEach(function (v) { nx[v] += pr[u] / out[u].length; });
      for (var k in nx) nx[k] = (1 - d) / 4 + d * nx[k]; pr = nx;
      s('Iteration ' + it, 'Each page splits its rank among its links; new rank = 0.15/4 + 0.85 × incoming.', { bd: bd(), cur: ['c'], note: ['sum stays 1.0'] });
    }
    for (var m = 0; m < 30; m++) { var nx2 = { a: 0, b: 0, c: 0, d: 0 }; for (var u2 in out) out[u2].forEach(function (v) { nx2[v] += pr[u2] / out[u2].length; }); for (var k2 in nx2) nx2[k2] = (1 - d) / 4 + d * nx2[k2]; pr = nx2; }
    s('Converged', 'C ranks highest (three pages link to it); A comes next because C gives it everything. D has no incoming links.', { bd: bd(), cur: 'c', q: ['a'], note: ['power iteration'], k: 'It is the main eigenvector of the link matrix.' });
  }, { dir: true, text: { a: 'A', b: 'B', c: 'C', d: 'D' }, nt: 'PAGERANK' });

  H.graph(D, '15.33', 'Louvain community detection', 'Move nodes to the neighbouring group that most increases modularity, then collapse groups and repeat.', { a: [-3.1, -1.2], b: [-3.1, 1.4], c: [-1.2, 0], d: [1.2, 0], e: [3.1, -1.2], f: [3.1, 1.4] }, [['a', 'b'], ['a', 'c'], ['b', 'c'], ['c', 'd'], ['d', 'e'], ['d', 'f'], ['e', 'f']], function (s) {
    s('Each node alone', 'Modularity compares edges inside groups with what random wiring would give.', { note: ['6 groups'] });
    s('B joins A', 'The move raises modularity the most.', { tint: { a: 'terra', b: 'terra' }, note: ['{AB}'] });
    s('C joins them', 'Two of its three edges go into that group.', { tint: { a: 'terra', b: 'terra', c: 'terra' }, note: ['{ABC}'] });
    s('The right side forms too', 'D, E and F group together.', { tint: { a: 'terra', b: 'terra', c: 'terra', d: 'sage', e: 'sage', f: 'sage' }, note: ['{ABC} {DEF}'] });
    s('Aggregate', 'Each group becomes a single node with self-loops; the one edge C–D joins them. Another pass finds no gain.', { tint: { c: 'terra', d: 'sage' }, hide: ['a', 'b', 'e', 'f'], txt: { c: 'ABC', d: 'DEF' }, edges: [['c', 'd']], note: ['two communities'] });
    s('Where used', 'Social graphs, fraud rings, document clustering. Nearly linear in practice; the <b>Leiden</b> variant fixes badly connected communities.', { tint: { a: 'terra', b: 'terra', c: 'terra', d: 'sage', e: 'sage', f: 'sage' }, txt: {}, note: ['greedy + hierarchy'], k: 'Dense inside, sparse between.' });
  }, { text: { a: 'A', b: 'B', c: 'C', d: 'D', e: 'E', f: 'F' }, nt: 'LOUVAIN' });

  H.map(D, '15.34', 'Which graph algorithm?', 'Read the edge weights and the question.', 'hub', [
    ['disc:graph', 'Start', 'Directed? Weighted? Negative? One source or all pairs?'],
    ['BFS / 0-1 BFS', 'Unweighted or 0/1', 'Shortest steps: O(V+E).', 'weights 0/1'],
    ['Dijkstra', 'Non-negative weights', 'O((V+E) log V). Add state to the node if needed.', 'weights ≥ 0'],
    ['Bellman-Ford', 'Negative edges', 'O(VE), detects negative cycles.', 'negative'],
    ['Floyd-Warshall', 'All pairs, small V', 'O(V³). Johnson for sparse graphs.', 'all pairs'],
    ['Topo sort', 'Dependencies', 'DAG ordering, DP on DAGs, cycle check.', 'ordering'],
    ['MST / DSU', 'Connect cheaply', 'Kruskal or Prim; DSU for connectivity.', 'connect']
  ], 'Name the constraint first; the algorithm follows.');

  H.tbl(D, '15.35', 'Union-find with rollback', 'Union by size without path compression, and remember every change.', 4, 6, function (t) {
    var par = [0, 1, 2, 3, 4], size = [1, 1, 1, 1, 1], log = [];
    function f(x) { while (par[x] !== x) x = par[x]; return x; }
    function draw() { t.row(1, par, 1); t.row(2, size, 1); }
    t.set(0, 0, 'node'); t.row(0, [0, 1, 2, 3, 4], 1); t.set(1, 0, 'parent'); t.set(2, 0, 'size'); t.set(3, 0, 'log'); draw();
    t.step('Five singletons', 'For offline "add and remove edges" we must be able to undo a union.', { note: ['no path compression'] });
    [[0, 1], [2, 3], [1, 3]].forEach(function (e) {
      var a = f(e[0]), b = f(e[1]); if (size[a] < size[b]) { var x = a; a = b; b = x; }
      par[b] = a; size[a] += size[b]; log.push([b, a]); draw(); t.set(3, log.length, b + '→' + a);
      t.step('union(' + e[0] + ', ' + e[1] + ')', 'Attach root ' + b + ' under root ' + a + ' and push that change.', { cur: [[1, b + 1], [2, a + 1]], note: ['log size ' + log.length] });
    });
    var last = log.pop(); size[last[1]] -= size[last[0]]; par[last[0]] = last[0]; t.set(3, log.length + 1, ''); draw();
    t.step('rollback()', 'Pop the last change and restore exactly two entries: O(1).', { cur: [[1, last[0] + 1], [2, last[1] + 1]], note: ['union(1,3) undone'] });
    t.step('Offline dynamic connectivity', 'Put each edge\'s lifetime into a segment tree over time; DFS the tree, union on entry, roll back on exit: <b>O(q log² n)</b>.', { note: ['segment tree on time'], k: 'Path compression would make undo expensive.' });
  }, { nt: 'ROLLBACK DSU' });

  H.tbl(D, '15.36', 'Dijkstra over states', 'Shortest path where one edge may be taken for free: the state is (node, used).', 3, 5, function (t) {
    t.row(0, ['state', 'S', 'A', 'B', 'T']); t.set(1, 0, 'unused'); t.set(2, 0, 'used');
    t.step('Edges: S–A 4, S–B 1, B–A 2, A–T 10, B–T 12', 'One coupon makes a single edge free. A plain distance per node is not enough.', { note: ['state = node × coupon'] });
    t.set(1, 1, 0); t.step('Start (S, unused) = 0', 'Pop it and relax each edge twice: pay, or use the coupon.', { cur: [[1, 1]] });
    t.set(1, 2, 4); t.set(1, 3, 1); t.set(2, 2, 0); t.set(2, 3, 0); t.step('From S', 'Pay: A=4, B=1. Coupon: A=0, B=0 in the "used" layer.', { cur: [[1, 2], [1, 3], [2, 2], [2, 3]] });
    t.set(2, 4, 10); t.step('Pop (A, used) = 0', 'Coupon spent: T = 0 + 10.', { cur: [[2, 4]], used: [[2, 2]] });
    t.step('Pop (B, used) = 0', 'T would be 12, worse than 10. A would be 2, worse than 0.', { used: [[2, 3]], note: ['no improvement'] });
    t.set(1, 2, 3); t.step('Pop (B, unused) = 1', 'Pay: A = 3 (better than 4). Coupon on B–T: T = 1 + 0 = <b>1</b>.', { cur: [[1, 2]], used: [[1, 3]] });
    t.set(2, 4, 1); t.set(1, 4, 13); t.step('T in the used layer = 1', 'Go to B for 1, then take the 12-cost edge free.', { cur: [[2, 4]], note: ['answer 1'] });
    t.step('The pattern', 'Add whatever affects future choices to the state: stops used, fuel, keys held, parity. Cost grows by the number of states: O(k·E log(kV)).', { note: ['layered graph'], k: 'Change the graph, not the algorithm.' });
  }, { nt: 'STATE DIJKSTRA' });

  H.arr(D, '15.37', 'Offline queries: sort, then sweep', 'How many elements are ≤ x, for many x?', [2, 4, 4, 7, 9, 12], function (c, s) {
    var Q = [[10, 'q1'], [3, 'q2'], [7, 'q3']], ans = {};
    s('Queries known up front', 'x = 10, 3, 7. The array is sorted already.', { note: ['q1:10 q2:3 q3:7'] });
    var order = Q.slice().sort(function (a, b) { return a[0] - b[0]; }), p = 0;
    s('Sort the queries too', 'Answer them in order 3, 7, 10, but remember their original positions.', { note: ['order: q2 q3 q1'] });
    order.forEach(function (q) {
      while (p < c.n && c.a[p].v <= q[0]) p++; ans[q[1]] = p;
      s(q[1] + ': x = ' + q[0] + ' → ' + p, 'Advance the single pointer past all values ≤ ' + q[0] + '. It never goes back.', { done: rng(0, p - 1), ptr: { p: Math.min(p, c.n - 1) }, note: [q[1] + ' = ' + p] });
    });
    s('Restore the original order', 'Answers: q1 = ' + ans.q1 + ', q2 = ' + ans.q2 + ', q3 = ' + ans.q3 + '. With DSU or a Fenwick tree the same sweep answers much harder queries. <b>O((n + q) log)</b>.', { note: [ans.q1 + ', ' + ans.q2 + ', ' + ans.q3], k: 'If the order of answering is free, choose it cleverly.' });
  }, { nt: 'OFFLINE' });
})();
