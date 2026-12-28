/* DSA LAB batch: greedy, DP optimizations, advanced structures */
(function () {
  var V = window.ARCVIZ; if (!V || !V.h) return;
  var H = V.h, D = 'dsalab';
  function rng(a, b) { var r = []; for (var i = a; i <= b; i++) r.push(i); return r; }
  function cells(r, c0, c1) { var o = []; for (var i = c0; i <= c1; i++) o.push([r, i]); return o; }
  function col(c, r0, r1) { var o = []; for (var i = r0; i <= r1; i++) o.push([i, c]); return o; }

  /* ---------- greedy ---------- */
  H.tbl(D, '16.1', 'When greedy works, and when it fails', 'Make change for 6 with coins 1, 3, 4.', 3, 8, function (t) {
    var C = [1, 3, 4], dp = [0], g = [];
    t.row(0, ['amount'].concat(rng(0, 6))); t.set(1, 0, 'greedy'); t.set(2, 0, 'best');
    for (var a = 1; a <= 6; a++) { dp[a] = Infinity; C.forEach(function (c) { if (c <= a) dp[a] = Math.min(dp[a], dp[a - c] + 1); }); }
    for (var b = 0; b <= 6; b++) { var x = b, n = 0; [4, 3, 1].forEach(function (c) { while (x >= c) { x -= c; n++; } }); g[b] = n; }
    t.step('The greedy rule', 'Always take the largest coin that fits. Fast, but is it right?', { note: ['coins 1, 3, 4'] });
    t.row(1, g, 1); t.step('Greedy for 6 uses 3 coins', '6 → take 4, then 1, then 1.', { cur: [[1, 7]], note: ['4 + 1 + 1'] });
    t.row(2, dp, 1); t.step('The best answer uses 2', '3 + 3 = 6. Greedy <b>committed</b> to 4 and could not recover.', { cur: [[2, 7]], used: [[1, 7]], note: ['3 + 3'] });
    t.step('What greedy needs', '<b>Greedy-choice property</b>: some optimal answer contains the greedy pick. <b>Optimal substructure</b>: the rest is the same kind of problem.', { note: ['two properties'] });
    t.step('How to prove it', 'Exchange argument: take any optimal answer, swap in the greedy choice, and show it gets no worse. If you cannot, try DP or find a counterexample.', { alt: [[1, 7], [2, 7]], note: ['prove or disprove'], k: 'Test greedy on small cases against brute force.' });
  }, { nt: 'GREEDY' });

  H.tbl(D, '16.2', 'Interval scheduling: finish earliest first', 'Pick as many non-overlapping meetings as possible.', 6, 10, function (t) {
    var I = [['A', 1, 3], ['B', 2, 4], ['C', 0, 5], ['D', 3, 6], ['E', 5, 7], ['F', 6, 9]];
    I.forEach(function (m, r) { t.set(r, 0, m[0] + ' ' + m[1] + '-' + m[2]); for (var h = m[1]; h < m[2]; h++) t.set(r, h + 1, '▬'); });
    function span(r) { var m = I[r]; return cells(r, m[1] + 1, m[2]); }
    t.step('Sorted by end time', 'Rows are already ordered by when each meeting finishes. Columns are hours 0 to 8.', { note: ['sort by end: O(n log n)'] });
    var end = -1, chosen = [], used = [], skipped = [];
    I.forEach(function (m, r) {
      var ok = m[1] >= end;
      if (ok) { end = m[2]; chosen.push(m[0]); } else skipped.push(m[0]);
      t.step((ok ? 'Take ' : 'Skip ') + m[0], ok ? 'It starts at ' + m[1] + ', after the last chosen one ends. New free time: <b>' + m[2] + '</b>.' : 'It starts at ' + m[1] + ' but we are busy until ' + end + '.', { cur: span(r), used: used.slice(), note: ['chosen: ' + chosen.join(' '), 'free from: ' + end] });
      if (ok) used = used.concat(span(r));
    });
    t.step('Why earliest end', 'Finishing early leaves the most room. Swapping any optimal first meeting for this one never hurts.', { used: used, note: ['max = ' + chosen.length] , k: 'Sort by end for "most non-overlapping".' });
    t.step('Meeting rooms', 'To count <b>rooms</b> instead, sort by start and keep a min-heap of end times; reuse a room if it is free. Here the peak overlap is 3.', { alt: col(3, 0, 2), note: ['rooms = max overlap'], k: 'Sort by start for "how many at once".' });
  }, { nt: 'INTERVALS' });

  H.tbl(D, '16.3', 'Minimum platforms at a station', 'Sweep arrivals and departures in time order.', 3, 7, function (t) {
    var A = [900, 940, 950, 1100, 1500, 1800], Dp = [910, 1120, 1130, 1200, 1900, 2000];
    t.set(0, 0, 'arrive'); t.row(0, A, 1); t.set(1, 0, 'leave'); t.row(1, Dp, 1); t.set(2, 0, 'trains');
    t.step('Sort both lists separately', 'We only care how many trains are present, not which is which.', { note: ['times 24h'] });
    var i = 0, j = 0, cur = 0, best = 0;
    while (i < 6) {
      if (A[i] <= Dp[j]) { cur++; best = Math.max(best, cur); t.set(2, i + 1, cur); t.step('Arrival ' + A[i], 'A train arrives before the next one leaves: need <b>' + cur + '</b> platform(s).', { cur: [[0, i + 1], [2, i + 1]], note: ['now ' + cur, 'max ' + best] }); i++; }
      else { cur--; t.step('Departure ' + Dp[j], 'A platform is freed.', { cur: [[1, j + 1]], note: ['now ' + cur, 'max ' + best] }); j++; }
    }
    t.step('Answer: ' + best + ' platforms', '<b>O(n log n)</b> for sorting, then one linear sweep.', { used: cells(2, 1, 6), note: ['max = ' + best] });
    t.step('Arrows and balloons', 'Sort balloons by right end and shoot there; skip every balloon that arrow already bursts. [1,6] [2,8] [7,12] [10,16] need <b>2</b> arrows.', { note: ['2 arrows'], k: 'Both are sweeps over sorted endpoints.' });
  }, { nt: 'SWEEP' });

  H.tbl(D, '16.4', 'Fractional knapsack', 'Take items by value per kg; split the last one.', 6, 4, function (t) {
    var items = [['A', 60, 10], ['B', 100, 20], ['C', 120, 30]], cap = 50, val = 0;
    t.row(0, ['item', 'value', 'kg', 'per kg']); items.forEach(function (x, i) { t.row(i + 1, [x[0], x[1], x[2], x[1] / x[2]]); });
    t.set(4, 0, 'room'); t.set(5, 0, 'total'); t.set(4, 1, cap); t.set(5, 1, 0);
    t.step('Capacity 50 kg', 'Sorted by value per kg: A (6), B (5), C (4).', { cur: col(3, 1, 3), note: ['greedy by ratio'] });
    items.forEach(function (x, i) {
      var take = Math.min(x[2], cap); cap -= take; val += x[1] * take / x[2]; t.set(4, 1, cap); t.set(5, 1, val);
      t.step('Take ' + (take === x[2] ? 'all of ' : take + ' kg of ') + x[0], take === x[2] ? 'It fits completely.' : 'Only ' + take + ' kg fit, so take that fraction: ' + (x[1] * take / x[2]) + '.', { cur: cells(i + 1, 0, 3).concat([[4, 1], [5, 1]]), note: ['value ' + val] });
    });
    t.step('Best value: ' + val, 'Fractions make greedy <b>optimal</b>. In the 0/1 version you cannot split, greedy fails and DP is needed.', { used: [[5, 1]], note: ['O(n log n)'], k: 'Divisible items: greedy. Whole items: DP.' });
  }, { nt: 'KNAPSACK' });

  H.arr(D, '16.5', 'Jump Game: how far can we reach?', 'Each value is the longest jump from that position.', [2, 3, 1, 1, 4], function (c, s) {
    var far = 0, end = 0, jumps = 0;
    s('Jump Game I', 'Track the farthest index reachable so far.', { note: ['farthest = 0'] });
    for (var i = 0; i < c.n - 1; i++) {
      far = Math.max(far, i + c.a[i].v);
      var msg = 'From ' + i + ' we can reach ' + (i + c.a[i].v) + '; farthest = <b>' + far + '</b>.';
      if (i === end) { jumps++; end = far; msg += ' We used up the current jump range: <b>jump ' + jumps + '</b>, new range ends at ' + end + '.'; }
      s('Index ' + i, msg, { hi: [i], found: rng(i + 1, Math.min(far, c.n - 1)), ptr: { end: Math.min(end, c.n - 1) }, note: ['farthest = ' + far, 'jumps = ' + jumps] });
      if (far >= c.n - 1 && end >= c.n - 1) break;
    }
    s('Reachable in ' + jumps + ' jumps', 'If the farthest reach ever equals the current index before the end, the answer is "no". Both versions are <b>O(n)</b>.', { found: rng(0, c.n - 1), note: ['min jumps = ' + jumps], k: 'Treat each jump range as a BFS level.' });
  }, { nt: 'REACH' });

  H.tbl(D, '16.6', 'Gas station: where to start the circuit', 'Gain at each station = gas − cost to the next.', 4, 6, function (t) {
    var g = [1, 2, 3, 4, 5], c = [3, 4, 5, 1, 2], tank = 0, start = 0, total = 0;
    t.set(0, 0, 'gas'); t.row(0, g, 1); t.set(1, 0, 'cost'); t.row(1, c, 1); t.set(2, 0, 'gain'); t.row(2, g.map(function (v, i) { return v - c[i]; }), 1); t.set(3, 0, 'tank');
    t.step('A circle of 5 stations', 'Find a start where the tank never goes negative.', { note: ['brute force: O(n²)'] });
    g.forEach(function (v, i) {
      tank += v - c[i]; total += v - c[i]; t.set(3, i + 1, tank);
      if (tank < 0) { t.step('Station ' + i + ': tank ' + tank, 'We cannot get past ' + i + '. No station from ' + start + ' to ' + i + ' can work either, so restart at <b>' + (i + 1) + '</b>.', { cur: [[3, i + 1]], dim: cells(3, 1, i), note: ['start → ' + (i + 1)] }); start = i + 1; tank = 0; }
      else t.step('Station ' + i + ': tank ' + tank, 'Still non-negative, keep going.', { cur: [[3, i + 1]], note: ['start = ' + start] });
    });
    t.step('Start at station ' + start, 'Total gain is ' + total + ' ≥ 0, so a solution exists and it is this start. If the total is negative, answer −1.', { used: col(start + 1, 0, 2), note: ['O(n), one pass'], k: 'A failed stretch rules out every start inside it.' });
  }, { nt: 'CIRCUIT' });

  H.tbl(D, '16.7', 'Candy distribution', 'Higher-rated children get more than their neighbours.', 4, 8, function (t) {
    var r = [1, 2, 87, 87, 87, 2, 1], L = [], R = [], sum = 0, i;
    t.set(0, 0, 'rating'); t.row(0, r, 1); t.set(1, 0, 'left→'); t.set(2, 0, '←right'); t.set(3, 0, 'candy');
    t.step('Everyone gets at least 1', 'Handle the two neighbour rules in two separate passes.', { note: ['two passes'] });
    for (i = 0; i < 7; i++) L[i] = i && r[i] > r[i - 1] ? L[i - 1] + 1 : 1;
    t.row(1, L, 1); t.step('Left to right', 'If a child is rated above the <b>left</b> neighbour, give one more than that neighbour.', { cur: cells(1, 1, 7), note: ['fixes left rule'] });
    for (i = 6; i >= 0; i--) R[i] = i < 6 && r[i] > r[i + 1] ? R[i + 1] + 1 : 1;
    t.row(2, R, 1); t.step('Right to left', 'The same rule against the <b>right</b> neighbour.', { cur: cells(2, 1, 7), note: ['fixes right rule'] });
    for (i = 0; i < 7; i++) { t.set(3, i + 1, Math.max(L[i], R[i])); sum += Math.max(L[i], R[i]); }
    t.step('Take the maximum', 'The larger of the two satisfies both rules with the fewest candies. Total <b>' + sum + '</b>.', { cur: cells(3, 1, 7), note: ['total ' + sum] });
    t.step('Note the ties', 'Equal ratings impose <b>no</b> rule, so the middle 87 gets 1. O(n) time.', { alt: [[3, 4]], note: ['O(n)'], k: 'Two one-sided passes handle two-sided constraints.' });
  }, { nt: 'CANDY' });

  H.tbl(D, '16.8', 'Job sequencing with deadlines', 'One job per time slot. Take the most profitable first, as late as allowed.', 3, 6, function (t) {
    var J = [['a', 2, 100], ['c', 2, 27], ['d', 1, 25], ['b', 1, 19], ['e', 3, 15]], slot = [null, null, null, null], total = 0;
    t.set(0, 0, 'job'); t.set(1, 0, 'by'); t.set(2, 0, 'profit'); J.forEach(function (j, i) { t.set(0, i + 1, j[0]); t.set(1, i + 1, j[1]); t.set(2, i + 1, j[2]); });
    t.step('Sorted by profit', 'Each job takes one unit and must finish by its deadline.', { note: ['slots: _ _ _'] });
    J.forEach(function (j, i) {
      var s = j[1]; while (s > 0 && slot[s]) s--;
      if (s > 0) { slot[s] = j[0]; total += j[2]; }
      t.step('Job ' + j[0] + (s > 0 ? ' → slot ' + s : ': rejected'), s > 0 ? 'Latest free slot before deadline ' + j[1] + ' is ' + s + '. Keeping early slots free helps tight jobs.' : 'Every slot up to its deadline is taken.', { cur: col(i + 1, 0, 2), note: ['slots: ' + [1, 2, 3].map(function (k) { return slot[k] || '_'; }).join(' '), 'profit ' + total] });
    });
    t.step('Total profit ' + total, 'A DSU that points each slot to the next free earlier one makes this <b>O(n log n)</b> overall.', { note: ['profit ' + total], k: 'Greedy by profit, place as late as possible.' });
  }, { nt: 'SCHEDULE' });

  H.map(D, '16.10', 'Exchange arguments and matroids', 'How to prove a greedy algorithm correct.', 'chain', [
    ['box:Optimal', 'Assume an optimal answer', 'Suppose O is optimal and differs from the greedy answer G.', ''],
    ['chip:First diff', 'Find the first difference', 'Look at the first choice where G and O disagree.', 'compare'],
    ['cube:Swap', 'Swap in the greedy choice', 'Exchange the element of O for the greedy one. Show the result is still valid.', 'exchange'],
    ['disc:No worse', 'Show it is no worse', 'Its value is at least as good, so it is also optimal and agrees with G one step longer.', 'compare'],
    ['lock:Matroid', 'Matroids: greedy always works', 'If independent sets are closed under subsets and a smaller one can always borrow from a larger one, picking by weight is optimal. Forests in a graph are one (Kruskal).', 'repeat']
  ], 'Repeat the swap until O becomes G.');

  H.map(D, '16.11', 'Greedy patterns', 'What to sort by, or what to keep.', 'hub', [
    ['disc:greedy?', 'Check first', 'Can one local choice be proved safe? If not, use DP.'],
    ['End time', 'Most non-overlapping', 'Sort by end, take what fits.', 'intervals'],
    ['Ratio', 'Fill a capacity', 'Value per weight for divisible items.', 'knapsack'],
    ['db:Heap', 'Repeatedly take the best', 'Huffman, task scheduling, ropes.', 'dynamic set'],
    ['Reach', 'Scan and extend', 'Jump game, gas station.', 'one pass'],
    ['Two passes', 'Neighbour rules', 'Candy, trapping water.', 'both sides'],
    ['Deadline', 'Latest free slot', 'Job sequencing with DSU.', 'slots']
  ], 'Sort, then take what stays feasible.');

  /* ---------- DP families ---------- */
  H.tbl(D, '17.7', 'Stock problems: six rules, one state machine', 'Prices 3, 2, 6, 5, 0, 3. Track the best money in each state.', 7, 8, function (t) {
    var p = [3, 2, 6, 5, 0, 3], n = p.length;
    t.row(0, ['rule'].concat(p.map(function (v) { return '₹' + v; }), ['best']));
    var rows = [];
    (function () { var mn = 1e9, b = 0; rows.push(p.map(function (v) { mn = Math.min(mn, v); b = Math.max(b, v - mn); return b; })); })();
    (function () { var b = 0; rows.push(p.map(function (v, i) { if (i) b += Math.max(0, v - p[i - 1]); return b; })); })();
    (function () { var b1 = -1e9, s1 = 0, b2 = -1e9, s2 = 0; rows.push(p.map(function (v) { b1 = Math.max(b1, -v); s1 = Math.max(s1, b1 + v); b2 = Math.max(b2, s1 - v); s2 = Math.max(s2, b2 + v); return s2; })); })();
    (function () { var hold = -1e9, sold = -1e9, rest = 0; rows.push(p.map(function (v) { var h = Math.max(hold, rest - v), sd = hold + v, r = Math.max(rest, sold); hold = h; sold = sd; rest = r; return Math.max(sold, rest, 0); })); })();
    (function () { var cash = 0, hold = -1e9; rows.push(p.map(function (v) { var c2 = Math.max(cash, hold + v - 1); hold = Math.max(hold, cash - v); cash = c2; return cash; })); })();
    var info = [['1 trade', 'One buy and one sell', 'Keep the lowest price so far; the best profit is price − lowest.'], ['∞ trades', 'Unlimited trades', 'Add every upward step.'], ['2 trades', 'At most two trades', 'Four states: buy1, sell1, buy2, sell2, each the best so far.'], ['cooldown', 'Cooldown after selling', 'States hold, sold, rest. You may buy only from rest.'], ['fee 1', 'Fee per trade', 'Same as unlimited, but subtract the fee when selling.']];
    info.forEach(function (x, r) { t.set(r + 1, 0, x[0]); t.row(r + 1, rows[r], 1); t.set(r + 1, 7, rows[r][n - 1]); t.step(x[1] + ': ' + rows[r][n - 1], x[2], { cur: cells(r + 1, 1, 6), used: [[r + 1, 7]], note: ['best = ' + rows[r][n - 1]] }); });
    (function () {
      var K = 2, buy = [-1e9, -1e9, -1e9], sell = [0, 0, 0], out = p.map(function (v) { for (var k = 1; k <= K; k++) { buy[k] = Math.max(buy[k], sell[k - 1] - v); sell[k] = Math.max(sell[k], buy[k] + v); } return sell[K]; });
      t.set(6, 0, 'k trades'); t.row(6, out, 1); t.set(6, 7, out[n - 1]);
      t.step('At most k trades', 'The general form: loop k over buy[k], sell[k]. <b>O(n·k)</b>; if k ≥ n/2 it is the unlimited case.', { cur: cells(6, 1, 7), note: ['O(nk)'], k: 'Define the states, then the allowed transitions.' });
    })();
  }, { nt: 'STATES' });

  H.tbl(D, '17.8', 'Matrix chain multiplication (partition DP)', 'dp[i][j] = cheapest way to multiply matrices i..j; try every last split.', 5, 5, function (t) {
    var d = [40, 20, 30, 10, 30], n = 4, dp = [];
    t.row(0, ['i \\ j', 'A', 'B', 'C', 'D']); ['A', 'B', 'C', 'D'].forEach(function (x, i) { t.set(i + 1, 0, x); });
    for (var i = 0; i < n; i++) { dp[i] = []; dp[i][i] = 0; t.set(i + 1, i + 1, 0); }
    t.step('Sizes 40×20, 20×30, 30×10, 10×30', 'The order of multiplying does not change the result, only the cost.', { note: ['single matrix = 0'] });
    for (var len = 2; len <= n; len++) for (var a = 0; a + len - 1 < n; a++) {
      var b = a + len - 1, best = 1e12, bk = a, tried = [];
      for (var k = a; k < b; k++) { var c = dp[a][k] + dp[k + 1][b] + d[a] * d[k + 1] * d[b + 1]; tried.push(c); if (c < best) { best = c; bk = k; } }
      dp[a][b] = best; t.set(a + 1, b + 1, best);
      var name = 'ABCD'.slice(a, b + 1);
      t.step('Chain ' + name + ': ' + best, 'Try each split: ' + tried.join(', ') + '. Best cuts after <b>' + 'ABCD'[bk] + '</b>.', { cur: [[a + 1, b + 1]], used: [[a + 1, bk + 1], [bk + 2, b + 1]], note: ['length ' + len] });
    }
    t.step('Answer: ' + dp[0][n - 1], '<b>O(n³)</b>: solve by increasing interval length.', { cur: [[1, 4]], note: ['cost ' + dp[0][n - 1]] });
    t.step('Burst balloons', 'Same shape, but choose the balloon burst <b>last</b> in the interval, so the two sides stay independent. [3,1,5,8] gives 167.', { note: ['think "last", not "first"'], k: 'Interval DP: split at k and combine.' });
  }, { nt: 'INTERVAL DP' });

  H.tree(D, '17.9', 'DP on trees: rob houses without neighbours', 'Each node returns two values: best if taken, best if skipped.', [3, 2, 3, null, 3, null, 1], function (s) {
    var val = [3, 2, 3, null, 3, null, 1], res = {}, bd = {}, done = [];
    s('A tree of houses', 'A node and its child cannot both be robbed.', { note: ['return (take, skip)'] });
    (function go(i) {
      if (i >= val.length || val[i] == null) return [0, 0];
      var l = go(2 * i + 1), r = go(2 * i + 2), take = val[i] + l[1] + r[1], skip = Math.max(l[0], l[1]) + Math.max(r[0], r[1]);
      res[i] = [take, skip]; bd['n' + i] = take + '/' + skip; done.push('n' + i);
      s('Node ' + val[i] + ': take ' + take + ', skip ' + skip, 'take = value + skips of children. skip = best of each child, taken or not.', { cur: 'n' + i, vis: done.slice(0, -1), bd: Object.assign({}, bd), note: ['badge: take/skip'] });
      return res[i];
    })(0);
    var best = Math.max(res[0][0], res[0][1]);
    s('Best loot: ' + best, 'At the root take the larger of the two. <b>O(n)</b>. Same pattern: tree diameter, vertex cover, max path sum.', { vis: done, cur: ['n0', 'n4', 'n6'], bd: bd, note: ['max = ' + best], k: 'Post-order: combine children into the parent.' });
  }, { nt: 'TREE DP' });

  H.tbl(D, '17.10', 'Bitmask DP: assign jobs to workers', 'The mask records which jobs are already taken.', 3, 9, function (t) {
    var c = [[9, 2, 7], [6, 4, 3], [5, 8, 1]], dp = [0];
    t.set(0, 0, 'mask'); t.set(1, 0, 'worker'); t.set(2, 0, 'dp');
    for (var m = 0; m < 8; m++) { t.set(0, m + 1, ('00' + m.toString(2)).slice(-3)); }
    t.set(2, 1, 0);
    t.step('3 workers, 3 jobs', 'Costs: W0 9 2 7, W1 6 4 3, W2 5 8 1. Worker number = count of bits in the mask.', { cur: [[2, 1]], note: ['3! = 6 orderings'] });
    for (var mask = 1; mask < 8; mask++) {
      var w = mask.toString(2).split('1').length - 2, best = 1e9, from = -1, bj = -1;
      for (var j = 0; j < 3; j++) if (mask >> j & 1) { var v = dp[mask ^ (1 << j)] + c[w][j]; if (v < best) { best = v; from = mask ^ (1 << j); bj = j; } }
      dp[mask] = best; t.set(1, mask + 1, 'W' + w); t.set(2, mask + 1, best);
      t.step('mask ' + ('00' + mask.toString(2)).slice(-3) + ' → ' + best, 'Worker ' + w + ' takes job ' + bj + ' on top of the best for the mask without it.', { cur: [[2, mask + 1]], used: [[2, from + 1]], note: ['cost ' + best] });
    }
    t.step('Minimum cost ' + dp[7], '<b>O(2ⁿ·n)</b>: far better than n! and fine for n ≤ 20.', { cur: [[2, 8]], note: ['answer ' + dp[7]], k: 'Use a mask when the state is "which ones are used".' });
  }, { nt: 'BITMASK' });

  H.graph(D, '17.11', 'DP on a DAG: count paths', 'Solve each node once, after everything it points to.', { a: [-3.2, 0], b: [-1.6, -1.6], c: [0, .6], d: [1.6, -1.2], e: [3.2, .4] }, [['a', 'b'], ['a', 'c'], ['b', 'c'], ['b', 'd'], ['c', 'd'], ['c', 'e'], ['d', 'e']], function (s) {
    var adj = { a: ['b', 'c'], b: ['c', 'd'], c: ['d', 'e'], d: ['e'], e: [] }, w = {}, bd = {}, done = [], tr = [];
    s('How many paths lead from A to E?', 'ways(v) = sum of ways of the nodes v points to; ways(E) = 1.', { note: ['memoised DFS'] });
    ['e', 'd', 'c', 'b', 'a'].forEach(function (v) {
      w[v] = v === 'e' ? 1 : adj[v].reduce(function (t, u) { return t + w[u]; }, 0); bd[v] = w[v];
      s('ways(' + v.toUpperCase() + ') = ' + w[v], v === 'e' ? 'The target itself counts as one path.' : 'Add ' + adj[v].map(function (u) { return w[u]; }).join(' + ') + ' from its neighbours.', { cur: v, q: adj[v], vis: done.slice(), bd: Object.assign({}, bd), note: ['reverse topological'] });
      done.push(v);
    });
    s('5 paths', 'Change the combine step for other questions: max for the <b>longest path</b>, min for shortest, sum for counting. <b>O(V+E)</b>. A graph with cycles has no such order.', { vis: done, bd: bd, note: ['answer 5'], k: 'DP is a walk over a DAG of subproblems.' });
  }, { dir: true, text: { a: 'A', b: 'B', c: 'C', d: 'D', e: 'E' }, nt: 'DAG DP' });

  H.tbl(D, '17.12', 'Digit DP: count numbers without the digit 4', 'How many of 0..253 have no 4? Build the number digit by digit.', 4, 5, function (t) {
    var N = '253', sum = 0, pw = [81, 9, 1];
    t.row(0, ['place', 'limit', 'choices', 'free ways', 'total']);
    t.step('Tight or free', 'While we copy N exactly we are <b>tight</b>. Choosing a smaller digit makes the rest free.', { note: ['N = 253'] });
    for (var i = 0; i < 3; i++) {
      var lim = +N[i], ch = []; for (var d = 0; d < lim; d++) if (d !== 4) ch.push(d);
      var add = ch.length * pw[i]; sum += add;
      t.row(i + 1, [['hundreds', 'tens', 'ones'][i], lim, ch.length, pw[i], add]);
      t.step('Digit ' + (i + 1) + ': choose below ' + lim, ch.length + ' digits (' + ch.join(',') + ') are smaller and not 4; each leaves 9' + (i === 0 ? '² = 81' : i === 1 ? ' = 9' : '⁰ = 1') + ' free completions.', { cur: cells(i + 1, 0, 4), note: ['running ' + sum] });
    }
    sum += 1;
    t.step('Add N itself: ' + sum, '253 has no 4, so the tight path counts once. The DP version memoises (position, tight, extra state).', { used: cells(1, 4, 4).concat(cells(2, 4, 4), cells(3, 4, 4)), note: ['answer ' + sum], k: 'Count(L..R) = f(R) − f(L−1).' });
  }, { nt: 'DIGIT DP' });

  H.tbl(D, '17.13', 'Probability and expected-value DP', 'A die with faces 1, 2, 3. Start at 0 and keep rolling.', 3, 6, function (t) {
    var P = [1], E = [0];
    t.row(0, ['n', 0, 1, 2, 3, 4]); t.set(1, 0, 'P(hit)'); t.set(2, 0, 'rolls'); t.set(1, 1, 1); t.set(2, 1, 0);
    t.step('Two questions', 'P(n): chance of landing <b>exactly</b> on n. E(n): expected rolls to reach at least n.', { note: ['base: P0 = 1, E0 = 0'] });
    for (var n = 1; n <= 4; n++) {
      var s = 0, prev = []; for (var f = 1; f <= 3; f++) if (n - f >= 0) { s += P[n - f] / 3; prev.push([1, n - f + 1]); }
      P[n] = s; t.set(1, n + 1, s.toFixed(3));
      t.step('P(' + n + ') = ' + s.toFixed(3), 'Arrive from n−1, n−2 or n−3, each with probability 1/3.', { cur: [[1, n + 1]], used: prev, note: ['sum of previous / 3'] });
    }
    for (var m = 1; m <= 4; m++) {
      var e = 1, pv = []; for (var g = 1; g <= 3; g++) if (m - g > 0) { e += E[m - g] / 3; pv.push([2, m - g + 1]); }
      E[m] = e; t.set(2, m + 1, e.toFixed(2));
      t.step('E(' + m + ') = ' + e.toFixed(2), 'One roll, then the average of what remains (nothing once we pass the goal).', { cur: [[2, m + 1]], used: pv, note: ['1 + average of rest'] });
    }
    t.step('The recipe', 'Probabilities flow <b>forward</b> from the start; expectations are usually computed <b>backward</b> from the goal. Use linearity of expectation.', { note: ['New 21 Game, knight on board'], k: 'State, transition weights, base case.' });
  }, { nt: 'PROBABILITY' });

  H.tbl(D, '17.14', 'SOS DP: sum over subsets', 'For every mask, add the values of all its submasks.', 9, 5, function (t) {
    var f = [1, 2, 3, 4, 5, 6, 7, 8], g = f.slice(), m;
    t.row(0, ['mask', 'f', 'bit 0', 'bit 1', 'bit 2']);
    for (m = 0; m < 8; m++) { t.set(m + 1, 0, ('00' + m.toString(2)).slice(-3)); t.set(m + 1, 1, f[m]); }
    t.step('Brute force is O(3ⁿ)', 'Visiting every submask of every mask repeats work. Process one <b>bit</b> at a time.', { note: ['n = 3 bits'] });
    for (var b = 0; b < 3; b++) {
      var chg = [], src = [];
      for (m = 0; m < 8; m++) if (m >> b & 1) { g[m] += g[m ^ (1 << b)]; chg.push([m + 1, b + 2]); src.push([(m ^ (1 << b)) + 1, b + 1]); }
      for (m = 0; m < 8; m++) t.set(m + 1, b + 2, g[m]);
      t.step('Add along bit ' + b, 'Every mask that has bit ' + b + ' adds the value of the same mask <b>without</b> it.', { cur: chg, used: src, note: ['4 additions'] });
    }
    t.step('g[111] = ' + g[7], 'That is 1+2+…+8 = 36. Total <b>O(n·2ⁿ)</b>. Used for "count pairs with a & b = 0" style problems.', { cur: [[8, 4]], note: ['O(n·2ⁿ)'], k: 'It is a prefix sum in n dimensions.' });
  }, { nt: 'SOS' });

  H.tbl(D, '17.15', 'Profile DP: domino tilings of a 3×4 board', 'Fill column by column; the mask says which cells the previous column already covers.', 9, 6, function (t) {
    var dp = [1, 0, 0, 0, 0, 0, 0, 0], m;
    t.row(0, ['mask', 'col 0', 'col 1', 'col 2', 'col 3', 'col 4']);
    for (m = 0; m < 8; m++) { t.set(m + 1, 0, ('00' + m.toString(2)).slice(-3)); t.set(m + 1, 1, dp[m]); }
    t.step('Start', 'One way to have nothing sticking into column 0: mask 000.', { cur: [[1, 1]], note: ['height 3, width 4'] });
    function fill(mask, row, next, out) { if (row === 3) { out.push(next); return; } if (mask >> row & 1) return fill(mask, row + 1, next, out); fill(mask, row + 1, next | (1 << row), out); if (row < 2 && !(mask >> (row + 1) & 1)) fill(mask, row + 2, next, out); }
    for (var c = 1; c <= 4; c++) {
      var nd = [0, 0, 0, 0, 0, 0, 0, 0];
      for (m = 0; m < 8; m++) if (dp[m]) { var out = []; fill(m, 0, 0, out); out.forEach(function (n) { nd[n] += dp[m]; }); }
      dp = nd; for (m = 0; m < 8; m++) t.set(m + 1, c + 1, dp[m]);
      t.step('Column ' + c, 'For each incoming mask, fill the free cells with vertical dominoes, or horizontal ones that stick into the next column.', { cur: col(c + 1, 1, 8), note: ['ways with nothing sticking out: ' + dp[0]] });
    }
    t.step(dp[0] + ' tilings', 'The answer is the mask-000 entry after the last column. <b>O(width · 2ʰ · branching)</b>: keep the small dimension in the mask.', { cur: [[1, 5 + 0]], note: ['3×4 → ' + dp[0]], k: 'The frontier is all the future needs to know.' });
  }, { nt: 'PROFILE' });

  H.tbl(D, '17.16', 'Convex Hull Trick: many lines, ask for the minimum', 'Transitions like dp[i] = min(mⱼ·xᵢ + bⱼ) are queries on lines.', 4, 4, function (t) {
    var L = [['y=3x', 3, 0], ['y=x+4', 1, 4], ['y=10−x', -1, 10]], X = [1, 2.5, 5];
    t.row(0, ['line', 'x=1', 'x=2.5', 'x=5']); L.forEach(function (l, i) { t.set(i + 1, 0, l[0]); });
    t.step('Three candidate transitions', 'Each old state j is a line. A new state asks: which line is lowest at x?', { note: ['naive: O(n²)'] });
    X.forEach(function (x, c) {
      var best = 0, v = L.map(function (l) { return l[1] * x + l[2]; }); v.forEach(function (y, i) { if (y < v[best]) best = i; });
      v.forEach(function (y, i) { t.set(i + 1, c + 1, y); });
      t.step('x = ' + x + ': minimum ' + v[best], 'Line ' + L[best][0] + ' wins here. As x grows, winners move to smaller slopes.', { cur: [[best + 1, c + 1]], used: cells(best + 1, 0, 0), note: ['min = ' + v[best]] });
    });
    t.step('Keep only the lower hull', 'With slopes added in order, drop lines that are never lowest, then binary search (or walk a pointer) for x: <b>O(n log n)</b> or O(n).', { note: ['deque of lines'] });
    t.step('Li Chao tree', 'A segment tree over x that keeps at each node the line winning at the midpoint. It accepts lines in <b>any order</b>: O(log X) per insert and query.', { note: ['any insertion order'], k: 'Rewrite the transition as m·x + b first.' });
  }, { nt: 'LINES' });

  H.tbl(D, '17.17', 'Knuth optimization: a narrower split range', 'Merge adjacent stone piles 4, 1, 3, 2 at minimum total cost.', 5, 5, function (t) {
    var a = [4, 1, 3, 2], n = 4, dp = [], opt = [], i;
    t.row(0, ['i \\ j', 0, 1, 2, 3]); for (i = 0; i < n; i++) { t.set(i + 1, 0, i); dp[i] = []; opt[i] = []; dp[i][i] = 0; opt[i][i] = i; t.set(i + 1, i + 1, 0); }
    t.step('Plain interval DP is O(n³)', 'dp[i][j] = min over every split k of the two halves, plus the sum of piles i..j.', { note: ['piles 4 1 3 2'] });
    for (var len = 2; len <= n; len++) for (i = 0; i + len - 1 < n; i++) {
      var j = i + len - 1, sum = 0; for (var q = i; q <= j; q++) sum += a[q];
      var lo = opt[i][j - 1], hi = Math.min(j - 1, opt[i + 1][j]), best = 1e9, bk = lo;
      for (var k = lo; k <= hi; k++) { var v = dp[i][k] + dp[k + 1][j] + sum; if (v < best) { best = v; bk = k; } }
      dp[i][j] = best; opt[i][j] = bk; t.set(i + 1, j + 1, best);
      t.step('dp[' + i + '][' + j + '] = ' + best, 'Only try k from opt[' + i + '][' + (j - 1) + '] = ' + lo + ' to opt[' + (i + 1) + '][' + j + '] = ' + hi + '. Best k = <b>' + bk + '</b>.', { cur: [[i + 1, j + 1]], used: [[i + 1, j], [i + 2, j + 1]], note: ['k in [' + lo + ', ' + hi + ']'] });
    }
    t.step('Minimum cost ' + dp[0][3], 'The ranges telescope, so the total work is <b>O(n²)</b>. Valid when the cost satisfies the quadrangle inequality.', { cur: [[1, 4]], note: ['cost ' + dp[0][3]], k: 'Optimal split points move monotonically.' });
  }, { nt: 'KNUTH' });

  H.arr(D, '17.18', 'Divide-and-conquer DP optimization', 'When the best split point never moves left as i grows.', [1, 3, 2, 4, 1, 2], function (c, s) {
    var n = c.n, pre = [0]; for (var i = 0; i < n; i++) pre.push(pre[i] + c.a[i].v);
    function cost(j, i) { var x = pre[i] - pre[j]; return x * x; }
    var prev = []; for (i = 0; i <= n; i++) prev[i] = cost(0, i);
    var cur = [];
    s('Split into 2 groups', 'Cost of a group = (its sum)². dp2[i] = min over j of dp1[j] + cost(j, i).', { note: ['naive layer: O(n²)'] });
    (function solve(l, r, ol, or) {
      if (l > r) return; var mid = (l + r) >> 1, best = 1e9, bj = ol;
      for (var j = ol; j <= Math.min(mid - 1, or); j++) { var v = prev[j] + cost(j, mid); if (v < best) { best = v; bj = j; } }
      cur[mid] = best;
      s('Solve i = ' + mid + ': best j = ' + bj, 'Search only j in [' + ol + ', ' + Math.min(mid - 1, or) + ']. Then the left half uses j ≤ ' + bj + ', the right half j ≥ ' + bj + '.', { hi: rng(0, bj - 1), found: rng(bj, mid - 1), note: ['dp2[' + mid + '] = ' + best] });
      solve(l, mid - 1, ol, bj); solve(mid + 1, r, bj, or);
    })(2, n, 1, n - 1);
    s('Layer done: ' + cur[n], 'Each recursion level scans O(n) candidates, so a layer is <b>O(n log n)</b> and k layers O(k·n log n).', { found: rng(0, n - 1), note: ['dp2[6] = ' + cur[n]], k: 'Needs opt(i) ≤ opt(i+1).' });
  }, { nt: 'D&C DP' });

  H.tbl(D, '17.19', 'Matrix exponentiation: Fibonacci in O(log n)', '[[1,1],[1,0]]ⁿ contains F(n). Compute F(10).', 6, 6, function (t) {
    t.row(0, ['power', 'a', 'b', 'c', 'd', 'use?']);
    function mul(x, y) { return [x[0] * y[0] + x[1] * y[2], x[0] * y[1] + x[1] * y[3], x[2] * y[0] + x[3] * y[2], x[2] * y[1] + x[3] * y[3]]; }
    var M = [1, 1, 1, 0], R = [1, 0, 0, 1], e = 10, p = 1, r = 1;
    t.step('One multiplication per step is O(n)', 'Instead square the matrix repeatedly, as in fast power.', { note: ['10 = 1010₂'] });
    while (e > 0) {
      var use = e & 1;
      t.row(r, ['M^' + p].concat(M, [use ? 'yes' : 'no']));
      if (use) R = mul(R, M);
      t.step('M^' + p + (use ? ': multiply into result' : ': skip'), use ? 'This bit of 10 is 1.' : 'This bit of 10 is 0, just square again.', { cur: cells(r, 0, 4), note: ['result [' + R.join(' ') + ']'] });
      M = mul(M, M); e >>= 1; p *= 2; r++;
    }
    t.row(5, ['result'].concat(R));
    t.step('F(10) = ' + R[1], 'The top-right entry. Any linear recurrence of order k works with a k×k matrix: <b>O(k³ log n)</b>.', { cur: [[5, 2]], note: ['F(10) = ' + R[1]], k: 'Encode the recurrence as a matrix.' });
  }, { nt: 'FAST POWER' });

  H.arr(D, '17.20', 'Monotonic queue optimization', 'dp[i] = a[i] + the best dp among the previous k positions.', [1, -1, -2, 4, -7, 3], function (c, s) {
    var k = 2, dp = [], q = [];
    function bd() { return 'dp: ' + dp.join(' '); }
    s('Jumps of at most k = 2', 'Checking all k predecessors costs O(nk). Keep a deque of indices with decreasing dp.', { note: ['max score to the end'] });
    for (var i = 0; i < c.n; i++) {
      var drop = [];
      while (q.length && q[0] < i - k) drop.push(q.shift());
      dp[i] = c.a[i].v + (q.length ? dp[q[0]] : 0);
      var from = q[0];
      while (q.length && dp[q[q.length - 1]] <= dp[i]) q.pop();
      q.push(i);
      s('dp[' + i + '] = ' + dp[i], (drop.length ? 'Drop index ' + drop.join(',') + ' (out of range). ' : '') + (from != null ? 'Best predecessor is index ' + from + '. ' : '') + 'Remove smaller values from the back, then push ' + i + '.', { hi: [i], found: from != null ? [from] : [], ptr: { i: i }, note: [bd(), 'deque: ' + q.join(' ')] });
    }
    s('Answer ' + dp[c.n - 1], 'Each index enters and leaves once: <b>O(n)</b>. Works for any "min or max over a sliding range" transition.', { found: [c.n - 1], note: [bd()], k: 'A sliding window inside a DP needs a monotonic deque.' });
  }, { nt: 'DEQUE' });

  H.map(D, '17.21', 'DP pattern finder', 'Match the signal to the state.', 'hub', [
    ['disc:DP?', 'Look for', 'Count, optimise or decide, with repeated subproblems.'],
    ['1-D', 'Position only', 'dp[i]: robber, decode ways, LIS.', 'one sequence'],
    ['2-D', 'Two positions', 'dp[i][j]: LCS, edit distance, grids.', 'two sequences'],
    ['Knapsack', 'Choose items under a limit', 'dp[capacity], loop order matters.', 'budget'],
    ['Interval', 'Ranges and splits', 'dp[l][r]: matrix chain, balloons.', 'merge'],
    ['Bitmask', 'Small sets', 'dp[mask]: assignment, TSP.', 'n ≤ 20'],
    ['Tree / digit', 'Structure or numbers', 'Post-order pairs, tight flags.', 'special']
  ], 'Write the state in words before any code.');

  /* ---------- advanced structures ---------- */
  H.graph(D, '18.5', 'Persistent segment tree: keep every version', 'An update copies only the path from root to leaf.', { r0: [-2.2, -2.3], r1: [2, -2.3], L: [-2.8, -.4], R: [-.4, -.4], R1: [2.4, -.4], a: [-3.4, 1.7], b: [-2.2, 1.7], cc: [-.9, 1.7], d: [.6, 1.7], c1: [2.6, 1.7] }, [['r0', 'L'], ['r0', 'R'], ['L', 'a'], ['L', 'b'], ['R', 'cc'], ['R', 'd'], ['r1', 'L'], ['r1', 'R1'], ['R1', 'c1'], ['R1', 'd']], function (s) {
    var v0 = [['r0', 'L'], ['r0', 'R'], ['L', 'a'], ['L', 'b'], ['R', 'cc'], ['R', 'd']], add = [['r1', 'L'], ['r1', 'R1'], ['R1', 'c1'], ['R1', 'd']];
    s('Version 0', 'Sum tree over [5, 3, 8, 6].', { hide: ['r1', 'R1', 'c1'], edges: v0, note: ['root0 = 22'] });
    s('Update index 2 to 10', 'Do not overwrite. Make a <b>new leaf</b> 10.', { hide: ['r1', 'R1'], edges: v0, cur: 'c1', note: ['new node 1'] });
    s('Copy the parent', 'A new right node (10 + 6 = 16) points to the new leaf and <b>shares</b> the leaf 6.', { hide: ['r1'], edges: v0.concat(add.slice(2)), cur: ['R1', 'c1'], note: ['new node 2'] });
    s('Copy the root', 'The new root (8 + 16 = 24) shares the whole left subtree.', { edges: v0.concat(add), cur: ['r1', 'R1', 'c1'], q: ['L', 'd'], tree: add, note: ['new node 3'] });
    s('Both versions stay readable', 'Query from root0 or root1. Each update adds only <b>O(log n)</b> nodes. Used for "k-th smallest in a range" and undo history.', { edges: v0.concat(add), vis: ['r0', 'R', 'cc'], cur: ['r1', 'R1', 'c1'], note: ['v0 = 22, v1 = 24'], k: 'Immutability plus sharing gives cheap history.' });
  }, { dir: true, text: { r0: '22', r1: '24', L: '8', R: '14', R1: '16', a: '5', b: '3', cc: '8', d: '6', c1: '10' }, nt: 'VERSIONS', nw: .85 });

  H.tbl(D, '18.6', 'Merge sort tree and wavelet tree', 'Store a sorted copy of every segment.', 4, 9, function (t) {
    var a = [3, 1, 4, 1, 5, 9, 2, 6], L = [a];
    function srt(x) { return x.slice().sort(function (p, q) { return p - q; }); }
    for (var w = 2; w <= 8; w *= 2) { var row = []; for (var i = 0; i < 8; i += w) row = row.concat(srt(a.slice(i, i + w))); L.push(row); }
    ['size 1', 'size 2', 'size 4', 'size 8'].forEach(function (n, r) { t.set(r, 0, n); });
    L.forEach(function (row, r) { t.row(r, row, 1); t.step(r ? 'Merge into blocks of ' + (1 << r) : 'The array', r ? 'Each block is the merge of the two below it, as in merge sort.' : 'Indices 0 to 7.', { cur: cells(r, 1, 8), note: ['O(n log n) space'] }); });
    t.step('Query: how many ≤ 4 in [2..6]?', 'Cover the range with few blocks: [2..3] sorted (1 4), [4..5] sorted (5 9), [6] (2).', { used: cells(1, 3, 6).concat(cells(0, 7, 7)), note: ['3 blocks'] });
    t.step('Binary search each block', '2 + 0 + 1 = <b>3</b>. Cost <b>O(log² n)</b> per query.', { cur: cells(1, 3, 6).concat(cells(0, 7, 7)), note: ['answer 3'] });
    t.step('Wavelet tree', 'Instead split by <b>value</b> ranges and keep a bit per element saying which side it went to. It answers rank and k-th smallest in O(log σ).', { note: ['split by value'], k: 'Precompute sorted blocks, then search them.' });
  }, { nt: 'RANGE COUNT' });

  H.graph(D, '18.7', 'Rope: a string as a tree', 'Leaves hold chunks; each node stores the length of its left side.', { r: [0, -2.3], l: [-1.9, -.4], rr: [1.9, -.4], a: [-3, 1.6], b: [-.9, 1.6], c: [.9, 1.6], d: [3, 1.6] }, [['r', 'l'], ['r', 'rr'], ['l', 'a'], ['l', 'b'], ['rr', 'c'], ['rr', 'd']], function (s) {
    s('"Hello my name is Sam"', 'Editing a huge flat string copies everything. A rope changes only a few nodes.', { note: ['weight = left length'] });
    s('Find character 9', 'At the root: 9 ≥ weight 6, so go right and subtract 6: index 3.', { cur: 'rr', tree: [['r', 'rr']], note: ['9 − 6 = 3'] });
    s('Next node', 'Weight 4: 3 < 4, so go left without subtracting.', { cur: 'c', tree: [['r', 'rr'], ['rr', 'c']], note: ['leaf "my n"'] });
    s('Read it', 'Character 3 of "my n" is <b>n</b>. O(height).', { cur: 'c', vis: ['r', 'rr'], tree: [['r', 'rr'], ['rr', 'c']], note: ['s[9] = n'] });
    s('Concat and split', 'Concatenation just makes a new root over two ropes. Split cuts along one path, so insert and delete are <b>O(log n)</b> on a balanced rope.', { cur: 'r', q: ['l', 'rr'], note: ['O(log n) edits'] });
    s('Where used', 'Text editors and collaborative documents (related: piece table, gap buffer).', { vis: ['r', 'l', 'rr', 'a', 'b', 'c', 'd'], note: ['editors'], k: 'Trade one long copy for a few pointer changes.' });
  }, { dir: true, text: { r: '6', l: '3', rr: '4', a: 'Hel', b: 'lo ', c: 'my n', d: 'ame is Sam' }, nt: 'ROPE', nw: 1.25 });

  H.tree(D, '18.8', 'Ordered set: k-th smallest and rank', 'A balanced BST that also stores subtree sizes.', [20, 10, 30, 5, 15, 25, 40], function (s) {
    var size = { n0: 'n=7', n1: 'n=3', n2: 'n=3', n3: 'n=1', n4: 'n=1', n5: 'n=1', n6: 'n=1' };
    s('Augment each node', 'size = 1 + size(left) + size(right), updated on every insert and delete.', { bd: size, note: ['O(log n) upkeep'] });
    s('Find the 5th smallest', 'At 20 the left subtree has 3 nodes, so 20 is the 4th. 5 > 4: go <b>right</b> with k = 5 − 4 = 1.', { cur: 'n0', bd: size, note: ['k = 5'] });
    s('At 30', 'Left subtree has 1 node and k = 1 ≤ 1: go <b>left</b>.', { cur: 'n2', vis: ['n0'], tree: [['n0', 'n2']], bd: size, note: ['k = 1'] });
    s('Answer 25', 'A leaf with k = 1.', { cur: 'n5', vis: ['n0', 'n2'], tree: [['n0', 'n2'], ['n2', 'n5']], bd: size, note: ['5th = 25'] });
    s('Rank of 15', 'Walk down to 15, adding (left size + 1) every time you go right: 1 + 1 + 1 = <b>rank 3</b>.', { cur: 'n4', tree: [['n0', 'n1'], ['n1', 'n4']], bd: size, note: ['rank(15) = 3'] });
    s('In JavaScript', 'No built-in exists. A sorted array gives O(log n) search but O(n) insert; use a treap, or a Fenwick tree over compressed values.', { bd: size, note: ['C++: policy tree'], k: 'Extra counts turn a BST into an index.' });
  }, { nt: 'ORDER STATS' });

  (function () {
    function h(s) { var x = 2166136261; for (var i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619) >>> 0; } return ('0000' + (x & 0xffff).toString(16)).slice(-4); }
    var d = ['tx1', 'tx2', 'tx3', 'tx4'], L = d.map(h), P = [h(L[0] + L[1]), h(L[2] + L[3])], R = h(P[0] + P[1]);
    var L2 = L.slice(); L2[2] = h('tx3!'); var P2 = [P[0], h(L2[2] + L2[3])], R2 = h(P2[0] + P2[1]);
    H.tree(D, '18.9', 'Merkle tree: one hash that covers everything', 'Parents hash their children, so any change bubbles up to the root.', [R, P[0], P[1], L[0], L[1], L[2], L[3]], function (s) {
      var clean = { n0: R, n1: P[0], n2: P[1], n3: L[0], n4: L[1], n5: L[2], n6: L[3] };
      s('Hash each data block', 'Leaves are hashes of tx1 to tx4 (short hashes for display).', { cur: ['n3', 'n4', 'n5', 'n6'], note: ['4 blocks'] });
      s('Hash pairs upward', 'parent = hash(left + right), until one <b>root hash</b> remains.', { cur: ['n1', 'n2'], vis: ['n3', 'n4', 'n5', 'n6'], note: ['root ' + R] });
      s('Change tx3', 'Its leaf, its parent and the root all change. The other side is untouched.', { txt: { n0: R2, n2: P2[1], n5: L2[2] }, cur: ['n5', 'n2', 'n0'], vis: ['n1', 'n3', 'n4', 'n6'], tree: [['n0', 'n2'], ['n2', 'n5']], note: ['root ' + R2] });
      s('Find what differs', 'Compare roots, then descend only into children whose hashes differ: <b>O(log n)</b> messages. Git, Cassandra repair and IPFS do this.', { txt: { n0: R2, n2: P2[1], n5: L2[2] }, cur: ['n2', 'n5'], alt: ['n1'], tree: [['n0', 'n2'], ['n2', 'n5']], note: ['skip equal subtrees'] });
      s('Prove tx2 is included', 'Send only the sibling hashes (' + L[0] + ' and ' + P[1] + '). The receiver recomputes the root and compares.', { txt: clean, cur: 'n4', q: ['n3', 'n2'], tree: [['n1', 'n4'], ['n0', 'n1']], note: ['log n hashes'], k: 'Verify a huge set with a few hashes.' });
    }, { nt: 'MERKLE', nw: 1.1 });
  })();

  H.graph(D, '18.10', 'KD-tree: nearest neighbour in 2-D', 'Split by x, then y, then x… and skip regions that are too far.', { a: [0, -2.3], b: [-1.8, -.4], c: [1.8, -.4], d: [-2.8, 1.6], e: [-.8, 1.6], f: [1.8, 1.6] }, [['a', 'b'], ['a', 'c'], ['b', 'd'], ['b', 'e'], ['c', 'f']], function (s) {
    s('Points become a tree', 'Root (7,2) splits on x. Children split on y.', { note: ['6 points'] });
    s('Find the nearest to (9,2)', 'At the root: distance 2.0 is the best so far. Target x 9 > 7, so go right first.', { cur: 'a', note: ['best 2.0'] });
    s('Visit (9,6)', 'Distance 4.0, no improvement. It splits on y: target y 2 < 6, go to the lower side.', { cur: 'c', vis: ['a'], tree: [['a', 'c']], note: ['best 2.0'] });
    s('Visit (8,1)', 'Distance √2 ≈ <b>1.41</b>. New best.', { cur: 'f', vis: ['a', 'c'], tree: [['a', 'c'], ['c', 'f']], note: ['best 1.41'] });
    s('Prune the left side', 'The splitting line x = 7 is 2 away, more than 1.41, so nothing over there can win.', { cur: 'f', tint: { b: 'lilac', d: 'lilac', e: 'lilac' }, tree: [['a', 'c'], ['c', 'f']], note: ['skipped 3 nodes'] });
    s('Quadtree', 'The other common choice: split a square into <b>four</b> whenever it holds too many points. Simple, good for maps and collision detection.', { vis: ['a', 'c', 'f'], note: ['average O(log n)'], k: 'Discard a region when its closest edge is too far.' });
  }, { dir: true, text: { a: '7,2', b: '5,4', c: '9,6', d: '2,3', e: '4,7', f: '8,1' }, nt: 'KD-TREE' });

  H.tbl(D, '18.11', 'Geohash: turn a location into a string', 'Halve longitude and latitude alternately; each 5 bits make a character.', 6, 5, function (t) {
    var lat = 19.07, lon = 72.88, B = '0123456789bcdefghjkmnpqrstuvwxyz', la = [-90, 90], lo = [-180, 180], even = true, bits = 0, n = 0, out = '';
    t.row(0, ['bit', 'axis', 'mid', 'side', 'value']);
    t.step('Mumbai: 19.07 N, 72.88 E', 'Start with the whole world and halve it, longitude first.', { note: ['bit 1: longitude'] });
    for (var i = 1; i <= 10; i++) {
      var R = even ? lo : la, v = even ? lon : lat, mid = (R[0] + R[1]) / 2, bit = v >= mid ? 1 : 0;
      if (bit) R[0] = mid; else R[1] = mid;
      bits = bits * 2 + bit; n++;
      if (i <= 5) { t.row(i, [i, even ? 'lon' : 'lat', +mid.toFixed(2), bit ? 'upper' : 'lower', bit]); t.step('Bit ' + i + ' = ' + bit, (even ? 'Longitude ' : 'Latitude ') + v + (bit ? ' ≥ ' : ' < ') + (+mid.toFixed(2)) + ', keep the ' + (bit ? 'upper' : 'lower') + ' half.', { cur: cells(i, 0, 4), note: ['bits ' + bits.toString(2)] }); }
      even = !even;
      if (n === 5) { out += B[bits]; t.step('5 bits = "' + B[bits] + '"', 'Base-32 of ' + bits + ' is "' + B[bits] + '". Hash so far: <b>' + out + '</b>.', { used: col(4, 1, 5), note: ['hash ' + out] }); bits = 0; n = 0; }
    }
    t.step('Prefix = nearby', 'Longer hashes mean smaller boxes, and nearby places usually share a prefix, so a normal B-tree index can search by area (check neighbouring cells too).', { note: ['hash ' + out] });
    t.step('R-tree', 'Indexes rectangles instead of points: each node stores the bounding box of its children. PostGIS uses it for spatial queries.', { note: ['bounding boxes'], k: 'Map 2-D to 1-D, or group by bounding boxes.' });
  }, { nt: 'GEOHASH' });
})();
