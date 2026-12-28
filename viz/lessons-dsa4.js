/* DSA LAB batch 2: DP tables and grids (table kit, real algorithm runs) */
(function () {
  var V = window.ARCVIZ; if (!V || !V.table) return;
  function id(r, c) { return 'r' + r + 'c' + c; }

  /* 17.4 Knapsack 0/1 */
  V.table('dsalab', '17.4', {
    rows: 4, cols: 6, title: '0/1 knapsack: fill a table of best values', sub: 'Rows = items considered so far, columns = capacity. Items (weight, value): (1, 15), (3, 20), (4, 30).', noteTitle: 'dp[item][capacity]', blank: '',
    run: function (t) {
      var w = [1, 3, 4], v = [15, 20, 30], W = 5, r, c;
      for (c = 0; c <= W; c++) t.set(0, c, 0);
      t.step('Row 0: no items, value 0', '<b>dp[i][c]</b> = best value using the first i items with capacity c. With zero items the value is 0 for every capacity (columns 0..5).', { note: ['items: (1,15) (3,20) (4,30)', 'capacity 5'] });
      for (r = 1; r <= 3; r++) {
        for (c = 0; c <= W; c++) {
          var skip = t.get(r - 1, c), take = c >= w[r - 1] ? t.get(r - 1, c - w[r - 1]) + v[r - 1] : null, best = take == null ? skip : Math.max(skip, take);
          t.set(r, c, best);
          t.step('Item ' + r + ', capacity ' + c, take == null ? 'Item ' + r + ' weighs ' + w[r - 1] + ' which exceeds ' + c + ', so we <b>cannot take it</b>: copy the cell above (' + skip + ').' : 'Skip it: <b>' + skip + '</b> (cell above). Take it: ' + v[r - 1] + ' + dp[' + (r - 1) + '][' + (c - w[r - 1]) + '] = <b>' + take + '</b>. Keep the larger: ' + best + '.', { cur: [[r, c]], used: take == null ? [[r - 1, c]] : [[r - 1, c], [r - 1, c - w[r - 1]]], note: ['dp[' + r + '][' + c + '] = ' + best] });
        }
      }
      t.step('Answer = dp[3][5] = ' + t.get(3, 5), 'The best value for capacity 5 is <b>' + t.get(3, 5) + '</b> (items of weight 1 and 4). Time and space O(n·W); keep only one row to cut space to O(W) by looping capacity downwards. Unbounded knapsack and coin change use the same table with a different transition.', { cur: [[3, 5]], note: ['best value: ' + t.get(3, 5)] });
    }
  });

  /* 17.5 LCS */
  V.table('dsalab', '17.5', {
    rows: 5, cols: 5, title: 'Longest common subsequence (LCS)', sub: 'A = "ABCB" (rows), B = "BDCB" (columns). Row/column 0 mean the empty prefix.', noteTitle: 'dp[i][j] = LCS of prefixes', blank: '',
    run: function (t) {
      var A = 'ABCB', B = 'BDCB', i, j;
      for (i = 0; i <= 4; i++) t.set(i, 0, 0); for (j = 0; j <= 4; j++) t.set(0, j, 0);
      t.step('Empty prefix gives 0', 'dp[i][j] = length of the LCS of the first i letters of A and first j letters of B. Any prefix against an empty string has LCS 0.', { note: ['A = ABCB (rows 1-4)', 'B = BDCB (cols 1-4)'] });
      for (i = 1; i <= 4; i++) for (j = 1; j <= 4; j++) {
        var eq = A[i - 1] === B[j - 1];
        t.set(i, j, eq ? t.get(i - 1, j - 1) + 1 : Math.max(t.get(i - 1, j), t.get(i, j - 1)));
        t.step(A[i - 1] + ' vs ' + B[j - 1] + (eq ? ': match' : ': no match'), eq ? 'Letters match, so extend the diagonal: dp[' + (i - 1) + '][' + (j - 1) + '] + 1 = <b>' + t.get(i, j) + '</b>.' : 'No match: take the better of "drop a letter of A" (above) and "drop a letter of B" (left): <b>' + t.get(i, j) + '</b>.', { cur: [[i, j]], used: eq ? [[i - 1, j - 1]] : [[i - 1, j], [i, j - 1]], note: ['dp[' + i + '][' + j + '] = ' + t.get(i, j)] });
      }
      t.step('LCS length = ' + t.get(4, 4), 'The bottom-right cell holds the answer (here "BCB", length 3). Walk back from it: diagonal on a match, otherwise toward the larger neighbour, to recover the actual string. O(n·m) time. Edit distance and "longest palindromic subsequence" reuse this shape.', { cur: [[4, 4]], note: ['LCS = BCB', 'length ' + t.get(4, 4)] });
    }
  });

  /* 5.13 Edit distance */
  V.table('dsalab', '5.13', {
    rows: 4, cols: 4, title: 'Edit distance (Levenshtein)', sub: 'Minimum inserts, deletes and substitutions to turn "cat" into "act".', noteTitle: 'dp[i][j] = edits for prefixes', blank: '',
    run: function (t) {
      var A = 'cat', B = 'act', i, j;
      for (i = 0; i <= 3; i++) t.set(i, 0, i); for (j = 0; j <= 3; j++) t.set(0, j, j);
      t.step('Base cases', 'Turning a prefix into the empty string takes that many <b>deletes</b>; building a prefix from nothing takes that many <b>inserts</b>. Row 0 and column 0 are just 0, 1, 2, 3.', { note: ['rows: c a t', 'cols: a c t'] });
      for (i = 1; i <= 3; i++) for (j = 1; j <= 3; j++) {
        var same = A[i - 1] === B[j - 1], d = t.get(i - 1, j - 1), up = t.get(i - 1, j), lf = t.get(i, j - 1), v = same ? d : 1 + Math.min(d, up, lf);
        t.set(i, j, v);
        t.step(A[i - 1] + ' vs ' + B[j - 1], same ? 'Same letter: no cost, copy the diagonal (' + d + ').' : 'Different: 1 + min(diagonal ' + d + ' = substitute, above ' + up + ' = delete, left ' + lf + ' = insert) = <b>' + v + '</b>.', { cur: [[i, j]], used: same ? [[i - 1, j - 1]] : [[i - 1, j - 1], [i - 1, j], [i, j - 1]], note: ['dp[' + i + '][' + j + '] = ' + v] });
      }
      t.step('Answer = ' + t.get(3, 3), 'Two edits are needed (for example delete "c", insert "c" after "a"). O(n·m) time; two rows are enough to keep only O(m) space. Used in spell-check, diff tools and DNA alignment.', { cur: [[3, 3]], note: ['distance = ' + t.get(3, 3)] });
    }
  });

  /* 17.3 Grid DP */
  V.table('dsalab', '17.3', {
    rows: 3, cols: 4, title: 'Grid DP: unique paths', sub: 'Move only right or down from the top-left to the bottom-right. How many different paths?', noteTitle: 'paths to each cell', blank: '',
    run: function (t) {
      var r, c;
      t.step('Empty grid', '<b>paths[r][c]</b> = ways to reach that cell. A cell can only be entered from above or from the left, so <code>paths[r][c] = paths[r−1][c] + paths[r][c−1]</code>.', { note: ['moves: right, down'] });
      for (r = 0; r < 3; r++) for (c = 0; c < 4; c++) {
        var up = r ? t.get(r - 1, c) : 0, lf = c ? t.get(r, c - 1) : 0, v = (r === 0 || c === 0) ? 1 : up + lf; t.set(r, c, v);
        t.step('Cell (' + r + ', ' + c + ')', (r === 0 || c === 0) ? 'First row or first column: only <b>one</b> way (straight along the edge).' : 'Above (' + up + ') + left (' + lf + ') = <b>' + v + '</b> ways.', { cur: [[r, c]], used: (r === 0 || c === 0) ? [] : [[r - 1, c], [r, c - 1]], note: ['paths(' + r + ',' + c + ') = ' + v] });
      }
      t.step('Answer = ' + t.get(2, 3), 'There are <b>' + t.get(2, 3) + '</b> paths. Add obstacles by setting their cell to 0; "minimum path sum" swaps + for min and adds the cell cost. Time O(rows·cols), and one row of memory is enough.', { cur: [[2, 3]], note: ['answer: ' + t.get(2, 3)] });
    }
  });

  /* 15.13 Floyd-Warshall */
  V.table('dsalab', '15.13', {
    rows: 4, cols: 4, title: 'Floyd-Warshall: all-pairs shortest paths', sub: 'Allow one more "stop-over" node k at a time and see whether going through k is shorter.', noteTitle: 'dist[i][j]', blank: '',
    run: function (t) {
      var I = 1e9, d = [[0, 3, I, 7], [8, 0, 2, I], [5, I, 0, 1], [2, I, I, 0]], n = 4, i, j, k;
      function sh(x) { return x >= I ? '∞' : x; }
      for (i = 0; i < n; i++) for (j = 0; j < n; j++) t.set(i, j, sh(d[i][j]));
      t.step('Start with direct edges', 'Cell (i, j) holds the weight of the edge i→j (∞ if none, 0 on the diagonal). Nodes are 0..3. After processing stop-over k, dist is optimal using only nodes 0..k as intermediates.', { note: ['O(V³) time', 'works with negative edges'] });
      for (k = 0; k < n; k++) {
        var ch = [];
        for (i = 0; i < n; i++) for (j = 0; j < n; j++) if (d[i][k] + d[k][j] < d[i][j]) { d[i][j] = d[i][k] + d[k][j]; t.set(i, j, d[i][j]); ch.push([i, j]); }
        t.step('Allow node ' + k + ' as a stop-over', 'For every pair test <code>dist[i][k] + dist[k][j] &lt; dist[i][j]</code>. ' + (ch.length ? 'Improved cells: ' + ch.map(function (p) { return p[0] + '→' + p[1] + ' = ' + d[p[0]][p[1]]; }).join(', ') + '.' : 'No pair improves.'), { cur: ch, used: [[k, k]], note: ['k = ' + k, 'cells improved: ' + ch.length], k: k === 0 ? 'The outer loop must be the stop-over k, not i or j.' : undefined });
      }
      t.step('All distances ready', 'Row i now lists the shortest distance from node i to every node. A negative value on the diagonal would reveal a <b>negative cycle</b>. For sparse graphs, running Dijkstra from every node is faster.', { note: ['dist[1][0] = ' + d[1][0]] });
    }
  });

  /* 18.2 Fenwick tree */
  V.table('dsalab', '18.2', {
    rows: 2, cols: 8, title: 'Fenwick tree (binary indexed tree)', sub: 'Top row: the array (1-indexed). Bottom row: tree[i] stores the sum of the last lowbit(i) elements ending at i.', noteTitle: 'FENWICK', blank: '',
    run: function (t) {
      var a = [3, 2, 1, 6, 5, 4, 3, 2], bit = [0, 0, 0, 0, 0, 0, 0, 0, 0], i, n = 8;
      for (i = 1; i <= n; i++) { t.set(0, i - 1, a[i - 1]); }
      for (i = 1; i <= n; i++) t.set(1, i - 1, 0);
      t.step('Array on top, empty tree below', 'tree[i] covers a range of length <b>i &amp; −i</b> (the lowest set bit): tree[4] covers 4 items, tree[6] covers 2, tree[7] covers 1.', { note: ['a = 3 2 1 6 5 4 3 2'] });
      for (i = 1; i <= n; i++) { var p = i; while (p <= n) { bit[p] += a[i - 1]; p += p & -p; } }
      for (i = 1; i <= n; i++) t.set(1, i - 1, bit[i]);
      t.step('Build: each value updates its ancestors', 'Adding a[i] to tree[i], then to tree[i + lowbit(i)], and so on up. After all 8 values the tree row is <b>[' + bit.slice(1).join(', ') + ']</b>.', { alt: [[1, 0], [1, 1], [1, 2], [1, 3], [1, 4], [1, 5], [1, 6], [1, 7]], note: ['tree: ' + bit.slice(1).join(' ')] });
      var q = 6, s = 0, used = [];
      while (q > 0) { s += bit[q]; used.push([1, q - 1]); t.step('Prefix sum(6): add tree[' + q + ']', 'tree[' + q + '] = ' + bit[q] + '. Running total <b>' + s + '</b>. Next index = ' + q + ' − lowbit(' + q + ') = ' + (q - (q & -q)) + '.', { cur: [[1, q - 1]], used: used.slice(0, -1), note: ['sum so far: ' + s] }); q -= q & -q; }
      t.step('sum(1..6) = ' + s, '3+2+1+6+5+4 = 21, got by reading only 2 cells. Query and update are both <b>O(log n)</b>, with far less code and memory than a segment tree. Limitation: it handles prefix-style invertible operations (sums, counts), not min/max.', { used: [[1, 5], [1, 3]], note: ['answer: ' + s] });
      var u = 3; bit[u] += 10; var ups = [];
      while (u <= n) { t.set(1, u - 1, bit[u]); ups.push([1, u - 1]); t.step('Update a[3] += 10: touch tree[' + u + ']', 'Add 10 to tree[' + u + '], then jump to index ' + u + ' + lowbit = ' + (u + (u & -u)) + '.', { cur: [[1, u - 1]], used: ups.slice(0, -1), note: ['tree[' + u + '] = ' + bit[u]] }); u += u & -u; if (u <= n) bit[u] += 10; }
      t.step('Point update is also O(log n)', 'Only the cells that cover index 3 changed (3, 4, 8). Range-update/range-query needs two Fenwick trees; min/max or lazy updates need a segment tree.', { alt: ups, note: ['updated ' + ups.length + ' cells'] });
    }
  });

  /* 18.4 Sparse table */
  V.table('dsalab', '18.4', {
    rows: 3, cols: 6, title: 'Sparse table: range minimum in O(1)', sub: 'Row k stores the minimum of every window of length 2^k. Array = [5, 2, 4, 7, 1, 3].', noteTitle: 'SPARSE TABLE', blank: '',
    run: function (t) {
      var a = [5, 2, 4, 7, 1, 3], n = 6, k, i, tb = [a.slice()];
      for (i = 0; i < n; i++) t.set(0, i, a[i]);
      t.step('Row 0 = the array', 'sp[0][i] = min of the window of length 1 starting at i, which is just a[i].', { note: ['windows of length 1'] });
      for (k = 1; k <= 2; k++) {
        tb[k] = [];
        for (i = 0; i + (1 << k) <= n; i++) { tb[k][i] = Math.min(tb[k - 1][i], tb[k - 1][i + (1 << (k - 1))]); t.set(k, i, tb[k][i]); t.step('sp[' + k + '][' + i + '] = ' + tb[k][i], 'Window of length ' + (1 << k) + ' = min of two windows of length ' + (1 << (k - 1)) + ': sp[' + (k - 1) + '][' + i + '] and sp[' + (k - 1) + '][' + (i + (1 << (k - 1))) + '].', { cur: [[k, i]], used: [[k - 1, i], [k - 1, i + (1 << (k - 1))]], note: ['row ' + k + ' = windows of ' + (1 << k)] }); }
      }
      t.step('Query min(1..4): two overlapping windows', 'Length = 4, so k = floor(log2 4) = 2. Take the window of length 4 starting at 1: <b>sp[2][1] = ' + tb[2][1] + '</b>. For min(1..3) you would use two windows of length 2 that <b>overlap</b>, and overlap is harmless for min.', { cur: [[2, 1]], note: ['min(1..4) = ' + tb[2][1]], k: 'Overlap is fine for idempotent operations (min, max, gcd), which is what makes O(1) queries possible.' });
      t.step('Trade-offs', 'Build O(n log n) time and memory, query <b>O(1)</b>, but <b>no updates</b>. For sums (not idempotent) use prefix sums; for mutable arrays use a segment tree or Fenwick tree.', { note: ['static data only'] });
    }
  });

  /* 20.2 Sieve */
  V.table('dsalab', '20.2', {
    rows: 3, cols: 10, title: 'Sieve of Eratosthenes', sub: 'Cross out the multiples of each prime. What is left (2..30) is prime.', noteTitle: 'SIEVE 1..30', blank: '',
    run: function (t) {
      var n = 30, comp = {}, p, m, cells = [], i;
      function pos(x) { var z = x - 1; return [Math.floor(z / 10), z % 10]; }
      for (i = 1; i <= n; i++) { var q = pos(i); t.set(q[0], q[1], i); }
      t.step('Write 1..30', 'Assume everything from 2 up is prime, then eliminate. 1 is not prime.', { note: ['start with p = 2'] });
      for (p = 2; p * p <= n; p++) {
        if (comp[p]) continue;
        var hit = [];
        for (m = p * p; m <= n; m += p) if (!comp[m]) { comp[m] = 1; var z = pos(m); t.set(z[0], z[1], '×'); hit.push(z); }
        t.step('Prime ' + p + ': cross out ' + p + '², ' + p + '²+' + p + ', …', 'Start at <b>' + (p * p) + '</b> (smaller multiples were removed by smaller primes) and step by ' + p + '. Removed ' + hit.length + ' numbers.', { cur: hit, used: [pos(p)], note: ['prime found: ' + p, 'only need p up to √30'] });
      }
      var pr = []; for (i = 2; i <= n; i++) if (!comp[i]) { pr.push(i); }
      t.step('Primes up to 30', 'Survivors: <b>' + pr.join(', ') + '</b>. We only needed to sieve with primes up to √n. Time <b>O(n log log n)</b>, memory O(n) bits. For huge ranges use a segmented sieve; for one number use trial division or Miller-Rabin.', { alt: pr.map(pos), note: ['count: ' + pr.length] });
    }
  });

  /* 15.3 Multi-source BFS: rotting oranges */
  V.table('dsalab', '15.3', {
    rows: 4, cols: 5, title: 'Multi-source BFS: spread from every source at once', sub: 'R = rotten, F = fresh, . = empty. Each minute rot spreads to 4-neighbours. How long until all rot?', noteTitle: 'MINUTES', blank: '.',
    run: function (t) {
      var g = ['RFF.F', 'FF.FF', '.FFRF', 'F.FFF'].map(function (s) { return s.split(''); }), q = [], r, c, min = 0, fresh = 0;
      for (r = 0; r < 4; r++) for (c = 0; c < 5; c++) { t.set(r, c, g[r][c]); if (g[r][c] === 'R') q.push([r, c]); if (g[r][c] === 'F') fresh++; }
      t.step('Two rotten oranges', 'Put <b>all</b> rotten cells in the queue at time 0. BFS then explores in rings, so each cell is reached at its distance from the <b>nearest</b> source. That is the whole trick of multi-source BFS.', { cur: q, note: ['fresh: ' + fresh, 'minute 0'] });
      while (q.length && fresh > 0) {
        var nx = [], hit = [];
        q.forEach(function (p) { [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { var a = p[0] + d[0], b = p[1] + d[1]; if (a >= 0 && b >= 0 && a < 4 && b < 5 && g[a][b] === 'F') { g[a][b] = 'R'; t.set(a, b, 'R'); fresh--; nx.push([a, b]); hit.push([a, b]); } }); });
        if (!nx.length) break;
        min++; q = nx;
        t.step('Minute ' + min + ': ' + hit.length + ' oranges rot', 'Process the whole current ring, mark newly rotten cells, and queue them for the next minute. Fresh left: ' + fresh + '.', { cur: hit, note: ['minute ' + min, 'fresh left: ' + fresh] });
      }
      t.step(fresh ? 'Some oranges are unreachable' : 'All rotten after ' + min + ' minutes', fresh ? 'Fresh oranges cut off by empty cells can never rot, so the answer is −1.' : 'The answer is the number of BFS levels: <b>' + min + '</b>. O(rows × cols). Same pattern: nearest 0 in a matrix, walls-and-gates, fire spreading.', { note: ['answer: ' + (fresh ? -1 : min)] });
    }
  });

  /* 15.5 Number of islands */
  V.table('dsalab', '15.5', {
    rows: 4, cols: 5, title: 'Number of islands: flood fill', sub: '# = land, . = water. Scan the grid; each unvisited land cell starts a new flood fill.', noteTitle: 'ISLANDS', blank: '.',
    run: function (t) {
      var g = ['##..#', '#...#', '..#..', '..###'].map(function (s) { return s.split(''); }), cnt = 0, r, c;
      for (r = 0; r < 4; r++) for (c = 0; c < 5; c++) t.set(r, c, g[r][c]);
      t.step('Scan for unvisited land', 'Walk the grid cell by cell. Whenever you meet <b>#</b> that is not yet visited, that is a <b>new island</b>; flood-fill (DFS or BFS) to mark all of it.', { note: ['islands: 0'] });
      var lab = '123456789';
      for (r = 0; r < 4; r++) for (c = 0; c < 5; c++) if (g[r][c] === '#') {
        cnt++; var st = [[r, c]], cells = []; g[r][c] = lab[cnt - 1];
        while (st.length) { var p = st.pop(); cells.push(p); t.set(p[0], p[1], lab[cnt - 1]); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { var a = p[0] + d[0], b = p[1] + d[1]; if (a >= 0 && b >= 0 && a < 4 && b < 5 && g[a][b] === '#') { g[a][b] = lab[cnt - 1]; st.push([a, b]); } }); }
        t.step('Island ' + cnt + ' found at (' + r + ', ' + c + ')', 'Flood fill visits all ' + cells.length + ' connected land cells (up, down, left, right) and relabels them <b>' + cnt + '</b> so we never count them again.', { cur: cells, note: ['islands: ' + cnt] });
      }
      t.step('Answer = ' + cnt, 'Every cell is visited at most once: <b>O(rows × cols)</b>. Use union-find if land is added over time (Number of Islands II); change the neighbour rule for diagonals.', { note: ['islands: ' + cnt] });
    }
  });

  /* 9.6 N-Queens */
  V.table('dsalab', '9.6', {
    rows: 4, cols: 4, title: 'N-Queens (4×4) by backtracking', sub: 'Place one queen per row; if no safe column exists, go back and move the previous queen.', noteTitle: 'BACKTRACKING', blank: '·', legend: [['placing', 'terra'], ['removed', 'lilac'], ['queen', 'sage']],
    run: function (t) {
      var n = 4, col = [], placed = 0;
      function safe(r, c) { for (var i = 0; i < r; i++) if (col[i] === c || Math.abs(col[i] - c) === r - i) return false; return true; }
      t.step('Empty board', 'Choose a column for row 0, then row 1, and so on. A square is <b>unsafe</b> if a queen shares its column or diagonal. Rows never clash because we place one per row.', { note: ['queens placed: 0'] });
      var steps = 0;
      function solve(r) {
        if (r === n) return true;
        for (var c = 0; c < n; c++) {
          if (!safe(r, c)) continue;
          col[r] = c; t.set(r, c, 'Q'); placed++;
          t.step('Place queen at row ' + r + ', col ' + c, 'Square (' + r + ', ' + c + ') is safe, so place a queen and recurse into row ' + (r + 1) + '.', { cur: [[r, c]], note: ['queens placed: ' + placed] });
          if (solve(r + 1)) return true;
          col[r] = undefined; t.set(r, c, '·'); placed--;
          t.step('Backtrack from row ' + (r + 1), 'Row ' + (r + 1) + ' had no safe column, so <b>remove</b> the queen at (' + r + ', ' + c + ') and try the next column in row ' + r + '.', { alt: [[r, c]], note: ['queens placed: ' + placed], k: 'Backtracking = choose, explore, undo.' });
        }
        return false;
      }
      solve(0);
      t.step('Solution found', 'All 4 queens are placed with no attacks. Backtracking prunes whole branches early instead of testing all 4⁴ boards. For n = 8 there are 92 solutions; speed it up with column/diagonal bitmasks.', { note: ['queens placed: 4', 'columns: ' + col.join(', ')] });
    }
  });

  /* 5.3 KMP LPS */
  V.table('dsalab', '5.3', {
    rows: 2, cols: 7, title: 'KMP: building the LPS (failure) array', sub: 'Pattern "ababaca". lps[i] = length of the longest proper prefix that is also a suffix of pattern[0..i].', noteTitle: 'LPS', blank: '',
    run: function (t) {
      var p = 'ababaca', lps = [0], i = 1, len = 0, n = 7, k;
      for (k = 0; k < n; k++) t.set(0, k, p[k]); t.set(1, 0, 0);
      t.step('Pattern on top, lps below', 'lps[0] is always 0. We keep <b>len</b> = length of the current matched prefix and compare <code>p[i]</code> with <code>p[len]</code>.', { cur: [[1, 0]], note: ['i = 1, len = 0'] });
      while (i < n) {
        if (p[i] === p[len]) { len++; lps[i] = len; t.set(1, i, len); t.step('p[' + i + '] = p[' + (len - 1) + '] = "' + p[i] + '"', 'Match, so the border grows: lps[' + i + '] = <b>' + len + '</b>.', { cur: [[1, i]], used: [[0, i], [0, len - 1]], note: ['i = ' + i, 'len = ' + len] }); i++; }
        else if (len > 0) { var old = len; len = lps[len - 1]; t.step('Mismatch: fall back', 'p[' + i + '] ≠ p[' + old + ']. Instead of restarting, fall back to the previous border: len = lps[' + (old - 1) + '] = <b>' + len + '</b>, and compare again.', { alt: [[0, i], [0, old]], note: ['i = ' + i, 'len = ' + len], k: 'This fall-back is why KMP never moves the text pointer backwards.' }); }
        else { lps[i] = 0; t.set(1, i, 0); t.step('p[' + i + '] = "' + p[i] + '" has no border', 'No match and len is already 0, so lps[' + i + '] = 0.', { cur: [[1, i]], note: ['i = ' + i, 'len = 0'] }); i++; }
      }
      t.step('How the search uses it', 'While matching text against the pattern, a mismatch at pattern index j sends j to <b>lps[j−1]</b> instead of restarting: the matched prefix already overlaps the new attempt. Build and search are both O(n + m); naive search is O(n·m). Z-algorithm and Rabin-Karp solve the same problem differently.', { note: ['lps = [' + lps.join(', ') + ']'] });
    }
  });
})();
