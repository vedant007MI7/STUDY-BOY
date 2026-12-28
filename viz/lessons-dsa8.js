/* DSA LAB batch: cheat sheets, backtracking, divide and conquer, trees */
(function () {
  var V = window.ARCVIZ; if (!V || !V.h) return;
  var H = V.h, D = 'dsalab';
  function rng(a, b) { var r = []; for (var i = a; i <= b; i++) r.push(i); return r; }
  function cells(r, c0, c1) { var o = []; for (var i = c0; i <= c1; i++) o.push([r, i]); return o; }

  H.map(D, '2.11', 'Which search should I use?', 'Start from what you know about the data.', 'hub', [
    ['disc:find x', 'Ask about the data', 'Sorted? Unbounded? Unimodal? Do you search many times?'],
    ['Linear O(n)', 'Unsorted, search once', 'Check every item. No preparation needed.', 'unsorted'],
    ['Binary O(log n)', 'Sorted or monotonic answer', 'Also "binary search on the answer".', 'sorted'],
    ['Exponential', 'Size unknown', 'Double a bound, then binary search: O(log i).', 'unbounded'],
    ['Interpolation', 'Evenly spread values', 'Guess the position: O(log log n) average.', 'uniform'],
    ['Ternary', 'One peak or valley', 'Probe two points, drop a third.', 'unimodal'],
    ['db:Hash map O(1)', 'Many exact lookups', 'Build once, then constant-time average.', 'repeated']
  ], 'Binary search applies whenever a yes/no test flips only once.');

  H.tbl(D, '3.15', 'Sorting algorithms compared', 'Time, memory and stability decide the choice.', 9, 5, function (t) {
    t.row(0, ['sort', 'best', 'worst', 'space', 'stable']);
    [['bubble', 'n', 'n²', '1', 'yes', 'Teaching only. Stops early on sorted input.'], ['insert', 'n', 'n²', '1', 'yes', 'Great for small or nearly sorted data.'], ['select', 'n²', 'n²', '1', 'no', 'Fewest swaps, but never adapts.'], ['merge', 'nlogn', 'nlogn', 'n', 'yes', 'Predictable; the choice for linked lists and external data.'], ['quick', 'nlogn', 'n²', 'logn', 'no', 'Fastest in practice with random pivots.'], ['heap', 'nlogn', 'nlogn', '1', 'no', 'Guaranteed and in place, poor cache use.'], ['count', 'n+k', 'n+k', 'k', 'yes', 'Small integer keys only.'], ['radix', 'd(n+k)', 'd(n+k)', 'n+k', 'yes', 'Fixed-width integers and strings.']].forEach(function (r, i) {
      t.row(i + 1, r.slice(0, 5));
      t.step(r[0] + ' sort', r[5], { cur: cells(i + 1, 0, 4), note: ['worst ' + r[2] + ', stable ' + r[4]] });
    });
    t.step('How to choose', 'Need stability? merge or Timsort. Tight memory? heap. General purpose? the library sort (Timsort or introsort). Small integer range? counting or radix.', { note: ['comparisons ≥ n log n'], k: 'No comparison sort can beat Ω(n log n) in the worst case.' });
  }, { nt: 'COMPARISON' });

  /* ---------- backtracking ---------- */
  H.tree(D, '9.1', 'The backtracking template: choose, explore, undo', 'Every subset of {1, 2} is a path of yes/no decisions.', ['{}', '1', '{}', '12', '1', '2', '{}'], function (s) {
    s('Start with an empty choice', 'At each level we decide one item: take it (left) or skip it (right).', { cur: 'n0', note: ['path: []'] });
    s('Choose 1', 'Add 1 to the path and recurse.', { cur: 'n1', vis: ['n0'], note: ['path: [1]'] });
    s('Choose 2: a leaf', 'No items left: <b>record {1,2}</b>.', { cur: 'n3', vis: ['n0', 'n1'], note: ['found: 12'] });
    s('Undo, skip 2', 'Remove 2 from the path, take the other branch and record {1}.', { cur: 'n4', vis: ['n0', 'n1', 'n3'], note: ['found: 12, 1'] });
    s('Undo 1 as well', 'Back at the root, take the "skip 1" branch.', { cur: 'n2', vis: ['n0', 'n1', 'n3', 'n4'], note: ['path: []'] });
    s('Remaining leaves', 'Record {2} and {}.', { cur: ['n5', 'n6'], vis: ['n0', 'n1', 'n2', 'n3', 'n4'], note: ['found: 12, 1, 2, {}'] });
    s('The template', '<code>if done: record; for each choice: apply; recurse; undo</code>. Prune a branch as soon as it cannot lead to an answer. Cost is the number of nodes: often <b>O(2ⁿ)</b> or <b>O(n!)</b>.', { vis: ['n0', 'n1', 'n2', 'n3', 'n4', 'n5', 'n6'], note: ['4 subsets = 2²'], k: 'Backtracking is DFS over a tree of decisions.' });
  }, { nt: 'DECISIONS' });

  (function () {
    var nodes = { r: [0, -2.3], a: [-2.4, -.3], b: [0, -.3], c: [2.4, -.3], l0: [-3.1, 1.9], l1: [-1.8, 1.9], l2: [-.65, 1.9], l3: [.65, 1.9], l4: [1.8, 1.9], l5: [3.1, 1.9] };
    var edges = [['r', 'a'], ['r', 'b'], ['r', 'c'], ['a', 'l0'], ['a', 'l1'], ['b', 'l2'], ['b', 'l3'], ['c', 'l4'], ['c', 'l5']];
    H.graph(D, '9.3', 'Permutations of [1, 2, 3]', 'At each position pick any unused number.', nodes, edges, function (s) {
      var par = { l0: 'a', l1: 'a', l2: 'b', l3: 'b', l4: 'c', l5: 'c' }, vis = ['r'], found = [], perm = ['123', '132', '213', '231', '312', '321'];
      s('Empty permutation', 'Three choices for the first position.', { cur: 'r', note: ['used: none'] });
      ['l0', 'l1', 'l2', 'l3', 'l4', 'l5'].forEach(function (l, i) {
        found.push(perm[i]); if (vis.indexOf(par[l]) < 0) vis.push(par[l]);
        s('Path → ' + perm[i], (i % 2 === 0 ? 'Fix <b>' + perm[i][0] + '</b> first, then ' : 'Undo the last choice and try the other: ') + 'complete it to ' + perm[i] + ' and record.', { cur: l, vis: vis.slice(), tree: [['r', par[l]], [par[l], l]], note: ['found: ' + found.join(' ')] });
        vis.push(l);
      });
      s('n! results', '3! = 6. Track used items with a boolean array or swap in place. With duplicates, sort first and skip a value equal to the previous unused one. <b>O(n·n!)</b>.', { vis: vis, note: ['6 permutations'], k: 'Order matters, so every unused item is a candidate.' });
    }, { text: { r: '•', a: '1', b: '2', c: '3', l0: '123', l1: '132', l2: '213', l3: '231', l4: '312', l5: '321' }, nt: 'PERMUTE', nw: 1 });
    H.graph(D, '9.4', 'Combinations: choose 2 of 4', 'Only move forward, so each set is produced once.', nodes, edges, function (s) {
      var par = { l0: 'a', l1: 'a', l2: 'a', l3: 'b', l4: 'b', l5: 'c' }, ed = [['r', 'a'], ['r', 'b'], ['r', 'c'], ['a', 'l0'], ['a', 'l1'], ['a', 'l2'], ['b', 'l3'], ['b', 'l4'], ['c', 'l5']], combo = ['12', '13', '14', '23', '24', '34'], vis = ['r'], found = [];
      s('Start index', 'The first pick is 1, 2 or 3 (4 alone could not be followed by anything).', { cur: 'r', edges: ed, note: ['C(4,2) = 6'] });
      ['l0', 'l1', 'l2', 'l3', 'l4', 'l5'].forEach(function (l, i) {
        found.push(combo[i]); if (vis.indexOf(par[l]) < 0) vis.push(par[l]);
        s('Take {' + combo[i][0] + ',' + combo[i][1] + '}', 'The second number is always <b>larger</b> than the first, so {2,1} never repeats {1,2}.', { cur: l, vis: vis.slice(), edges: ed, tree: [['r', par[l]], [par[l], l]], note: ['found: ' + found.join(' ')] });
        vis.push(l);
      });
      s('Pruning', 'Stop when too few numbers remain to fill the k slots. Output size is <b>C(n,k)</b>.', { vis: vis, edges: ed, note: ['prune: not enough left'], k: 'Pass a start index; never look back.' });
    }, { text: { r: '•', a: '1', b: '2', c: '3', l0: '12', l1: '13', l2: '14', l3: '23', l4: '24', l5: '34' }, nt: 'COMBINE', nw: 1 });
  })();

  H.graph(D, '9.5', 'Combination sum: reach 7 from {2, 3, 6, 7}', 'Numbers may be reused. Nodes show what is still needed.', { r: [0, -2.4], a: [-2.2, -.9], b: [0, -.9], c: [1.6, -.9], d: [3.1, -.9], aa: [-2.8, .7], ab: [-1, .7], aaa: [-3.4, 2.2], aab: [-2, 2.2] }, [['r', 'a'], ['r', 'b'], ['r', 'c'], ['r', 'd'], ['a', 'aa'], ['a', 'ab'], ['aa', 'aaa'], ['aa', 'aab']], function (s) {
    s('Need 7', 'Try candidates in sorted order, never going back to a smaller one.', { cur: 'r', note: ['path: []'] });
    s('Take 2 → need 5', 'Reuse is allowed, so 2 can be picked again.', { cur: 'a', vis: ['r'], note: ['path: [2]'] });
    s('Take 2 → need 3', 'Path [2,2].', { cur: 'aa', vis: ['r', 'a'], note: ['path: [2,2]'] });
    s('Take 2 → need 1: dead end', 'Every candidate exceeds 1, so <b>prune</b> and backtrack.', { cur: 'aaa', vis: ['r', 'a', 'aa'], note: ['prune: 2 > 1'] });
    s('Take 3 → need 0', '<b>[2,2,3]</b> is a solution.', { cur: 'aab', vis: ['r', 'a', 'aa', 'aaa'], tree: [['r', 'a'], ['a', 'aa'], ['aa', 'aab']], note: ['found: 223'] });
    s('Other branches', '[2,3] leaves 2, but we may not go back to 2. Branches starting with 3 or 6 also die.', { cur: ['ab', 'b', 'c'], vis: ['r', 'a', 'aa', 'aaa', 'aab'], note: ['found: 223'] });
    s('Take 7 → need 0', '<b>[7]</b> is the second solution.', { cur: 'd', vis: ['r', 'a', 'b', 'c', 'aa', 'ab', 'aaa', 'aab'], tree: [['r', 'd']], note: ['found: 223, 7'] });
    s('When each number is used once', 'Recurse with <code>i + 1</code> and skip equal neighbours at the same depth: <code>if (i &gt; start &amp;&amp; a[i] == a[i-1]) continue</code>. That removes duplicate combinations.', { vis: ['r', 'a', 'b', 'c', 'd', 'aa', 'ab', 'aaa', 'aab'], note: ['sort, then skip repeats'], k: 'Sorting enables both pruning and duplicate skipping.' });
  }, { text: { r: '7', a: '5', b: '4', c: '1', d: '0', aa: '3', ab: '2', aaa: '1', aab: '0' }, nt: 'REMAINING', nw: .95 });

  H.tbl(D, '9.7', 'Sudoku solver (4×4)', 'Fill the first empty cell with a legal digit; if stuck, undo and try the next.', 4, 4, function (t) {
    var g = [[1, 0, 0, 0], [0, 0, 1, 0], [0, 4, 0, 0], [0, 0, 0, 2]], n = 0;
    for (var r = 0; r < 4; r++) for (var c = 0; c < 4; c++) t.set(r, c, g[r][c] || '');
    function ok(r, c, v) { for (var i = 0; i < 4; i++) if (g[r][i] === v || g[i][c] === v) return false; var br = r - r % 2, bc = c - c % 2; for (var a = br; a < br + 2; a++) for (var b = bc; b < bc + 2; b++) if (g[a][b] === v) return false; return true; }
    t.step('The puzzle', 'Each row, column and 2×2 box must contain 1–4 once.', { note: ['12 empty cells'] });
    (function solve() {
      for (var r = 0; r < 4; r++) for (var c = 0; c < 4; c++) if (!g[r][c]) {
        for (var v = 1; v <= 4; v++) if (ok(r, c, v)) {
          g[r][c] = v; t.set(r, c, v); if (n++ < 16) t.step('Try ' + v + ' at (' + r + ',' + c + ')', 'It does not clash with its row, column or box.', { cur: [[r, c]] });
          if (solve()) return true;
          g[r][c] = 0; t.set(r, c, ''); if (n++ < 16) t.step('Backtrack from (' + r + ',' + c + ')', 'No digit works further on, so undo ' + v + ' and try the next one.', { cur: [[r, c]] });
        }
        return false;
      }
      return true;
    })();
    t.step('Solved', 'Choosing the cell with the <b>fewest candidates</b> first and keeping bitmasks of used digits makes a 9×9 solver very fast.', { note: ['constraints prune early'], k: 'Check constraints before recursing, not after.' });
  }, { nt: 'SUDOKU' });

  H.tbl(D, '9.8', 'Rat in a maze', 'Depth-first search from the top-left to the bottom-right, marking and unmarking cells.', 4, 4, function (t) {
    var M = [[1, 1, 1, 1], [1, 0, 1, 0], [1, 1, 0, 0], [0, 1, 1, 1]], seen = {}, path = [];
    for (var r = 0; r < 4; r++) for (var c = 0; c < 4; c++) t.set(r, c, M[r][c] ? '' : '■');
    t.set(0, 0, 'S'); t.set(3, 3, 'E');
    t.step('The maze', '■ is a wall. From S we may move down, right, left or up.', { note: ['goal: reach E'] });
    var dirs = [[0, 1, 'right'], [1, 0, 'down'], [0, -1, 'left'], [-1, 0, 'up']];
    (function go(r, c) {
      seen[r + ',' + c] = 1; path.push([r, c]);
      t.step('Visit (' + r + ',' + c + ')', 'Mark the cell so we do not walk in circles.', { cur: [[r, c]], used: path.slice(0, -1), note: ['path length ' + path.length] });
      if (r === 3 && c === 3) return true;
      for (var i = 0; i < 4; i++) { var a = r + dirs[i][0], b = c + dirs[i][1]; if (a >= 0 && b >= 0 && a < 4 && b < 4 && M[a][b] && !seen[a + ',' + b] && go(a, b)) return true; }
      path.pop(); t.step('Dead end: leave (' + r + ',' + c + ')', 'No unvisited open neighbour. Remove it from the path and backtrack.', { alt: [[r, c]], used: path.slice() });
      return false;
    })(0, 0);
    t.step('Path found', 'Time is exponential for listing all paths (unmark cells on the way back). For just the <b>shortest</b> path use BFS instead.', { used: path, note: ['moves: ' + (path.length - 1)], k: 'DFS finds a path; BFS finds the shortest.' });
  }, { nt: 'MAZE' });

  H.tbl(D, '9.9', 'Word search in a grid', 'Match letter by letter with DFS; a cell cannot be reused in the same path.', 3, 4, function (t) {
    var B = ['ABCE', 'SFCS', 'ADEE'], w = 'ABCCED', used = {}, path = [];
    for (var r = 0; r < 3; r++) for (var c = 0; c < 4; c++) t.set(r, c, B[r][c]);
    t.step('Find "ABCCED"', 'Start from every cell that holds "A".', { note: ['word: ABCCED'] });
    (function go(r, c, k) {
      if (r < 0 || c < 0 || r > 2 || c > 3 || used[r + ',' + c] || B[r][c] !== w[k]) return false;
      used[r + ',' + c] = 1; path.push([r, c]);
      t.step('Match "' + w[k] + '" (letter ' + (k + 1) + ')', 'Mark this cell as used and look at the 4 neighbours for "' + (w[k + 1] || '') + '".', { cur: [[r, c]], used: path.slice(0, -1), note: ['so far: ' + w.slice(0, k + 1)] });
      if (k === w.length - 1) return true;
      if (go(r - 1, c, k + 1) || go(r + 1, c, k + 1) || go(r, c - 1, k + 1) || go(r, c + 1, k + 1)) return true;
      delete used[r + ',' + c]; path.pop(); return false;
    })(0, 0, 0);
    t.step('Word found', '<b>O(cells · 3^L)</b>: after the first step only 3 directions are new. Prune early by checking letter counts.', { used: path, note: ['found ✓'], k: 'Unmark on the way back so other paths can use the cell.' });
  }, { nt: 'WORD SEARCH' });

  H.graph(D, '9.10', 'Palindrome partitioning of "aab"', 'Cut off a palindromic prefix, then solve the rest.', { r: [0, -2.3], a: [-1.8, -.6], aa: [1.8, -.6], b: [-1.8, 1], e2: [1.8, 1], e1: [-1.8, 2.4] }, [['r', 'a'], ['r', 'aa'], ['a', 'b'], ['aa', 'e2'], ['b', 'e1']], function (s) {
    s('Whole string "aab"', 'Possible first pieces: "a", "aa", "aab". Only palindromes are allowed.', { cur: 'r', note: ['rest: aab'] });
    s('Cut "a"', 'Rest is "ab".', { cur: 'a', vis: ['r'], note: ['path: a'] });
    s('Cut "a" again', 'Rest is "b" ("ab" is not a palindrome).', { cur: 'b', vis: ['r', 'a'], note: ['path: a | a'] });
    s('Cut "b": done', 'Nothing left: record <b>a | a | b</b>.', { cur: 'e1', vis: ['r', 'a', 'b'], tree: [['r', 'a'], ['a', 'b'], ['b', 'e1']], note: ['found: a|a|b'] });
    s('Back to the root: cut "aa"', 'Rest is "b".', { cur: 'aa', vis: ['r', 'a', 'b', 'e1'], note: ['path: aa'] });
    s('Cut "b": done', 'Record <b>aa | b</b>. "aab" itself is not a palindrome.', { cur: 'e2', vis: ['r', 'a', 'b', 'e1', 'aa'], tree: [['r', 'aa'], ['aa', 'e2']], note: ['found: a|a|b, aa|b'] });
    s('Speed-up', 'Precompute <code>isPal[i][j]</code> with DP so each check is O(1). Worst case 2^(n−1) partitions.', { vis: ['r', 'a', 'aa', 'b', 'e1', 'e2'], note: ['O(n·2ⁿ)'], k: 'Choose a prefix, recurse on the suffix.' });
  }, { text: { r: 'aab', a: 'a', aa: 'aa', b: 'a', e1: 'b', e2: 'b' }, nt: 'PARTITION', nw: 1.05 });

  (function () {
    var nodes = { r: [0, -2.3], a: [-2.5, -.3], b: [0, -.3], c: [2.5, -.3] }, edges = [['r', 'a'], ['r', 'b'], ['r', 'c']], text = { r: '•', a: 'a', b: 'b', c: 'c' };
    ['a', 'b', 'c'].forEach(function (p, i) { ['d', 'e', 'f'].forEach(function (q, j) { var id = p + q, k = i * 3 + j; nodes[id] = [-3.6 + k * .9, 1.6 + (j % 2) * .5]; edges.push([p, id]); text[id] = id; }); });
    H.graph(D, '9.12', 'Letter combinations for "23"', 'Each digit is one level of choices.', nodes, edges, function (s) {
      var out = [], vis = ['r'];
      s('Digit 2 = abc, digit 3 = def', 'The tree has one level per digit.', { cur: 'r', note: ['3 × 3 = 9'] });
      ['a', 'b', 'c'].forEach(function (p) {
        var kids = [p + 'd', p + 'e', p + 'f']; out = out.concat(kids);
        s('Choose "' + p + '"', 'Recurse into the next digit and collect ' + kids.join(', ') + '.', { cur: [p].concat(kids), vis: vis.slice(), tree: kids.map(function (k) { return [p, k]; }), note: [out.join(' ')] });
        vis = vis.concat([p], kids);
      });
      s('9 combinations', 'Time is <b>O(n·4ⁿ)</b> at worst (digits 7 and 9 have four letters). An iterative queue that extends every partial string works too.', { vis: vis, note: ['9 results'], k: 'Fixed depth, fixed choices: a Cartesian product.' });
    }, { text: text, nt: 'PHONE PAD', nw: .85 });
  })();

  H.tbl(D, '9.13', 'Restore IP addresses from "101023"', 'Cut the digits into 4 parts, each 0–255 with no leading zero.', 6, 4, function (t) {
    var s = '101023', res = [];
    function valid(x) { return x.length === 1 || (x[0] !== '0' && +x <= 255); }
    t.row(0, ['part 1', 'part 2', 'part 3', 'part 4']);
    t.step('Three dots to place', 'At each step take 1, 2 or 3 digits.', { note: ['digits: 101023'] });
    (function go(i, parts) {
      if (parts.length === 4) { if (i === s.length) { res.push(parts.slice()); t.row(res.length, parts); t.step(parts.join('.'), 'All digits used in exactly four valid parts.', { cur: cells(res.length, 0, 3), note: ['found ' + res.length] }); } return; }
      var left = 4 - parts.length, rem = s.length - i; if (rem < left || rem > left * 3) return;
      for (var L = 1; L <= 3 && i + L <= s.length; L++) { var x = s.substr(i, L); if (valid(x)) { parts.push(x); go(i + L, parts); parts.pop(); } }
    })(0, []);
    t.step(res.length + ' addresses', 'Pruning: stop if the remaining digits are too few or too many for the parts left, and never accept "02". The tree is at most 3⁴, so it is effectively O(1).', { note: ['prune by length'], k: 'Validate each segment before going deeper.' });
  }, { nt: 'RESTORE IP' });

  (function () {
    var N = { a: [-2.4, -1.6], b: [2.4, -1.6], c: [2.4, 1.6], d: [-2.4, 1.6] }, E = [['a', 'b'], ['b', 'c'], ['c', 'd'], ['d', 'a'], ['a', 'c']];
    H.graph(D, '9.14', 'M-coloring: no neighbours share a colour', 'Colour vertices one at a time with at most 3 colours.', N, E, function (s) {
      var col = {}, order = ['a', 'b', 'c', 'd'], tints = ['terra', 'sage', 'sky'], names = ['red', 'green', 'blue'], txt = function () { var o = {}; for (var k in col) o[k] = tints[col[k]]; return o; };
      var adj = { a: ['b', 'd', 'c'], b: ['a', 'c'], c: ['b', 'd', 'a'], d: ['c', 'a'] };
      s('Four vertices, five edges', 'Try colours in order: red, green, blue.', { note: ['m = 3'] });
      order.forEach(function (v) {
        for (var k = 0; k < 3; k++) {
          var clash = adj[v].filter(function (u) { return col[u] === k; })[0];
          if (!clash) { col[v] = k; s(v.toUpperCase() + ' = ' + names[k], 'No coloured neighbour uses ' + names[k] + '.', { tint: txt(), note: ['coloured ' + Object.keys(col).length + ' of 4'] }); break; }
          s(v.toUpperCase() + ' cannot be ' + names[k], 'Neighbour ' + clash.toUpperCase() + ' already has it.', { tint: txt(), cur: clash, note: ['try next colour'] });
        }
      });
      s('Valid colouring', 'If no colour fits, uncolour the previous vertex and continue there. Deciding 3-colourability is <b>NP-complete</b>; worst case O(mⁿ). Used for scheduling and register allocation.', { tint: txt(), note: ['3 colours suffice'], k: 'Backtrack as soon as a constraint is violated.' });
    }, { text: { a: 'A', b: 'B', c: 'C', d: 'D' }, nt: 'COLORING' });

    H.graph(D, '9.15', 'Hamiltonian path: visit every vertex once', 'Extend a path, and back up when it gets stuck.', { a: [-3, 0], b: [-1, 0], c: [1.2, -1.6], d: [1.2, 1.6], e: [3.2, -1.6] }, [['a', 'b'], ['b', 'c'], ['b', 'd'], ['c', 'd'], ['c', 'e']], function (s) {
      var adj = { a: ['b'], b: ['a', 'c', 'd'], c: ['d', 'e', 'b'], d: ['b', 'c'], e: ['c'] }, path = [], n = 0;
      function tr() { var o = []; for (var i = 0; i + 1 < path.length; i++) o.push([path[i], path[i + 1]]); return o; }
      s('Start at A', 'We need a path through all 5 vertices.', { cur: 'a', note: ['need 5 vertices'] });
      (function go(v) {
        path.push(v); if (n++ < 12) s('Extend to ' + v.toUpperCase(), 'Path: ' + path.join('-').toUpperCase() + '.', { cur: v, vis: path.slice(0, -1), tree: tr(), note: [path.join(' ').toUpperCase()] });
        if (path.length === 5) return true;
        for (var i = 0; i < adj[v].length; i++) if (path.indexOf(adj[v][i]) < 0 && go(adj[v][i])) return true;
        path.pop(); if (n++ < 12) s('Stuck at ' + v.toUpperCase() + ': back up', 'All neighbours are used already.', { alt: [v], vis: path.slice(), tree: tr(), note: [path.join(' ').toUpperCase()] });
        return false;
      })('a');
      s('Path found', path.join(' → ').toUpperCase() + '. No efficient general algorithm is known (NP-complete); for n ≤ 20 use bitmask DP in O(2ⁿ·n²).', { vis: path, tree: tr(), note: ['NP-complete'], k: 'Visiting every vertex is far harder than every edge.' });
    }, { text: { a: 'A', b: 'B', c: 'C', d: 'D', e: 'E' }, nt: 'PATH' });
  })();

  H.tbl(D, '9.16', "Knight's tour (Warnsdorff)", 'Always move to the square with the fewest onward moves.', 5, 5, function (t) {
    var B = [], r, c; for (r = 0; r < 5; r++) B.push([0, 0, 0, 0, 0]);
    var mv = [[2, 1], [1, 2], [-1, 2], [-2, 1], [-2, -1], [-1, -2], [1, -2], [2, -1]];
    function free(a, b) { return a >= 0 && b >= 0 && a < 5 && b < 5 && !B[a][b]; }
    function deg(a, b) { return mv.filter(function (m) { return free(a + m[0], b + m[1]); }).length; }
    t.step('Visit all 25 squares once', 'Plain backtracking explores a huge tree. A good move order finds a tour almost directly.', { note: ['start: corner'] });
    var x = 0, y = 0;
    for (var k = 1; k <= 25; k++) {
      B[x][y] = k; t.set(x, y, k);
      var nxt = mv.map(function (m) { return [x + m[0], y + m[1]]; }).filter(function (p) { return free(p[0], p[1]); });
      nxt.sort(function (p, q) { return deg(p[0], p[1]) - deg(q[0], q[1]); });
      if (k <= 8 || k % 4 === 0 || k === 25) t.step('Move ' + k, nxt.length ? 'Candidates have ' + nxt.map(function (p) { return deg(p[0], p[1]); }).join(', ') + ' onward moves: pick the <b>smallest</b>.' : 'The last square.', { cur: [[x, y]], used: nxt, note: ['visited ' + k + ' of 25'] });
      if (!nxt.length) break; x = nxt[0][0]; y = nxt[0][1];
    }
    t.step('Tour complete', 'Visiting hard squares first avoids stranding them. It is a heuristic, so keep backtracking as a fallback.', { note: ['near-linear in practice'], k: 'Good ordering is as powerful as pruning.' });
  }, { nt: 'KNIGHT' });

  H.graph(D, '9.17', 'Branch and bound: 0/1 knapsack', 'Skip a branch when even its optimistic bound cannot beat the best so far. Capacity 10.', { r: [0, -2.3], t: [-2, -.6], s: [2, -.6], tt: [-3.2, 1.1], ts: [-1, 1.1], st: [1, 1.1], tsx: [-1, 2.5] }, [['r', 't'], ['r', 's'], ['t', 'tt'], ['t', 'ts'], ['s', 'st'], ['ts', 'tsx']], function (s) {
    s('Items by value/weight', '(40,4), (42,7), (25,5), (12,3). The bound fills remaining space with fractions: 40 + 42·6/7 = <b>76</b>.', { cur: 'r', note: ['best = 0'] });
    s('Take item 1', 'Value 40, weight 4. Bound still 76.', { cur: 't', vis: ['r'], note: ['best = 40'] });
    s('Also take item 2?', 'Weight 4 + 7 = 11 > 10: <b>infeasible</b>, cut.', { cur: 'tt', vis: ['r', 't'], tint: { tt: 'lilac' }, note: ['over capacity'] });
    s('Skip item 2', 'Bound = 40 + 25 + 12·(1/3) = 69, still worth exploring.', { cur: 'ts', vis: ['r', 't'], note: ['bound 69'] });
    s('Take item 3', '40 + 25 = 65 with weight 9. New best.', { cur: 'tsx', vis: ['r', 't', 'ts'], tree: [['r', 't'], ['t', 'ts'], ['ts', 'tsx']], note: ['best = 65'] });
    s('Skip item 1 entirely', 'Bound = 42 + 25·(3/5) = 57 < 65.', { cur: 's', vis: ['r', 't', 'ts', 'tsx'], note: ['57 < 65'] });
    s('Prune that whole subtree', 'Nothing below it can beat 65, so we never explore it.', { cur: 's', tint: { s: 'lilac', st: 'lilac' }, vis: ['r', 't', 'ts', 'tsx'], note: ['best = 65'], k: 'A good bound plus a good first answer prunes the most.' });
  }, { text: { r: '76', t: '40', s: '57', tt: '✕', ts: '69', st: '–', tsx: '65' }, nt: 'BOUND', nw: .95 });

  H.tbl(D, '9.18', 'Algorithm X for exact cover', 'Choose rows so every column is covered exactly once.', 7, 8, function (t) {
    var R = { A: [1, 4, 7], B: [1, 4], C: [4, 5, 7], D: [3, 5, 6], E: [2, 3, 6, 7], F: [2, 7] }, names = 'ABCDEF';
    t.row(0, ['row', 1, 2, 3, 4, 5, 6, 7]);
    names.split('').forEach(function (n, i) { t.set(i + 1, 0, n); for (var c = 1; c <= 7; c++) t.set(i + 1, c, R[n].indexOf(c) >= 0 ? 1 : ''); });
    function line(n) { var i = names.indexOf(n) + 1; return cells(i, 0, 7); }
    function col(c) { return rng(1, 6).map(function (i) { return [i, c]; }); }
    t.step('The matrix', 'Pick the column with the fewest 1s first. Column 1 is covered by A or B.', { cur: col(1), note: ['columns 1–7'] });
    t.step('Try row A', 'A covers 1, 4, 7. Remove those columns and every row that clashes (B, C, E, F).', { cur: line('A'), dim: line('B').concat(line('C'), line('E'), line('F')), note: ['chosen: A'] });
    t.step('Column 2 is now empty', 'No remaining row covers column 2: <b>dead end</b>. Restore everything and try B.', { cur: col(2), dim: line('B').concat(line('C'), line('E'), line('F')), note: ['backtrack'] });
    t.step('Try row B', 'B covers 1 and 4. Rows A and C clash.', { cur: line('B'), dim: line('A').concat(line('C')), note: ['chosen: B'] });
    t.step('Then row D', 'D covers 3, 5, 6. Row E clashes.', { cur: line('D'), used: line('B'), dim: line('A').concat(line('C'), line('E')), note: ['chosen: B D'] });
    t.step('Then row F: solved', 'F covers 2 and 7. Every column is covered exactly once.', { cur: line('F'), used: line('B').concat(line('D')), note: ['solution: B D F'] });
    t.step('Dancing Links', 'Knuth stores the 1s in doubly linked circular lists, so removing and restoring a node is O(1): <code>L[R[x]] = L[x]</code> and back. Solves sudoku and tiling puzzles fast.', { used: line('B').concat(line('D'), line('F')), note: ['DLX'], k: 'Make undo as cheap as do.' });
  }, { nt: 'EXACT COVER' });

  /* ---------- divide and conquer ---------- */
  H.tree(D, '10.1', 'Divide, conquer, combine', 'Split the problem, solve the pieces the same way, merge the answers.', [8, 4, 4, 2, 2, 2, 2], function (s) {
    s('A problem of size 8', 'Too big to solve directly.', { cur: 'n0', note: ['size 8'] });
    s('Divide', 'Split into independent halves.', { cur: ['n1', 'n2'], vis: ['n0'], note: ['two of size 4'] });
    s('Recurse', 'Split again until the pieces are trivial (the <b>base case</b>).', { cur: ['n3', 'n4', 'n5', 'n6'], vis: ['n0', 'n1', 'n2'], note: ['base case: size 2'] });
    s('Combine upward', 'Merge the child answers into the parent answer.', { cur: ['n1', 'n2'], vis: ['n3', 'n4', 'n5', 'n6'], tree: [['n1', 'n3'], ['n1', 'n4'], ['n2', 'n5'], ['n2', 'n6']], note: ['combine pairs'] });
    s('Final answer', 'Combine at the root.', { cur: 'n0', vis: ['n1', 'n2', 'n3', 'n4', 'n5', 'n6'], tree: [['n0', 'n1'], ['n0', 'n2']], note: ['done'] });
    s('Cost', 'T(n) = a·T(n/b) + f(n), solved with the Master Theorem. If subproblems <b>overlap</b>, use dynamic programming instead.', { vis: ['n0', 'n1', 'n2', 'n3', 'n4', 'n5', 'n6'], note: ['independent parts'], k: 'D&C: independent subproblems. DP: shared ones.' });
  }, { nt: 'D & C' });

  H.map(D, '10.2', 'Three classics, one idea', 'Where the work happens differs.', 'vs', [
    ['Merge sort', 'Merge sort: easy split, hard combine', 'Cut in the middle, sort halves, then merge in O(n). T = 2T(n/2) + n = Θ(n log n).'],
    ['Quick sort', 'Quick sort: hard split, free combine', 'Partition around a pivot in O(n); the halves need no merging. Average n log n, worst n².', ''],
    ['Binary search', 'Binary search: only one branch', 'T = T(n/2) + 1 = Θ(log n). Discarding half is "conquer" without "combine".'],
    ['chip:T(n)=aT(n/b)+f', 'Read the recurrence', 'a = number of calls, b = shrink factor, f(n) = split and combine cost.', '']
  ], 'Ask where the work is: splitting or combining.');

  H.graph(D, '10.3', 'Closest pair of points', 'Split by x, solve each side, then check a thin strip.', { a: [-3.3, -1.2], b: [-2.2, 1.4], c: [-1.1, -.2], d: [.35, .1], e: [1.8, -1.7], f: [3.2, 1.2] }, [], function (s) {
    var all = ['a', 'b', 'c', 'd', 'e', 'f'];
    s('Brute force is O(n²)', 'Six points, 15 pairs. Divide and conquer does O(n log n).', { note: ['sort by x once'] });
    s('Split at the median x', 'Left: A, B, C. Right: D, E, F.', { q: ['a', 'b', 'c'], alt: ['d', 'e', 'f'], note: ['two halves'] });
    s('Solve the left', 'The closest left pair is B–C (or A–C): distance d₁.', { cur: ['a', 'c'], edges: [['a', 'c']], note: ['d1 ≈ 2.4'] });
    s('Solve the right', 'The closest right pair is D–E: distance d₂.', { cur: ['d', 'e'], edges: [['d', 'e']], note: ['d2 ≈ 2.3'] });
    s('Check the strip', 'Only points within d = min(d₁,d₂) of the dividing line can do better. Sorted by y, each needs to see only a few neighbours.', { q: ['c', 'd'], edges: [['c', 'd']], note: ['cross pair C–D'] });
    s('Winner: C–D', 'Distance ≈ 1.5, shorter than both sides. Total <b>O(n log n)</b> when the y-order is merged during recursion.', { cur: ['c', 'd'], tree: [['c', 'd']], note: ['d ≈ 1.5'], k: 'The strip check is linear thanks to the packing argument.' });
  }, { text: { a: 'A', b: 'B', c: 'C', d: 'D', e: 'E', f: 'F' }, nt: 'CLOSEST PAIR' });

  H.tbl(D, '10.4', "Strassen's matrix multiplication", 'Seven multiplications instead of eight for 2×2 blocks.', 5, 7, function (t) {
    t.row(0, ['A', 1, 2, '', 'B', 5, 6]); t.row(1, ['', 3, 4, '', '', 7, 8]);
    t.step('The usual way needs 8 products', 'For blocks this gives T = 8T(n/2) + n² = O(n³).', { note: ['A × B'] });
    var M = [['M1', '(1+4)(5+8)', 65], ['M2', '(3+4)·5', 35], ['M3', '1·(6−8)', -2], ['M4', '4·(7−5)', 8], ['M5', '(1+2)·8', 24], ['M6', '(3−1)(5+6)', 22], ['M7', '(2−4)(7+8)', -30]];
    for (var c = 0; c < 7; c++) t.set(2, c, M[c][0]);
    M.forEach(function (m, i) { t.set(3, i, m[2]); t.step(m[0] + ' = ' + m[1], 'One multiplication (of sums or differences): <b>' + m[2] + '</b>.', { cur: [[3, i]], note: ['multiplication ' + (i + 1) + ' of 7'] }); });
    t.row(4, ['C:', 19, 22, 43, 50]);
    t.step('Combine with additions only', 'C11 = M1+M4−M5+M7 = 19, C12 = M3+M5 = 22, C21 = M2+M4 = 43, C22 = M1−M2+M3+M6 = 50.', { cur: cells(4, 1, 4), note: ['C = [[19,22],[43,50]]'] });
    t.step('Why it matters', 'T = 7T(n/2) + n² = <b>O(n^2.81)</b>. Worth it only for large matrices; extra additions and rounding error are the price.', { note: ['7 instead of 8'], k: 'Saving one recursive call changes the exponent.' });
  }, { nt: 'STRASSEN' });

  H.tbl(D, '10.5', 'Karatsuba multiplication', 'Three multiplications instead of four.', 4, 4, function (t) {
    t.row(0, ['1234', '×', '5678', '']);
    t.step('Split each number in halves', 'a = 12, b = 34, c = 56, d = 78. The school method needs ac, ad, bc, bd.', { note: ['4 products → 3'] });
    t.row(1, ['a=12', 'b=34', 'c=56', 'd=78']); t.step('The halves', 'x = a·100 + b, y = c·100 + d.', { cur: cells(1, 0, 3) });
    t.set(2, 0, 672); t.step('z2 = a·c = 672', 'First multiplication.', { cur: [[2, 0]], used: [[1, 0], [1, 2]] });
    t.set(2, 1, 2652); t.step('z0 = b·d = 2652', 'Second multiplication.', { cur: [[2, 1]], used: [[1, 1], [1, 3]] });
    t.set(2, 2, 6164); t.step('(a+b)(c+d) = 46·134 = 6164', 'Third multiplication.', { cur: [[2, 2]] });
    t.set(2, 3, 2840); t.step('z1 = 6164 − 672 − 2652 = 2840', 'This equals ad + bc without computing them separately.', { cur: [[2, 3]], used: [[2, 0], [2, 1], [2, 2]] });
    t.set(3, 0, 7006652); t.step('Assemble', 'z2·10⁴ + z1·10² + z0 = <b>7006652</b>.', { cur: [[3, 0]], note: ['1234 × 5678'] });
    t.step('Complexity', 'T = 3T(n/2) + n = <b>O(n^1.585)</b>, better than O(n²). Big-integer libraries use it for medium sizes, FFT for huge ones.', { note: ['used by BigInt libs'], k: 'Trade a multiplication for a few additions.' });
  }, { nt: 'KARATSUBA' });

  H.arr(D, '10.6', 'Counting inversions with merge sort', 'An inversion is a pair in the wrong order.', [5, 3, 2, 4, 1], function (c, s) {
    var inv = 0;
    s('How unsorted is it?', 'Checking every pair is O(n²). Merge sort can count while it sorts.', { note: ['inversions: 0'] });
    (function sort(l, r) {
      if (r - l < 2) return; var m = (l + r) >> 1; sort(l, m); sort(m, r);
      var L = c.a.slice(l, m), R = c.a.slice(m, r), i = 0, j = 0, out = [], add = 0;
      while (i < L.length || j < R.length) { if (j >= R.length || (i < L.length && L[i].v <= R[j].v)) out.push(L[i++]); else { add += L.length - i; out.push(R[j++]); } }
      for (var k = 0; k < out.length; k++) c.a[l + k] = out[k];
      inv += add; s('Merge indices ' + l + '–' + (r - 1), 'Each time a right-half item goes first, it jumps over all remaining left items: <b>+' + add + '</b>.', { done: rng(l, r - 1), note: ['inversions: ' + inv] });
    })(0, c.n);
    s('Total: ' + inv, '<b>O(n log n)</b>. The same trick counts "reverse pairs" and "smaller elements to the right"; a Fenwick tree works too.', { done: rng(0, c.n - 1), note: ['inversions: ' + inv], k: 'Count during the merge, not after.' });
  }, { nt: 'INVERSIONS' });

  H.tbl(D, '10.7', 'The skyline problem', 'Sweep left to right and track the tallest active building.', 3, 8, function (t) {
    var B = [[2, 9, 10], [3, 7, 15], [5, 12, 12], [15, 20, 10], [19, 24, 8]], xs = [2, 3, 7, 12, 15, 20, 24];
    t.set(0, 0, 'x'); t.set(1, 0, 'active'); t.set(2, 0, 'sky');
    t.step('Buildings [left, right, height]', '[2,9,10], [3,7,15], [5,12,12], [15,20,10], [19,24,8]. The outline only changes at edges.', { note: ['sweep the edges'] });
    var prev = 0, out = [];
    xs.forEach(function (x, i) {
      var live = B.filter(function (b) { return b[0] <= x && x < b[1]; }).map(function (b) { return b[2]; }), h = live.length ? Math.max.apply(null, live) : 0;
      t.set(0, i + 1, x); t.set(1, i + 1, h); if (h !== prev) { out.push('(' + x + ',' + h + ')'); t.set(2, i + 1, '●' + h); }
      t.step('x = ' + x, 'Tallest building covering this point: <b>' + h + '</b>. ' + (h !== prev ? 'The height changed: emit a key point.' : 'No change.'), { cur: [[0, i + 1], [1, i + 1]], note: ['heights: ' + (live.join(' ') || 'none')] });
      prev = h;
    });
    t.step('Key points', out.join(' ') + '. A max-heap with lazy deletion gives <b>O(n log n)</b>; merging two skylines by divide and conquer does too.', { note: ['O(n log n)'], k: 'Only edge positions can change the outline.' });
  }, { nt: 'SKYLINE' });

  H.arr(D, '10.8', 'Maximum subarray by divide and conquer', 'The best segment is left of the middle, right of it, or crosses it.', [2, -4, 3, -1, 4, -2], function (c, s) {
    s('Split in the middle', 'Left half: indices 0–2. Right half: 3–5.', { alt: [0, 1, 2] });
    s('Best entirely on the left', 'It is just 3.', { found: [2], alt: [0, 1], note: ['left best = 3'] });
    s('Best entirely on the right', 'It is 4.', { found: [4], alt: [3, 5], note: ['right best = 4'] });
    s('Best suffix of the left', 'Walk left from the middle: 3, then −1, 1. Best is 3.', { hi: [2], note: ['suffix = 3'] });
    s('Best prefix of the right', 'Walk right: −1, 3, 1. Best is 3.', { hi: [3, 4], note: ['prefix = 3'] });
    s('Crossing sum = 6', 'Suffix + prefix = 3 + 3 = <b>6</b>, the largest of the three.', { found: [2, 3, 4], note: ['max(3, 4, 6) = 6'] });
    s('Cost', 'T = 2T(n/2) + n = O(n log n). Kadane solves this in O(n), but the same split powers segment trees. Fast power (xⁿ by squaring) is another classic.', { found: [2, 3, 4], k: 'Never forget the piece that crosses the middle.' });
  }, { nt: 'MAX SUBARRAY' });

  /* ---------- trees ---------- */
  var T7 = [1, 2, 3, 4, 5, 6, 7];
  H.tree(D, '11.2', 'Inorder traversal with your own stack', 'Recursion made explicit: go left as far as possible, visit, then go right.', T7, function (s) {
    var st = [], out = [], cur = 0, val = T7, vis = [];
    s('Start at the root', 'The stack replaces the call stack.', { cur: 'n0', note: ['stack: []'] });
    while (cur < 7 || st.length) {
      while (cur < 7) { st.push(cur); cur = 2 * cur + 1; }
      var n = st.pop(); out.push(val[n]); vis.push('n' + n);
      s('Visit ' + val[n], 'Pushed the left spine, then popped the top. Next go to its right child.', { cur: 'n' + n, q: st.map(function (i) { return 'n' + i; }), vis: vis.slice(0, -1), note: ['stack: ' + (st.map(function (i) { return val[i]; }).join(' ') || 'empty'), 'out: ' + out.join(' ')] });
      cur = 2 * n + 2;
    }
    s('Done', 'Inorder: ' + out.join(' ') + '. For <b>preorder</b> push right then left; for <b>postorder</b> reverse a "root, right, left" walk. O(n) time, O(h) space.', { vis: vis, note: [out.join(' ')], k: 'The stack holds the ancestors still to be visited.' });
  }, { nt: 'STACK WALK' });

  H.graph(D, '11.3', 'Morris traversal: no stack at all', 'Borrow empty right pointers to find the way back, then remove them.', { n4: [0, -2.2], n2: [-1.8, -.4], n6: [1.8, -.4], n1: [-2.9, 1.5], n3: [-.7, 1.5] }, [['n4', 'n2'], ['n4', 'n6'], ['n2', 'n1'], ['n2', 'n3']], function (s) {
    s('Inorder in O(1) space', 'Before going left, link the <b>predecessor</b> (rightmost node of the left subtree) back to the current node.', { cur: 'n4', note: ['out: -'] });
    s('At 4: thread 3 → 4', 'Predecessor of 4 is 3. Add the thread and move left.', { cur: 'n4', tree: [['n3', 'n4']], note: ['out: -'] });
    s('At 2: thread 1 → 2', 'Same again, move left to 1.', { cur: 'n2', tree: [['n3', 'n4'], ['n1', 'n2']], note: ['out: -'] });
    s('Visit 1, follow its thread', '1 has no left child: output it and go "right", which is the thread back to 2.', { cur: 'n1', tree: [['n3', 'n4'], ['n1', 'n2']], note: ['out: 1'] });
    s('At 2 again: remove thread, visit', 'The predecessor already points here, so the left side is done. Delete the thread, output 2, go right.', { cur: 'n2', vis: ['n1'], tree: [['n3', 'n4']], note: ['out: 1 2'] });
    s('Visit 3, follow thread to 4', 'Output 3 and jump back up.', { cur: 'n3', vis: ['n1', 'n2'], tree: [['n3', 'n4']], note: ['out: 1 2 3'] });
    s('Remove thread, visit 4 and 6', 'The tree is restored exactly.', { cur: ['n4', 'n6'], vis: ['n1', 'n2', 'n3'], note: ['out: 1 2 3 4 6'] });
    s('Cost', '<b>O(n)</b> time (each edge at most 3 times), <b>O(1)</b> extra space. Not safe if other threads read the tree meanwhile.', { vis: ['n1', 'n2', 'n3', 'n4', 'n6'], note: ['O(1) space'], k: 'Temporary pointers replace the stack.' });
  }, { text: { n4: '4', n2: '2', n6: '6', n1: '1', n3: '3' }, dir: true, nt: 'MORRIS' });

  H.graph(D, '11.4', 'Height, diameter and balance', 'One post-order pass: each node asks its children for their heights.', { a: [0, -2.3], b: [-1.4, -.9], c: [1.8, -.9], d: [-2.6, .6], e: [-.2, .6], f: [-3.4, 2.1], g: [.8, 2.1] }, [['a', 'b'], ['a', 'c'], ['b', 'd'], ['b', 'e'], ['d', 'f'], ['e', 'g']], function (s) {
    var h = {}, best = 0, kids = { a: ['b', 'c'], b: ['d', 'e'], c: [], d: ['f', null], e: [null, 'g'], f: [], g: [] }, done = [];
    s('Children first', 'height(node) = 1 + max(left, right); an empty child has height 0.', { note: ['diameter = 0'] });
    (function go(v) {
      if (!v) return 0; var l = go(kids[v][0]), r = go(kids[v][1]); h[v] = 1 + Math.max(l, r); best = Math.max(best, l + r); done.push(v);
      var bd = {}; for (var k in h) bd[k] = 'h=' + h[k];
      s('Node ' + v.toUpperCase() + ': height ' + h[v], 'Left ' + l + ', right ' + r + '. A path through this node has <b>' + (l + r) + '</b> edges.' + (Math.abs(l - r) > 1 ? ' Heights differ by more than 1: <b>unbalanced</b>.' : ''), { cur: v, vis: done.slice(0, -1), bd: bd, note: ['diameter = ' + best] });
      return h[v];
    })('a');
    s('Diameter = ' + best, 'It runs F–D–B–E–G and does not pass through the root. The same pattern (return one value up, update a global best) solves <b>max path sum</b>. O(n).', { vis: done, tree: [['b', 'd'], ['d', 'f'], ['b', 'e'], ['e', 'g']], note: ['4 edges'], k: 'Return height; record the best path on the way.' });
  }, { text: { a: 'A', b: 'B', c: 'C', d: 'D', e: 'E', f: 'F', g: 'G' }, nt: 'POST-ORDER' });

  H.tree(D, '11.5', 'Views, zigzag and vertical order', 'Level-order traversal with a little bookkeeping.', T7, function (s) {
    s('BFS level by level', 'Levels: [1], [2 3], [4 5 6 7].', { cur: ['n0'], q: ['n1', 'n2'], note: ['queue'] });
    s('Left view', 'The first node of each level: <b>1 2 4</b>.', { cur: ['n0', 'n1', 'n3'], note: ['1 2 4'] });
    s('Right view', 'The last node of each level: <b>1 3 7</b>.', { cur: ['n0', 'n2', 'n6'], note: ['1 3 7'] });
    s('Zigzag', 'Reverse every other level: 1, then 3 2, then 4 5 6 7.', { cur: ['n2', 'n1'], vis: ['n0'], note: ['1 | 3 2 | 4 5 6 7'] });
    s('Vertical order', 'Give the root column 0; left is −1, right +1. Columns: {4}, {2}, {1,5,6}, {3}, {7}.', { cur: ['n0', 'n4', 'n5'], q: ['n1', 'n2'], alt: ['n3', 'n6'], note: ['4 | 2 | 1 5 6 | 3 | 7'] });
    s('Top and bottom views', 'Top view keeps the first node per column (4 2 1 3 7); bottom view keeps the last.', { cur: ['n3', 'n1', 'n0', 'n2', 'n6'], note: ['4 2 1 3 7'], k: 'BFS order plus a column number answers most "view" questions.' });
  }, { nt: 'VIEWS' });

  H.tree(D, '11.7', 'Build a tree from preorder and inorder', 'Preorder names the root; inorder splits left from right.', [3, 9, 20, null, null, 15, 7], function (s) {
    var all = ['n0', 'n1', 'n2', 'n5', 'n6'];
    s('Two traversals', 'preorder = 3 9 20 15 7, inorder = 9 3 15 20 7.', { hide: all, note: ['pre: 3 9 20 15 7', 'in:  9 3 15 20 7'] });
    s('Root is 3', 'First of preorder. In inorder, [9] is left of 3 and [15 20 7] is right.', { cur: 'n0', hide: ['n1', 'n2', 'n5', 'n6'], note: ['left: 9', 'right: 15 20 7'] });
    s('Left subtree: 9', 'Next preorder value; one element, so it is a leaf.', { cur: 'n1', vis: ['n0'], hide: ['n2', 'n5', 'n6'], note: ['left done'] });
    s('Right root is 20', 'It splits [15 20 7] into [15] and [7].', { cur: 'n2', vis: ['n0', 'n1'], hide: ['n5', 'n6'], note: ['left: 15  right: 7'] });
    s('Leaves 15 and 7', 'The tree is rebuilt.', { cur: ['n5', 'n6'], vis: ['n0', 'n1', 'n2'], note: ['complete'] });
    s('Make it O(n)', 'Store each value\'s inorder index in a map and pass index ranges instead of slicing. Values must be unique.', { vis: all, note: ['map value → index'] });
    s('Serialize / deserialize', 'One preorder with null markers is enough: <code>3,9,#,#,20,15,#,#,7,#,#</code>. Read it back with the same recursion.', { vis: all, note: ['nulls remove ambiguity'], k: 'Without null markers you need two traversals.' });
  }, { nt: 'BUILD' });

  H.tbl(D, '11.8', 'Binary lifting: jump 2ᵏ levels at once', 'Precompute the 1st, 2nd, 4th and 8th ancestor of every node.', 6, 10, function (t) {
    t.row(0, ['node'].concat(rng(0, 8))); t.row(1, ['depth'].concat(rng(0, 8)));
    t.step('A deep chain 0 → 8', 'Walking to the k-th ancestor one parent at a time is O(n).', { note: ['parent of v is v−1'] });
    [1, 2, 4, 8].forEach(function (j, r) {
      var row = ['up ' + j].concat(rng(0, 8).map(function (v) { return v - j >= 0 ? v - j : '-'; })); t.row(r + 2, row);
      t.step('Table: ' + j + '-th ancestor', r ? 'up[' + j + '][v] = up[' + (j / 2) + '][ up[' + (j / 2) + '][v] ]: two half jumps.' : 'This is just the parent array.', { cur: cells(r + 2, 1, 9), note: ['O(n log n) build'] });
    });
    t.step('Query: 5th ancestor of 8', '5 = 4 + 1 in binary. First jump 4: 8 → 4.', { cur: [[4, 9]], used: [[0, 9]], note: ['5 = 101₂'] });
    t.step('Then jump 1', '4 → <b>3</b>. Only O(log k) jumps.', { cur: [[2, 5]], note: ['answer: 3'] });
    t.step('LCA with lifting', 'Lift the deeper node to the same depth, then jump both by decreasing powers while their ancestors differ; the parent is the LCA. <b>O(log n)</b> per query.', { note: ['O(log n) per query'], k: 'Any distance is a sum of powers of two.' });
  }, { nt: 'LIFTING' });

  H.tree(D, '11.9', 'Euler tour: flatten a tree into an array', 'Record when DFS enters and leaves each node.', [1, 2, 3, 4, 5, null, 6], function (s) {
    var kids = { 0: [1, 2], 1: [3, 4], 2: [6], 3: [], 4: [], 6: [] }, tin = {}, tout = {}, time = 0, order = [], val = [1, 2, 3, 4, 5, null, 6];
    function bd() { var o = {}; for (var k in tin) o['n' + k] = tin[k] + (tout[k] != null ? '–' + tout[k] : ''); return o; }
    s('DFS with a clock', 'Each node gets an entry time and an exit time.', { note: ['time = 0'] });
    (function go(v) {
      tin[v] = time++; order.push(val[v]);
      s('Enter ' + val[v] + ' at ' + tin[v], 'Append it to the flat order.', { cur: 'n' + v, bd: bd(), note: ['order: ' + order.join(' ')] });
      kids[v].forEach(go); tout[v] = time - 1;
    })(0);
    s('Exit times', 'A node\'s exit time is the last entry time inside its subtree.', { bd: bd(), note: ['order: ' + order.join(' ')] });
    s('Subtree = a contiguous slice', 'Node 2\'s subtree is positions 1–3 (values 2 4 5).', { cur: ['n1', 'n3', 'n4'], bd: bd(), note: ['subtree(2) = [1..3]'] });
    s('Why it helps', 'Subtree sums and updates become <b>range queries</b> on a Fenwick or segment tree. Also: u is an ancestor of v iff tin[u] ≤ tin[v] ≤ tout[u].', { bd: bd(), note: ['O(log n) subtree query'], k: 'Turn tree questions into array questions.' });
  }, { nt: 'EULER TOUR' });

  (function () {
    var N = { a: [0, -2.4], b: [-1.6, -1.1], c: [2.2, -1.1], d: [-2.7, .3], e: [-.5, .3], f: [2.2, .3], g: [-1.4, 1.7], h: [.4, 1.7], i: [-1.4, 2.9] };
    var E = [['a', 'b'], ['a', 'c'], ['b', 'd'], ['b', 'e'], ['c', 'f'], ['e', 'g'], ['e', 'h'], ['g', 'i']];
    var txt = { a: 'A', b: 'B', c: 'C', d: 'D', e: 'E', f: 'F', g: 'G', h: 'H', i: 'I' };
    var heavy = [['a', 'b'], ['b', 'e'], ['e', 'g'], ['g', 'i'], ['c', 'f']];
    H.graph(D, '11.10', 'Heavy-light decomposition', 'Cut the tree into chains so any path crosses only O(log n) of them.', N, E, function (s) {
      var size = { a: '9', b: '6', c: '2', d: '1', e: '4', f: '1', g: '2', h: '1', i: '1' };
      s('Subtree sizes', 'Computed with one DFS.', { bd: size, note: ['size of each subtree'] });
      s('Heavy edges', 'From each node, the edge to the <b>largest child</b> is heavy. Others are light.', { tree: heavy, bd: size, note: ['orange = heavy'] });
      s('Chains', 'Heavy edges form chains: A-B-E-G-I and C-F, plus single nodes D and H. Number each chain consecutively in one array.', { tree: heavy, vis: ['a', 'b', 'e', 'g', 'i'], q: ['c', 'f'], alt: ['d', 'h'], note: ['4 chains'] });
      s('Query path D … I', 'D is alone on its chain: handle it, then jump to its parent B.', { cur: 'd', tree: [['b', 'd']], note: ['segment: D'] });
      s('Same chain now', 'B and I are on one chain: one contiguous range B..I.', { cur: ['b', 'e', 'g', 'i'], tree: [['b', 'd'], ['b', 'e'], ['e', 'g'], ['g', 'i']], note: ['segment: B..I'] });
      s('Cost', 'Each light edge at least halves the subtree size, so a path crosses <b>O(log n)</b> chains. With a segment tree: O(log² n) per path query or update.', { tree: heavy, note: ['O(log² n)'], k: 'Long chains become array ranges.' });
    }, { text: txt, nt: 'HLD', nw: .85 });
    H.graph(D, '11.11', 'Centroid decomposition', 'Remove the balancing node, then recurse on each remaining piece.', N, E, function (s) {
      s('A tree of 9 nodes', 'The <b>centroid</b> is a node whose removal leaves pieces of at most n/2 nodes.', { note: ['n = 9'] });
      s('Centroid: B', 'Removing B leaves {A,C,F} (3), {D} (1) and {E,G,H,I} (4): all ≤ 4.', { cur: 'b', note: ['level 0: B'] });
      s('Recurse into each piece', 'Centroids: C, D and E.', { cur: ['c', 'd', 'e'], vis: ['b'], note: ['level 1: C D E'] });
      s('And again', 'Remaining single pieces: A, F, H and G (then I).', { cur: ['a', 'f', 'g', 'h'], vis: ['b', 'c', 'd', 'e'], note: ['level 2: A F G H'] });
      s('Depth is O(log n)', 'The centroid tree has logarithmic height, and any path u–v passes through their lowest common centroid.', { vis: ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'], cur: 'i', note: ['level 3: I'] });
      s('What it solves', 'Count paths of a given length, or "nearest marked node" with updates, in <b>O(n log n)</b> or O(n log² n).', { vis: ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i'], note: ['path problems'], k: 'Each node takes part in only O(log n) levels.' });
    }, { text: txt, nt: 'CENTROID', nw: .85 });
  })();

  H.graph(D, '11.12', 'Rerooting DP: sum of distances', 'Solve for one root, then move the root edge by edge in O(1).', { n0: [0, -2.2], n1: [-2.4, -.4], n2: [1.4, -.4], n3: [0, 1.5], n4: [1.6, 1.9], n5: [3.2, 1.5] }, [['n0', 'n1'], ['n0', 'n2'], ['n2', 'n3'], ['n2', 'n4'], ['n2', 'n5']], function (s) {
    var size = { n0: 6, n1: 1, n2: 4, n3: 1, n4: 1, n5: 1 };
    s('Goal', 'For every node, the sum of distances to all others. A BFS from each node is O(n²).', { note: ['n = 6'] });
    s('Pass 1: subtree sizes', 'Post-order from node 0.', { bd: size, note: ['sizes'] });
    s('Answer for the root', 'Distances from 0: 1,1,2,2,2 = <b>8</b>.', { cur: 'n0', bd: { n0: 'sum 8' }, note: ['ans[0] = 8'] });
    s('Move root 0 → 2', 'The 4 nodes under 2 get 1 closer, the other 2 get 1 farther: 8 − 4 + 2 = <b>6</b>.', { cur: 'n2', tree: [['n0', 'n2']], bd: { n0: 8, n2: 6 }, note: ['ans[c] = ans[p] − size + (n − size)'] });
    s('Move root 0 → 1', '8 − 1 + 5 = <b>12</b>.', { cur: 'n1', tree: [['n0', 'n1']], bd: { n0: 8, n2: 6, n1: 12 }, note: ['ans[1] = 12'] });
    s('Leaves under 2', '6 − 1 + 5 = <b>10</b> each.', { cur: ['n3', 'n4', 'n5'], tree: [['n2', 'n3'], ['n2', 'n4'], ['n2', 'n5']], bd: { n0: 8, n1: 12, n2: 6, n3: 10, n4: 10, n5: 10 }, note: ['8 12 6 10 10 10'] });
    s('Total cost', 'Two DFS passes: <b>O(n)</b>. The pattern "answer for child from answer for parent" is rerooting.', { bd: { n0: 8, n1: 12, n2: 6, n3: 10, n4: 10, n5: 10 }, vis: ['n0', 'n1', 'n2', 'n3', 'n4', 'n5'], note: ['O(n)'], k: 'Reuse the neighbour’s answer and fix the difference.' });
  }, { text: { n0: '0', n1: '1', n2: '2', n3: '3', n4: '4', n5: '5' }, nt: 'REROOT' });

  H.graph(D, '11.13', "Tarjan's offline LCA", 'One DFS with union-find answers all queries.', { a: [0, -2.2], b: [-1.8, -.3], c: [1.8, -.3], d: [-3, 1.6], e: [-.7, 1.6] }, [['a', 'b'], ['a', 'c'], ['b', 'd'], ['b', 'e']], function (s) {
    s('Queries known in advance', 'LCA(D,E) and LCA(E,C). After finishing a child, union it into its parent.', { note: ['2 queries'] });
    s('Visit D, finish it', 'D is done. Its partner E is not visited yet.', { cur: 'd', vis: [], note: ['done: D'] });
    s('Union D into B', 'The set containing D now has ancestor B.', { cur: 'b', q: ['d'], tree: [['b', 'd']], note: ['set {B,D} → B'] });
    s('Visit E: query (D,E)', 'D is already done, so LCA = ancestor of D\'s set = <b>B</b>.', { cur: 'e', q: ['d', 'b'], tree: [['b', 'd']], note: ['LCA(D,E) = B'] });
    s('Finish B, union into A', 'The whole left subtree now reports A.', { cur: 'a', q: ['b', 'd', 'e'], tree: [['a', 'b'], ['b', 'd'], ['b', 'e']], note: ['set {A,B,D,E} → A'] });
    s('Visit C: query (E,C)', 'E is done; find(E) reports <b>A</b>.', { cur: 'c', q: ['e'], vis: ['a', 'b', 'd'], note: ['LCA(E,C) = A'] });
    s('Cost', '<b>O((n + q)·α(n))</b>, nearly linear. Offline only; for online queries use binary lifting or Euler tour + sparse table.', { vis: ['a', 'b', 'c', 'd', 'e'], note: ['almost linear'], k: 'Finished subtrees merge into their parent.' });
  }, { text: { a: 'A', b: 'B', c: 'C', d: 'D', e: 'E' }, nt: 'OFFLINE LCA' });

  H.map(D, '11.14', 'Tree problem signals', 'Which traversal or structure fits the question?', 'hub', [
    ['disc:tree', 'Start here', 'Is the answer built from children, passed down from parents, or asked per level?'],
    ['Post-order DFS', 'Combine children', 'Height, diameter, max path sum, balance.', 'bottom up'],
    ['Pre-order DFS', 'Pass state down', 'Path sum, max on the path so far, validate BST.', 'top down'],
    ['BFS', 'Level questions', 'Views, zigzag, minimum depth.', 'levels'],
    ['Inorder', 'BST order', 'k-th smallest, iterator, range.', 'sorted'],
    ['Lifting / HLD', 'Many path queries', 'LCA, k-th ancestor, path sums with updates.', 'queries']
  ], 'Decide what each call returns before writing the recursion.');
})();
