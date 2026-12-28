/* DSA LAB batch: complexity, searching, sorting variants, array patterns (real algorithm runs) */
(function () {
  var V = window.ARCVIZ; if (!V || !V.h) return;
  var H = V.h, D = 'dsalab';
  function rng(a, b) { var r = []; for (var i = a; i <= b; i++) r.push(i); return r; }
  function cells(r, c0, c1) { var o = []; for (var i = c0; i <= c1; i++) o.push([r, i]); return o; }

  H.tbl(D, '1.1', 'How fast does the work grow?', 'Count operations as n gets bigger. The shape of growth matters more than the constant.', 6, 5, function (t) {
    var ns = [8, 16, 64, 1024], f = [['log n', function (n) { return Math.round(Math.log2(n)); }], ['n', function (n) { return n; }], ['n log n', function (n) { return n * Math.round(Math.log2(n)); }], ['n²', function (n) { return n * n; }], ['2ⁿ', function (n) { return n > 30 ? 'huge' : Math.pow(2, n); }]];
    function sh(v) { return v > 99999 ? (v / 1e6).toFixed(0) + 'M' : v; }
    t.row(0, ['n'].concat(ns));
    t.step('Input sizes', 'Each row is a growth class, each column an input size n. We count basic operations.', { note: ['columns: n = 8 … 1024'] });
    f.forEach(function (p, i) {
      t.set(i + 1, 0, p[0]); ns.forEach(function (n, j) { t.set(i + 1, j + 1, sh(p[1](n))); });
      var why = ['halving the input each step (binary search).', 'touching every element once (a single loop).', 'good comparison sorts (merge sort, heap sort).', 'two nested loops over the input.', 'trying every subset. Already hopeless near n = 40.'][i];
      t.step('Row ' + p[0], '<b>' + p[0] + '</b>: typical of ' + why, { cur: cells(i + 1, 0, 4), note: [p[0]] });
    });
    t.step('O, Ω, Θ and cases', '<b>O</b> is an upper bound, <b>Ω</b> a lower bound, <b>Θ</b> both. Separately, <b>best / average / worst case</b> say which input you mean: linear search is Θ(1) best, Θ(n) worst.', { note: ['bounds ≠ cases'], k: 'Drop constants and lower-order terms; compare growth.' });
  }, { nt: 'GROWTH' });

  H.tree(D, '1.2', 'Recursion tree: T(n) = 2T(n/2) + n', 'Draw every call, add the work per level, multiply by the number of levels.', [8, 4, 4, 2, 2, 2, 2, 1, 1, 1, 1, 1, 1, 1, 1], function (s) {
    s('Root does n work', 'The top call on size 8 splits into two halves and does <b>8</b> units of work to combine.', { cur: 'n0', note: ['level 0: 8'] });
    s('Level 1 also totals n', 'Two calls of size 4 do 4 + 4 = <b>8</b>.', { cur: ['n1', 'n2'], vis: ['n0'], note: ['level 0: 8', 'level 1: 4+4 = 8'] });
    s('Level 2 also totals n', 'Four calls of size 2: 2×4 = <b>8</b>.', { cur: ['n3', 'n4', 'n5', 'n6'], vis: ['n0', 'n1', 'n2'], note: ['every level: 8'] });
    s('Leaves', 'Eight calls of size 1. The tree has <b>log₂8 = 3</b> splits, so 4 levels.', { cur: ['n7', 'n8', 'n9', 'n10', 'n11', 'n12', 'n13', 'n14'], vis: ['n0', 'n1', 'n2', 'n3', 'n4', 'n5', 'n6'], note: ['levels: log n + 1'] });
    s('Add it up: Θ(n log n)', 'n work per level × log n levels = <b>Θ(n log n)</b>. This is merge sort.', { vis: rng(0, 14).map(function (i) { return 'n' + i; }), note: ['T(n) = Θ(n log n)'], k: 'Work per level × number of levels.' });
    s('Master Theorem shortcut', 'For T(n) = aT(n/b) + f(n), compare f(n) with n^(log_b a). Leaves dominate → Θ(n^log_b a). Balanced (as here: a=2, b=2) → add a log. Root dominates → Θ(f(n)).', { note: ['compare f(n) with n^log_b(a)'] });
  }, { nt: 'RECURSION TREE' });

  H.tbl(D, '1.3', 'Amortized analysis: the doubling array', 'One push can be expensive, but the average over many pushes is constant.', 4, 10, function (t) {
    t.set(0, 0, 'push'); t.set(1, 0, 'cap'); t.set(2, 0, 'cost'); t.set(3, 0, 'total');
    var cap = 1, size = 0, total = 0;
    t.step('A growable array starts small', 'Capacity is 1. When it is full, allocate twice the space and copy everything over.', { note: ['capacity 1'] });
    for (var i = 1; i <= 9; i++) {
      var cost = 1, grew = false;
      if (size === cap) { cost += size; cap *= 2; grew = true; }
      size++; total += cost; t.set(0, i, i); t.set(1, i, cap); t.set(2, i, cost); t.set(3, i, total);
      t.step('Push ' + i + (grew ? ': resize' : ''), grew ? 'Full! Copy ' + (size - 1) + ' items to an array of size ' + cap + ', then write: cost <b>' + cost + '</b>.' : 'There is room, so the cost is just <b>1</b>.', { cur: [[2, i]], used: [[1, i]], note: ['total ' + total + ' for ' + i + ' pushes'] });
    }
    t.step('Average is O(1)', 'Copies happen at sizes 1, 2, 4, 8…, which sum to less than 2n. So n pushes cost under 3n: <b>amortized O(1)</b> each, even though one push can be O(n).', { note: ['total < 3n'], k: 'Amortized = worst-case total divided by the number of operations.' });
  }, { nt: 'DYNAMIC ARRAY' });

  H.tree(D, '1.4', 'Akra–Bazzi: uneven splits', 'T(n) = T(n/3) + T(2n/3) + n. The Master Theorem cannot handle two different sizes; Akra–Bazzi can.', [9, 3, 6, 1, 2, 2, 4], function (s) {
    s('Two different sub-sizes', 'Size 9 splits into 3 (n/3) and 6 (2n/3). The combine work is n.', { cur: 'n0', note: ['work here: 9'] });
    s('Each level still sums to n', '3 + 6 = <b>9</b>.', { cur: ['n1', 'n2'], vis: ['n0'], note: ['level 1: 9'] });
    s('And again', '1 + 2 + 2 + 4 = <b>9</b>. The tree is lopsided, but full levels cost n each.', { cur: ['n3', 'n4', 'n5', 'n6'], vis: ['n0', 'n1', 'n2'], note: ['level 2: 9'] });
    s('Find p', 'Akra–Bazzi: solve Σ aᵢ·bᵢ^p = 1. Here (1/3)^p + (2/3)^p = 1 gives <b>p = 1</b>.', { note: ['(1/3)+(2/3) = 1 → p = 1'] });
    s('Apply the formula', 'T(n) = Θ(n^p · (1 + ∫₁ⁿ g(u)/u^(p+1) du)) = Θ(n·(1 + ∫du/u)) = <b>Θ(n log n)</b>.', { note: ['Θ(n log n)'], k: 'Find p from the split fractions, then integrate the combine cost.' });
  }, { nt: 'AKRA–BAZZI' });

  H.tbl(D, '2.5', 'Binary search on real numbers: √10', 'The answer is not an integer, so shrink an interval until it is small enough.', 8, 4, function (t) {
    t.row(0, ['lo', 'hi', 'mid', 'mid²']); var lo = 0, hi = 10;
    t.step('Start with a bracket', '√10 lies in [0, 10]. f(x) = x² only increases, so we can bisect.', { note: ['find x with x² = 10'] });
    for (var i = 1; i <= 7; i++) {
      var m = (lo + hi) / 2, sq = m * m;
      t.row(i, [+lo.toFixed(2), +hi.toFixed(2), +m.toFixed(2), +sq.toFixed(1)]);
      var small = sq < 10;
      t.step('Iteration ' + i, 'mid = ' + m.toFixed(3) + ', mid² = ' + sq.toFixed(2) + (small ? ' < 10, so the root is <b>above</b> mid: lo = mid.' : ' > 10, so the root is <b>below</b> mid: hi = mid.'), { cur: [[i, 2], [i, 3]], note: ['width ' + (hi - lo).toFixed(3)] });
      if (small) lo = m; else hi = m;
    }
    t.step('Stop on precision', 'The width halves each time. Run a fixed count (for example 100 iterations) or stop when hi − lo < 1e-9. Never test floats for equality. √10 ≈ 3.1623.', { note: ['O(log(range / eps))'], k: 'Fixed iteration counts avoid infinite loops with floating point.' });
  }, { nt: 'BISECTION' });

  H.arr(D, '2.6', 'Ternary search for a peak', 'The values rise and then fall. Probe two points and throw away a third each time.', [2, 5, 9, 14, 18, 21, 19, 12, 6], function (c, s) {
    var lo = 0, hi = c.n - 1;
    s('A unimodal array', 'It strictly increases to one peak and then strictly decreases. Binary search on values will not work, but two probes will.', {});
    while (hi - lo > 2) {
      var m1 = lo + Math.floor((hi - lo) / 3), m2 = hi - Math.floor((hi - lo) / 3), a = c.a[m1].v, b = c.a[m2].v, up = a < b;
      s('Probe m1 = ' + m1 + ' and m2 = ' + m2, 'a[m1] = ' + a + ', a[m2] = ' + b + (up ? '. Rising from m1 to m2, so the peak is right of m1: drop [lo, m1].' : '. Not rising, so the peak is left of m2: drop [m2, hi].'), { hi: [m1, m2], ptr: { lo: lo, hi: hi }, dim: rng(0, c.n - 1).filter(function (i) { return i < lo || i > hi; }) });
      if (up) lo = m1 + 1; else hi = m2 - 1;
    }
    var best = lo; for (var i = lo + 1; i <= hi; i++) if (c.a[i].v > c.a[best].v) best = i;
    s('Scan the last few', 'Three or fewer remain: take the largest, <b>' + c.a[best].v + '</b> at index ' + best + '.', { found: [best], dim: rng(0, c.n - 1).filter(function (i) { return i < lo || i > hi; }), k: 'Each round keeps two thirds: O(log n).' });
  }, { nt: 'TERNARY SEARCH' });

  H.arr(D, '2.7', 'Exponential search', 'Find a range by doubling, then binary search inside it. Useful when the array is huge or unbounded.', [2, 3, 5, 8, 13, 21, 34, 55, 89, 144], function (c, s) {
    var t = 55, b = 1, n = c.n;
    s('Target 55', 'We do not want to use the length (pretend it is unbounded). Check index 0, then 1, 2, 4, 8…', { hi: [0] });
    while (b < n && c.a[b].v < t) { s('a[' + b + '] = ' + c.a[b].v + ' < 55', 'Still too small: <b>double</b> the bound.', { hi: [b], ptr: { bound: b } }); b *= 2; }
    var lo = b >> 1, hi = Math.min(b, n - 1);
    s('Range found', 'a[' + hi + '] ≥ 55, so the target is between index ' + lo + ' and ' + hi + '.', { alt: rng(lo, hi), ptr: { lo: lo, hi: hi } });
    while (lo <= hi) {
      var m = (lo + hi) >> 1;
      if (c.a[m].v === t) { s('Found at index ' + m, 'Binary search inside the range finds it. Total cost <b>O(log i)</b> where i is the target\'s position.', { found: [m], k: 'Cost depends on where the target is, not on the array size.' }); return; }
      s('Binary search: mid = ' + m, 'a[mid] = ' + c.a[m].v + (c.a[m].v < t ? ' < 55: go right.' : ' > 55: go left.'), { hi: [m], ptr: { lo: lo, hi: hi } });
      if (c.a[m].v < t) lo = m + 1; else hi = m - 1;
    }
  }, { nt: 'EXPONENTIAL' });

  H.arr(D, '2.8', 'Jump search and interpolation search', 'Two ways to search sorted data with other trade-offs.', [10, 20, 30, 40, 50, 60, 70, 80, 90], function (c, s) {
    var t = 70, step = 3, i = step - 1;
    s('Jump search for 70', 'Jump ahead in blocks of √n = 3, then walk inside the block.', { note: ['step = √9 = 3'] });
    while (i < c.n && c.a[i].v < t) { s('Jump: a[' + i + '] = ' + c.a[i].v, 'Smaller than 70, jump again.', { hi: [i] }); i += step; }
    s('Overshot at index ' + i, 'a[' + i + '] = ' + c.a[i].v + ' ≥ 70, so the target is inside this block, after the previous jump.', { hi: [i], alt: rng(i - step + 1, i) });
    for (var j = i - step + 1; j <= i; j++) { if (c.a[j].v === t) { s('Linear walk finds index ' + j, 'At most √n jumps plus √n steps: <b>O(√n)</b>.', { found: [j] }); break; } s('Walk: a[' + j + ']', 'Not yet.', { hi: [j] }); }
    var lo = 0, hi = c.n - 1, pos = lo + Math.floor((t - c.a[lo].v) * (hi - lo) / (c.a[hi].v - c.a[lo].v));
    s('Interpolation search: guess the position', 'Like opening a dictionary near the right letter: pos = lo + (t − a[lo])·(hi − lo)/(a[hi] − a[lo]) = <b>' + pos + '</b>.', { hi: [pos], ptr: { lo: lo, hi: hi }, note: ['pos = ' + pos] });
    s('Hit on the first probe', 'On evenly spread data it averages <b>O(log log n)</b>; on skewed data it degrades to O(n). <b>Fibonacci search</b> splits at Fibonacci offsets and needs only addition and subtraction.', { found: [pos], note: ['uniform data only'] });
  }, { nt: 'SEARCH' });

  H.tbl(D, '2.9', 'Parallel binary search', 'Many queries each need their own binary search. Do one shared sweep per round for all of them.', 6, 6, function (t) {
    var up = [3, 1, 4, 2, 5], Q = [4, 9, 14], lo = [0, 0, 0], hi = [4, 4, 4];
    t.row(0, ['t'].concat([0, 1, 2, 3, 4])); t.set(1, 0, 'add'); t.row(1, up, 1);
    t.set(2, 0, 'query'); t.row(2, ['k', 'lo', 'hi', 'mid'], 1);
    Q.forEach(function (k, i) { t.row(3 + i, ['Q' + (i + 1), k, 0, 4]); });
    t.step('The problem', 'Values are added over time. For each query k: at which time does the running total first reach k?', { used: cells(1, 1, 5), note: ['3 queries, 5 updates'] });
    for (var round = 1; round <= 3; round++) {
      var mids = Q.map(function (_, i) { return lo[i] < hi[i] ? (lo[i] + hi[i]) >> 1 : null; });
      mids.forEach(function (m, i) { t.set(3 + i, 4, m == null ? '✓' : m); });
      t.step('Round ' + round + ': choose mids', 'Every unfinished query picks its own middle time.', { cur: [[3, 4], [4, 4], [5, 4]], note: ['round ' + round] });
      var sum = 0, res = [];
      up.forEach(function (v, time) { sum += v; mids.forEach(function (m, i) { if (m === time) { if (sum >= Q[i]) { hi[i] = m; res.push('Q' + (i + 1) + ': total ' + sum + ' ≥ ' + Q[i]); } else { lo[i] = m + 1; res.push('Q' + (i + 1) + ': total ' + sum + ' < ' + Q[i]); } } }); });
      Q.forEach(function (_, i) { t.set(3 + i, 2, lo[i]); t.set(3 + i, 3, hi[i]); });
      t.step('Round ' + round + ': one sweep answers all', 'Replay the updates once, checking each query when the sweep reaches its mid: ' + (res.join('; ') || 'nothing left') + '.', { cur: cells(1, 1, 5), used: [[3, 2], [3, 3], [4, 2], [4, 3], [5, 2], [5, 3]], note: res });
    }
    t.step('All answers', 'Q1 → time ' + lo[0] + ', Q2 → time ' + lo[1] + ', Q3 → time ' + lo[2] + '. Cost <b>O((n + q) log n)</b> instead of replaying the updates for every query separately.', { note: ['answers: ' + lo.join(', ')], k: 'Binary search all queries together, one sweep per bit of the answer.' });
  }, { nt: 'PARALLEL BS' });

  H.arr(D, '3.9', 'Timsort: use the order already there', 'Find natural runs, flip descending ones, then merge. Libraries mix sorts to get the best of each.', [3, 5, 9, 2, 1, 7, 8, 6], function (c, s) {
    s('Real data is partly sorted', 'Timsort (Python, Java objects, V8) looks for <b>runs</b> that are already ascending or descending.', {});
    var runs = [], i = 0, n = c.n;
    while (i < n) {
      var j = i + 1;
      if (j < n && c.a[j].v < c.a[i].v) {
        while (j < n && c.a[j].v < c.a[j - 1].v) j++;
        for (var l = i, r = j - 1; l < r; l++, r--) c.swap(l, r);
        s('Descending run: reverse it', 'Indices ' + i + '–' + (j - 1) + ' were falling, so reversing makes them ascending in place.', { alt: rng(i, j - 1) });
      } else { while (j < n && c.a[j].v >= c.a[j - 1].v) j++; s('Ascending run', 'Indices ' + i + '–' + (j - 1) + ' are already in order: keep as is.', { alt: rng(i, j - 1) }); }
      runs.push([i, j]); i = j;
    }
    while (runs.length > 1) {
      var A = runs.shift(), B = runs.shift(), m = c.a.slice(A[0], B[1]).sort(function (x, y) { return x.v - y.v; });
      for (var k = 0; k < m.length; k++) c.a[A[0] + k] = m[k];
      runs.unshift([A[0], B[1]]);
      s('Merge two neighbouring runs', 'Merge is stable and linear. Real Timsort also pads short runs with insertion sort up to a "minrun" and gallops through long stretches.', { done: rng(A[0], B[1] - 1) });
    }
    s('Sorted', 'Best case <b>O(n)</b> on sorted input, worst O(n log n). <b>Introsort</b> (C++ std::sort) instead starts with quick sort, falls back to heap sort if recursion gets too deep, and uses insertion sort for tiny ranges.', { done: rng(0, n - 1), k: 'Hybrids pick the sort that suits the data at hand.' });
  }, { nt: 'RUNS' });

  H.arr(D, '3.10', 'Cycle sort: the fewest possible writes', 'Put each item directly into its final slot and keep following the chain.', [20, 40, 10, 50, 30], function (c, s) {
    var n = c.n, writes = 0;
    s('Writes are expensive', 'On flash memory you may want to write each value at most once. Cycle sort does that.', { note: ['writes: 0'] });
    for (var st = 0; st < n - 1; st++) {
      for (;;) {
        var item = c.a[st].v, pos = st; for (var i = st + 1; i < n; i++) if (c.a[i].v < item) pos++;
        if (pos === st) break;
        c.swap(st, pos); writes++; var closes = true; for (var q = st + 1; q < n; q++) if (c.a[q].v < c.a[st].v) closes = false; if (closes) writes++;
        s('Place ' + item + ' at index ' + pos, (pos - st) + ' later value(s) are smaller than ' + item + ', so it belongs at index ' + pos + '. ' + (closes ? 'The displaced value belongs at index ' + st + ', which closes the cycle.' : 'The value displaced from there is handled next.'), { hi: [pos], alt: [st], done: rng(0, st - 1), note: ['writes: ' + writes] });
      }
      s('Index ' + st + ' is correct', 'This cycle is closed. Move to the next position.', { done: rng(0, st), note: ['writes: ' + writes] });
    }
    s('Sorted', 'Comparisons are <b>O(n²)</b> but writes are the minimum possible. Not stable; rarely used except when writes are costly.', { done: rng(0, n - 1), k: 'Count the smaller items to find each final position.' });
  }, { nt: 'CYCLE SORT' });

  H.arr(D, '3.11', 'Pancake sort: only prefix flips allowed', 'Flip the biggest to the front, then flip it to the back.', [3, 6, 1, 5, 2, 4], function (c, s) {
    function flip(k) { for (var l = 0, r = k; l < r; l++, r--) c.swap(l, r); }
    s('One operation: flip a prefix', 'Like a spatula under a stack of pancakes: reverse the first k items.', {});
    for (var size = c.n; size > 1; size--) {
      var mi = 0; for (var i = 1; i < size; i++) if (c.a[i].v > c.a[mi].v) mi = i;
      var v = c.a[mi].v;
      if (mi === size - 1) { s(v + ' is already in place', 'No flips needed.', { done: rng(size - 1, c.n - 1) }); continue; }
      if (mi > 0) { flip(mi); s('Flip ' + v + ' to the front', 'Reverse the first ' + (mi + 1) + ' items.', { hi: [0], done: rng(size, c.n - 1) }); }
      flip(size - 1); s('Flip ' + v + ' to position ' + (size - 1), 'Reverse the first ' + size + ' items: ' + v + ' is now final.', { done: rng(size - 1, c.n - 1) });
    }
    s('Sorted', 'At most about 2n flips; each flip and search is O(n), so <b>O(n²)</b> work.', { done: rng(0, c.n - 1), k: 'Each round fixes the largest remaining item with at most two flips.' });
  }, { nt: 'PANCAKE' });

  H.arr(D, '3.12', 'Odd-even transposition sort', 'Compare fixed neighbour pairs, so every pair in a phase can run in parallel.', [5, 1, 4, 2, 8, 3], function (c, s) {
    s('A sorting network', 'The comparisons do not depend on the data. That suits GPUs and hardware.', {});
    for (var p = 0; p < c.n; p++) {
      var start = p % 2, pairs = [], swapped = [];
      for (var i = start; i + 1 < c.n; i += 2) { pairs.push(i, i + 1); if (c.a[i].v > c.a[i + 1].v) { c.swap(i, i + 1); swapped.push(i + '↔' + (i + 1)); } }
      s((start ? 'Odd' : 'Even') + ' phase ' + (p + 1), 'Compare pairs starting at index ' + start + ' at the same time. Swapped: ' + (swapped.join(', ') || 'none') + '.', { hi: pairs });
    }
    s('Sorted after n phases', 'With n processors this takes <b>O(n)</b> time. <b>Bitonic sort</b> is the faster network: build a rising-then-falling sequence and split it recursively, O(log² n) parallel steps.', { done: rng(0, c.n - 1), k: 'Data-independent comparisons parallelise well.' });
  }, { nt: 'PHASES' });

  H.tbl(D, '3.13', 'External merge sort', 'The data is bigger than memory: sort pieces, then merge them as streams.', 5, 10, function (t) {
    var file = [9, 3, 7, 1, 8, 2, 6, 4, 5];
    t.set(0, 0, 'file'); t.row(0, file, 1);
    t.step('File on disk, memory holds 3', 'We cannot load it all, so work in chunks that fit.', { note: ['RAM = 3 items'] });
    var runs = [];
    for (var r = 0; r < 3; r++) {
      var part = file.slice(r * 3, r * 3 + 3).sort(function (a, b) { return a - b; }); runs.push(part);
      t.set(1 + r, 0, 'run' + (r + 1)); t.row(1 + r, part, 1);
      t.step('Make sorted run ' + (r + 1), 'Read 3 items, sort them in memory, write them back as a sorted <b>run</b>.', { cur: cells(1 + r, 1, 3), used: cells(0, r * 3 + 1, r * 3 + 3), note: ['run ' + (r + 1) + ' written'] });
    }
    t.set(4, 0, 'out'); var at = [0, 0, 0];
    for (var k = 0; k < 9; k++) {
      var best = -1; for (var q = 0; q < 3; q++) if (at[q] < 3 && (best < 0 || runs[q][at[q]] < runs[best][at[best]])) best = q;
      var v = runs[best][at[best]]; t.set(4, k + 1, v); var heads = [0, 1, 2].filter(function (q) { return at[q] < 3; }).map(function (q) { return [1 + q, at[q] + 1]; });
      t.step('Merge: take ' + v, 'Only the head of each run is in memory. The smallest head is <b>' + v + '</b> (run ' + (best + 1) + ').', { cur: [[1 + best, at[best] + 1], [4, k + 1]], used: heads, note: ['k-way merge, k = 3'] });
      at[best]++;
    }
    t.step('Sorted file', 'Two passes: each item is read and written twice. With a heap, choosing the smallest of k heads costs O(log k). Databases use this for ORDER BY that exceeds memory.', { note: ['I/O is the real cost'], k: 'Sort what fits, then stream-merge.' });
  }, { nt: 'EXTERNAL SORT' });

  H.arr(D, '3.14', 'Stability: do equal items keep their order?', 'Three records; A and B have the same score 5.', [5, 5, 2], function (c, s) {
    s('A before B', 'We sort by score. A <b>stable</b> sort must keep A before B, because they tie.', { note: ['A5, B5, C2'] });
    var mi = 2; s('Selection sort finds the minimum', 'C has the smallest score.', { hi: [mi], note: ['unstable example'] });
    c.swap(0, 2); s('A long swap breaks the order', 'Swapping C with A throws A <b>behind</b> B. The result is C, B, A: not stable.', { hi: [0, 2], note: ['result: C, B, A'] });
    c.swap(0, 2); s('Start again', 'Now use insertion sort.', { note: ['A5, B5, C2'] });
    c.swap(1, 2); s('C moves left past B', 'Only neighbours swap, and only when strictly greater.', { hi: [1, 2] });
    c.swap(0, 1); s('C moves left past A', 'B is never compared as "greater than" A, so their order survives.', { done: [0, 1, 2], note: ['result: C, A, B'] });
    s('Stable, in place, comparators', 'Stable: merge, insertion, Timsort. Unstable: quick, heap, selection. In JavaScript always pass a comparator for numbers: <code>[10,9,1].sort()</code> gives <code>[1,10,9]</code>; use <code>(a,b) =&gt; a - b</code>.', { done: [0, 1, 2], k: 'Stability lets you sort by one key, then another.' });
  }, { nt: 'STABILITY', labels: ['A5', 'B5', 'C2'] });

  H.tbl(D, '4.2', 'Difference array: many range updates', 'Record only where a value starts and stops, then take one running sum.', 3, 8, function (t) {
    var n = 6, d = [0, 0, 0, 0, 0, 0, 0];
    t.set(0, 0, 'i'); t.row(0, rng(0, 6), 1); t.set(1, 0, 'diff'); t.row(1, d, 1); t.set(2, 0, 'a');
    t.step('Array of six zeros', 'Updating every element of a range is O(n) each. Instead we mark the two ends.', { note: ['updates cost O(1)'] });
    [[1, 3, 3], [2, 5, 2], [0, 2, 1]].forEach(function (u) {
      var l = u[0], r = u[1], v = u[2]; d[l] += v; d[r + 1] -= v; t.set(1, l + 1, d[l]); t.set(1, r + 2, d[r + 1]);
      t.step('Add ' + v + ' to [' + l + '..' + r + ']', 'diff[' + l + '] += ' + v + ' (starts here) and diff[' + (r + 1) + '] −= ' + v + ' (stops after ' + r + ').', { cur: [[1, l + 1], [1, r + 2]], note: ['+' + v + ' on ' + l + '..' + r] });
    });
    var sum = 0;
    for (var i = 0; i < n; i++) { sum += d[i]; t.set(2, i + 1, sum); t.step('Prefix sum at ' + i, 'a[' + i + '] = previous + diff[' + i + '] = <b>' + sum + '</b>.', { cur: [[2, i + 1]], used: [[1, i + 1]], note: ['running sum ' + sum] }); }
    t.step('Done', 'm updates and one pass: <b>O(n + m)</b> instead of O(n·m). Used for bookings, "car pooling" and range-add problems.', { note: ['O(n + m)'], k: 'Difference array is the inverse of prefix sum.' });
  }, { nt: 'DIFFERENCE' });

  H.arr(D, '4.7', 'Next permutation', 'Find the next arrangement in dictionary order, in place.', [1, 3, 5, 4, 2], function (c, s) {
    var n = c.n, i = n - 2;
    s('Start', 'We want the smallest arrangement that is larger than 1 3 5 4 2.', {});
    while (i >= 0 && c.a[i].v >= c.a[i + 1].v) i--;
    s('1. Find the pivot', 'Scan from the right for the first value smaller than its right neighbour: <b>' + c.a[i].v + '</b>. Everything after it is descending (already the largest order).', { hi: [i], alt: rng(i + 1, n - 1) });
    var j = n - 1; while (c.a[j].v <= c.a[i].v) j--;
    s('2. Find the successor', 'From the right, the first value bigger than the pivot is <b>' + c.a[j].v + '</b>.', { hi: [i], found: [j] });
    c.swap(i, j); s('3. Swap them', 'The prefix is now slightly larger. The suffix is still descending.', { hi: [i, j] });
    for (var l = i + 1, r = n - 1; l < r; l++, r--) c.swap(l, r);
    s('4. Reverse the suffix', 'Make the tail as small as possible.', { alt: rng(i + 1, n - 1) });
    s('Result: 1 4 2 3 5', '<b>O(n)</b> time, O(1) space. If no pivot exists (fully descending) just reverse the whole array.', { done: rng(0, n - 1), k: 'Pivot, successor, swap, reverse.' });
  }, { nt: 'NEXT PERM' });

  H.tbl(D, '4.8', 'Merge intervals and sweep line', 'Sort by start, then either extend the last block or start a new one.', 3, 5, function (t) {
    var iv = [[8, 10], [1, 3], [9, 12], [2, 6]];
    t.set(0, 0, 'in'); iv.forEach(function (x, i) { t.set(0, i + 1, x[0] + '-' + x[1]); });
    t.step('Unsorted intervals', 'Which ones overlap?', { note: ['4 intervals'] });
    var so = iv.slice().sort(function (a, b) { return a[0] - b[0]; });
    t.set(1, 0, 'sort'); so.forEach(function (x, i) { t.set(1, i + 1, x[0] + '-' + x[1]); });
    t.step('Sort by start', 'Now any overlap must be with the block just before.', { cur: cells(1, 1, 4) });
    t.set(2, 0, 'out'); var out = [];
    so.forEach(function (x, i) {
      var last = out[out.length - 1];
      if (last && x[0] <= last[1]) { var old = last[1]; last[1] = Math.max(last[1], x[1]); t.set(2, out.length, last[0] + '-' + last[1]); t.step(x[0] + '-' + x[1] + ' overlaps', 'Its start ' + x[0] + ' ≤ current end ' + old + ', so <b>extend</b> to ' + last[0] + '-' + last[1] + '.', { cur: [[1, i + 1], [2, out.length]] }); }
      else { out.push(x.slice()); t.set(2, out.length, x[0] + '-' + x[1]); t.step(x[0] + '-' + x[1] + ' starts a block', 'No overlap with the previous block.', { cur: [[1, i + 1], [2, out.length]] }); }
    });
    t.step('Merged', '<b>O(n log n)</b> for the sort. The <b>sweep line</b> generalises this: turn each interval into +1 at start and −1 at end, sort the events, and the running count tells how many overlap (meeting rooms).', { note: ['result: ' + out.map(function (x) { return x.join('-'); }).join(', ')], k: 'Sort events, sweep once, keep a little state.' });
  }, { nt: 'INTERVALS' });

  H.tbl(D, '4.11', 'Meet in the middle: subset sum', 'Split the items in two halves, list each half\'s sums, then match them.', 3, 5, function (t) {
    var A = [0, 3, 34, 37], B = [0, 4, 12, 16], T = 19;
    t.set(0, 0, 'items'); t.row(0, [3, 34, 4, 12], 1);
    t.step('Target 19 from {3, 34, 4, 12}', 'Brute force tries 2ⁿ subsets. For n = 40 that is a trillion.', { note: ['target 19'] });
    t.set(1, 0, 'left'); t.row(1, A, 1);
    t.step('All sums of the left half', 'Subsets of {3, 34}: only 2^(n/2) of them.', { cur: cells(1, 1, 4) });
    t.set(2, 0, 'right'); t.row(2, B, 1);
    t.step('All sums of the right half, sorted', 'Subsets of {4, 12}. Sorting lets us binary search.', { cur: cells(2, 1, 4) });
    for (var i = 0; i < A.length; i++) {
      var need = T - A[i], j = B.indexOf(need);
      t.step('left = ' + A[i] + ': need ' + need, j >= 0 ? '<b>' + need + '</b> is in the right list. ' + A[i] + ' + ' + need + ' = 19.' : need + ' is not among the right sums.', { cur: [[1, i + 1]], used: j >= 0 ? [[2, j + 1]] : [], note: ['need ' + need + (j >= 0 ? ': found' : ': no')] });
      if (j >= 0) break;
    }
    t.step('Cost', '<b>O(2^(n/2) · n)</b> instead of O(2ⁿ): about a million instead of a trillion at n = 40. The price is memory.', { note: ['time for space'], k: 'When 2ⁿ is too slow and n ≤ 40, split in half.' });
  }, { nt: 'MITM' });

  H.arr(D, '4.13', 'Reservoir sampling', 'Keep k random items from a stream whose length you do not know.', [7, 3, 9, 4, 8, 2], function (c, s) {
    var k = 2, res = [0, 1], pick = { 2: 1, 3: 3, 4: 0, 5: 4 };
    function vals() { return res.map(function (i) { return c.a[i].v; }).join(', '); }
    s('Fill the reservoir', 'Take the first k = 2 items: 7 and 3.', { found: res.slice(), note: ['sample: ' + vals()] });
    for (var i = 2; i < c.n; i++) {
      var j = pick[i], keep = j < k;
      if (keep) res[j] = i;
      s('Item ' + (i + 1) + ': value ' + c.a[i].v, 'Draw j uniformly from 0..' + i + '; suppose j = ' + j + '. ' + (keep ? 'j < 2, so <b>replace</b> slot ' + j + '.' : 'j ≥ 2, so ignore this item.'), { hi: [i], found: res.slice(), note: ['chance to enter: 2/' + (i + 1), 'sample: ' + vals()] });
    }
    s('Every item had equal chance', 'Each of the n items ends in the sample with probability <b>k/n</b>. One pass, O(k) memory. (The draws here are fixed so you can follow them.)', { found: res.slice(), note: ['sample: ' + vals()], k: 'Item i replaces a random slot with probability k/i.' });
  }, { nt: 'RESERVOIR' });

  H.arr(D, '4.14', 'Square root decomposition', 'Cut the array into blocks of √n and remember each block\'s sum.', [2, 5, 1, 4, 3, 6, 2, 7, 1], function (c, s) {
    var B = 3, bs = [0, 0, 0]; c.a.forEach(function (z, i) { bs[Math.floor(i / B)] += z.v; });
    s('Three blocks of three', 'Precompute one sum per block.', { alt: [3, 4, 5], note: ['block sums: ' + bs.join(', ')] });
    s('Query sum(1..7)', 'Walk the partial block at the left end one by one.', { hi: [1, 2], note: ['5 + 1 = 6'] });
    s('Jump over the full block', 'Indices 3–5 are a whole block: add its stored sum in one step.', { found: [3, 4, 5], alt: [1, 2], note: ['6 + ' + bs[1] + ' = ' + (6 + bs[1])] });
    s('Finish the right partial block', 'Add indices 6 and 7.', { hi: [6, 7], alt: [1, 2, 3, 4, 5], note: ['total = ' + (6 + bs[1] + 9)] });
    bs[1] += 9 - c.a[4].v; c.a[4].v = 9;
    s('Update a[4] = 9', 'Change the element and adjust just its block sum: <b>O(1)</b>.', { found: [4], note: ['block sums: ' + bs.join(', ')] });
    s('Cost', 'Query <b>O(√n)</b>, update O(1). Simpler than a segment tree and flexible for odd queries.', { note: ['√n blocks of size √n'], k: 'Partial ends one by one, whole blocks in one step.' });
  }, { nt: 'SQRT BLOCKS' });

  H.tbl(D, '4.15', "Mo's algorithm: reorder offline queries", 'Answer range queries by sliding L and R, in an order that keeps movement small.', 4, 7, function (t) {
    var a = [1, 2, 1, 3, 2, 1], Q = [[0, 2], [3, 5], [1, 4]];
    t.set(0, 0, 'i'); t.row(0, rng(0, 5), 1); t.set(1, 0, 'a'); t.row(1, a, 1);
    t.step('How many distinct values in each range?', 'Queries: [0,2], [3,5], [1,4]. All known in advance (offline).', { note: ['3 queries'] });
    var ord = Q.slice().sort(function (x, y) { var bx = Math.floor(x[0] / 3), by = Math.floor(y[0] / 3); return bx - by || x[1] - y[1]; });
    t.step('Sort by (block of L, R)', 'Blocks of size 3. Order becomes ' + ord.map(function (q) { return '[' + q + ']'; }).join(', ') + '. R then moves mostly one way.', { note: ['block size √n'] });
    var L = 0, R = -1, cnt = {}, d = 0, moves = 0;
    function add(i) { if (!cnt[a[i]]) d++; cnt[a[i]] = (cnt[a[i]] || 0) + 1; moves++; }
    function rem(i) { cnt[a[i]]--; if (!cnt[a[i]]) d--; moves++; }
    ord.forEach(function (q, n) {
      while (R < q[1]) add(++R); while (L > q[0]) add(--L); while (R > q[1]) rem(R--); while (L < q[0]) rem(L++);
      t.set(3, 0, 'ans'); t.set(3, n + 1, d);
      t.step('Window [' + q[0] + ',' + q[1] + ']', 'Slide the two pointers, adding or removing one element at a time while keeping counts. Distinct = <b>' + d + '</b>.', { cur: cells(1, q[0] + 1, q[1] + 1), used: [[3, n + 1]], note: ['pointer moves so far: ' + moves] });
    });
    t.step('Cost', 'Total pointer movement is <b>O((n + q)·√n)</b>, far better than recomputing every range. Only works offline, and when add/remove are cheap.', { note: ['moves: ' + moves], k: 'Order the queries so the window barely moves.' });
  }, { nt: "MO'S" });

  H.tbl(D, '4.16', 'Coordinate compression', 'Replace huge values with their rank so they can index an array.', 3, 6, function (t) {
    var a = [900, 5, 1000000, 5, 42];
    function sh(v) { return v >= 1e6 ? '10⁶' : v; }
    t.set(0, 0, 'a'); t.row(0, a.map(sh), 1);
    t.step('Values are sparse and large', 'An array of size 10⁶ (or 10⁹) just to count 5 numbers is wasteful.', { note: ['only order matters'] });
    var u = Array.from(new Set(a)).sort(function (x, y) { return x - y; });
    t.set(1, 0, 'uniq'); t.row(1, u.map(sh), 1);
    t.step('Sort and de-duplicate', 'Four different values remain.', { cur: cells(1, 1, u.length) });
    t.set(2, 0, 'rank');
    a.forEach(function (v, i) { var r = u.indexOf(v); t.set(2, i + 1, r); t.step(sh(v) + ' → ' + r, 'Binary search in the unique list: rank <b>' + r + '</b>.', { cur: [[2, i + 1]], used: [[1, r + 1], [0, i + 1]] }); });
    t.step('Now use small indices', 'Order and equality are preserved, so a Fenwick tree of size 4 works. <b>O(n log n)</b>.', { note: ['ranks: ' + a.map(function (v) { return u.indexOf(v); }).join(' ')], k: 'Compress when only relative order matters.' });
  }, { nt: 'COMPRESSION' });

  H.tbl(D, '4.17', 'Bitset trick: subset sum 64 at a time', 'Each bit says "this sum is reachable". Adding an item is one shift and one OR.', 5, 12, function (t) {
    var items = [3, 4, 2], bits = [1];
    t.set(0, 0, 'sum'); t.row(0, rng(0, 10), 1);
    function put(r, label) { t.set(r, 0, label); for (var s = 0; s <= 10; s++) t.set(r, s + 1, bits[s] ? 1 : 0); }
    put(1, 'start'); t.step('Only sum 0 is reachable', 'bit 0 is set.', { cur: [[1, 1]] });
    items.forEach(function (x, i) {
      var nb = bits.slice(); for (var s = 0; s <= 10; s++) if (bits[s] && s + x <= 10) nb[s + x] = 1;
      var fresh = []; for (var q = 0; q <= 10; q++) if (nb[q] && !bits[q]) fresh.push([i + 2, q + 1]);
      bits = nb; put(i + 2, '+' + x);
      t.step('Add item ' + x, '<code>bits |= bits &lt;&lt; ' + x + '</code>: every old sum also appears ' + x + ' higher.', { cur: fresh, used: cells(i + 1, 1, 11), note: ['shift by ' + x + ', OR'] });
    });
    t.step('Read the answer', 'Set bits are exactly the reachable sums. A machine word handles 64 sums per operation: <b>O(n·S / 64)</b>. In JavaScript a <code>BigInt</code> can act as the bitset.', { note: ['9 is reachable: 3+4+2'], k: 'Boolean DP rows can be packed into bits.' });
  }, { nt: 'BITSET' });
})();
