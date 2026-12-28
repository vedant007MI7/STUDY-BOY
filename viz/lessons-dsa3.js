/* DSA LAB batch 2: sorting variants, array patterns (bars kit, real algorithm runs) */
(function () {
  var V = window.ARCVIZ; if (!V || !V.bars) return;
  function rng(a, b) { var r = []; for (var i = a; i <= b; i++) r.push(i); return r; }
  function vs(c) { return '[' + c.a.map(function (z) { return z.v; }).join(', ') + ']'; }

  /* 3.4 Heap sort */
  V.bars('dsalab', '3.4', {
    title: 'Heap sort: build a max-heap, then pull the max out', sub: 'The array doubles as a binary tree; repeatedly swap the root to the end and repair the heap.', arr: [4, 10, 3, 5, 1, 8], noteTitle: 'HEAP SORT',
    run: function (c) {
      var a = c.a, n = a.length, done = [];
      function sift(i, size) {
        for (;;) {
          var l = 2 * i + 1, r = l + 1, m = i;
          if (l < size && a[l].v > a[m].v) m = l;
          if (r < size && a[r].v > a[m].v) m = r;
          if (m === i) { c.step('Node ' + i + ' is in place', 'Both children are smaller (or absent), so the heap rule holds here.', { hi: [i], done: done.slice(), note: [vs(c)] }); return; }
          c.swap(i, m);
          c.step('Sift down: swap index ' + i + ' with ' + m, 'The larger child (index ' + m + ') is bigger than its parent, so swap them and keep sinking.', { hi: [i, m], done: done.slice(), note: [vs(c)] });
          i = m;
        }
      }
      c.step('Array as a tree', 'Index i has children <b>2i+1</b> and <b>2i+2</b>. Heap sort first turns the array into a <b>max-heap</b> (every parent ≥ its children).', { note: [vs(c)] });
      for (var i = (n >> 1) - 1; i >= 0; i--) { c.step('Heapify from index ' + i, 'Start at the last parent and work back to the root. Sift each node down until it sits above larger-or-equal nodes.', { hi: [i], note: [vs(c)] }); sift(i, n); }
      c.step('Max-heap built', 'The largest value is now at index 0. Building takes only <b>O(n)</b>.', { found: [0], note: [vs(c)], k: 'Root of a max-heap is the largest element.' });
      for (var e = n - 1; e > 0; e--) {
        c.swap(0, e); done.push(e);
        c.step('Move the max to the end', 'Swap the root with the last unsorted slot; index ' + e + ' is now <b>final</b>. The heap shrinks by one.', { hi: [0], done: done.slice(), note: [vs(c)] });
        sift(0, e);
      }
      c.step('Sorted', 'n extractions each cost O(log n): <b>O(n log n)</b> always, O(1) extra space, but <b>not stable</b> and cache-unfriendly versus quick sort.', { done: rng(0, n - 1), note: [vs(c)] });
    }
  });

  /* 3.6 Counting sort */
  V.bars('dsalab', '3.6', {
    title: 'Counting sort: count values instead of comparing', sub: 'When values are small integers, count how often each appears, then rebuild the array in order.', arr: [3, 1, 2, 3, 0, 1, 3], noteTitle: 'COUNTING SORT',
    run: function (c) {
      var a = c.a.slice(), n = a.length, cnt = [0, 0, 0, 0];
      c.step('Values are 0..3', 'No comparisons here. Make a <b>count array</b> with one slot per possible value (0..3).', { note: ['input: ' + vs(c), 'count: [0, 0, 0, 0]'] });
      a.forEach(function (z, i) { cnt[z.v]++; c.step('Count ' + z.v, 'Read index ' + i + ': value <b>' + z.v + '</b>, so count[' + z.v + '] becomes ' + cnt[z.v] + '.', { hi: [i], note: ['count: [' + cnt.join(', ') + ']'] }); });
      var pre = [], s = 0; cnt.forEach(function (x) { s += x; pre.push(s); });
      c.step('Prefix sums give end positions', 'Running totals of the counts say where each value\'s block <b>ends</b>: [' + pre.join(', ') + ']. Value v goes into slots [pre[v-1], pre[v]).', { note: ['count: [' + cnt.join(', ') + ']', 'prefix: [' + pre.join(', ') + ']'] });
      var out = new Array(n), p = pre.slice();
      for (var i = n - 1; i >= 0; i--) { var v = a[i].v; p[v]--; out[p[v]] = a[i]; c.step('Place ' + v + ' at slot ' + p[v], 'Walking <b>right to left</b> keeps equal values in their original order, which makes the sort <b>stable</b> (needed by radix sort).', { hi: [i], note: ['next slot for ' + v + ' = ' + p[v]] }); }
      for (var j = 0; j < n; j++) c.a[j] = out[j];
      c.step('Sorted in O(n + k)', 'Time is <b>O(n + k)</b> where k is the value range; extra space O(n + k). Great for small ranges, useless for huge ones (use radix or bucket sort).', { done: rng(0, n - 1), note: [vs(c)] });
    }
  });

  /* 3.7 Radix sort */
  V.bars('dsalab', '3.7', {
    title: 'Radix sort: sort digit by digit', sub: 'Stable-sort by the ones digit, then tens, then hundreds. After the last pass everything is ordered.', arr: [170, 45, 75, 90, 2, 24, 66], noteTitle: 'LSD RADIX',
    run: function (c) {
      var base = c.a.slice(), n = base.length, cur = base.slice();
      c.step('Unsorted numbers', 'Radix sort never compares two whole numbers. It runs a <b>stable</b> bucket pass on each digit, starting from the <b>least significant</b> one.', { note: [vs(c)] });
      [1, 10, 100].forEach(function (d, pass) {
        var bk = []; for (var i = 0; i < 10; i++) bk.push([]);
        cur.forEach(function (z) { bk[Math.floor(z.v / d) % 10].push(z); });
        var next = [].concat.apply([], bk);
        var changed = next.map(function (z, i) { return z !== cur[i] ? i : -1; }).filter(function (i) { return i >= 0; });
        cur = next; for (var j = 0; j < n; j++) c.a[j] = cur[j];
        var name = ['ones', 'tens', 'hundreds'][pass];
        c.step('Sort by the ' + name + ' digit', 'Drop each number into the bucket for its <b>' + name + '</b> digit, then read buckets 0..9 in order. Equal digits keep their earlier order (<b>stability</b> is what makes this work).', { alt: changed, note: ['after pass ' + (pass + 1) + ':', vs(c)], k: 'Each pass must be stable, or earlier passes get undone.' });
      });
      c.step('Sorted', 'With d digits and base b the cost is <b>O(d · (n + b))</b>: linear when numbers have a bounded number of digits. MSD radix sorts strings the same way from the first character.', { done: rng(0, n - 1), note: [vs(c)] });
    }
  });

  /* 3.8 Bucket sort */
  V.bars('dsalab', '3.8', {
    title: 'Bucket sort: scatter, sort small buckets, gather', sub: 'Works best when values are spread evenly over a known range.', arr: [29, 25, 3, 49, 9, 37, 21], noteTitle: 'BUCKET SORT',
    run: function (c) {
      var n = c.a.length, bk = [[], [], [], [], []], cur = c.a.slice();
      c.step('Values in 0..49', 'Split the range into 5 equal <b>buckets</b> of width 10 and drop each value in the right one.', { note: [vs(c)] });
      cur.forEach(function (z, i) { var b = Math.floor(z.v / 10); bk[b].push(z); c.step(z.v + ' goes to bucket ' + b, 'bucket = floor(value / 10).', { hi: [i], note: bk.map(function (b2, k) { return k + ': [' + b2.map(function (q) { return q.v; }).join(', ') + ']'; }) }); });
      bk.forEach(function (b) { b.sort(function (x, y) { return x.v - y.v; }); });
      var out = [].concat.apply([], bk); for (var j = 0; j < n; j++) c.a[j] = out[j];
      c.step('Sort inside each bucket, then concatenate', 'Each bucket is tiny, so a simple insertion sort is cheap. Reading buckets 0..4 in order gives the sorted array.', { alt: rng(0, n - 1), note: bk.map(function (b2, k) { return k + ': [' + b2.map(function (q) { return q.v; }).join(', ') + ']'; }) });
      c.step('Average O(n + k)', 'If data is uniform, buckets stay small and the whole sort is <b>linear</b>. If everything lands in one bucket it degrades to the inner sort (O(n²) with insertion sort).', { done: rng(0, n - 1), note: [vs(c)] });
    }
  });

  /* 3.5 Gnome sort */
  V.bars('dsalab', '3.5', {
    title: 'Gnome sort: step back whenever something is out of order', sub: 'The simplest in-place sort: one pointer that moves forward when ordered and backward after a swap.', arr: [4, 3, 1, 2], noteTitle: 'GNOME SORT',
    run: function (c) {
      var a = c.a, i = 0, n = a.length;
      c.step('Start at index 0', 'Look at the pair (a[i-1], a[i]). If in order, step forward; if not, swap and step <b>back</b>.', { ptr: { i: 0 }, note: [vs(c)] });
      var guard = 0;
      while (i < n && guard++ < 60) {
        if (i === 0 || a[i - 1].v <= a[i].v) { i++; if (i < n) c.step('In order: move forward', 'a[' + (i - 1) + '] ≤ a[' + i + '], so advance.', { ptr: { i: i }, hi: [i], note: [vs(c)] }); }
        else { c.swap(i - 1, i); c.step('Out of order: swap and step back', 'a[' + (i - 1) + '] was bigger than a[' + i + '], so swap and go back one to re-check the new left neighbour.', { ptr: { i: i - 1 }, hi: [i - 1, i], note: [vs(c)] }); i--; }
      }
      c.step('Sorted', 'It behaves like insertion sort: <b>O(n²)</b> worst case, O(n) when already sorted, in place and stable. Shell, comb and cocktail-shaker sorts are the same family: improvements on bubble/insertion by moving elements farther per step.', { done: rng(0, n - 1), note: [vs(c)] });
    }
  });

  /* 4.10 Cyclic sort */
  V.bars('dsalab', '4.10', {
    title: 'Cyclic sort: put each value at index value−1', sub: 'For arrays holding 1..n, every number has exactly one correct home. Swap until each sits there.', arr: [3, 1, 5, 4, 2], noteTitle: 'CYCLIC SORT',
    run: function (c) {
      var a = c.a, i = 0, n = a.length;
      c.step('Values 1..n have fixed homes', 'Value v belongs at index <b>v − 1</b>. If a[i] is not at its home, swap it there; otherwise move on.', { note: [vs(c)] });
      while (i < n) {
        var home = a[i].v - 1;
        if (home !== i && a[home].v !== a[i].v) { c.swap(i, home); c.step('Send ' + a[home].v + ' to index ' + home, 'a[' + i + '] was ' + a[home].v + ', whose home is index ' + home + '. Swap, then <b>re-check index ' + i + '</b> (a new value arrived).', { hi: [i, home], ptr: { i: i }, note: [vs(c)] }); }
        else { c.step('Index ' + i + ' settled', 'Value ' + a[i].v + ' is in its right place (or a duplicate already is), so move to the next index.', { done: rng(0, i), ptr: { i: i }, note: [vs(c)] }); i++; }
      }
      c.step('Sorted in O(n)', 'Every swap puts at least one value home permanently, so there are ≤ n swaps. After sorting, any index where a[i] ≠ i+1 reveals a <b>missing or duplicate number</b>: the classic use of this pattern.', { done: rng(0, n - 1), note: [vs(c)] });
    }
  });

  /* 4.3 Kadane */
  V.bars('dsalab', '4.3', {
    title: 'Kadane: best subarray sum in one pass', sub: 'At each element either extend the running subarray or start fresh, whichever is bigger.', arr: [-2, 1, -3, 4, -1, 2, 1, -5, 4], noteTitle: 'KADANE', legend: [['current window', 'lilac'], ['best window', 'gold'], ['looking at', 'terra']],
    run: function (c) {
      var vals = c.a.map(function (z) { return z.v; }), cur = 0, best = -1e9, cs = 0, bs = 0, be = 0;
      function L(i) { return 'x[' + i + '] = ' + vals[i]; }
      c.step('Array with negatives', 'Goal: the contiguous subarray with the largest sum. Negative values hurt a running sum; the algorithm drops a prefix as soon as it goes negative.', { note: ['values: ' + vals.join(' ')] });
      for (var i = 0; i < vals.length; i++) {
        if (cur < 0 || i === 0) { cur = vals[i]; cs = i; } else cur += vals[i];
        if (cur > best) { best = cur; bs = cs; be = i; }
        c.step('At ' + L(i), 'Running sum ending here = max(x, running + x) = <b>' + cur + '</b>' + (cs === i ? ' (started fresh: previous sum was not helping)' : '') + '. Best so far: <b>' + best + '</b>.', { hi: [i], alt: rng(cs, i), found: rng(bs, be), note: ['current: ' + cur, 'best: ' + best + ' (idx ' + bs + '..' + be + ')'] });
      }
      c.step('Best subarray = 6', 'The answer is <b>[4, −1, 2, 1] = 6</b>. One pass, O(n) time, O(1) space. Track start/end indices if you need the subarray itself. For all-negative arrays the answer is the largest single element.', { found: rng(bs, be), note: ['best: ' + best] });
    }
  });

  /* 4.6 Boyer-Moore */
  V.bars('dsalab', '4.6', {
    title: 'Boyer-Moore voting: find the majority element', sub: 'A candidate and a counter cancel out different values; the majority always survives.', arr: [2, 2, 1, 1, 1, 2, 2], noteTitle: 'MAJORITY VOTE',
    run: function (c) {
      var a = c.a, cand = null, cnt = 0;
      c.step('Seven votes', 'A majority element appears <b>more than n/2</b> times. Idea: pair off different values; they cancel. The majority is left over.', { note: [vs(c)] });
      a.forEach(function (z, i) {
        var why;
        if (cnt === 0) { cand = z.v; cnt = 1; why = 'counter was 0, so <b>' + z.v + '</b> becomes the candidate.'; }
        else if (z.v === cand) { cnt++; why = 'same as the candidate: count goes up.'; }
        else { cnt--; why = 'different from the candidate: they cancel, count goes down.'; }
        c.step('Read ' + z.v, why, { hi: [i], alt: a.map(function (q, j) { return j <= i && q.v === cand ? j : -1; }).filter(function (j) { return j >= 0; }), note: ['candidate: ' + cand, 'count: ' + cnt] });
      });
      c.step('Candidate = ' + cand, 'Because the majority outnumbers everything else combined, cancellation cannot remove it. <b>O(n) time, O(1) space.</b> If a majority is not guaranteed, do a second pass to verify the count.', { found: a.map(function (q, j) { return q.v === cand ? j : -1; }).filter(function (j) { return j >= 0; }), note: ['candidate: ' + cand] });
    }
  });

  /* 4.9 Monotonic stack: next greater element */
  V.bars('dsalab', '4.9', {
    title: 'Monotonic stack: next greater element', sub: 'Keep a stack of indices whose values are decreasing; a bigger value pops everything smaller.', arr: [4, 5, 2, 10, 8], noteTitle: 'NEXT GREATER',
    run: function (c) {
      var a = c.a, n = a.length, st = [], res = a.map(function () { return -1; });
      c.step('Find the next bigger value to the right', 'Brute force is O(n²). With a <b>monotonic stack</b> each index is pushed and popped once: <b>O(n)</b>.', { note: ['stack: []', 'answer: [' + res.join(', ') + ']'] });
      for (var i = 0; i < n; i++) {
        var popped = [];
        while (st.length && a[st[st.length - 1]].v < a[i].v) { var j = st.pop(); res[j] = a[i].v; popped.push(j); }
        st.push(i);
        c.step('Read ' + a[i].v + (popped.length ? ': pop ' + popped.length : ''), popped.length ? a[i].v + ' is greater than the values at index ' + popped.join(', ') + ', so it is their <b>next greater</b>. Pop them, then push index ' + i + '.' : 'Nothing on the stack is smaller, so just push index ' + i + '. The stack stays decreasing.', { hi: [i], alt: st.slice(0, -1), found: popped, note: ['stack (indices): [' + st.join(', ') + ']', 'answer: [' + res.join(', ') + ']'] });
      }
      c.step('Leftovers have no greater element', 'Indices still on the stack never met a bigger value, so their answer stays <b>−1</b>. Same pattern: daily temperatures, stock span, largest rectangle in a histogram.', { alt: st, note: ['stack (indices): [' + st.join(', ') + ']', 'answer: [' + res.join(', ') + ']'] });
    }
  });

  /* 4.12 Fisher-Yates */
  V.bars('dsalab', '4.12', {
    title: 'Fisher-Yates shuffle: every order equally likely', sub: 'Walk from the end; swap each slot with a random slot at or before it.', arr: [1, 2, 3, 4, 5], noteTitle: 'SHUFFLE',
    run: function (c) {
      var picks = [2, 0, 1, 0], n = c.a.length, done = [];
      c.step('Start in order', 'For i from n−1 down to 1: pick a random j in <b>0..i</b> (inclusive) and swap a[i], a[j]. The picks here are fixed so the trace repeats.', { note: [vs(c)] });
      for (var i = n - 1, k = 0; i > 0; i--, k++) { var j = picks[k]; c.swap(i, j); done.push(i); c.step('i = ' + i + ', random j = ' + j, 'Swap positions ' + i + ' and ' + j + '. Index ' + i + ' is now <b>fixed</b>; later steps only touch 0..' + (i - 1) + '.', { hi: [i, j], done: done.slice(), note: [vs(c)] }); }
      c.step('A uniform random permutation', 'There are n! orderings and the algorithm has exactly n·(n−1)·…·1 equally likely choice paths, so each ordering has probability 1/n!. Choosing j from the whole array each time (a common bug) is <b>biased</b>.', { done: rng(0, n - 1), note: [vs(c)] });
    }
  });

  /* 2.1 Linear search */
  V.bars('dsalab', '2.1', {
    title: 'Linear search: check one by one', sub: 'No ordering needed, but you may have to look at every element.', arr: [7, 3, 9, 4, 6], noteTitle: 'LINEAR SEARCH',
    run: function (c) {
      var a = c.a, t = 4, found = -1;
      c.step('Target = 4', 'Start at index 0 and compare each element with the target.', { note: ['checks: 0'] });
      for (var i = 0; i < a.length && found < 0; i++) {
        if (a[i].v === t) { found = i; c.step('Found at index ' + i, 'a[' + i + '] equals 4, so return ' + i + '. This took ' + (i + 1) + ' comparisons.', { found: [i], note: ['checks: ' + (i + 1)] }); }
        else c.step('Index ' + i + ': ' + a[i].v + ' ≠ 4', 'Not a match, move on.', { hi: [i], dim: rng(0, i), note: ['checks: ' + (i + 1)] });
      }
      c.step('Cost: O(n)', 'Best case 1 comparison, worst case n. Use it when data is unsorted or tiny; sort first or use a hash set if you will search many times.', { found: [found], note: ['worst case: n checks'] });
    }
  });

  /* 2.3 Rotated sorted array */
  V.bars('dsalab', '2.3', {
    title: 'Search in a rotated sorted array', sub: 'One half is always sorted; use it to decide which half can hold the target.', arr: [6, 7, 8, 1, 2, 3, 4, 5], noteTitle: 'ROTATED SEARCH',
    run: function (c) {
      var a = c.a, n = a.length, t = 2, L = 0, R = n - 1;
      function out(L, R) { return rng(0, n - 1).filter(function (i) { return i < L || i > R; }); }
      c.step('Sorted, then rotated; target 2', 'Plain binary search breaks because the order wraps around. The trick: <b>at least one side of mid is sorted</b>, so check whether the target lies in that side.', { note: [vs(c)] });
      while (L <= R) {
        var m = (L + R) >> 1;
        if (a[m].v === t) { c.step('Found at ' + m, 'a[mid] equals the target.', { found: [m], ptr: { L: L, R: R, mid: m }, dim: out(L, R), note: ['index ' + m] }); break; }
        if (a[L].v <= a[m].v) {
          var inL = a[L].v <= t && t < a[m].v;
          c.step('Left half [' + L + '..' + m + '] is sorted', 'a[L] ≤ a[mid]. Target ' + t + (inL ? ' lies inside that sorted range, so go <b>left</b>.' : ' is outside it, so go <b>right</b>.'), { hi: [m], alt: rng(L, m), ptr: { L: L, R: R, mid: m }, dim: out(L, R), note: ['L=' + L + ' R=' + R + ' mid=' + m] });
          if (inL) R = m - 1; else L = m + 1;
        } else {
          var inR = a[m].v < t && t <= a[R].v;
          c.step('Right half [' + m + '..' + R + '] is sorted', 'The left side is not sorted, so the right must be. Target ' + t + (inR ? ' lies inside it, so go <b>right</b>.' : ' is outside it, so go <b>left</b>.'), { hi: [m], alt: rng(m, R), ptr: { L: L, R: R, mid: m }, dim: out(L, R), note: ['L=' + L + ' R=' + R + ' mid=' + m] });
          if (inR) L = m + 1; else R = m - 1;
        }
      }
      c.step('O(log n) still', 'Each step discards half the range, exactly like normal binary search. Duplicates can force a linear fallback when a[L] = a[mid] = a[R].', { note: ['O(log n)'] });
    }
  });

  /* 2.4 Binary search on the answer */
  V.bars('dsalab', '2.4', {
    title: 'Binary search on the answer', sub: 'Search over possible answers when "is x big enough?" is monotonic. Example: floor(sqrt(50)).', arr: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], noteTitle: 'ANSWER SPACE',
    run: function (c) {
      var a = c.a, n = a.length, L = 0, R = n - 1, ans = -1;
      function out(L, R) { return rng(0, n - 1).filter(function (i) { return i < L || i > R; }); }
      c.step('Largest x with x² ≤ 50', 'The bars are <b>candidate answers</b>, not stored data. The test "x·x ≤ 50" is true for small x and false for big x, so the candidates are split into a yes-block then a no-block: binary search finds the boundary.', { note: ['feasible(x): x*x <= 50'] });
      while (L <= R) {
        var m = (L + R) >> 1, x = a[m].v, ok = x * x <= 50;
        if (ok) { ans = x; c.step('x = ' + x + ': ' + x * x + ' ≤ 50 ✓', 'Feasible, so remember it and try <b>bigger</b>: L = mid + 1.', { hi: [m], ptr: { L: L, R: R }, dim: out(L, R), alt: rng(0, m - 1).filter(function (i) { return i >= L; }), note: ['best so far: ' + ans] }); L = m + 1; }
        else { c.step('x = ' + x + ': ' + x * x + ' > 50 ✗', 'Too big, so every larger x also fails. Go <b>smaller</b>: R = mid − 1.', { hi: [m], ptr: { L: L, R: R }, dim: out(L, R), note: ['best so far: ' + ans] }); R = m - 1; }
      }
      c.step('Answer = ' + ans, 'Same template solves "minimum capacity to ship in D days", "Koko eating bananas", "split array largest sum": define <b>feasible(x)</b>, confirm it is monotonic, then search. Cost O(log range × cost of feasible).', { found: [ans - 1], note: ['answer: ' + ans] });
    }
  });

  /* 2.10 Quickselect */
  V.bars('dsalab', '2.10', {
    title: 'Quickselect: k-th smallest without full sorting', sub: 'Partition like quick sort, but only recurse into the side that contains the k-th position.', arr: [7, 2, 9, 4, 1, 8, 5], noteTitle: 'QUICKSELECT k = 3rd smallest',
    run: function (c) {
      var a = c.a, n = a.length, k = 2, lo = 0, hi = n - 1;
      c.step('Goal: element at sorted index 2', 'The 3rd smallest sits at index <b>2</b> once sorted. We do not need the whole array sorted, only the right element in the right slot.', { note: [vs(c)] });
      while (lo < hi) {
        var p = a[hi].v, i = lo;
        c.step('Pivot = ' + p, 'Choose the last element of [' + lo + '..' + hi + '] as the pivot and partition so smaller values go left.', { alt: [hi], ptr: { lo: lo, hi: hi }, dim: rng(0, n - 1).filter(function (x) { return x < lo || x > hi; }), note: [vs(c)] });
        for (var j = lo; j < hi; j++) if (a[j].v < p) { if (i !== j) c.swap(i, j); i++; }
        c.swap(i, hi);
        c.step('Pivot lands at index ' + i, 'Everything left of ' + i + ' is smaller, everything right is larger. The pivot is in its <b>final sorted position</b>.', { found: [i], dim: rng(0, n - 1).filter(function (x) { return x < lo || x > hi; }), note: [vs(c)] });
        if (i === k) { lo = hi = i; break; }
        if (i < k) { c.step('Index ' + i + ' < k: go right', 'The target position is on the right, so discard the left part.', { found: [i], dim: rng(0, i), note: ['recurse on ' + (i + 1) + '..' + hi] }); lo = i + 1; }
        else { c.step('Index ' + i + ' > k: go left', 'The target position is on the left, so discard the right part.', { found: [i], dim: rng(i, n - 1), note: ['recurse on ' + lo + '..' + (i - 1)] }); hi = i - 1; }
      }
      c.step('Answer = ' + a[k].v, 'Only one side is explored each round, so the average cost is <b>O(n)</b> (n + n/2 + n/4 …); worst case O(n²) with bad pivots. Median-of-medians guarantees O(n); a heap of size k gives O(n log k).', { found: [k], note: ['3rd smallest: ' + a[k].v] });
    }
  });

  /* 17.2 House robber (1D DP) */
  V.bars('dsalab', '17.2', {
    title: '1D DP: house robber', sub: 'You cannot rob two adjacent houses. Each house: rob it (value + best two back) or skip it (best one back).', arr: [2, 7, 9, 3, 1], noteTitle: 'dp[i] = best up to house i',
    run: function (c) {
      var a = c.a, n = a.length, dp = [];
      c.step('Money in each house', 'Define <b>dp[i]</b> = best total using houses 0..i. Transition: <code>dp[i] = max(dp[i−1], dp[i−2] + money[i])</code>.', { note: ['dp: []'] });
      for (var i = 0; i < n; i++) {
        var skip = i > 0 ? dp[i - 1] : 0, rob = (i > 1 ? dp[i - 2] : 0) + a[i].v; dp[i] = Math.max(skip, rob);
        c.step('House ' + i + ' (' + a[i].v + ')', 'Skip: ' + skip + '. Rob: ' + (i > 1 ? 'dp[' + (i - 2) + '] = ' + dp[i - 2] : '0') + ' + ' + a[i].v + ' = ' + rob + '. Take the max: <b>' + dp[i] + '</b>.', { hi: [i], alt: rng(0, i - 1), note: ['dp: [' + dp.join(', ') + ']'] });
      }
      c.step('Answer = ' + dp[n - 1], 'Robbed houses 0, 2 and 4 (2 + 9 + 1 = 12). Only the last two dp values are ever needed, so space drops to <b>O(1)</b>. This "take or skip" shape also covers decode ways and climbing stairs.', { found: [0, 2, 4], note: ['dp: [' + dp.join(', ') + ']'] });
    }
  });

  /* 17.6 LIS */
  V.bars('dsalab', '17.6', {
    title: 'Longest increasing subsequence (O(n²) DP)', sub: 'dp[i] = length of the longest increasing subsequence ending at i.', arr: [10, 9, 2, 5, 3, 7, 101, 18], noteTitle: 'LIS dp',
    run: function (c) {
      var a = c.a, n = a.length, dp = [], best = 0;
      c.step('Every element alone has length 1', '<b>dp[i] = 1 + max(dp[j])</b> over earlier j with a[j] < a[i]. The answer is the largest dp value.', { note: ['dp: []'] });
      for (var i = 0; i < n; i++) {
        dp[i] = 1; var from = [];
        for (var j = 0; j < i; j++) if (a[j].v < a[i].v) { if (dp[j] + 1 > dp[i]) { dp[i] = dp[j] + 1; } from.push(j); }
        best = Math.max(best, dp[i]);
        c.step('i = ' + i + ' (' + a[i].v + '): dp = ' + dp[i], from.length ? 'Smaller earlier values at index ' + from.join(', ') + '. Best chain among them + 1 = <b>' + dp[i] + '</b>.' : 'No earlier value is smaller, so a new chain starts here: <b>1</b>.', { hi: [i], alt: from, note: ['dp: [' + dp.join(', ') + ']'] });
      }
      c.step('LIS length = ' + best, 'For example 2, 3, 7, 18 (or 2, 5, 7, 101). O(n²) time. Keeping a <b>tails array</b> and binary searching each value brings it to <b>O(n log n)</b>.', { note: ['dp: [' + dp.join(', ') + ']', 'answer: ' + best] });
    }
  });
})();
