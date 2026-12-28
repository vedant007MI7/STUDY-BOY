/* DSA LAB batch: strings, linked lists, stacks and queues, hashing */
(function () {
  var V = window.ARCVIZ; if (!V || !V.h) return;
  var H = V.h, D = 'dsalab';
  function rng(a, b) { var r = []; for (var i = a; i <= b; i++) r.push(i); return r; }
  function cells(r, c0, c1) { var o = []; for (var i = c0; i <= c1; i++) o.push([r, i]); return o; }
  function chars(s) { return s.split(''); }

  /* ---------- strings ---------- */
  H.tbl(D, '5.1', 'Palindromes: expand around every centre', 'A palindrome mirrors around its middle, so grow outwards from each possible middle.', 3, 6, function (t) {
    var s = 'babad', best = '';
    t.set(0, 0, 'i'); t.row(0, rng(0, 4), 1); t.set(1, 0, 's'); t.row(1, chars(s), 1);
    t.step('Two checks', 'To test one string, move two pointers inward from both ends. To find the <b>longest</b> palindromic substring, expand from every centre.', { used: [[1, 1], [1, 5]], note: ['s = "babad"'] });
    for (var c = 0; c < 2 * s.length - 1; c++) {
      var l = Math.floor(c / 2), r = l + (c % 2);
      if (r >= s.length || s[l] !== s[r]) continue;
      while (l - 1 >= 0 && r + 1 < s.length && s[l - 1] === s[r + 1]) { l--; r++; }
      var p = s.slice(l, r + 1); if (p.length > best.length) best = p;
      if (p.length < 2 && c !== 0 && c !== 8) continue;
      t.step('Centre ' + (c % 2 ? 'between ' + Math.floor(c / 2) + ' and ' + (Math.floor(c / 2) + 1) : 'at ' + c / 2), 'Expand while both sides match. Here we get <b>"' + p + '"</b>.', { cur: cells(1, l + 1, r + 1), note: ['best: "' + best + '"'] });
    }
    t.step('Answer: "' + best + '"', 'There are 2n−1 centres (letters and gaps), each expands at most n: <b>O(n²)</b> time, O(1) space. Manacher improves this to O(n).', { cur: cells(1, 1, 3), note: ['O(n²), O(1) space'], k: 'Odd and even centres must both be tried.' });
  }, { nt: 'PALINDROME' });

  H.tbl(D, '5.2', 'Anagrams and frequency counting', 'Same letters, same counts: count up for one word, down for the other.', 3, 7, function (t) {
    var a = 'listen', b = 'silent', keys = ['e', 'i', 'l', 'n', 's', 't'], cnt = {};
    keys.forEach(function (k, i) { cnt[k] = 0; t.set(1, i + 1, k); t.set(2, i + 1, 0); });
    t.set(0, 0, 'word'); t.row(0, chars(a), 1); t.set(1, 0, 'key'); t.set(2, 0, 'cnt');
    t.step('Is "silent" an anagram of "listen"?', 'Sorting both costs O(n log n). A count map does it in O(n).', { note: ['lengths equal: 6 = 6'] });
    chars(a).forEach(function (ch, i) { cnt[ch]++; t.set(2, keys.indexOf(ch) + 1, cnt[ch]); t.step('Add "' + ch + '" from the first word', 'count[' + ch + '] goes up.', { cur: [[0, i + 1], [2, keys.indexOf(ch) + 1]] }); });
    t.row(0, chars(b), 1);
    chars(b).forEach(function (ch, i) { cnt[ch]--; t.set(2, keys.indexOf(ch) + 1, cnt[ch]); t.step('Remove "' + ch + '" (second word)', 'count[' + ch + '] goes down. A negative value would mean "not an anagram".', { cur: [[0, i + 1], [2, keys.indexOf(ch) + 1]] }); });
    t.step('All zeros: anagram', '<b>O(n)</b> time and O(alphabet) space. The same idea groups anagrams (use the counts, or the sorted word, as the map key).', { cur: cells(2, 1, 6), note: ['anagram ✓'], k: 'Frequency maps turn "same letters" into "same counts".' });
  }, { nt: 'COUNTS' });

  H.tbl(D, '5.4', 'Rabin-Karp: compare hashes, not strings', 'Slide a window and update its hash in O(1) instead of rehashing.', 3, 11, function (t) {
    var s = '3141592653', p = '592', m = 3, M = 13;
    t.set(0, 0, 'text'); t.row(0, chars(s), 1); t.set(1, 0, 'hash');
    var ph = +p % M;
    t.step('Pattern "592"', 'Its hash is 592 mod 13 = <b>' + ph + '</b>. We compare numbers first.', { note: ['pattern hash = ' + ph] });
    var h = +s.slice(0, m) % M, hi = Math.pow(10, m - 1) % M;
    for (var i = 0; i + m <= s.length; i++) {
      t.set(1, i + 1, h);
      var hit = h === ph && s.substr(i, m) === p;
      t.step('Window "' + s.substr(i, m) + '" → ' + h, h === ph ? 'Hashes match, so <b>verify the characters</b> (a match could be a collision). ' + (hit ? 'It really is "592".' : 'False alarm.') : 'Hash differs: certainly not a match.', { cur: cells(0, i + 1, i + m), used: [[1, i + 1]], note: ['pattern hash = ' + ph, hit ? 'found at ' + i : 'window hash = ' + h] });
      if (i + m < s.length) h = ((h - (+s[i]) * hi % M + M) * 10 + (+s[i + m])) % M;
    }
    t.step('Rolling hash cost', 'Next hash = (old − left·10^(m−1))·10 + new, all mod q: <b>O(1)</b>. Average O(n + m), worst O(nm) with many collisions. Use a large prime or <b>double hashing</b> to make collisions unlikely.', { note: ['O(n + m) average'], k: 'Update the hash, verify on a match.' });
  }, { nt: 'ROLLING HASH' });

  H.tbl(D, '5.5', 'Z-algorithm', 'z[i] = length of the longest substring starting at i that matches the start of the string.', 3, 11, function (t) {
    var s = 'aabxaabxca', n = s.length, z = [], l = 0, r = 0;
    t.set(0, 0, 'i'); t.row(0, rng(0, n - 1), 1); t.set(1, 0, 's'); t.row(1, chars(s), 1); t.set(2, 0, 'z');
    for (var i = 0; i < n; i++) z.push(0);
    t.set(2, 1, '-');
    t.step('Goal', 'For each position, how far does the text copy the prefix? A window [l, r] of the furthest known match lets us reuse work.', { note: ['z[0] is skipped'] });
    for (i = 1; i < n; i++) {
      var reused = 0, from = i - l;
      if (i < r) { z[i] = Math.min(r - i, z[i - l]); reused = z[i]; }
      while (i + z[i] < n && s[z[i]] === s[i + z[i]]) z[i]++;
      if (i + z[i] > r) { l = i; r = i + z[i]; }
      t.set(2, i + 1, z[i]);
      t.step('z[' + i + '] = ' + z[i], (reused ? 'Inside the window we start from <b>' + reused + '</b> (copied from z[' + from + ']) and only extend. ' : 'Compare from scratch with the prefix. ') + (z[i] ? 'Matches "' + s.substr(i, z[i]) + '".' : 'First character differs.'), { cur: [[2, i + 1]].concat(z[i] ? cells(1, i + 1, i + z[i]) : [[1, i + 1]]), used: cells(1, 1, z[i]), note: ['window [' + l + ',' + r + ')'] });
    }
    t.step('Pattern matching with Z', 'Build pattern + "$" + text. Every position with z = pattern length is a match. <b>O(n)</b> because r only moves forward.', { note: ['O(n)'], k: 'Reuse the rightmost matched window.' });
  }, { nt: 'Z-BOX' });

  H.tbl(D, '5.6', "Manacher's algorithm", 'Find every palindrome centre in linear time by mirroring known results.', 3, 14, function (t) {
    var raw = 'abaaba', s = '#' + raw.split('').join('#') + '#', n = s.length, P = [], c = 0, r = 0;
    t.set(0, 0, 'i'); t.row(0, rng(0, n - 1), 1); t.set(1, 0, 't'); t.row(1, chars(s), 1); t.set(2, 0, 'P');
    t.step('Add separators', 'Putting # between letters makes every palindrome odd-length, so one rule covers both cases.', { note: ['"abaaba" → 13 chars'] });
    for (var i = 0; i < n; i++) {
      var start = i < r ? Math.min(r - i, P[2 * c - i]) : 0; P[i] = start;
      while (i - P[i] - 1 >= 0 && i + P[i] + 1 < n && s[i - P[i] - 1] === s[i + P[i] + 1]) P[i]++;
      if (i + P[i] > r) { c = i; r = i + P[i]; }
      t.set(2, i + 1, P[i]);
      if (i % 2 === 0 && P[i] === 0) continue;
      t.step('P[' + i + '] = ' + P[i], (start ? 'The mirror position already tells us at least <b>' + start + '</b>, so we only extend beyond that.' : 'Expand from this centre.'), { cur: cells(1, i - P[i] + 1, i + P[i] + 1), used: [[2, i + 1]], note: ['centre ' + c + ', right ' + r] });
    }
    var best = Math.max.apply(null, P);
    t.step('Longest palindrome: length ' + best, 'The radius in t equals the palindrome length in the original: "abaaba" itself. Total work is <b>O(n)</b> since the right edge never moves back.', { note: ['O(n) time, O(n) space'], k: 'Mirror, then extend only past the known boundary.' });
  }, { nt: 'MANACHER' });

  H.tbl(D, '5.7', 'Minimum window substring', 'Grow the window until it has everything, then shrink from the left.', 2, 14, function (t) {
    var s = 'ADOBECODEBANC', need = { A: 1, B: 1, C: 1 }, have = {}, got = 0, l = 0, best = '';
    t.set(0, 0, 'i'); t.row(0, rng(0, 12), 1); t.set(1, 0, 's'); t.row(1, chars(s), 1);
    t.step('Find the smallest window with A, B and C', 'Keep counts of what the window holds and how many requirements are met.', { note: ['need A, B, C'] });
    for (var r = 0; r < s.length; r++) {
      var ch = s[r];
      if (need[ch]) { have[ch] = (have[ch] || 0) + 1; if (have[ch] === need[ch]) got++; }
      if (got < 3) { if (need[ch]) t.step('Extend to ' + r + ': got "' + ch + '"', 'Still missing ' + (3 - got) + '. Keep growing the right edge.', { cur: cells(1, l + 1, r + 1), note: ['have ' + got + ' of 3'] }); continue; }
      while (got === 3) {
        var w = s.slice(l, r + 1); if (!best || w.length < best.length) best = w;
        var out = s[l];
        if (need[out]) { t.step('Valid: "' + w + '"', 'Record it, then shrink from the left. Dropping "' + out + '" will break the window.', { cur: cells(1, l + 1, r + 1), note: ['best: ' + best] }); have[out]--; if (have[out] < need[out]) got--; }
        l++;
      }
    }
    t.step('Answer: "' + best + '"', 'Each pointer moves forward at most n times: <b>O(n)</b>. This template solves most "shortest / longest substring with a condition" problems.', { cur: cells(1, 10, 13), note: ['answer: ' + best], k: 'Expand to become valid, shrink while still valid.' });
  }, { nt: 'WINDOW' });

  H.tbl(D, '5.8', 'Boyer-Moore-Horspool', 'Compare from the right and jump ahead using the character under the last position.', 3, 14, function (t) {
    var s = 'GCATCGCAGAGAG', p = 'GCAGAG', m = 6, sh = { G: 2, C: 4, A: 1 };
    t.set(0, 0, 'i'); t.row(0, rng(0, 12), 1); t.set(1, 0, 'text'); t.row(1, chars(s), 1); t.set(2, 0, 'pat');
    t.step('Shift table', 'For each pattern character (except the last): shift = m−1−index. G→2, C→4, A→1, anything else→6.', { note: ['G:2 C:4 A:1 other:6'] });
    var i = 0;
    while (i + m <= s.length) {
      for (var q = 1; q <= 13; q++) t.set(2, q, '');
      t.row(2, chars(p), i + 1);
      var j = m - 1; while (j >= 0 && p[j] === s[i + j]) j--;
      if (j < 0) { t.step('Match at index ' + i, 'All six characters agree, checked right to left.', { cur: cells(1, i + 1, i + m).concat(cells(2, i + 1, i + m)), note: ['found at ' + i] }); break; }
      var c = s[i + m - 1], d = sh[c] || m;
      t.step('Align at ' + i + ': mismatch', 'Right-to-left comparison fails at position ' + j + '. The text character under the pattern\'s end is "' + c + '", so shift by <b>' + d + '</b>.', { cur: [[1, i + j + 1], [2, i + j + 1]], used: [[1, i + m]], note: ['shift ' + d] });
      i += d;
    }
    t.step('Why it is fast', 'Often it skips several characters at once: about <b>O(n/m)</b> on typical text, O(nm) in the worst case. Full Boyer-Moore adds the "good suffix" rule.', { note: ['sublinear in practice'], k: 'Read the pattern backwards; let mismatches earn big jumps.' });
  }, { nt: 'HORSPOOL' });

  (function () {
    var pats = ['he', 'she', 'his', 'hers'], N = { '': [0, -2.4], h: [-1.8, -1.2], s: [1.8, -1.2], he: [-2.8, 0], hi: [-0.9, 0], sh: [1.8, 0], her: [-2.8, 1.2], his: [-0.9, 1.2], she: [1.8, 1.2], hers: [-2.8, 2.4] };
    var ids = Object.keys(N), name = function (k) { return 'x' + (k || 'root'); }, nodes = {}, text = {}, edges = [];
    ids.forEach(function (k) { nodes[name(k)] = N[k]; text[name(k)] = k || '•'; if (k) edges.push([name(k.slice(0, -1)), name(k)]); });
    var fail = {}; ids.forEach(function (k) { for (var i = 1; i < k.length; i++) if (N[k.slice(i)]) { fail[k] = k.slice(i); return; } if (k) fail[k] = ''; });
    H.graph(D, '5.9', 'Aho-Corasick: many patterns, one pass', 'A trie of all patterns plus "failure links" that say where to continue after a mismatch.', nodes, edges, function (s) {
      var term = pats.map(name);
      s('Trie of the patterns', 'he, she, his, hers share prefixes. Gold nodes end a pattern.', { q: term, note: ['patterns: he she his hers'] });
      var links = ids.filter(function (k) { return fail[k]; }).map(function (k) { return [name(k), name(fail[k])]; });
      s('Failure links', 'Each node points to the longest proper suffix that is also in the trie: sh→h, she→he, his→s, hers→s. Built with BFS.', { q: term, tree: links, note: ['suffix links (orange)'] });
      var state = '', text2 = 'ushers', found = [];
      text2.split('').forEach(function (ch, i) {
        var from = state;
        while (state && !N[state + ch]) state = fail[state];
        if (N[state + ch]) state += ch;
        var hits = []; for (var k = state; k; k = fail[k]) if (pats.indexOf(k) >= 0) hits.push(k);
        found = found.concat(hits);
        s('Read "' + ch + '" → ' + (state || 'root'), (from && !N[from + ch] ? 'No child "' + ch + '" from "' + from + '": follow failure links. ' : '') + (hits.length ? 'Report <b>' + hits.join(', ') + '</b> (via the node and its suffix links).' : 'Nothing ends here.'), { cur: name(state), q: term, tree: state && fail[state] ? [[name(state), name(fail[state])]] : [], note: ['text: ushers, pos ' + i, 'found: ' + (found.join(', ') || '-')] });
      });
      s('One pass finds everything', '<b>O(text + total pattern length + matches)</b>, however many patterns there are. Used in virus scanners, profanity filters and log matching.', { vis: term, note: ['found: ' + found.join(', ')], k: 'KMP generalised to a trie.' });
    }, { text: text, dir: true, nt: 'AHO-CORASICK', nw: 1 });
  })();

  H.tbl(D, '5.10', 'Suffix array and LCP (Kasai)', 'Sort all suffixes; neighbours in sorted order share the longest prefixes.', 7, 4, function (t) {
    var s = 'banana', n = 6, suf = rng(0, 5).map(function (i) { return { i: i, s: s.slice(i) }; });
    t.row(0, ['start', 'suffix', 'LCP']);
    suf.forEach(function (x, r) { t.set(r + 1, 0, x.i); t.set(r + 1, 1, x.s); });
    t.step('All suffixes of "banana"', 'Six suffixes, identified by their start index.', { note: ['n = 6'] });
    suf.sort(function (a, b) { return a.s < b.s ? -1 : 1; });
    suf.forEach(function (x, r) { t.set(r + 1, 0, x.i); t.set(r + 1, 1, x.s); });
    t.step('Sort them', 'The <b>suffix array</b> is the column of start indices: 5, 3, 1, 0, 4, 2. Searching a pattern is now a binary search.', { cur: cells(1, 0, 0).concat([[2, 0], [3, 0], [4, 0], [5, 0], [6, 0]]), note: ['SA = 5 3 1 0 4 2'] });
    var lcp = [0];
    for (var r = 1; r < n; r++) { var a = suf[r - 1].s, b = suf[r].s, k = 0; while (k < a.length && k < b.length && a[k] === b[k]) k++; lcp.push(k); }
    lcp.forEach(function (v, r) { t.set(r + 1, 2, r ? v : '-'); if (r) t.step('LCP of "' + suf[r - 1].s + '" and "' + suf[r].s + '"', 'They share <b>' + v + '</b> leading character(s). Kasai computes all of these in O(n) by walking suffixes in text order, dropping at most 1 each time.', { cur: [[r + 1, 2]], used: [[r, 1], [r + 1, 1]] }); });
    var mx = Math.max.apply(null, lcp);
    t.step('Longest repeated substring', 'The largest LCP is ' + mx + ': <b>"ana"</b> appears twice. Construction is O(n log² n) by simple sorting, O(n log n) by prefix doubling.', { cur: [[lcp.indexOf(mx) + 1, 2]], note: ['answer: ana'], k: 'Sorted suffixes + LCP answer most substring questions.' });
  }, { nt: 'SUFFIX ARRAY' });

  H.graph(D, '5.11', 'Suffix tree of "banana$"', 'A compressed trie of every suffix. Edges carry substrings.', { r: [0, -2.3], a: [-2.4, -0.7], b: [-.4, -0.7], n: [1.4, -0.7], d: [3, -0.7], ad: [-3.4, .8], ana: [-1.8, .8], nd: [.8, .8], nan: [2.4, .8], x1: [-2.6, 2.3], x2: [-1, 2.3] }, [['r', 'a'], ['r', 'b'], ['r', 'n'], ['r', 'd'], ['a', 'ad'], ['a', 'ana'], ['n', 'nd'], ['n', 'nan'], ['ana', 'x1'], ['ana', 'x2']], function (s) {
    s('Every suffix is a root-to-leaf path', 'banana$, anana$, nana$, ana$, na$, a$ and $. The <b>$</b> ensures no suffix is a prefix of another.', { cur: 'r', note: ['7 suffixes, 7 leaves'] });
    s('Chains are compressed', 'The whole of "banana$" is one edge, because nothing else starts with b.', { cur: 'b', vis: ['r'], note: ['edge: banana$'] });
    s('Search "ana"', 'Walk "a" then "na" from the root. Time depends only on the pattern length: <b>O(m)</b>.', { cur: 'ana', vis: ['r', 'a'], tree: [['r', 'a'], ['a', 'ana']], note: ['path: a → na'] });
    s('Count occurrences', 'Leaves below that node = number of occurrences: <b>2</b> (positions 1 and 3).', { cur: ['x1', 'x2'], vis: ['r', 'a', 'ana'], tree: [['ana', 'x1'], ['ana', 'x2']], note: ['"ana" occurs twice'] });
    s('Longest repeated substring', 'The deepest internal node spells "ana".', { cur: 'ana', note: ['deepest branch: ana'] });
    s('Building it', '<b>Ukkonen</b> builds the tree online in O(n). A <b>suffix automaton</b> is the smallest DFA accepting all substrings, with at most 2n states, and is often easier to code.', { vis: ['r', 'a', 'b', 'n', 'd', 'ad', 'ana', 'nd', 'nan', 'x1', 'x2'], note: ['O(n) construction'], k: 'Powerful but heavy: suffix arrays are usually enough.' });
  }, { text: { r: '•', a: 'a', b: 'banana$', n: 'na', d: '$', ad: '$', ana: 'na', nd: '$', nan: 'na$', x1: '$', x2: 'na$' }, dir: true, nt: 'SUFFIX TREE', nw: 1.15 });

  H.tbl(D, '5.12', 'Lyndon factorization (Duval)', 'Split a string into non-increasing Lyndon words: words strictly smaller than all their rotations.', 3, 7, function (t) {
    var s = 'banana', n = 6, i = 0, out = [];
    t.set(0, 0, 'i'); t.row(0, rng(0, 5), 1); t.set(1, 0, 's'); t.row(1, chars(s), 1); t.set(2, 0, 'out');
    t.step('Duval scans with three pointers', 'i = start of what is left, j = reading head, k = position it is compared with.', { note: ['O(n), O(1) space'] });
    while (i < n) {
      var j = i + 1, k = i;
      while (j < n && s[k] <= s[j]) { if (s[k] < s[j]) k = i; else k++; j++; }
      while (i <= k) { var w = s.substr(i, j - k); out.push(w); t.set(2, out.length, w); t.step('Factor "' + w + '"', 'The repeating unit has length j − k = ' + (j - k) + '. Output it and advance.', { cur: cells(1, i + 1, i + j - k), used: [[2, out.length]], note: ['i=' + i + ' j=' + j + ' k=' + k] }); i += j - k; }
    }
    t.step('Result: ' + out.join(' | '), 'Each word is ≤ the one before. <b>Booth\'s algorithm</b> uses the same idea on s+s to find the <b>smallest rotation</b> in O(n): for "banana" it is "abanan".', { note: ['min rotation: abanan'], k: 'Useful for canonical forms of cyclic strings.' });
  }, { nt: 'LYNDON' });

  H.tbl(D, '5.14', 'MinHash: estimate similarity of sets', 'Keep the smallest hash per hash function; matching minimums estimate the Jaccard similarity.', 7, 5, function (t) {
    var rows = [['cat', [12, 45, 7, 30]], ['dog', [33, 9, 51, 14]], ['fish', [5, 60, 22, 41]], ['bird', [48, 27, 2, 35]]];
    var A = [0, 1, 2], B = [0, 1, 3];
    t.row(0, ['item', 'h1', 'h2', 'h3', 'h4']);
    rows.forEach(function (r, i) { t.set(i + 1, 0, r[0]); t.row(i + 1, r[1], 1); });
    t.step('Hash every item four ways', 'A = {cat, dog, fish}, B = {cat, dog, bird}. True Jaccard = 2 shared / 4 total = 0.5.', { note: ['true similarity 0.50'] });
    function mins(S) { return [0, 1, 2, 3].map(function (h) { return Math.min.apply(null, S.map(function (i) { return rows[i][1][h]; })); }); }
    var sa = mins(A), sb = mins(B);
    t.set(5, 0, 'sigA'); t.row(5, sa, 1); t.step('Signature of A', 'For each hash function keep only the <b>minimum</b> over A\'s items.', { cur: cells(5, 1, 4), used: [[1, 1], [2, 2], [1, 3], [2, 4]] });
    t.set(6, 0, 'sigB'); t.row(6, sb, 1); t.step('Signature of B', 'Same for B.', { cur: cells(6, 1, 4) });
    var eq = [0, 1, 2, 3].filter(function (h) { return sa[h] === sb[h]; });
    t.step('Compare position by position', eq.length + ' of 4 minimums match, so the estimate is <b>' + (eq.length / 4).toFixed(2) + '</b>. More hash functions give a better estimate.', { cur: eq.map(function (h) { return [5, h + 1]; }).concat(eq.map(function (h) { return [6, h + 1]; })), note: ['estimate ' + (eq.length / 4).toFixed(2)] });
    t.step('SimHash', 'For documents, <b>SimHash</b> adds up per-bit votes of word hashes into one fingerprint; near-duplicates differ in only a few bits (small Hamming distance). Both power de-duplication and LSH.', { note: ['fixed-size fingerprints'], k: 'Compare small sketches instead of whole sets.' });
  }, { nt: 'MINHASH' });

  /* ---------- linked lists ---------- */
  function row(ids, w, u0, du) { var o = {}; ids.forEach(function (id, i) { o[id] = [u0 + i * du, w]; }); return o; }
  function chain(ids) { var e = []; for (var i = 0; i + 1 < ids.length; i++) e.push([ids[i], ids[i + 1]]); return e; }

  H.graph(D, '6.1', 'Linked list basics', 'Nodes scattered in memory, joined by pointers.', row(['a', 'b', 'c', 'd'], 0, -2.7, 1.8), chain(['a', 'b', 'c', 'd']).concat([['b', 'a'], ['c', 'b'], ['d', 'c'], ['d', 'a']]), function (s) {
    var f = chain(['a', 'b', 'c', 'd']);
    s('Singly linked list', 'Each node holds a value and <code>next</code>. The <b>head</b> is the only way in; the last node points to null.', { edges: f, cur: 'a', note: ['head → 3'] });
    s('Traversal is O(n)', 'No indexing: to reach the third node you follow two pointers.', { edges: f, cur: 'c', vis: ['a', 'b'], note: ['access: O(n)'] });
    s('Insert at head is O(1)', 'Point the new node at the old head and move head. Arrays would shift every element.', { edges: f, cur: 'a', note: ['insert/delete at a known node: O(1)'] });
    s('Delete a node', 'Re-point the previous node past it: 3 → 7 → 2.', { edges: [['a', 'b'], ['b', 'd']], hide: ['c'], cur: 'b', note: ['need the previous node'] });
    s('Doubly linked', 'Also keeps <code>prev</code>, so you can walk backwards and delete a node given only that node.', { edges: f.concat([['b', 'a'], ['c', 'b'], ['d', 'c']]), note: ['extra memory per node'] });
    s('Circular', 'The tail points back to the head: handy for round-robin scheduling and ring buffers.', { edges: f.concat([['d', 'a']]), cur: 'd', note: ['tail → head'], k: 'Draw the pointers before you change them.' });
  }, { text: { a: '3', b: '7', c: '9', d: '2' }, dir: true, nt: 'LINKED LIST' });

  H.graph(D, '6.4', 'Middle node and merging sorted lists', 'Two pointers moving at different speeds, then a merge by re-linking.', (function () { var o = row(['a', 'b', 'c', 'd', 'e'], -1.6, -3, 1.5); var p = row(['p', 'q', 'r'], 0.4, -2.4, 2.4), q = row(['x', 'y', 'z'], 2, -1.2, 2.4); for (var k in p) o[k] = p[k]; for (k in q) o[k] = q[k]; return o; })(), chain(['a', 'b', 'c', 'd', 'e']), function (s) {
    var L = chain(['a', 'b', 'c', 'd', 'e']), two = chain(['p', 'q', 'r']).concat(chain(['x', 'y', 'z'])), low = ['p', 'q', 'r', 'x', 'y', 'z'], top = ['a', 'b', 'c', 'd', 'e'];
    s('Find the middle', 'slow moves 1 step, fast moves 2.', { edges: L, cur: 'a', hide: low, note: ['slow=1, fast=1'] });
    s('Step 1', 'slow at 2, fast at 3.', { edges: L, cur: 'b', q: ['c'], hide: low, note: ['slow=2, fast=3'] });
    s('Step 2: fast hits the end', 'slow is at <b>3</b>, the middle.', { edges: L, cur: 'c', q: ['e'], hide: low, note: ['middle = 3'] });
    s('Merge two sorted lists', 'Lists 1→3→5 and 2→4→6. Use a dummy head and always take the smaller front node.', { edges: two, hide: top, note: ['dummy → ?'] });
    var order = ['p', 'x', 'q', 'y', 'r', 'z'], val = { p: 1, x: 2, q: 3, y: 4, r: 5, z: 6 };
    for (var i = 1; i < order.length; i++) s('Link ' + val[order[i - 1]] + ' → ' + val[order[i]], 'Compare the two fronts, attach the smaller and advance that list.', { edges: two, tree: chain(order.slice(0, i + 1)), cur: order[i], vis: order.slice(0, i), hide: top, note: ['merged: ' + order.slice(0, i + 1).map(function (k) { return val[k]; }).join(' ')] });
    s('Intersection of two lists', 'For two lists that join, walk both; when a pointer ends, restart it at the <b>other</b> head. They meet at the junction after at most m+n steps. All three are O(1) space.', { edges: two, tree: chain(order), vis: order, hide: top, note: ['O(1) extra space'], k: 'Dummy heads and two pointers solve most list problems.' });
  }, { text: { a: '1', b: '2', c: '3', d: '4', e: '5', p: '1', q: '3', r: '5', x: '2', y: '4', z: '6' }, dir: true, nt: 'POINTERS' });

  H.graph(D, '6.5', 'Clone a list with random pointers', 'First create all copies, then wire next and random using a map from old to new.', (function () { var o = row(['a', 'b', 'c'], -1, -2.6, 2.6), p = row(['A', 'B', 'C'], 1.4, -2.6, 2.6); for (var k in p) o[k] = p[k]; return o; })(), chain(['a', 'b', 'c']), function (s) {
    var nx = chain(['a', 'b', 'c']), copy = ['A', 'B', 'C'], rnd = [['a', 'c'], ['b', 'a']];
    s('The original', 'Besides next (grey), nodes have a <b>random</b> pointer (orange) to any node.', { edges: nx, tree: rnd, hide: copy, note: ['1.random = 3', '2.random = 1'] });
    s('Pass 1: copy the nodes', 'Make a copy of each and remember old → new in a map. No pointers yet.', { edges: nx, cur: copy, note: ['map: old → copy'] });
    s('Pass 2: wire next', "copy.next = map[old.next].", { edges: nx.concat(chain(copy)), cur: ['A', 'B'], note: ['same shape'] });
    s('Pass 2: wire random', 'copy.random = map[old.random]. The map answers "where is the copy of that node?" instantly.', { edges: nx.concat(chain(copy)), tree: [['A', 'C'], ['B', 'A']], cur: copy, note: ['copy is independent'] });
    s('O(1) space variant', 'Interleave copies into the original (1 → 1\' → 2 → 2\'), then set <code>copy.random = orig.random.next</code> and separate the two lists. <b>O(n)</b> time, no map.', { edges: nx.concat(chain(copy)), tree: [['A', 'C'], ['B', 'A']], vis: copy, note: ['O(n), O(1) extra'], k: 'Deep copy = create first, connect second.' });
  }, { text: { a: '1', b: '2', c: '3', A: '1\'', B: '2\'', C: '3\'' }, dir: true, nt: 'DEEP COPY' });

  H.tbl(D, '6.6', 'Merge sort a linked list', 'Split with slow/fast pointers, sort each half, merge by re-linking.', 5, 4, function (t) {
    t.row(0, [4, 2, 1, 3]);
    t.step('Why merge sort?', 'Lists have no random access, so quick sort and heap sort fit badly. Merge sort only needs sequential steps.', { note: ['4 → 2 → 1 → 3'] });
    t.row(1, [4, 2, 1, 3]); t.step('Split in the middle', 'slow/fast pointers find the midpoint; cut the list there: [4, 2] and [1, 3].', { cur: cells(1, 0, 1), used: cells(1, 2, 3) });
    t.row(2, [4, 2, 1, 3]); t.step('Split to single nodes', 'A single node is already sorted.', { cur: [[2, 0], [2, 2]], used: [[2, 1], [2, 3]] });
    t.row(3, [2, 4, 1, 3]); t.step('Merge pairs', '4,2 → 2,4 and 1,3 → 1,3 by changing next pointers only.', { cur: cells(3, 0, 1), used: cells(3, 2, 3) });
    t.row(4, [1, 2, 3, 4]); t.step('Final merge', 'Take the smaller head each time.', { cur: cells(4, 0, 3) });
    t.step('Cost', '<b>O(n log n)</b> time. Top-down recursion uses O(log n) stack; bottom-up merging achieves O(1) extra space.', { note: ['stable, no extra array'], k: 'Merging lists needs no auxiliary array.' });
  }, { nt: 'MERGE SORT' });

  H.graph(D, '6.7', 'Flatten a multilevel list', 'A node may have a child list. Splice each child in before moving on (depth-first).', { n1: [-3, -1.6], n2: [-1, -1.6], n3: [1.4, -1.6], n4: [-1, 0.3], n5: [1.4, 0.3], n6: [0.6, 2.1] }, [['n1', 'n2'], ['n2', 'n3'], ['n2', 'n4'], ['n4', 'n5'], ['n4', 'n6']], function (s) {
    var base = [['n1', 'n2'], ['n2', 'n3'], ['n2', 'n4'], ['n4', 'n5'], ['n4', 'n6']];
    s('Levels of lists', 'Node 2 has child list 4→5, and 4 has child 6.', { edges: base, note: ['down arrows = child'] });
    s('Walk to node 2', 'It has a child, so remember its next (3).', { edges: base, cur: 'n2', alt: ['n3'], vis: ['n1'], note: ['stack: 3'] });
    s('Go down to 4', 'Node 4 also has a child: remember 5.', { edges: base, cur: 'n4', alt: ['n3', 'n5'], vis: ['n1', 'n2'], note: ['stack: 3, 5'] });
    s('Visit 6, then return', 'The child list ends: pop the saved node.', { edges: base, cur: 'n6', alt: ['n3', 'n5'], vis: ['n1', 'n2', 'n4'], note: ['stack: 3, 5'] });
    s('Splice in order', 'The flat list is 1 → 2 → 4 → 6 → 5 → 3.', { edges: base, tree: [['n1', 'n2'], ['n2', 'n4'], ['n4', 'n6'], ['n6', 'n5'], ['n5', 'n3']], vis: ['n1', 'n2', 'n3', 'n4', 'n5', 'n6'], note: ['1 2 4 6 5 3'] });
    s('Cost', 'Each node is handled once: <b>O(n)</b>. A stack (or recursion) holds the postponed nexts; an O(1)-space version splices the child tail to the next node in place.', { tree: [['n1', 'n2'], ['n2', 'n4'], ['n4', 'n6'], ['n6', 'n5'], ['n5', 'n3']], edges: [], vis: ['n1', 'n2', 'n3', 'n4', 'n5', 'n6'], note: ['O(n)'], k: 'It is a DFS in list form.' });
  }, { text: { n1: '1', n2: '2', n3: '3', n4: '4', n5: '5', n6: '6' }, dir: true, nt: 'FLATTEN' });

  (function () {
    var ids = ['v1', 'v2', 'v3', 'v4', 'v5', 'v6', 'v7'], pos = { v1: [-3.4, 0], v2: [-2.2, 0], v3: [-.8, 0], v4: [.4, -1.6], v5: [2.2, -1], v6: [2.2, 1], v7: [.4, 1.6] };
    var nx = { v1: 'v2', v2: 'v3', v3: 'v4', v4: 'v5', v5: 'v6', v6: 'v7', v7: 'v3' }, edges = ids.map(function (i) { return [i, nx[i]]; });
    H.graph(D, '6.8', "Brent's cycle detection", 'Like Floyd, but the tortoise teleports at powers of two, so it calls next() fewer times.', pos, edges, function (s) {
      var tort = 'v1', hare = nx.v1, power = 1, lam = 1, k = 0;
      s('A list with a cycle', '7 points back to 3. tortoise = head, hare = next.', { cur: hare, q: [tort], note: ['power=1, len=1'] });
      while (tort !== hare && k++ < 30) {
        var jumped = false;
        if (power === lam) { tort = hare; power *= 2; lam = 0; jumped = true; }
        hare = nx[hare]; lam++;
        s((jumped ? 'Teleport, then step' : 'Hare steps') + ' to ' + hare.slice(1), jumped ? 'The count reached the power of two: move the tortoise to the hare and double the limit.' : 'Only the hare moves. ' + (hare === tort ? '<b>They meet!</b>' : ''), { cur: hare, q: [tort], note: ['power=' + power + ', len=' + lam, 'tortoise=' + tort.slice(1)] });
      }
      s('Cycle length = ' + lam, 'When hare meets tortoise, <b>len</b> is the cycle length (5 nodes: 3..7).', { vis: ['v3', 'v4', 'v5', 'v6', 'v7'], note: ['λ = ' + lam] });
      s('Find the start', 'Put one pointer ' + lam + ' nodes ahead of another at the head and move both one step: they meet at node <b>3</b>. O(n) time, O(1) space.', { cur: 'v3', note: ['cycle starts at 3'], k: 'Same guarantee as Floyd, often ~30% fewer steps.' });
    }, { text: { v1: '1', v2: '2', v3: '3', v4: '4', v5: '5', v6: '6', v7: '7' }, dir: true, nt: 'BRENT' });
  })();

  H.tbl(D, '6.9', 'XOR linked list', 'Store prev XOR next in one field and recover either neighbour from the other.', 4, 5, function (t) {
    var addr = [100, 200, 300, 400], val = ['A', 'B', 'C', 'D'], x = addr.map(function (_, i) { return (addr[i - 1] || 0) ^ (addr[i + 1] || 0); });
    t.set(0, 0, 'addr'); t.row(0, addr, 1); t.set(1, 0, 'val'); t.row(1, val, 1);
    t.step('Four nodes', 'A doubly linked list normally stores two pointers per node.', { note: ['addresses 100…400'] });
    t.set(2, 0, 'link'); t.row(2, x, 1);
    t.step('link = prev XOR next', 'One number per node. For B: 100 XOR 300 = ' + x[1] + '.', { cur: cells(2, 1, 4) });
    var prev = 0, cur = 100; t.set(3, 0, 'walk');
    for (var i = 0; i < 4; i++) {
      var next = x[i] ^ prev; t.set(3, i + 1, val[i]);
      t.step('At ' + val[i] + ': next = ' + x[i] + ' XOR ' + prev + ' = ' + next, 'Because (p XOR n) XOR p = n. Remember the current address as the new prev.', { cur: [[3, i + 1], [2, i + 1]], note: ['prev=' + prev + ' next=' + next] });
      prev = cur; cur = next;
    }
    t.step('Trade-off', 'Saves memory and can be walked both ways, but you cannot delete from a node pointer alone, debuggers and garbage collectors cannot follow it, and JavaScript cannot express it. Mostly an interview curiosity.', { note: ['rarely used'], k: 'XOR is its own inverse.' });
  }, { nt: 'XOR LIST' });

  H.tbl(D, '6.10', 'LRU cache: map + doubly linked list', 'The map finds a node in O(1); the list keeps recency order.', 6, 4, function (t) {
    t.row(0, ['op', 'newest', 'oldest', 'out']);
    t.step('Capacity 2', 'The list runs from most to least recently used. The map stores key → node.', { note: ['cap = 2'] });
    [['put 1', [1, ''], '', 'Add 1 at the front.'], ['put 2', [2, 1], '', 'Add 2 at the front; 1 moves back.'], ['get 1', [1, 2], '', 'A hit: <b>move 1 to the front</b>. Unlink and re-insert is O(1) with prev/next.'], ['put 3', [3, 1], 2, 'Full: evict the tail (<b>2</b>), remove it from the map too, then add 3.'], ['get 2', [3, 1], '', 'Miss: 2 was evicted, return −1.']].forEach(function (r, i) {
      t.set(i + 1, 0, r[0]); t.set(i + 1, 1, r[1][0]); t.set(i + 1, 2, r[1][1]); t.set(i + 1, 3, r[2] === '' ? '-' : r[2]);
      t.step(r[0], r[3], { cur: cells(i + 1, 0, 3), note: ['list: ' + r[1].filter(String).join(' ↔ ')] });
    });
    t.step('Why both structures', 'A map alone has no order; a list alone has O(n) lookup. Together every operation is <b>O(1)</b>. Sentinel head and tail nodes remove the edge cases.', { note: ['get/put O(1)'], k: 'In JS a Map keeps insertion order and can imitate this.' });
  }, { nt: 'LRU' });

  /* ---------- stacks and queues ---------- */
  H.tbl(D, '7.2', 'Balanced parentheses', 'Push opening brackets; each closing bracket must match the top.', 3, 9, function (t) {
    var s = '{[()()]}', st = [], m = { ')': '(', ']': '[', '}': '{' };
    t.set(0, 0, 'in'); t.row(0, chars(s), 1); t.set(1, 0, 'stack');
    t.step('Last opened, first closed', 'That is exactly what a stack does.', { note: ['stack empty'] });
    chars(s).forEach(function (ch, i) {
      if (m[ch]) st.pop(); else st.push(ch);
      for (var k = 1; k <= 8; k++) t.set(1, k, st[k - 1] || '');
      t.step((m[ch] ? 'Close ' : 'Push ') + ch, m[ch] ? 'Top was ' + m[ch] + ': it matches, pop it.' : 'Remember it until its partner arrives.', { cur: [[0, i + 1]], used: st.length ? [[1, st.length]] : [], note: ['stack: ' + (st.join(' ') || 'empty')] });
    });
    t.step('Empty stack → valid', 'Invalid if a closer does not match the top, or openers remain at the end (e.g. "([)]" or "(()"). <b>O(n)</b>.', { note: ['valid ✓'], k: 'Check both mismatch and leftovers.' });
  }, { nt: 'STACK' });

  H.arr(D, '7.3', 'Stock span with a monotonic stack', 'For each day: how many consecutive days up to today had price ≤ today?', [100, 80, 60, 70, 60, 75, 85], function (c, s) {
    var st = [], span = [];
    s('Prices per day', 'A naive scan backwards is O(n²). Keep a stack of days with strictly bigger prices.', { note: ['stack: []'] });
    for (var i = 0; i < c.n; i++) {
      var popped = [];
      while (st.length && c.a[st[st.length - 1]].v <= c.a[i].v) popped.push(st.pop());
      span[i] = st.length ? i - st[st.length - 1] : i + 1; st.push(i);
      s('Day ' + i + ': span ' + span[i], (popped.length ? 'Pop ' + popped.length + ' smaller-or-equal day(s): they can never block a later price. ' : 'Nothing to pop. ') + (st.length > 1 ? 'Nearest bigger is day ' + st[st.length - 2] + '.' : 'No bigger price before.'), { hi: [i], alt: st.slice(0, -1), note: ['spans: ' + span.join(' ')] });
    }
    s('O(n) in total', 'Each day is pushed once and popped at most once. The same pattern finds the <b>next/previous greater or smaller element</b>.', { done: rng(0, c.n - 1), note: ['spans: ' + span.join(' ')], k: 'Keep only the elements that can still matter.' });
  }, { nt: 'SPAN' });

  H.arr(D, '7.4', 'Largest rectangle in a histogram', 'For each bar, find how far it extends before a shorter bar.', [2, 1, 5, 6, 2, 3], function (c, s) {
    var st = [], best = 0, n = c.n, range = [];
    s('Heights', 'A rectangle of height h spans all neighbouring bars at least h tall. Keep a stack of increasing heights.', { note: ['best = 0'] });
    for (var i = 0; i <= n; i++) {
      var h = i < n ? c.a[i].v : 0;
      while (st.length && c.a[st[st.length - 1]].v > h) {
        var top = st.pop(), left = st.length ? st[st.length - 1] + 1 : 0, area = c.a[top].v * (i - left);
        if (area > best) { best = area; range = rng(left, i - 1); }
        s('Pop height ' + c.a[top].v, 'Bar ' + (i < n ? i + ' is shorter' : 'past the end') + ', so this rectangle stops here: width ' + (i - left) + ' (indices ' + left + '–' + (i - 1) + '), area <b>' + area + '</b>.', { alt: rng(left, i - 1), hi: [top], note: ['area ' + area, 'best ' + best] });
      }
      if (i < n) { st.push(i); s('Push index ' + i, 'Height ' + h + ' is not shorter than the top: its rectangle is still open.', { hi: [i], note: ['stack: ' + st.join(' '), 'best ' + best] }); }
    }
    s('Largest area: ' + best, 'Each index is pushed and popped once: <b>O(n)</b>. For a binary matrix, treat each row as a histogram of consecutive 1s (maximal rectangle).', { found: range, note: ['best ' + best], k: 'A shorter bar closes all taller rectangles.' });
  }, { nt: 'HISTOGRAM' });

  H.tbl(D, '7.5', 'Min stack, and a queue from two stacks', 'Store a little extra to answer in O(1).', 4, 5, function (t) {
    var push = [5, 7, 3, 4], mins = [], m = Infinity;
    t.set(0, 0, 'stack'); t.set(1, 0, 'min');
    t.step('Min stack', 'getMin() must be O(1), even after pops.', { note: ['two parallel stacks'] });
    push.forEach(function (v, i) { m = Math.min(m, v); mins.push(m); t.set(0, i + 1, v); t.set(1, i + 1, m); t.step('push ' + v, 'Beside it store the minimum so far: <b>' + m + '</b>.', { cur: [[0, i + 1], [1, i + 1]], note: ['min = ' + m] }); });
    t.set(0, 4, ''); t.set(1, 4, ''); t.set(0, 3, ''); t.set(1, 3, '');
    t.step('pop twice', 'Removing 4 and 3 restores the older minimum <b>5</b> automatically.', { cur: [[1, 2]], note: ['min = 5'] });
    t.set(2, 0, 'in'); t.row(2, [1, 2, 3], 1); t.set(3, 0, 'out');
    t.step('Queue with two stacks', 'Enqueue 1, 2, 3 by pushing onto the <b>in</b> stack.', { cur: cells(2, 1, 3) });
    t.row(2, ['', '', ''], 1); t.row(3, [3, 2, 1], 1);
    t.step('Dequeue: pour in → out', 'When out is empty, move everything over; order flips, so 1 is on top.', { cur: [[3, 3]], note: ['pop gives 1 (FIFO)'] });
    t.step('Amortised O(1)', 'Each element moves at most once, so queue operations are O(1) amortised. A <b>stack from queues</b> instead rotates the queue after every push (O(n) push).', { note: ['O(1) amortised'], k: 'Two LIFOs make a FIFO.' });
  }, { nt: 'DESIGN' });

  H.arr(D, '7.6', 'Sliding window maximum (monotonic deque)', 'Window size 3. Keep indices whose values are decreasing; the front is the maximum.', [1, 3, -1, -3, 5, 3, 6, 7], function (c, s) {
    var dq = [], out = [], k = 3;
    s('k = 3', 'Recomputing each window costs O(nk). A deque does O(n).', { note: ['deque: []'] });
    for (var i = 0; i < c.n; i++) {
      var expired = dq.length && dq[0] <= i - k; if (expired) dq.shift();
      var popped = 0; while (dq.length && c.a[dq[dq.length - 1]].v <= c.a[i].v) { dq.pop(); popped++; }
      dq.push(i); if (i >= k - 1) out.push(c.a[dq[0]].v);
      s('Add ' + c.a[i].v, (expired ? 'Drop the index that left the window. ' : '') + (popped ? 'Remove ' + popped + ' smaller value(s) from the back: they can never be a maximum again. ' : '') + (i >= k - 1 ? 'Window maximum: <b>' + c.a[dq[0]].v + '</b>.' : 'Window not full yet.'), { hi: [i], found: i >= k - 1 ? [dq[0]] : [], alt: dq.slice(1, -1), dim: rng(0, i - k), note: ['deque idx: ' + dq.join(' '), 'max: ' + out.join(' ')] });
    }
    s('Result', 'Maxima: ' + out.join(', ') + '. Each index enters and leaves once: <b>O(n)</b>.', { note: ['max: ' + out.join(' ')], k: 'The deque holds candidates in decreasing order.' });
  }, { nt: 'DEQUE' });

  H.tbl(D, '7.7', 'Postfix, prefix and infix', 'Postfix needs no brackets and is evaluated with one stack.', 3, 10, function (t) {
    var tk = ['5', '1', '2', '+', '4', '*', '+', '3', '-'], st = [];
    t.set(0, 0, 'in'); t.row(0, tk, 1); t.set(1, 0, 'stack');
    t.step('Infix 5 + (1+2)*4 − 3', 'In postfix: 5 1 2 + 4 * + 3 −. Prefix: − + 5 * + 1 2 4 3.', { note: ['operators follow operands'] });
    tk.forEach(function (x, i) {
      var msg;
      if (/\d/.test(x)) { st.push(+x); msg = 'A number: push it.'; }
      else { var b = st.pop(), a = st.pop(), r = x === '+' ? a + b : x === '-' ? a - b : a * b; st.push(r); msg = 'Operator: pop <b>' + b + '</b> then <b>' + a + '</b>, push ' + a + ' ' + x + ' ' + b + ' = <b>' + r + '</b>. Order matters for − and /.'; }
      for (var k = 1; k <= 9; k++) t.set(1, k, st[k - 1] == null ? '' : st[k - 1]);
      t.step('Read ' + x, msg, { cur: [[0, i + 1]], used: [[1, st.length]], note: ['stack: ' + st.join(' ')] });
    });
    t.step('Value: ' + st[0], 'One pass, <b>O(n)</b>. Compilers and calculators convert infix to postfix (or a tree) first. For prefix, scan right to left.', { note: ['result ' + st[0]], k: 'Postfix = operands first, stack does the rest.' });
  }, { nt: 'EVALUATE' });

  H.tbl(D, '7.8', 'Shunting-yard: infix → postfix', 'Numbers go to the output; operators wait on a stack until higher precedence ones are done.', 3, 10, function (t) {
    var tk = ['3', '+', '4', '*', '2', '/', '(', '1', '-', '5', ')'], out = [], op = [], prec = { '+': 1, '-': 1, '*': 2, '/': 2 };
    function draw() { for (var k = 1; k <= 9; k++) { t.set(1, k, op[k - 1] || ''); t.set(2, k, out[k - 1] == null ? '' : out[k - 1]); } }
    t.set(0, 0, 'read'); t.set(1, 0, 'ops'); t.set(2, 0, 'out'); draw();
    t.step('3 + 4 * 2 / (1 − 5)', 'Two areas: an operator stack and the output.', { note: ['* / beat + −'] });
    tk.forEach(function (x) {
      var msg;
      if (/\d/.test(x)) { out.push(x); msg = 'Number: straight to output.'; }
      else if (x === '(') { op.push(x); msg = '"(" waits on the stack as a barrier.'; }
      else if (x === ')') { while (op[op.length - 1] !== '(') out.push(op.pop()); op.pop(); msg = 'Pop operators to output until "(", then discard both brackets.'; }
      else { var p = 0; while (op.length && op[op.length - 1] !== '(' && prec[op[op.length - 1]] >= prec[x]) { out.push(op.pop()); p++; } op.push(x); msg = (p ? 'First pop ' + p + ' operator(s) of equal or higher precedence (left associative). ' : '') + 'Push ' + x + '.'; }
      t.set(0, 1, x); draw();
      t.step('Read ' + x, msg, { cur: [[0, 1]], used: op.length ? [[1, op.length]] : [], note: ['ops: ' + op.join(' '), 'out: ' + out.join(' ')] });
    });
    while (op.length) out.push(op.pop()); draw();
    t.step('Drain the stack', 'Output: <b>' + out.join(' ') + '</b>. O(n). Right-associative operators (^) pop only strictly higher precedence.', { cur: cells(2, 1, 9), note: [out.join(' ')], k: 'Precedence decides what pops first.' });
  }, { nt: 'SHUNTING YARD' });

  H.tbl(D, '7.9', 'Basic calculator with + − and brackets', 'Keep a running result and sign; save them when a bracket opens.', 3, 10, function (t) {
    var e = '2-(3+4)+1', res = 0, sign = 1, num = 0, st = [];
    t.set(0, 0, 'in'); t.row(0, chars(e), 1); t.set(1, 0, 'res'); t.set(2, 0, 'stack');
    t.step('Evaluate 2 − (3 + 4) + 1', 'State: res, sign and a stack for outer contexts.', { note: ['res=0 sign=+1'] });
    chars(e).forEach(function (ch, i) {
      var msg;
      if (/\d/.test(ch)) { res += sign * +ch; msg = 'Digit: res += sign × ' + ch + '.'; }
      else if (ch === '+') { sign = 1; msg = 'Next number is added.'; }
      else if (ch === '-') { sign = -1; msg = 'Next number is subtracted.'; }
      else if (ch === '(') { st.push(res, sign); res = 0; sign = 1; msg = 'Save res and the sign in front of the bracket, start fresh.'; }
      else { var sg = st.pop(), prev = st.pop(); res = prev + sg * res; msg = 'Close: outer res + saved sign × bracket value = <b>' + res + '</b>.'; }
      t.set(1, i + 1, res); for (var k = 1; k <= 9; k++) t.set(2, k, st[k - 1] == null ? '' : st[k - 1]);
      t.step('Read ' + ch, msg, { cur: [[0, i + 1], [1, i + 1]], used: st.length ? [[2, st.length]] : [], note: ['res=' + res + ' sign=' + (sign > 0 ? '+1' : '−1')] });
    });
    t.step('Answer: ' + res, '<b>O(n)</b>. Multi-digit numbers need num = num·10 + digit; adding × and ÷ needs one more level (apply them immediately to the last term).', { note: ['result ' + res], k: 'A stack remembers the outer expression.' });
  }, { nt: 'CALCULATOR' });

  H.arr(D, '7.10', 'Trapping rain water (two pointers)', 'Water above a bar = min(tallest left, tallest right) − its height.', [0, 1, 0, 2, 1, 0, 1, 3], function (c, s) {
    var l = 0, r = c.n - 1, lm = 0, rm = 0, water = 0;
    s('Elevation map', 'The side with the lower wall decides the water level, so always move that side.', { ptr: { L: l, R: r }, note: ['water = 0'] });
    while (l < r) {
      if (c.a[l].v <= c.a[r].v) {
        lm = Math.max(lm, c.a[l].v); var w = lm - c.a[l].v; water += w;
        s('Left side: index ' + l, 'Left wall max ' + lm + ', height ' + c.a[l].v + ' → traps <b>' + w + '</b>.', { hi: [l], ptr: { L: l, R: r }, note: ['water = ' + water] }); l++;
      } else {
        rm = Math.max(rm, c.a[r].v); var w2 = rm - c.a[r].v; water += w2;
        s('Right side: index ' + r, 'Right wall max ' + rm + ', height ' + c.a[r].v + ' → traps <b>' + w2 + '</b>.', { hi: [r], ptr: { L: l, R: r }, note: ['water = ' + water] }); r--;
      }
    }
    s('Total water: ' + water, '<b>O(n)</b> time, O(1) space. Related: the <b>celebrity problem</b> uses the same elimination idea: each "does A know B?" rules one person out, then verify the survivor.', { note: ['water = ' + water], k: 'Move the pointer at the smaller wall.' });
  }, { nt: 'RAIN WATER' });

  H.map(D, '7.11', 'Which stack or queue tool?', 'Match the signal in the question to the structure.', 'hub', [
    ['disc:?', 'Read the signal', 'Ask: what order must items come out in, and what do I need to find?'],
    ['Stack', 'Stack: last in, first out', 'Undo, bracket matching, DFS, evaluating expressions.', 'nesting'],
    ['Monotonic stack', 'Monotonic stack', '"Next greater/smaller", stock span, histogram. O(n).', 'next greater'],
    ['Queue', 'Queue: first in, first out', 'BFS, scheduling, buffering.', 'by level'],
    ['Deque', 'Deque: both ends', 'Sliding window max/min, 0-1 BFS.', 'window'],
    ['box:Two stacks', 'Design tricks', 'Queue from two stacks, min stack with a parallel stack.', 'O(1) extras']
  ], 'Name the order and the query first; the structure follows.');

  /* ---------- hashing ---------- */
  H.tbl(D, '8.1', 'Hash maps and frequency counting', 'A hash function picks a bucket, so lookup is O(1) on average.', 4, 6, function (t) {
    var words = ['cat', 'dog', 'cat', 'ant', 'dog', 'cat'], B = [[], [], [], [], []], cnt = {};
    function h(w) { return w.split('').reduce(function (a, c) { return a + c.charCodeAt(0); }, 0) % 5; }
    t.set(0, 0, 'word'); t.row(0, words.slice(0, 5), 1); t.set(1, 0, 'bucket'); t.row(1, rng(0, 4), 1); t.set(2, 0, 'key'); t.set(3, 0, 'count');
    t.step('Count words', 'h(word) = sum of letter codes mod 5 picks the bucket.', { note: ['5 buckets'] });
    words.forEach(function (w, i) {
      var b = h(w); cnt[w] = (cnt[w] || 0) + 1; if (B[b].indexOf(w) < 0) B[b].push(w);
      t.set(0, 1 + (i % 5), w); t.set(2, b + 1, B[b].join(' ')); t.set(3, b + 1, B[b].map(function (k) { return cnt[k]; }).join(' '));
      t.step(w + ' → bucket ' + b, (cnt[w] > 1 ? 'Found in its bucket: increment to <b>' + cnt[w] + '</b>.' : 'New key: insert with count 1.') + (B[b].length > 1 ? ' Two keys share this bucket (a collision).' : ''), { cur: [[2, b + 1], [3, b + 1]], note: [w + ': ' + cnt[w]] });
    });
    t.step('Sets and maps', 'A <b>set</b> stores keys only (membership, de-duplication); a <b>map</b> stores key → value. Worst case is O(n) if everything collides.', { note: ['O(1) average'], k: 'Reach for a hash map whenever you search repeatedly.' });
  }, { nt: 'HASH MAP' });

  H.arr(D, '8.2', 'Subarray sum equals K', 'A subarray sums to k when two prefix sums differ by k.', [1, 2, 3, -2, 2], function (c, s) {
    var k = 3, map = { 0: 1 }, sum = 0, total = 0;
    s('Target k = 3', 'Negative numbers break sliding windows, so use prefix sums with a count map.', { note: ['seen: {0:1}'] });
    for (var i = 0; i < c.n; i++) {
      sum += c.a[i].v; var hit = map[sum - k] || 0; total += hit;
      s('Add ' + c.a[i].v + ': prefix = ' + sum, 'Need an earlier prefix equal to ' + sum + ' − 3 = ' + (sum - k) + '. Found <b>' + hit + '</b>. Then record ' + sum + '.', { hi: [i], done: rng(0, i - 1), note: ['prefix ' + sum, 'count ' + total] });
      map[sum] = (map[sum] || 0) + 1;
    }
    s('Answer: ' + total + ' subarrays', '<b>O(n)</b> time and space. Start the map with {0: 1} so subarrays from index 0 are counted.', { done: rng(0, c.n - 1), note: ['count = ' + total], k: 'Turn "subarray sum" into "difference of prefixes".' });
  }, { nt: 'PREFIX + MAP' });

  H.tbl(D, '8.3', 'Collisions: build a hash table', 'Open addressing with linear probing and tombstones.', 3, 11, function (t) {
    var tab = [], keys = [15, 25, 35, 7];
    t.set(0, 0, 'slot'); t.row(0, rng(0, 9), 1); t.set(1, 0, 'key');
    t.step('10 slots, h(k) = k mod 10', 'Two ways to handle collisions: chain a list per slot, or probe for another slot.', { note: ['linear probing'] });
    keys.forEach(function (k) {
      var i = k % 10, probes = [i]; while (tab[i] != null) { i = (i + 1) % 10; probes.push(i); }
      tab[i] = k; t.set(1, i + 1, k);
      t.step('Insert ' + k, 'Home slot ' + (k % 10) + (probes.length > 1 ? ' is taken; probe forward to slot <b>' + i + '</b>.' : ' is free.'), { cur: [[1, i + 1]], used: probes.slice(0, -1).map(function (p) { return [1, p + 1]; }), note: ['probes: ' + probes.length] });
    });
    t.set(1, 7, '✝');
    t.step('Delete 25: leave a tombstone', 'Emptying the slot would cut the probe chain and hide 35 and 7. Mark it deleted instead.', { cur: [[1, 7]], note: ['✝ = deleted'] });
    t.step('Search 35', 'Probe 5, 6 (tombstone: keep going), 7: found. Stop only at a truly empty slot.', { used: [[1, 6], [1, 7]], cur: [[1, 8]] });
    t.step('Load factor and resize', 'Load = items / slots. Probe chains explode near 1, so resize (usually double) around 0.7 and re-insert everything. That is amortised O(1).', { note: ['resize at ~0.7'], k: 'Chaining is simpler; probing is cache friendlier.' });
  }, { nt: 'HASH TABLE' });

  H.tbl(D, '8.4', 'Cuckoo hashing', 'Two tables, two hash functions. A newcomer evicts the occupant, which moves to its other home.', 3, 8, function (t) {
    var T1 = [], T2 = [];
    function h1(k) { return k % 7; } function h2(k) { return Math.floor(k / 7) % 7; }
    t.set(0, 0, 'slot'); t.row(0, rng(0, 6), 1); t.set(1, 0, 'T1'); t.set(2, 0, 'T2');
    function draw() { for (var i = 0; i < 7; i++) { t.set(1, i + 1, T1[i] == null ? '' : T1[i]); t.set(2, i + 1, T2[i] == null ? '' : T2[i]); } }
    draw(); t.step('Each key has two possible homes', 'h1(k) = k mod 7, h2(k) = (k div 7) mod 7. Lookup checks at most <b>two</b> slots.', { note: ['O(1) worst-case lookup'] });
    [10, 17, 24].forEach(function (k) {
      var x = k, moves = ['insert ' + k], side = 0, cur = [];
      for (var n = 0; n < 6; n++) {
        var tb = side ? T2 : T1, i = side ? h2(x) : h1(x), old = tb[i]; tb[i] = x; cur.push([side + 1, i + 1]);
        if (old == null) break; moves.push(x + ' evicts ' + old); x = old; side = 1 - side;
      }
      draw(); t.step('Insert ' + k, moves.length > 1 ? 'The slot is taken: ' + moves.slice(1).join(', then ') + '. The evicted key moves to its other table.' : 'Its first home is free.', { cur: cur, note: moves });
    });
    t.step('Lookup 10', 'Check T1[3] (holds 24) then T2[1] (holds 10): done. If evictions loop, rehash with new functions.', { cur: [[2, 2]], used: [[1, 4]], note: ['2 probes max'] });
    t.step('Robin Hood hashing', 'Another probing trick: an inserting key that is farther from home than the resident <b>takes its slot</b> ("rob the rich"). This evens out probe lengths and lets failed lookups stop early.', { note: ['low variance'], k: 'Both bound the cost of the unlucky lookups.' });
  }, { nt: 'CUCKOO' });

  H.graph(D, '8.5', 'Consistent hashing with virtual nodes', 'Servers and keys sit on a ring; a key belongs to the next server clockwise.', (function () { var o = {}, ids = ['A', 'k1', 'B', 'k2', 'C', 'k3', 'A2', 'k4']; ids.forEach(function (id, i) { var a = -Math.PI / 2 + i * Math.PI / 4; o[id] = [3 * Math.cos(a), 2.3 * Math.sin(a)]; }); return o; })(), [], function (s) {
    var ring = [['A', 'k1'], ['k1', 'B'], ['B', 'k2'], ['k2', 'C'], ['C', 'k3'], ['k3', 'k4'], ['k4', 'A']];
    s('A hash ring', 'Hash both servers and keys onto a circle. Walk clockwise from a key to find its server.', { edges: ring, cur: ['A', 'B', 'C'], hide: ['A2'], note: ['k1→B k2→C k3→A k4→A'] });
    s('Key k1', 'Next server clockwise is <b>B</b>.', { edges: ring, cur: ['k1'], q: ['B'], hide: ['A2'], note: ['k1 → B'] });
    s('Server C fails', 'Only C\'s keys (k2) move, to the next server A. Everything else stays. With hash mod N, almost every key would move.', { edges: ring, hide: ['C', 'A2'], cur: ['k2'], q: ['A'], note: ['only k2 moved'] });
    s('But the load is uneven', 'A now holds k2, k3 and k4 while B holds only k1.', { edges: ring, hide: ['C', 'A2'], alt: ['k2', 'k3', 'k4'], note: ['A: 3 keys, B: 1'] });
    s('Virtual nodes', 'Place each server at many points (B#1, B#2…). Here A gets a second point, taking k3 and splitting the load more evenly.', { edges: ring, hide: ['C'], cur: ['A2'], q: ['k3'], note: ['many points per server'] });
    s('Why it matters', 'Adding or removing a server moves only about <b>K/N</b> keys. Used by Cassandra, DynamoDB-style stores, CDNs and load balancers. Lookups are a binary search over the sorted points.', { edges: ring, hide: ['C'], vis: ['A', 'B', 'A2'], note: ['~K/N keys move'], k: 'Ring + virtual nodes = cheap, balanced resizing.' });
  }, { text: { A: 'A', B: 'B', C: 'C', A2: 'A#2', k1: 'k1', k2: 'k2', k3: 'k3', k4: 'k4' }, nt: 'HASH RING' });

  H.tbl(D, '8.6', 'Bloom filter', 'A bit array that answers "definitely not" or "maybe".', 3, 13, function (t) {
    var bits = [], i; for (i = 0; i < 12; i++) bits.push(0);
    function hs(w) { var s = w.split('').reduce(function (a, c) { return a * 31 + c.charCodeAt(0); }, 7); return [s % 12, Math.floor(s / 12) % 12, Math.floor(s / 144) % 12]; }
    t.set(0, 0, 'i'); t.row(0, rng(0, 11), 1); t.set(1, 0, 'bit'); t.row(1, bits, 1);
    t.step('12 bits, 3 hash functions', 'Nothing is stored except bits.', { note: ['all zero'] });
    ['cat', 'dog'].forEach(function (w) { hs(w).forEach(function (p) { bits[p] = 1; t.set(1, p + 1, 1); }); t.step('Add "' + w + '"', 'Set the bits at positions ' + hs(w).join(', ') + '.', { cur: hs(w).map(function (p) { return [1, p + 1]; }) }); });
    var words = ['ant', 'bee', 'cow', 'elk', 'fox', 'hen', 'owl', 'pig', 'rat', 'yak', 'ape', 'bat', 'eel', 'emu', 'gnu', 'koi', 'ram', 'ewe', 'sun'], no = null, fp = null;
    words.forEach(function (w) { var all = hs(w).every(function (p) { return bits[p]; }); if (!all && !no) no = w; if (all && !fp) fp = w; });
    if (no) t.step('Query "' + no + '": definitely not', 'At least one of its bits (' + hs(no).join(', ') + ') is 0, so it was never added.', { cur: hs(no).map(function (p) { return [1, p + 1]; }), note: ['no false negatives'] });
    t.step('Query "dog": maybe', 'All three bits are set.', { cur: hs('dog').map(function (p) { return [1, p + 1]; }), note: ['probably present'] });
    if (fp) t.step('Query "' + fp + '": false positive', 'It was never added, yet its bits (' + hs(fp).join(', ') + ') were set by other words.', { cur: hs(fp).map(function (p) { return [1, p + 1]; }), note: ['false positive!'] });
    t.step('Sizing', 'False-positive rate ≈ (1 − e^(−kn/m))^k. No deletion in the basic form (use a counting Bloom filter). Used to skip disk reads in LSM trees and to screen URLs.', { note: ['tiny memory'], k: 'Cheap "definitely not" in front of expensive lookups.' });
  }, { nt: 'BLOOM' });

  H.tbl(D, '8.7', 'Count-Min sketch', 'Estimate frequencies with a few small rows of counters.', 4, 9, function (t) {
    var R = [[], [], []], i, j; for (i = 0; i < 3; i++) for (j = 0; j < 8; j++) R[i].push(0);
    var hf = [function (c) { return c % 8; }, function (c) { return (c * 3 + 1) % 8; }, function (c) { return (c * 5 + 2) % 8; }];
    t.set(0, 0, 'col'); t.row(0, rng(0, 7), 1); for (i = 0; i < 3; i++) { t.set(i + 1, 0, 'h' + (i + 1)); t.row(i + 1, R[i], 1); }
    t.step('3 rows × 8 counters', 'Each row has its own hash function. Memory is fixed however many distinct items arrive.', { note: ['fixed memory'] });
    'abacaiaba'.split('').forEach(function (ch) {
      var code = ch.charCodeAt(0), cur = [];
      for (var r = 0; r < 3; r++) { var c = hf[r](code); R[r][c]++; t.set(r + 1, c + 1, R[r][c]); cur.push([r + 1, c + 1]); }
      t.step('See "' + ch + '"', 'Increment one counter in every row.', { cur: cur });
    });
    var q = 'a'.charCodeAt(0), vals = [0, 1, 2].map(function (r) { return R[r][hf[r](q)]; });
    t.step('Estimate count of "a"', 'Read its three counters: ' + vals.join(', ') + '. Take the <b>minimum = ' + Math.min.apply(null, vals) + '</b>. Collisions can only add, so it never under-counts.', { cur: [0, 1, 2].map(function (r) { return [r + 1, hf[r](q) + 1]; }), note: ['true count of a: 5'] });
    t.step('Uses', 'Heavy-hitter detection, rate limiting and network telemetry, where exact maps would be too big. Wider rows reduce error; more rows reduce the chance of a bad estimate.', { note: ['over-estimates only'], k: 'Min over rows limits collision noise.' });
  }, { nt: 'COUNT-MIN' });

  H.tbl(D, '8.8', 'HyperLogLog: count distinct items', 'Rare patterns in hashes (long runs of leading zeros) hint at how many items were seen.', 4, 5, function (t) {
    var items = [['ann', '00', '0101', 2], ['bob', '01', '1100', 1], ['cat', '10', '0001', 4], ['ann', '00', '0101', 2], ['dan', '11', '0010', 3], ['eve', '01', '0100', 2]], reg = [0, 0, 0, 0];
    t.set(0, 0, 'reg'); t.row(0, ['00', '01', '10', '11'], 1); t.set(1, 0, 'max'); t.row(1, reg, 1); t.set(2, 0, 'item'); t.set(3, 0, 'bits');
    t.step('Split the hash', 'The first 2 bits choose a register; in the rest, record the position of the first 1.', { note: ['4 registers'] });
    items.forEach(function (x) {
      var r = parseInt(x[1], 2), old = reg[r]; reg[r] = Math.max(reg[r], x[3]); t.set(1, r + 1, reg[r]); t.set(2, 1, x[0]); t.set(3, 1, x[2]);
      t.step('Add "' + x[0] + '"', 'Register ' + x[1] + ': first 1 at position ' + x[3] + (x[3] > old ? ', a new maximum.' : ', no change.') + (x[0] === 'ann' && old ? ' A <b>duplicate never changes anything</b>.' : ''), { cur: [[1, r + 1]], used: [[2, 1], [3, 1]] });
    });
    t.step('Estimate', 'Combine the registers with a harmonic mean times a constant. Real HLL uses about 16k registers: ~<b>1% error in 12 KB</b> for billions of items. Sketches can be merged by taking the max.', { cur: cells(1, 1, 4), note: ['Redis PFCOUNT'], k: 'Store only the rarest pattern seen per bucket.' });
  }, { nt: 'HYPERLOGLOG' });

  H.tbl(D, '8.9', 'Misra-Gries heavy hitters', 'With k−1 counters, find every item that occurs more than n/k times.', 4, 10, function (t) {
    var st = ['a', 'b', 'a', 'c', 'a', 'd', 'a', 'b', 'a'], cnt = [];
    t.set(0, 0, 'in'); t.row(0, st, 1); t.set(1, 0, 'key'); t.set(2, 0, 'cnt');
    function draw() { for (var i = 0; i < 2; i++) { t.set(1, i + 1, cnt[i] ? cnt[i][0] : ''); t.set(2, i + 1, cnt[i] ? cnt[i][1] : ''); } }
    draw(); t.step('k = 3: two counters', 'We want items appearing more than n/3 times in a stream of unknown length.', { note: ['memory: 2 counters'] });
    st.forEach(function (x, i) {
      var hit = cnt.filter(function (c) { return c[0] === x; })[0], msg;
      if (hit) { hit[1]++; msg = 'Already tracked: increment.'; }
      else if (cnt.length < 2) { cnt.push([x, 1]); msg = 'A free counter: start at 1.'; }
      else { cnt.forEach(function (c) { c[1]--; }); cnt = cnt.filter(function (c) { return c[1] > 0; }); msg = 'No room: <b>decrement every counter</b> and drop zeros.'; }
      draw(); t.step('Read ' + x, msg, { cur: [[0, i + 1]], used: cnt.map(function (_, j) { return [1, j + 1]; }), note: cnt.map(function (c) { return c[0] + ': ' + c[1]; }) });
    });
    t.step('Candidates', '"a" survives (5 of 9). Survivors are only candidates: a second pass confirms real counts. A min-heap over a map (or over a Count-Min sketch) gives top-K.', { note: ['verify in pass 2'], k: 'Frequent items cannot all be cancelled out.' });
  }, { nt: 'MISRA-GRIES' });

  H.map(D, '8.10', 'Hashing at a glance', 'Pick the structure by the question you must answer.', 'hub', [
    ['disc:hash', 'The core idea', 'Turn a key into an index or a fingerprint.'],
    ['Map / Set', 'Exact lookup', 'O(1) average membership, counting, pairing (two-sum).', 'exact'],
    ['Bloom filter', 'Membership, approximate', '"Definitely not" or "maybe", tiny memory.', 'present?'],
    ['Count-Min', 'How often?', 'Frequency estimates that only over-count.', 'frequency'],
    ['HyperLogLog', 'How many distinct?', 'About 1% error in a few KB.', 'cardinality'],
    ['cloud:Consistent hashing', 'Which server?', 'Keys move little when servers change.', 'placement']
  ], 'Exact structures cost memory; sketches trade accuracy for space.');
})();
