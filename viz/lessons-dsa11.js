/* DSA LAB batch: bits, maths, geometry, games, randomness, systems */
(function () {
  var V = window.ARCVIZ; if (!V || !V.h) return;
  var H = V.h, D = 'dsalab';
  function rng(a, b) { var r = []; for (var i = a; i <= b; i++) r.push(i); return r; }
  function cells(r, c0, c1) { var o = []; for (var i = c0; i <= c1; i++) o.push([r, i]); return o; }
  function col(c, r0, r1) { var o = []; for (var i = r0; i <= r1; i++) o.push([i, c]); return o; }
  function bin(x, w) { return ('0'.repeat(w) + (x >>> 0).toString(2)).slice(-w); }
  function seeded(seed) { var s = seed >>> 0; return function () { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
  function pw(b, e, m) { var r = 1; b %= m; while (e > 0) { if (e & 1) r = r * b % m; b = b * b % m; e >>= 1; } return r; }

  /* ---------- bits ---------- */
  H.tbl(D, '19.1', 'Check, set, clear and toggle a bit', 'x = 42. Bit 0 is on the right.', 6, 9, function (t) {
    var x = 42;
    t.row(0, ['op'].concat(rng(0, 7).map(function (i) { return 7 - i; })));
    function put(r, label, v) { t.set(r, 0, label); t.row(r, bin(v, 8).split(''), 1); }
    put(1, 'x', x); t.step('x = 42 = 00101010', 'A mask with one bit set, <code>1 &lt;&lt; i</code>, targets position i.', { note: ['42 in binary'] });
    put(2, 'check 3', x & 8); t.step('Check: x & (1<<3)', 'Non-zero (' + (x & 8) + ') means bit 3 is set.', { cur: [[1, 5], [2, 5]], note: ['is it set?'] });
    put(3, 'set 0', x | 1); t.step('Set: x | (1<<0)', 'OR turns the bit on: ' + (x | 1) + '.', { cur: [[3, 8]], note: ['OR sets'] });
    put(4, 'clear 1', x & ~2); t.step('Clear: x & ~(1<<1)', 'AND with the inverted mask turns it off: ' + (x & ~2) + '.', { cur: [[4, 7]], note: ['AND NOT clears'] });
    put(5, 'flip 5', x ^ 32); t.step('Toggle: x ^ (1<<5)', 'XOR flips the bit: ' + (x ^ 32) + '.', { cur: [[5, 3]], note: ['XOR flips'], k: 'OR sets, AND-NOT clears, XOR toggles.' });
  }, { nt: 'BIT OPS' });

  H.tbl(D, '19.2', 'Counting set bits', 'Reuse the answer for a smaller number.', 4, 9, function (t) {
    var bits = [0];
    t.row(0, ['i'].concat(rng(0, 7))); t.set(1, 0, 'binary'); t.set(2, 0, 'i>>1'); t.set(3, 0, 'ones');
    for (var i = 0; i < 8; i++) t.set(1, i + 1, bin(i, 3));
    t.set(3, 1, 0); t.step('Count the 1s for 0..7', 'Checking every bit of every number costs O(n·32).', { note: ['base: ones[0] = 0'] });
    for (var n = 1; n < 8; n++) {
      bits[n] = bits[n >> 1] + (n & 1); t.set(2, n + 1, n >> 1); t.set(3, n + 1, bits[n]);
      t.step('ones[' + n + '] = ' + bits[n], 'Dropping the last bit gives ' + (n >> 1) + ' (' + bits[n >> 1] + ' ones), then add the last bit ' + (n & 1) + '.', { cur: [[3, n + 1]], used: [[3, (n >> 1) + 1]], note: ['ones[i>>1] + (i&1)'] });
    }
    t.step('O(n) for all of them', 'For one number use Kernighan, a byte lookup table, or the CPU instruction (POPCNT).', { cur: cells(3, 1, 8), note: ['DP on bits'], k: 'A number shares all but its last bit with half of it.' });
  }, { nt: 'POPCOUNT' });

  H.tbl(D, '19.3', "Kernighan's trick: x & (x − 1)", 'Each step removes exactly the lowest set bit.', 4, 9, function (t) {
    var x = 88, n = 0;
    t.row(0, ['x'].concat(rng(0, 7).map(function (i) { return 7 - i; })));
    function put(r, label, v) { t.set(r, 0, label); t.row(r, bin(v, 8).split(''), 1); }
    put(1, x, x); t.step('x = 88 = 01011000', 'Subtracting 1 flips the lowest 1 and every 0 below it.', { note: ['count = 0'] });
    var r = 2;
    while (x && r < 4) { x = x & (x - 1); n++; put(r, x, x); t.step('x &= x − 1 → ' + x, 'The lowest set bit disappeared.', { cur: cells(r, 1, 8), note: ['count = ' + n] }); r++; }
    n++; t.step('One more step gives 0', 'The loop runs once per set bit: <b>3</b> iterations, not 8.', { note: ['count = ' + n] });
    t.step('Isolate the lowest bit', '<code>x & -x</code> keeps only it (88 → 8). Fenwick trees move with this trick.', { used: [[1, 5]], note: ['88 & -88 = ' + (88 & -88)], k: 'x & (x−1) clears, x & −x isolates.' });
  }, { nt: 'LOWEST BIT' });

  H.arr(D, '19.4', 'XOR tricks: find the single number', 'a ^ a = 0 and a ^ 0 = a, in any order.', [4, 1, 2, 1, 2], function (c, s) {
    var x = 0;
    s('Every value appears twice, except one', 'XOR them all; the pairs cancel.', { note: ['xor = 0'] });
    for (var i = 0; i < c.n; i++) { x ^= c.a[i].v; s('XOR in ' + c.a[i].v, 'Running value: ' + bin(x, 3) + ' = ' + x + '.', { hi: [i], done: rng(0, i - 1), note: ['xor = ' + x + ' (' + bin(x, 3) + ')'] }); }
    s('The single number is ' + x, '<b>O(n)</b> time, O(1) space. <b>Missing number</b>: XOR all indices and values.', { found: [0], note: ['answer ' + x] });
    s('Two singles', 'XOR gives a^b. Any set bit of it (<code>x & -x</code>) separates a from b into two groups; XOR each group. In [1,2,1,3,2,5] that finds 3 and 5.', { found: [0], note: ['split by one differing bit'], k: 'Cancel what appears in pairs.' });
  }, { nt: 'XOR' });

  H.tbl(D, '19.5', 'Is it a power of two?', 'A power of two has exactly one bit set.', 6, 4, function (t) {
    t.row(0, ['n', 'bits', 'n−1', 'n&(n−1)']);
    [16, 18, 1, 6, 0].forEach(function (n, i) {
      var a = n & (n - 1);
      t.row(i + 1, [n, bin(n, 5), n ? bin(n - 1, 5) : '−1', n ? bin(a, 5) : '0']);
      var yes = n > 0 && a === 0;
      t.step(n + (yes ? ' is a power of two' : ' is not'), n === 0 ? '0 also gives 0, so you must require <b>n > 0</b>.' : yes ? 'Removing its only bit leaves 0.' : 'Another bit remains: ' + a + '.', { cur: cells(i + 1, 0, 3), note: ['n > 0 && (n & (n−1)) == 0'] });
    });
    t.step('Related', 'Next power of two: smear the highest bit right and add 1. Power of four: also require the bit on an even position (<code>n & 0x55555555</code>).', { note: ['one-line checks'], k: 'Always handle zero and negatives.' });
  }, { nt: 'POWER OF 2' });

  H.tbl(D, '19.6', 'Gray code: neighbours differ by one bit', 'g = i ^ (i >> 1).', 4, 9, function (t) {
    t.row(0, ['i'].concat(rng(0, 7))); t.set(1, 0, 'binary'); t.set(2, 0, 'i>>1'); t.set(3, 0, 'gray');
    for (var i = 0; i < 8; i++) { t.set(1, i + 1, bin(i, 3)); t.set(2, i + 1, bin(i >> 1, 3)); }
    t.step('Ordinary binary', '3 → 4 flips three bits at once (011 → 100), which causes glitches in hardware sensors.', { cur: [[1, 4], [1, 5]] });
    var prev = 0;
    for (var n = 0; n < 8; n++) {
      var g = n ^ (n >> 1); t.set(3, n + 1, bin(g, 3));
      t.step('gray(' + n + ') = ' + bin(g, 3), n ? 'Differs from the previous code in exactly one bit.' : 'Start at 000.', { cur: [[3, n + 1]], used: [[1, n + 1], [2, n + 1]].concat(n ? [[3, n]] : []), note: ['i ^ (i >> 1)'] });
      prev = g;
    }
    t.step('Decode and uses', 'Undo by XOR-ing all right shifts. Used in rotary encoders, Karnaugh maps and "visit every subset changing one element".', { cur: cells(3, 1, 8), note: ['Hamiltonian path on a cube'], k: 'One XOR converts binary to Gray.' });
  }, { nt: 'GRAY CODE' });

  H.tbl(D, '19.7', 'Enumerate subsets with bitmasks', 'Walk all submasks of 1011.', 3, 9, function (t) {
    var mask = 11, s = mask, i = 1, list = [];
    t.row(0, ['#'].concat(rng(1, 8))); t.set(1, 0, 'sub'); t.set(2, 0, 'items');
    t.step('All subsets of n items', 'Loop <code>m</code> from 0 to 2ⁿ−1; bit j says whether item j is in.', { note: ['O(n·2ⁿ)'] });
    while (true) {
      var names = 'ABCD'.split('').filter(function (_, j) { return s >> j & 1; }).join('') || '∅';
      t.set(1, i, bin(s, 4)); t.set(2, i, names); list.push(bin(s, 4));
      t.step('Submask ' + bin(s, 4), i === 1 ? 'Start with the mask itself.' : 'Subtract 1, then AND with the mask to remove bits that are not allowed.', { cur: [[1, i], [2, i]], note: ['s = (s − 1) & mask'] });
      if (s === 0) break; s = (s - 1) & mask; i++;
    }
    t.step('2³ = 8 submasks', 'Looping submasks of every mask costs <b>O(3ⁿ)</b> in total.', { cur: cells(1, 1, 8), note: ['only the bits of mask'], k: '(s − 1) & mask jumps straight to the next submask.' });
  }, { nt: 'SUBMASKS' });

  H.tbl(D, '19.8', "Gosper's hack: next number with the same bit count", 'All ways to choose 3 of 5.', 2, 10, function (t) {
    var x = 7, n = 0;
    for (var i = 0; i < 10; i++) { t.set(0, i, ''); t.set(1, i, ''); }
    t.set(0, 0, bin(x, 5)); t.set(1, 0, x);
    t.step('Start: 00111', 'The smallest mask with three 1s.', { cur: [[0, 0]] });
    while (n < 9) {
      var c = x & -x, r = x + c; x = (((r ^ x) >>> 2) / c) | r; n++;
      t.set(0, n, bin(x, 5)); t.set(1, n, x);
      t.step('Next: ' + bin(x, 5), 'Move the lowest block of 1s up: add its lowest bit (c = ' + c + '), then push the rest down to the right end.', { cur: [[0, n], [1, n]], used: [[0, n - 1]], note: ['numbers increase'] });
    }
    t.step('C(5,3) = 10 masks', 'Increasing order with no waste: ideal for subsets of fixed size k.', { cur: cells(0, 0, 9), note: ['10 masks'], k: 'Constant time per mask.' });
  }, { nt: 'GOSPER' });

  H.map(D, '19.9', 'Bit tricks in JavaScript: the traps', 'Numbers are doubles; bit operators see 32 bits.', 'chain', [
    ['box:32-bit', 'Bit operators use signed 32 bits', '<code>(2**32 + 5) | 0</code> is <b>5</b>: higher bits are silently dropped.', ''],
    ['chip:Sign bit', 'Bit 31 means negative', '<code>1 << 31</code> is <b>−2147483648</b>. Use <code>x >>> 0</code> to read it as unsigned.', '1<<31'],
    ['disc:Shifts', 'Shift counts wrap at 32', '<code>1 << 32</code> is <b>1</b>, not 4294967296. Use <code>2 ** 32</code>.', 'count % 32'],
    ['lock:53 bits', 'Exact integers stop at 2⁵³', 'Above <code>Number.MAX_SAFE_INTEGER</code> additions lose precision.', 'bigger'],
    ['server:BigInt', 'Use BigInt for wide masks', '<code>1n << 100n</code> is exact, but BigInt cannot be mixed with Number and is slower.', 'fix']
  ], 'For masks over 31 bits, use BigInt or two numbers.');

  /* ---------- maths ---------- */
  H.tbl(D, '20.1', 'Euclidean algorithm: GCD and LCM', 'gcd(a, b) = gcd(b, a mod b).', 4, 4, function (t) {
    var a = 1071, b = 462, r = 1;
    t.row(0, ['a', 'b', 'quotient', 'remainder']);
    t.step('gcd(1071, 462)', 'Trying every divisor is slow. Replace the larger number by the remainder.', { note: ['until b = 0'] });
    while (b) { var q = Math.floor(a / b), m = a % b; t.row(r, [a, b, q, m]); t.step(a + ' = ' + q + '·' + b + ' + ' + m, 'Any common divisor of a and b also divides the remainder.', { cur: cells(r, 0, 3), note: ['next: (' + b + ', ' + m + ')'] }); a = b; b = m; r++; }
    t.step('GCD = ' + a, 'LCM = 1071 / ' + a + ' · 462 = <b>' + (1071 / a * 462) + '</b> (divide first to avoid overflow).', { cur: [[r - 1, 1]], note: ['gcd = ' + a, 'O(log min(a,b))'], k: 'The remainder at least halves every two steps.' });
  }, { nt: 'EUCLID' });

  H.tbl(D, '20.3', 'Fast exponentiation with a modulus', 'Compute 3¹³ mod 7 by squaring.', 5, 4, function (t) {
    var b = 3, e = 13, m = 7, res = 1, r = 1;
    t.row(0, ['base', 'bit', 'exp left', 'result']);
    t.step('13 = 1101₂', '3¹³ = 3⁸ · 3⁴ · 3¹. Square the base each step; multiply it in when the bit is 1.', { note: ['mod 7 every time'] });
    while (e > 0) { var bit = e & 1; if (bit) res = res * b % m; t.row(r, [b, bit, e, res]); t.step('Bit ' + bit + (bit ? ': multiply' : ': skip'), bit ? 'result = result · ' + b + ' mod 7 = <b>' + res + '</b>.' : 'Only square the base.', { cur: cells(r, 0, 3), note: ['result ' + res] }); b = b * b % m; e >>= 1; r++; }
    t.step('3¹³ mod 7 = ' + res, '<b>O(log e)</b> multiplications. Reduce at every step so numbers stay small; in JS use BigInt if m² exceeds 2⁵³.', { cur: [[r - 1, 3]], note: ['answer ' + res], k: 'Square and multiply.' });
  }, { nt: 'MOD POW' });

  H.tbl(D, '20.4', 'Extended Euclid and the modular inverse', 'Find x with 17·x ≡ 1 (mod 43).', 6, 3, function (t) {
    var r0 = 43, r1 = 17, t0 = 0, t1 = 1, row = 3;
    t.row(0, ['remainder', 'coef of 17', 'quotient']); t.row(1, [43, 0, '-']); t.row(2, [17, 1, '-']);
    t.step('Keep each remainder as a combination of 17', 'Invariant: remainder ≡ coef · 17 (mod 43).', { note: ['ax + by = gcd'] });
    while (r1 !== 1 && row < 6) { var q = Math.floor(r0 / r1), r2 = r0 - q * r1, t2 = t0 - q * t1; t.row(row, [r2, t2, q]); t.step(r0 + ' − ' + q + '·' + r1 + ' = ' + r2, 'Do the same to the coefficients: ' + t0 + ' − ' + q + '·' + t1 + ' = ' + t2 + '.', { cur: cells(row, 0, 2), note: ['coef ' + t2] }); r0 = r1; r1 = r2; t0 = t1; t1 = t2; row++; }
    var inv = ((t1 % 43) + 43) % 43;
    t.step('Inverse = ' + inv, 'Remainder 1 is reached: 17 · (' + t1 + ') ≡ 1. Make it positive: <b>' + inv + '</b>. Check: 17·' + inv + ' mod 43 = ' + (17 * inv % 43) + '.', { cur: [[row - 1, 1]], note: ['exists only if gcd = 1'], k: 'Division mod m means multiplying by the inverse.' });
  }, { nt: 'INVERSE' });

  H.tbl(D, '20.5', "Fermat's little theorem and Euler's totient", 'Powers of 3 modulo the prime 7.', 3, 7, function (t) {
    t.set(0, 0, 'k'); t.row(0, rng(1, 6), 1); t.set(1, 0, '3^k%7'); t.set(2, 0, '1..12');
    var v = 1;
    t.step('Watch the powers cycle', 'Multiply by 3 and reduce mod 7.', { note: ['p = 7'] });
    for (var k = 1; k <= 6; k++) { v = v * 3 % 7; t.set(1, k, v); t.step('3^' + k + ' ≡ ' + v, k === 6 ? '<b>a^(p−1) ≡ 1</b> for a prime p not dividing a.' : 'The value is ' + v + '.', { cur: [[1, k]], note: ['cycle'] }); }
    t.step('Inverse by Fermat', 'a⁻¹ ≡ a^(p−2) mod p, here 3⁵ = 5, and 3·5 = 15 ≡ 1.', { cur: [[1, 5]], note: ['3⁻¹ = 5'] });
    t.row(2, [1, 5, 7, 11], 1);
    t.step("Euler's totient", 'φ(12) = 4: only 1, 5, 7, 11 are coprime to 12, and a^φ(n) ≡ 1 (mod n) for gcd(a,n) = 1. φ(n) = n·∏(1 − 1/p).', { cur: cells(2, 1, 4), note: ['φ(12) = 4'], k: 'Exponents may be reduced mod φ(n).' });
  }, { nt: 'FERMAT' });

  H.tbl(D, '20.6', "nCr, Pascal's triangle and Catalan numbers", 'Each entry is the sum of the two above.', 7, 7, function (t) {
    var C = [];
    t.row(0, ['n \\ r', 0, 1, 2, 3, 4, 5]);
    for (var n = 0; n <= 5; n++) {
      C[n] = []; t.set(n + 1, 0, n);
      for (var r = 0; r <= n; r++) { C[n][r] = r === 0 || r === n ? 1 : C[n - 1][r - 1] + C[n - 1][r]; t.set(n + 1, r + 1, C[n][r]); }
      t.step('Row ' + n + ': ' + C[n].join(' '), n < 2 ? 'The edges are always 1.' : 'C(n,r) = C(n−1,r−1) + C(n−1,r): either take the n-th item or not.', { cur: cells(n + 1, 1, n + 1), used: n ? cells(n, 1, n) : [], note: ['O(n²) table'] });
    }
    t.step('nCr mod p', 'For big n: precompute factorials and inverse factorials, then n!·(r!)⁻¹·((n−r)!)⁻¹ mod p in O(1).', { cur: [[6, 3]], note: ['C(5,2) = 10'] });
    t.step('Catalan numbers', 'Cₙ = C(2n,n)/(n+1): 1, 1, 2, 5, 14. They count balanced brackets, BST shapes and lattice paths below the diagonal. C₂ = C(4,2)/3 = 2.', { cur: [[5, 3]], note: ['1 1 2 5 14'], k: 'Addition needs no division, factorials need inverses.' });
  }, { nt: 'BINOMIALS' });

  H.tbl(D, '20.7', 'Inclusion–exclusion', 'How many of 1..100 are divisible by 2, 3 or 5?', 8, 3, function (t) {
    var sets = [['2', 2, 1], ['3', 3, 1], ['5', 5, 1], ['2,3', 6, -1], ['2,5', 10, -1], ['3,5', 15, -1], ['2,3,5', 30, 1]], total = 0;
    t.row(0, ['sets', 'count', 'total']);
    sets.forEach(function (s, i) { var n = Math.floor(100 / s[1]); total += s[2] * n; t.row(i + 1, [s[0], (s[2] > 0 ? '+' : '−') + n, total]); t.step((s[2] > 0 ? 'Add ' : 'Subtract ') + 'multiples of ' + s[1] + ': ' + n, i < 3 ? 'Single sets first. Some numbers get counted twice.' : i < 6 ? 'Remove the pairwise overlaps.' : 'Add back the triple overlap, removed once too often.', { cur: cells(i + 1, 0, 2), note: ['total ' + total] }); });
    t.step(total + ' numbers', 'Signs alternate with set size: 2ᵏ − 1 terms. Its complement counts numbers with none of the properties.', { cur: [[7, 2]], note: ['answer ' + total] });
    t.step('Pigeonhole principle', 'n+1 items in n boxes force a box with two: among 13 people two share a birth month; some two prefix sums agree mod n.', { note: ['guarantees a repeat'], k: 'One counts overlaps, the other proves existence.' });
  }, { nt: 'COUNTING' });

  H.tbl(D, '20.8', 'Segmented sieve: primes in a window', 'Find primes in 30..49 using only the primes up to 7.', 4, 5, function (t) {
    var mark = {};
    for (var v = 30; v < 50; v++) t.set(Math.floor((v - 30) / 5), (v - 30) % 5, v);
    t.step('Only a window is in memory', 'Every composite ≤ 49 has a prime factor ≤ √49 = 7.', { note: ['base: 2 3 5 7'] });
    [2, 3, 5, 7].forEach(function (p) {
      var hit = [];
      for (var m = Math.ceil(30 / p) * p; m < 50; m += p) { mark[m] = 1; hit.push([Math.floor((m - 30) / 5), (m - 30) % 5]); }
      var dim = Object.keys(mark).map(function (k) { return [Math.floor((k - 30) / 5), (k - 30) % 5]; });
      t.step('Cross off multiples of ' + p, 'Start at the first multiple ≥ 30.', { dim: dim, cur: hit, note: ['segment 30..49'] });
    });
    var primes = []; for (var q = 30; q < 50; q++) if (!mark[q]) primes.push(q);
    t.step('Primes: ' + primes.join(', '), 'Memory is the segment size, not the upper limit, and each block fits the CPU cache.', { cur: primes.map(function (p) { return [Math.floor((p - 30) / 5), (p - 30) % 5]; }), note: [primes.join(' ')] });
    t.step('Linear sieve', 'Another variant crosses each composite exactly once, by its smallest prime: <b>O(n)</b>, and it records that smallest factor for fast factorisation.', { note: ['O(n)'], k: 'Small primes are enough to sieve any window.' });
  }, { nt: 'SEGMENTED' });

  H.tbl(D, '20.9', 'Chinese remainder theorem', 'x ≡ 2 (mod 3), x ≡ 3 (mod 5), x ≡ 2 (mod 7).', 4, 6, function (t) {
    t.row(0, ['mod 3', 2, 5, 8, 11, 14]); t.row(1, ['%5', 2, 0, 3, 1, 4]);
    t.step('Start with the first rule', 'Numbers that are 2 mod 3: 2, 5, 8, …', { cur: cells(0, 1, 5), note: ['step size 3'] });
    t.step('Add the second rule', 'The first of them that is 3 mod 5 is <b>8</b>.', { cur: [[0, 3], [1, 3]], used: cells(1, 1, 5), note: ['x ≡ 8 (mod 15)'] });
    t.row(2, ['mod 15', 8, 23, 38, 53, 68]); t.row(3, ['%7', 1, 2, 3, 4, 5]);
    t.step('Now step by 15', '8, 23, 38… keep both rules true.', { cur: cells(2, 1, 5), note: ['step size 15'] });
    t.step('x = 23', '23 mod 7 = 2. The solution is unique modulo 3·5·7 = 105.', { cur: [[2, 2], [3, 2]], note: ['x = 23 (mod 105)'] });
    t.step('Lucas theorem', 'For a prime p, C(n,r) mod p = product of C over base-p digits. C(10,3) mod 7: digits (1,3) and (0,3) give C(1,0)·C(3,3) = 1.', { note: ['120 mod 7 = 1'], k: 'Coprime moduli combine into one.' });
  }, { nt: 'CRT' });

  H.tbl(D, '20.10', "Miller–Rabin and Pollard's rho", 'Test whether n is prime, and find a factor if it is not.', 4, 4, function (t) {
    function mr(n, a) { var d = n - 1, s = 0; while (d % 2 === 0) { d /= 2; s++; } var x = pw(a, d, n), seq = [x]; if (x === 1 || x === n - 1) return { ok: true, seq: seq }; for (var i = 1; i < s; i++) { x = x * x % n; seq.push(x); if (x === n - 1) return { ok: true, seq: seq }; } return { ok: false, seq: seq }; }
    var A = mr(221, 174), B = mr(221, 137);
    t.row(0, ['base a', 'a^55', 'next', 'verdict']);
    t.step('Is 221 prime?', '221 − 1 = 2² · 55. For a prime, the sequence a^55, a^110 must start at 1 or hit −1.', { note: ['n = 221'] });
    t.row(1, [174, A.seq[0], A.seq[1] != null ? A.seq[1] : '-', A.ok ? 'maybe' : 'no']); t.step('Base 174: probably prime', 'It passes, but 174 is a <b>liar</b> for this n.', { cur: cells(1, 0, 3), note: ['one test can be fooled'] });
    t.row(2, [137, B.seq[0], B.seq[1] != null ? B.seq[1] : '-', B.ok ? 'maybe' : 'no']); t.step('Base 137: composite', 'It never reaches −1: <b>proof</b> that 221 is composite. Each random base errs with chance at most 1/4.', { cur: cells(2, 0, 3), note: ['k tests: error ≤ 4⁻ᵏ'] });
    function g(a, b) { while (b) { var r = a % b; a = b; b = r; } return a; }
    var n = 8051, x = 2, y = 2, d = 1, i = 0, f = function (v) { return (v * v + 1) % n; };
    while (d === 1 && i < 10) { x = f(x); y = f(f(y)); d = g(Math.abs(x - y), n); i++; }
    t.row(3, ['rho', 'x=' + x, 'y=' + y, d]); t.step("Pollard's rho on 8051", 'Iterate x → x² + 1, move y twice as fast and take gcd(|x−y|, n). After ' + i + ' rounds: factor <b>' + d + '</b>.', { cur: cells(3, 0, 3), note: ['8051 = ' + d + ' × ' + (n / d)] });
    t.step('Why it works', 'Modulo a hidden factor p the values repeat after about √p steps (birthday paradox), so it finds factors in about n^(1/4).', { note: ['n^(1/4) expected'], k: 'Testing primality is easy; factoring is hard.' });
  }, { nt: 'PRIMES' });

  H.tbl(D, '20.11', 'FFT: multiply polynomials through their values', '(1 + 2x)(3 + 4x) using the 4th roots of unity.', 4, 5, function (t) {
    t.row(0, ['x', '1', 'i', '−1', '−i']);
    t.step('Schoolbook is O(n²)', 'A polynomial of degree d is also fixed by its values at d+1 points.', { note: ['3 coefficients, 4 points'] });
    t.row(1, ['A(x)', '3', '1+2i', '−1', '1−2i']); t.step('Evaluate A = 1 + 2x', 'The FFT evaluates all roots together by splitting even and odd terms: O(n log n).', { cur: cells(1, 1, 4) });
    t.row(2, ['B(x)', '7', '3+4i', '−1', '3−4i']); t.step('Evaluate B = 3 + 4x', 'The same for the second polynomial.', { cur: cells(2, 1, 4) });
    t.row(3, ['C=A·B', '21', '−5+10i', '1', '−5−10i']); t.step('Multiply value by value', 'Only <b>n</b> multiplications.', { cur: cells(3, 1, 4), used: cells(1, 1, 4).concat(cells(2, 1, 4)) });
    t.step('Inverse transform: 3 + 10x + 8x²', 'Run the FFT with conjugate roots and divide by 4. Total <b>O(n log n)</b>.', { used: cells(3, 1, 4), note: ['C = [3, 10, 8, 0]'] });
    t.step('NTT', 'The same algorithm modulo a prime such as 998244353 uses integer roots of unity, so there is no rounding error. Used for big numbers and convolutions.', { note: ['exact arithmetic'], k: 'Change representation, multiply cheaply, change back.' });
  }, { nt: 'FFT' });

  H.tbl(D, '20.12', 'Gaussian elimination', 'Solve 2x+y−z=8, −3x−y+2z=−11, −2x+y+2z=−3.', 3, 4, function (t) {
    var M = [[2, 1, -1, 8], [-3, -1, 2, -11], [-2, 1, 2, -3]];
    function put() { M.forEach(function (r, i) { t.row(i, r.map(function (v) { return +v.toFixed(2); })); }); }
    function add(i, j, f) { M[i] = M[i].map(function (v, k) { return v + f * M[j][k]; }); put(); }
    put(); t.step('Augmented matrix', 'Columns x, y, z, right side.', { note: ['make it triangular'] });
    add(1, 0, 1.5); t.step('R2 = R2 + 1.5·R1', 'Removes x from row 2.', { cur: cells(1, 0, 3), used: cells(0, 0, 3) });
    add(2, 0, 1); t.step('R3 = R3 + R1', 'Removes x from row 3.', { cur: cells(2, 0, 3), used: cells(0, 0, 3) });
    add(2, 1, -4); t.step('R3 = R3 − 4·R2', 'Removes y from row 3: now triangular.', { cur: cells(2, 0, 3), used: cells(1, 0, 3) });
    var z = M[2][3] / M[2][2], y = (M[1][3] - M[1][2] * z) / M[1][1], x = (M[0][3] - M[0][1] * y - M[0][2] * z) / M[0][0];
    t.step('Back substitute: z = ' + z + ', y = ' + y + ', x = ' + x, 'Solve from the bottom row upward. <b>O(n³)</b>. Pick the largest pivot for numerical stability.', { cur: [[2, 2], [1, 1], [0, 0]], note: ['(' + x + ', ' + y + ', ' + z + ')'], k: 'A zero row means no unique solution.' });
  }, { nt: 'ELIMINATION' });

  H.flow(D, '20.13', 'RSA and Diffie–Hellman with tiny numbers', 'Real keys are thousands of bits; the steps are the same.', ['a|laptop|Alice|sky', 'b|laptop|Bob|sage', 'e|person|Eve (listens)|lilac'], [
    ['Bob makes an RSA key pair', 'p = 61, q = 53, n = 3233, φ = 3120. Public exponent e = 17, private d = ' + 2753 + ' (the inverse of 17 mod 3120).', [], ['b|d = 2753 (secret)|terra'], ['public: (3233, 17)']],
    ['Bob publishes (n, e)', 'Anyone, including Eve, may see it.', ['b>a|n=3233, e=17|gold', 'b>e|public key|gold'], [], ['public key']],
    ['Alice encrypts m = 65', 'c = 65^17 mod 3233 = <b>' + pw(65, 17, 3233) + '</b>.', ['a>b|c = ' + pw(65, 17, 3233) + '|terra'], ['a|m = 65|sage'], ['c = m^e mod n']],
    ['Bob decrypts', 'c^d mod n = <b>' + pw(pw(65, 17, 3233), 2753, 3233) + '</b>. Eve would need to factor n to find d.', [], ['b|m = 65|sage'], ['m = c^d mod n']],
    ['Diffie–Hellman: agree on a secret', 'Public p = 23, g = 5. Alice picks a = 6 and sends 5^6 mod 23 = ' + pw(5, 6, 23) + '.', ['a>b|A = ' + pw(5, 6, 23) + '|sky'], ['a|secret a = 6|terra'], ['p = 23, g = 5']],
    ['Bob answers', 'Bob picks b = 15 and sends 5^15 mod 23 = ' + pw(5, 15, 23) + '.', ['b>a|B = ' + pw(5, 15, 23) + '|sage'], ['b|secret b = 15|terra'], ['exchange in the open']],
    ['Both compute the same key', 'Alice: ' + pw(5, 15, 23) + '^6 mod 23 = ' + pw(pw(5, 15, 23), 6, 23) + '. Bob: ' + pw(5, 6, 23) + '^15 mod 23 = ' + pw(pw(5, 6, 23), 15, 23) + '. Eve would need a discrete logarithm.', [], ['a|key = 2|sage', 'b|key = 2|sage'], ['shared key, never sent'], 'Real systems add padding and authentication; never write your own crypto.']
  ], 'PUBLIC KEY');

  /* ---------- geometry ---------- */
  H.graph(D, '21.1', 'Orientation and segment intersection', 'The sign of a cross product says which side a point is on.', { A: [-2.4, 1.8], B: [2.4, -1.8], C: [-2.4, -1.8], Dp: [2.4, 1.8] }, [['A', 'B'], ['C', 'Dp']], function (s) {
    s('Points A(0,0), B(4,4), C(0,4), D(4,0)', 'Do segments AB and CD cross?', { note: ['cross = dx1·dy2 − dy1·dx2'] });
    s('Where is C relative to AB?', 'cross(B−A, C−A) = 4·4 − 4·0 = <b>+16</b>: counter-clockwise (left).', { cur: 'C', tree: [['A', 'B']], note: ['orient(A,B,C) = +'] });
    s('Where is D?', 'cross(B−A, D−A) = 4·0 − 4·4 = <b>−16</b>: clockwise (right).', { cur: 'Dp', tree: [['A', 'B']], note: ['orient(A,B,D) = −'] });
    s('C and D straddle AB', 'Opposite signs. Now test A and B against line CD.', { q: ['C', 'Dp'], tree: [['A', 'B']], note: ['different sides'] });
    s('A and B straddle CD too', 'Both tests pass, so the segments <b>intersect</b>.', { q: ['A', 'B'], tree: [['A', 'B'], ['C', 'Dp']], note: ['they cross'] });
    s('Special case', 'A zero cross product means collinear: then check that the point lies within the segment’s bounding box. Integers keep this exact.', { tree: [['A', 'B'], ['C', 'Dp']], note: ['handle 0 separately'], k: 'No division, no angles: only a sign.' });
  }, { text: { A: 'A', B: 'B', C: 'C', Dp: 'D' }, nt: 'ORIENTATION' });

  H.tbl(D, '21.2', 'Shoelace formula: polygon area', 'Add x₁·y₂ − x₂·y₁ around the polygon.', 6, 4, function (t) {
    var P = [[0, 0], [4, 0], [4, 3], [1, 5], [0, 2]], sum = 0;
    t.row(0, ['from', 'to', 'term', 'sum']);
    t.step('Five vertices in order', '(0,0) (4,0) (4,3) (1,5) (0,2).', { note: ['go around once'] });
    P.forEach(function (p, i) { var q = P[(i + 1) % P.length], v = p[0] * q[1] - q[0] * p[1]; sum += v; t.row(i + 1, [p.join(','), q.join(','), v, sum]); t.step('Edge ' + p.join(',') + ' → ' + q.join(','), p[0] + '·' + q[1] + ' − ' + q[0] + '·' + p[1] + ' = <b>' + v + '</b>.', { cur: cells(i + 1, 0, 3), note: ['sum = ' + sum] }); });
    t.step('Area = |' + sum + '| / 2 = ' + Math.abs(sum) / 2, 'The sign tells the direction: positive for counter-clockwise. <b>O(n)</b>. With integer points, Pick’s theorem links it to lattice points.', { cur: [[5, 3]], note: ['area ' + Math.abs(sum) / 2], k: 'Signed trapezoids cancel everything outside.' });
  }, { nt: 'SHOELACE' });

  (function () {
    var P = { a: [0, 0], b: [1, 2], c: [2, 1], d: [3, 3], e: [4, 0], f: [2, 4], g: [5, 2] };
    var N = {}; Object.keys(P).forEach(function (k) { N[k] = [(P[k][0] - 2.5) * 1.25, -(P[k][1] - 2) * 1.05]; });
    H.graph(D, '21.3', 'Convex hull: monotone chain', 'Sort by x, then build the lower and upper chains, popping right turns.', N, [], function (s) {
      var ids = Object.keys(P).sort(function (a, b) { return P[a][0] - P[b][0] || P[a][1] - P[b][1]; });
      function cross(o, a, b) { return (P[a][0] - P[o][0]) * (P[b][1] - P[o][1]) - (P[a][1] - P[o][1]) * (P[b][0] - P[o][0]); }
      function ed(h) { var o = []; for (var i = 0; i + 1 < h.length; i++) o.push([h[i], h[i + 1]]); return o; }
      s('Seven points', 'The hull is the tight rubber band around them.', { note: ['sorted: ' + ids.join(' ').toUpperCase()] });
      var chains = [];
      [ids, ids.slice().reverse()].forEach(function (order, side) {
        var h = [];
        order.forEach(function (p) {
          var popped = [];
          while (h.length >= 2 && cross(h[h.length - 2], h[h.length - 1], p) <= 0) popped.push(h.pop());
          h.push(p);
          s((side ? 'Upper' : 'Lower') + ': add ' + p.toUpperCase(), popped.length ? 'Pop ' + popped.join(', ').toUpperCase() + ': the path turned right (or went straight), so they are inside.' : 'A left turn: keep it.', { cur: p, alt: popped, edges: ed(h).concat(chains), tree: ed(h), note: [(side ? 'upper: ' : 'lower: ') + h.join(' ').toUpperCase()] });
        });
        chains = chains.concat(ed(h));
      });
      var on = {}; chains.forEach(function (e) { on[e[0]] = 1; on[e[1]] = 1; });
      s('Hull complete', 'Each point is pushed and popped at most once: <b>O(n log n)</b> for the sort. Graham scan sorts by angle instead; Jarvis march is O(n·h).', { vis: Object.keys(on), edges: chains, tree: chains, note: [Object.keys(on).length + ' hull points'], k: 'Only left turns survive.' });
    }, { text: { a: 'A', b: 'B', c: 'C', d: 'D', e: 'E', f: 'F', g: 'G' }, nt: 'HULL' });
  })();

  H.tbl(D, '21.4', 'Sweep line: area of overlapping rectangles', 'Move a vertical line; between events the covered height is constant.', 4, 4, function (t) {
    t.row(0, ['x slab', 'covers y', 'height', 'area']);
    var R = [[0, 4, 0, 3], [2, 6, 1, 5]], xs = [0, 2, 4, 6], total = 0;
    t.step('Rectangles [0,4]×[0,3] and [2,6]×[1,5]', 'Adding their areas counts the overlap twice.', { note: ['events at x = 0 2 4 6'] });
    for (var i = 0; i + 1 < xs.length; i++) {
      var act = R.filter(function (r) { return r[0] <= xs[i] && r[1] >= xs[i + 1]; }).map(function (r) { return [r[2], r[3]]; }).sort(function (a, b) { return a[0] - b[0]; }), len = 0, end = -1e9, txt = [];
      act.forEach(function (v) { var lo = Math.max(v[0], end); if (v[1] > lo) { len += v[1] - lo; end = v[1]; } txt.push(v[0] + '-' + v[1]); });
      var area = len * (xs[i + 1] - xs[i]); total += area;
      t.row(i + 1, [xs[i] + '..' + xs[i + 1], txt.join(' '), len, area]);
      t.step('Slab ' + xs[i] + ' to ' + xs[i + 1], 'Merge the active y-intervals: height ' + len + ', times width ' + (xs[i + 1] - xs[i]) + ' = <b>' + area + '</b>.', { cur: cells(i + 1, 0, 3), note: ['total ' + total] });
    }
    t.step('Union area = ' + total, '12 + 16 − 4 overlap. With a segment tree over y it runs in <b>O(n log n)</b>.', { cur: col(3, 1, 3), note: ['area ' + total] });
    t.step('The pattern', 'Sort events, keep an "active set" ordered structure, update the answer between events. Same idea: skyline, closest pair, segment intersections.', { note: ['events + active set'], k: 'Turn 2-D into a sequence of 1-D problems.' });
  }, { nt: 'SWEEP' });

  H.graph(D, '21.5', 'Point in polygon: cast a ray', 'Count how many edges a ray to the right crosses.', { a: [-3, 2.2], b: [3, 2.2], c: [3, -2.2], d: [0, .4], e: [-3, -2.2], P: [-2, .4], Q: [0, -1.3] }, [['a', 'b'], ['b', 'c'], ['c', 'd'], ['d', 'e'], ['e', 'a']], function (s) {
    var poly = [['a', 'b'], ['b', 'c'], ['c', 'd'], ['d', 'e'], ['e', 'a']];
    s('A polygon with a notch', 'Is P inside? Is Q?', { note: ['odd = inside'] });
    s('Ray from P: first crossing', 'Going right from P it meets edge C–D.', { cur: 'P', tree: [['c', 'd']], note: ['crossings: 1'] });
    s('And again', 'It passes through D’s notch edge D–E on the way, then the right side B–C.', { cur: 'P', tree: [['c', 'd'], ['d', 'e'], ['b', 'c']], note: ['crossings: 3'] });
    s('3 is odd: P is inside', 'Each crossing flips between inside and outside.', { vis: ['P'], tree: [['c', 'd'], ['d', 'e'], ['b', 'c']], note: ['P inside'] });
    s('Ray from Q crosses twice', 'It meets C–D and B–C.', { cur: 'Q', tree: [['c', 'd'], ['b', 'c']], note: ['crossings: 2'] });
    s('2 is even: Q is outside', 'Count an edge only if <code>(y1 &gt; py) != (y2 &gt; py)</code>, which handles rays through vertices. <b>O(n)</b>; for convex polygons binary search gives O(log n).', { alt: ['Q'], tree: [['c', 'd'], ['b', 'c']], note: ['Q outside'], k: 'Odd crossings mean inside.' });
  }, { text: { a: 'A', b: 'B', c: 'C', d: 'D', e: 'E', P: 'P', Q: 'Q' }, nt: 'RAY CAST' });

  (function () {
    var P = [[0, 1], [2, 0], [5, 1], [6, 3], [4, 5], [1, 4]], names = ['a', 'b', 'c', 'd', 'e', 'f'], N = {}, E = [], txt = {};
    P.forEach(function (p, i) { N[names[i]] = [(p[0] - 3) * 1.1, -(p[1] - 2.5) * .85]; E.push([names[i], names[(i + 1) % 6]]); txt[names[i]] = names[i].toUpperCase(); });
    H.graph(D, '21.6', 'Rotating calipers: farthest pair', 'As the edge turns around a convex polygon, the opposite point only moves forward.', N, E, function (s) {
      function area(a, b, c) { return Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])); }
      function d2(a, b) { return (a[0] - b[0]) * (a[0] - b[0]) + (a[1] - b[1]) * (a[1] - b[1]); }
      var n = 6, j = 1, best = 0, pair = [0, 0];
      s('Diameter of a convex polygon', 'All pairs cost O(n²). Keep a pointer to the point farthest from the current edge.', { note: ['hull first'] });
      for (var i = 0; i < n; i++) {
        var k = (i + 1) % n;
        while (area(P[i], P[k], P[(j + 1) % n]) > area(P[i], P[k], P[j])) j = (j + 1) % n;
        [i, k].forEach(function (q) { if (d2(P[q], P[j]) > best) { best = d2(P[q], P[j]); pair = [q, j]; } });
        s('Edge ' + names[i].toUpperCase() + names[k].toUpperCase() + ' → point ' + names[j].toUpperCase(), 'Advance the pointer while the triangle area grows, then check both edge ends against it.', { cur: names[j], q: [names[i], names[k]], tree: [[names[i], names[k]]], note: ['best² = ' + best, 'pair ' + (names[pair[0]] + names[pair[1]]).toUpperCase()] });
      }
      s('Diameter ' + Math.sqrt(best).toFixed(2), 'The pointer goes round once: <b>O(n)</b>. The same calipers give the minimum width and the smallest enclosing rectangle.', { cur: [names[pair[0]], names[pair[1]]], note: [(names[pair[0]] + ' – ' + names[pair[1]]).toUpperCase()], k: 'Two pointers, moving around a circle.' });
    }, { text: txt, nt: 'CALIPERS' });
  })();

  H.map(D, '21.7', 'Geometry toolkit', 'Most problems reduce to a few primitives.', 'hub', [
    ['disc:geometry', 'Start', 'Keep integers as long as you can; compare squared distances.'],
    ['Cross product', 'Turn direction', 'Sidedness, intersection, area.', 'sign'],
    ['Shoelace', 'Area', 'Signed area of any simple polygon.', 'area'],
    ['Convex hull', 'Outer boundary', 'Monotone chain O(n log n).', 'wrap'],
    ['Sweep line', 'Overlaps', 'Events plus an active set.', 'events'],
    ['Ray casting', 'Containment', 'Odd crossings mean inside.', 'inside?'],
    ['Calipers', 'Extremes', 'Diameter and width of a hull.', 'far pairs']
  ], 'Use an epsilon only when floats are unavoidable.');

  /* ---------- games ---------- */
  H.tbl(D, '22.1', 'Minimax DP: the stone game', 'Take a pile from either end. dp = best score difference for the player to move.', 5, 5, function (t) {
    var a = [3, 9, 1, 2], dp = [], i;
    t.row(0, ['i \\ j'].concat(a)); for (i = 0; i < 4; i++) { t.set(i + 1, 0, a[i]); dp[i] = []; dp[i][i] = a[i]; t.set(i + 1, i + 1, a[i]); }
    t.step('Both play perfectly', 'With one pile left, you just take it.', { cur: [[1, 1], [2, 2], [3, 3], [4, 4]], note: ['piles 3 9 1 2'] });
    for (var len = 2; len <= 4; len++) for (i = 0; i + len - 1 < 4; i++) {
      var j = i + len - 1, L = a[i] - dp[i + 1][j], R = a[j] - dp[i][j - 1]; dp[i][j] = Math.max(L, R); t.set(i + 1, j + 1, dp[i][j]);
      t.step('Piles ' + a.slice(i, j + 1).join(',') + ' → ' + dp[i][j], 'Take left: ' + a[i] + ' − ' + dp[i + 1][j] + ' = ' + L + '. Take right: ' + a[j] + ' − ' + dp[i][j - 1] + ' = ' + R + '. Subtract because the opponent then moves.', { cur: [[i + 1, j + 1]], used: [[i + 2, j + 1], [i + 1, j]], note: ['max(' + L + ', ' + R + ')'] });
    }
    t.step('First player wins by ' + dp[0][3], 'A positive difference means a win. <b>O(n²)</b>.', { cur: [[1, 4]], note: ['margin ' + dp[0][3]], k: 'Your gain is minus the opponent’s best.' });
  }, { nt: 'MINIMAX' });

  H.tree(D, '22.2', 'Alpha-beta pruning', 'Skip branches that cannot change the decision.', ['max', 'min', 'min', 'max', 'max', 'max', 'max', 3, 5, 6, 9, 1, 2, 0, -1], function (s) {
    var all = []; for (var i = 0; i < 15; i++) all.push('n' + i);
    s('A game tree', 'MAX moves at the root, MIN below it, then MAX. Leaves are scores.', { note: ['α = best for MAX', 'β = best for MIN'] });
    s('Evaluate the first MAX node', 'max(3, 5) = 5.', { cur: ['n7', 'n8'], txt: { n3: '5' }, note: ['MIN now has β = 5'] });
    s('Next: first leaf is 6', 'That MAX node is already ≥ 6, and MIN would never choose it over 5.', { cur: 'n9', txt: { n3: '5', n4: '≥6' }, note: ['6 ≥ β → cut'] });
    s('Prune the 9', 'No need to look at it. The left MIN node is <b>5</b>.', { txt: { n3: '5', n4: '≥6', n1: '5' }, tint: { n10: 'lilac' }, note: ['root α = 5'] });
    s('Right side: max(1, 2) = 2', 'So this MIN node is at most 2.', { cur: ['n11', 'n12'], txt: { n3: '5', n4: '≥6', n1: '5', n5: '2', n2: '≤2' }, tint: { n10: 'lilac' }, note: ['β = 2 ≤ α = 5'] });
    s('Prune a whole subtree', 'MAX already has 5, so the leaves 0 and −1 are never read.', { txt: { n3: '5', n4: '≥6', n1: '5', n5: '2', n2: '≤2', n6: '✕' }, tint: { n10: 'lilac', n6: 'lilac', n13: 'lilac', n14: 'lilac' }, note: ['cut when α ≥ β'] });
    s('Root value 5', 'The same answer as full minimax. With good move ordering it visits about <b>b^(d/2)</b> nodes. Connect Four adds a depth limit and a scoring heuristic.', { txt: { n0: '5', n3: '5', n4: '≥6', n1: '5', n5: '2', n2: '≤2', n6: '✕' }, tint: { n10: 'lilac', n6: 'lilac', n13: 'lilac', n14: 'lilac' }, cur: 'n0', tree: [['n0', 'n1'], ['n1', 'n3'], ['n3', 'n8']], note: ['try best moves first'], k: 'Stop as soon as a branch cannot matter.' });
  }, { nt: 'PRUNING', nw: .8 });

  H.tbl(D, '22.3', 'Nim and Grundy numbers', 'XOR of pile sizes decides Nim; mex gives Grundy values for other games.', 5, 9, function (t) {
    t.row(0, ['pile', 4, 2, 1, '']); [3, 4, 5].forEach(function (p, i) { t.row(i + 1, [p].concat(bin(p, 3).split(''))); });
    t.step('Three piles: 3, 4, 5', 'Players remove any number from one pile; taking the last stone wins.', { note: ['write in binary'] });
    var x = 3 ^ 4 ^ 5; t.row(4, ['XOR'].concat(bin(x, 3).split('')));
    t.step('Nim-sum = ' + x, 'Non-zero means the player to move <b>wins</b>.', { cur: cells(4, 0, 3), note: ['3^4^5 = ' + x] });
    t.step('Winning move', 'Reduce pile 3 to 3^' + x + ' = ' + (3 ^ x) + '. Now the XOR is 0, and every reply breaks it.', { cur: cells(1, 0, 3), note: ['leave nim-sum 0'] });
    var g = [0]; for (var n = 1; n <= 7; n++) { var seen = {}; [1, 3, 4].forEach(function (m) { if (n >= m) seen[g[n - m]] = 1; }); var v = 0; while (seen[v]) v++; g[n] = v; }
    for (var r = 0; r < 5; r++) for (var c = 0; c < 9; c++) t.set(r, c, '');
    t.set(0, 0, 'n'); t.row(0, rng(0, 7), 1); t.set(1, 0, 'g(n)'); t.row(1, g, 1);
    t.step('Another game: take 1, 3 or 4', 'g(n) = mex of the Grundy values reachable (the smallest number not among them).', { cur: cells(1, 1, 8), note: ['g = 0 means losing'] });
    t.step('Sprague–Grundy', 'Any impartial game equals a Nim pile of size g. For independent games, XOR their Grundy numbers.', { cur: [[1, 1], [1, 3], [1, 8]], note: ['lose at n = 0, 2, 7'], k: 'XOR zero is a losing position.' });
  }, { nt: 'NIM' });

  H.map(D, '22.4', 'Game theory: which tool?', 'Look at the kind of game.', 'hub', [
    ['disc:game', 'Classify it', 'Two players, perfect information, no chance?'],
    ['Minimax', 'Scores to maximise', 'Search the tree, alternating max and min.', 'partisan'],
    ['Alpha-beta', 'Large trees', 'Same answer, fewer nodes.', 'speed up'],
    ['DP on states', 'Repeating states', 'Memoise: stone game, coins in a line.', 'overlap'],
    ['Nim XOR', 'Piles, take any', 'Win iff XOR ≠ 0.', 'impartial'],
    ['Grundy', 'Other impartial games', 'mex, then XOR the parts.', 'combine'],
    ['db:MCTS', 'Too big to solve', 'Random playouts guide the search.', 'huge']
  ], 'First ask: can both players make the same moves?');

  /* ---------- randomness ---------- */
  H.arr(D, '23.1', 'Randomized quickselect', 'Partition around a random pivot and keep only the side that holds rank k.', [7, 2, 9, 4, 1, 8, 5], function (c, s) {
    var R = seeded(11), k = 2, lo = 0, hi = c.n - 1;
    s('Find the 3rd smallest', 'Index 2 after sorting. Sorting everything would be O(n log n).', { note: ['k = 3'] });
    while (lo <= hi) {
      var p = lo + Math.floor(R() * (hi - lo + 1)), pv = c.a[p].v;
      s('Random pivot ' + pv, 'A random choice makes bad splits unlikely for any input.', { hi: [p], dim: rng(0, lo - 1).concat(rng(hi + 1, c.n - 1)), note: ['range ' + lo + '..' + hi] });
      c.swap(p, hi); var st = lo;
      for (var i = lo; i < hi; i++) if (c.a[i].v < pv) c.swap(i, st++);
      c.swap(st, hi);
      s('Partitioned: ' + pv + ' lands at ' + st, 'Smaller values are left of it, the rest right. ' + (st === k ? 'That is exactly index 2.' : st < k ? 'We need a larger index: go right.' : 'We need a smaller index: go left.'), { found: [st], dim: rng(0, lo - 1).concat(rng(hi + 1, c.n - 1)), note: ['pivot index ' + st] });
      if (st === k) break; if (st < k) lo = st + 1; else hi = st - 1;
    }
    s('Answer ' + c.a[k].v, 'Expected <b>O(n)</b>; quicksort recurses on both sides for O(n log n). The worst case O(n²) is now vanishingly rare.', { found: [k], note: ['answer ' + c.a[k].v], k: 'Randomness removes the bad input.' });
  }, { nt: 'SELECT' });

  H.arr(D, '23.2', 'Fisher–Yates shuffle and reservoir sampling', 'Every order, and every sample, equally likely.', [1, 2, 3, 4, 5, 6], function (c, s) {
    var R = seeded(5);
    s('Shuffle in place', 'Walk from the end; swap each position with a random one at or before it.', { note: ['n! orders, each 1/n!'] });
    for (var i = c.n - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)); c.swap(i, j); s('Position ' + i + ': pick j = ' + j, 'Choose j uniformly from 0..' + i + ' and swap. Position ' + i + ' is now final.', { hi: [j], done: rng(i, c.n - 1), note: ['random in [0, ' + i + ']'] }); }
    s('A uniform shuffle', 'O(n). Picking j from the whole array every time is a classic <b>bias</b> bug, as is sorting by a random comparator.', { done: rng(0, c.n - 1), note: ['O(n)'] });
    s('Reservoir sampling', 'For a stream of unknown length: keep the first k; item i (i > k) replaces a random kept one with probability k/i. All items end with chance k/n.', { done: rng(0, c.n - 1), note: ['one pass, O(k) memory'], k: 'Decide each item with exactly the right probability.' });
  }, { nt: 'SHUFFLE' });

  H.tbl(D, '23.3', 'Monte Carlo vs Las Vegas', 'Estimate π by throwing random points at a quarter circle.', 6, 4, function (t) {
    var R = seeded(42), inside = 0, done = 0;
    t.row(0, ['points', 'inside', 'π ≈', 'error']);
    t.step('Monte Carlo: fixed time, approximate answer', 'π/4 of the unit square lies inside the circle.', { note: ['4 · inside / points'] });
    [10, 100, 1000, 10000, 100000].forEach(function (n, r) {
      for (; done < n; done++) { var x = R(), y = R(); if (x * x + y * y <= 1) inside++; }
      var e = 4 * inside / n; t.row(r + 1, [n, inside, e.toFixed(3), Math.abs(e - Math.PI).toFixed(3)]);
      t.step(n + ' points: π ≈ ' + e.toFixed(3), 'The error shrinks like 1/√n: 100× more points for one more digit.', { cur: cells(r + 1, 0, 3), note: ['error ' + Math.abs(e - Math.PI).toFixed(3)] });
    });
    t.step('Las Vegas', 'The other kind is <b>always correct</b> and only its running time is random: randomized quicksort. Miller–Rabin and Bloom filters are Monte Carlo.', { note: ['wrong vs slow'], k: 'Monte Carlo may be wrong; Las Vegas may be slow.' });
  }, { nt: 'SAMPLING' });

  H.tbl(D, '23.4', "Karger's min cut: how many runs?", 'One run succeeds with probability at least 2/(n(n−1)).', 6, 3, function (t) {
    var p = 2 / (6 * 5);
    t.row(0, ['runs', 'fail ≤', 'success']);
    t.step('For n = 6 one run succeeds ≥ 1/15', 'Contraction only fails if it merges an edge of the minimum cut.', { note: ['p = ' + p.toFixed(3)] });
    [1, 15, 30, 45, 90].forEach(function (k, i) { var f = Math.pow(1 - p, k); t.row(i + 1, [k, (f * 100).toFixed(1) + '%', ((1 - f) * 100).toFixed(1) + '%']); t.step(k + ' run(s): success ≥ ' + ((1 - f) * 100).toFixed(1) + '%', 'Independent runs multiply the failure probability: (1 − p)^k. Keep the smallest cut found.', { cur: cells(i + 1, 0, 2), note: ['amplification'] }); });
    t.step('The general rule', 'n² ln n runs give failure ≤ 1/n². Karger–Stein shares the early contractions for O(n² log³ n).', { note: ['repeat independent trials'], k: 'Small success chance + repetition = high confidence.' });
  }, { nt: 'AMPLIFY' });

  H.tbl(D, '23.5', 'Randomized hashing against bad inputs', 'A fixed hash can be attacked; a random one cannot be predicted.', 6, 3, function (t) {
    t.row(0, ['key', 'k % 8', 'random']);
    t.step('An attacker knows h(k) = k % 8', 'Choose keys that all collide and every operation becomes O(n).', { note: ['hash flooding'] });
    [8, 16, 24, 32, 40].forEach(function (k, i) { var h = ((31 * k + 17) % 101) % 8; t.row(i + 1, [k, k % 8, h]); t.step('Key ' + k, 'Plain modulo: bucket ' + (k % 8) + ' again. Random (a·k + b) mod p mod 8: bucket <b>' + h + '</b>.', { cur: cells(i + 1, 0, 2), alt: cells(i + 1, 1, 1), note: ['a = 31, b = 17, p = 101'] }); });
    t.step('Universal hashing', 'Pick a and b at random when the program starts: any two keys collide with probability about 1/m, whatever the input. SipHash does this in many languages.', { cur: col(2, 1, 5), alt: col(1, 1, 5), note: ['expected O(1)'], k: 'Choose the function after the adversary chooses the data.' });
  }, { nt: 'HASHING' });

  H.map(D, '23.6', 'Randomized toolbox', 'When a little chance helps.', 'hub', [
    ['disc:random', 'Why use it', 'Simpler code, good expected time, or small memory.'],
    ['Random pivot', 'Quicksort / select', 'Expected n log n / n.', 'order'],
    ['Sampling', 'Reservoir, shuffle', 'Uniform choice from streams.', 'streams'],
    ['Hashing', 'Universal hash', 'Defeats adversarial keys.', 'keys'],
    ['db:Sketches', 'Bloom, HyperLogLog', 'Tiny memory, small error.', 'big data'],
    ['Primality', 'Miller–Rabin', 'Error shrinks 4× per round.', 'maths'],
    ['Skip list', 'Coin-flip levels', 'Balance without rotations.', 'structure']
  ], 'State whether the risk is in the answer or in the time.');

  /* ---------- real systems ---------- */
  H.tbl(D, '24.1', 'Rate limiting with a token bucket', 'Capacity 3, one token refills per second.', 8, 4, function (t) {
    var cap = 3, tok = 3, last = 0;
    t.row(0, ['time s', 'tokens', 'decision', 'left']);
    t.step('A full bucket', 'Each request takes one token; an empty bucket means reject (HTTP 429).', { note: ['burst ≤ 3'] });
    [0, 0, 0, 0, 1, 1, 3].forEach(function (ts, i) {
      tok = Math.min(cap, tok + (ts - last)); last = ts; var before = tok, ok = tok >= 1; if (ok) tok--;
      t.row(i + 1, [ts, before, ok ? 'allow' : 'reject', tok]);
      t.step('t = ' + ts + 's: ' + (ok ? 'allow' : 'reject'), ok ? 'A token is available.' : 'No tokens left until the next refill.', { cur: cells(i + 1, 0, 3), note: ['tokens ' + tok] });
    });
    t.step('Other limiters', '<b>Leaky bucket</b> drains at a fixed rate (smooth output). <b>Sliding window</b> counts recent requests. In a cluster keep the counter in Redis and update it atomically.', { note: ['rate = 1/s, burst = 3'], k: 'Token bucket allows bursts; leaky bucket smooths them.' });
  }, { nt: 'RATE LIMIT' });

  H.tbl(D, '24.2', 'Cache eviction: LRU vs LFU', 'Capacity 3. Requests A A B B C D A B.', 4, 9, function (t) {
    var req = 'AABBCDAB'.split(''), lru = [], lfu = [], freq = {}, last = {}, h1 = 0, h2 = 0;
    t.set(0, 0, 'req'); t.row(0, req, 1); t.set(1, 0, 'LRU'); t.set(2, 0, 'LFU'); t.set(3, 0, 'hit');
    t.step('Which item leaves when full?', 'LRU drops the least <b>recently</b> used, LFU the least <b>often</b> used.', { note: ['capacity 3'] });
    req.forEach(function (k, i) {
      var a = lru.indexOf(k) >= 0, b = lfu.indexOf(k) >= 0, ev1 = '', ev2 = '';
      if (a) { lru.splice(lru.indexOf(k), 1); h1++; } else if (lru.length === 3) ev1 = lru.shift();
      lru.push(k);
      if (b) h2++; else { if (lfu.length === 3) { var v = lfu.slice().sort(function (x, y) { return freq[x] - freq[y] || last[x] - last[y]; })[0]; lfu.splice(lfu.indexOf(v), 1); ev2 = v; delete freq[v]; } lfu.push(k); }
      freq[k] = (freq[k] || 0) + 1; last[k] = i;
      t.set(1, i + 1, lru.join('')); t.set(2, i + 1, lfu.join('')); t.set(3, i + 1, (a ? 'L' : '-') + (b ? 'F' : '-'));
      t.step('Request ' + k, (a ? 'LRU hit. ' : 'LRU miss' + (ev1 ? ', evicts ' + ev1 : '') + '. ') + (b ? 'LFU hit.' : 'LFU miss' + (ev2 ? ', evicts ' + ev2 : '') + '.'), { cur: col(i + 1, 0, 3), note: ['hits LRU ' + h1 + ', LFU ' + h2] });
    });
    t.step('ARC adapts', 'LFU kept the popular A and B, so it won here; after a change in popularity it clings to stale items. ARC keeps one list for "seen once" and one for "seen often" and shifts space between them, resisting one-off scans that wreck plain LRU.', { note: ['hits LRU ' + h1 + ', LFU ' + h2], k: 'The best policy depends on the access pattern.' });
  }, { nt: 'CACHE' });

  H.tbl(D, '24.3', 'Load balancing strategies', 'Six requests, servers A (weight 3), B (1), C (1).', 4, 7, function (t) {
    t.set(0, 0, 'req'); t.row(0, rng(1, 6), 1); t.set(1, 0, 'RR'); t.set(2, 0, 'WRR'); t.set(3, 0, 'least');
    var names = ['A', 'B', 'C'], W = [3, 1, 1], cur = [0, 0, 0], dur = [5, 1, 1, 4, 1, 2], ends = [[], [], []], rr = [], wr = [], lc = [];
    t.step('Who gets the next request?', 'Three common answers.', { note: ['weights 3 1 1'] });
    for (var i = 0; i < 6; i++) {
      rr.push(names[i % 3]);
      for (var k = 0; k < 3; k++) cur[k] += W[k]; var b = 0; for (k = 1; k < 3; k++) if (cur[k] > cur[b]) b = k; cur[b] -= 5; wr.push(names[b]);
      var active = ends.map(function (e) { return e.filter(function (x) { return x > i; }).length; }), m = 0; for (k = 1; k < 3; k++) if (active[k] < active[m]) m = k; ends[m].push(i + dur[i]); lc.push(names[m]);
      t.set(1, i + 1, rr[i]); t.set(2, i + 1, wr[i]); t.set(3, i + 1, lc[i]);
      t.step('Request ' + (i + 1), 'Round robin takes turns (' + rr[i] + '). Smooth weighted RR favours A without bursts (' + wr[i] + '). Least connections picks the least busy (' + lc[i] + ', active ' + active.join('/') + ').', { cur: col(i + 1, 1, 3), note: ['request ' + (i + 1) + ' of 6'] });
    }
    t.step('Also consider', '<b>Consistent hashing</b> keeps a user on the same server; "power of two choices" picks two at random and uses the less loaded one. Health checks remove dead servers.', { note: ['L4 vs L7'], k: 'Choose by request cost variation and stickiness needs.' });
  }, { nt: 'BALANCER' });

  H.tbl(D, '24.4', 'Retry with exponential backoff and jitter', 'Base 100 ms, cap 2000 ms.', 7, 4, function (t) {
    var R = seeded(9);
    t.row(0, ['attempt', 'fixed', 'exp ms', 'jitter']);
    t.step('A service is briefly down', 'Retrying immediately, or all clients together, keeps it down.', { note: ['thundering herd'] });
    for (var a = 1; a <= 6; a++) {
      var exp = Math.min(2000, 100 * Math.pow(2, a - 1)), jit = Math.round(R() * exp);
      t.row(a, [a, 100, exp, jit]);
      t.step('Attempt ' + a + ': wait up to ' + exp + ' ms', 'The limit doubles each time' + (exp === 2000 ? ' until the cap' : '') + '. <b>Full jitter</b> waits a random ' + jit + ' ms, spreading clients out.', { cur: cells(a, 2, 3), used: cells(a, 0, 1), note: ['min(cap, base·2ⁿ)'] });
    }
    t.step('Rules', 'Retry only <b>idempotent</b> operations and temporary errors, limit attempts, honour Retry-After, and add a circuit breaker.', { note: ['not every error'], k: 'Back off, randomise, give up eventually.' });
  }, { nt: 'BACKOFF' });

  H.tbl(D, '24.5', 'Compression: LZW builds a dictionary', 'Encode ABABABA.', 5, 4, function (t) {
    var dict = { A: 0, B: 1 }, next = 2, w = '', out = [], r = 1, s = 'ABABABA';
    t.row(0, ['seen', 'output', 'add', 'code']);
    t.step('Start with single letters', 'A = 0, B = 1. Longer strings are learned on the fly, so no table is sent.', { note: ['input ' + s] });
    for (var i = 0; i < s.length; i++) {
      var c = s[i];
      if (dict[w + c] != null) { w += c; continue; }
      out.push(dict[w]); dict[w + c] = next; t.row(r, [w, dict[w], w + c, next]);
      t.step('Output code ' + dict[w] + ' for "' + w + '"', '"' + w + c + '" is new: add it as code ' + next + '.', { cur: cells(r, 0, 3), note: ['out: ' + out.join(' ')] });
      next++; r++; w = c;
    }
    out.push(dict[w]); t.row(r, [w, dict[w], '-', '-']);
    t.step('Flush "' + w + '"', '7 letters became ' + out.length + ' codes.', { cur: cells(r, 0, 1), note: ['out: ' + out.join(' ')] });
    t.step('Other methods', '<b>RLE</b> stores runs (AAAABBB → 4A3B). <b>LZ77</b> points back to earlier text. <b>Huffman</b> gives common symbols shorter bits; ZIP combines the last two.', { note: ['gzip = LZ77 + Huffman'], k: 'Compression removes repetition and skew.' });
  }, { nt: 'LZW' });

  H.flow(D, '24.6', 'Raft: electing a leader and committing', 'A majority must agree before anything is final.', ['c|laptop|Client|sky', 's1|server|Node 1|white', 's2|server|Node 2|white', 's3|server|Node 3|white'], [
    ['All start as followers', 'Each waits for a heartbeat with a randomized timeout.', [], ['s1|follower|sage', 's2|follower|sage', 's3|follower|sage'], ['term 0']],
    ['Node 1 times out first', 'It becomes a candidate, starts term 1 and votes for itself.', [], ['s1|candidate t1|terra'], ['term 1']],
    ['It requests votes', 'Each node votes once per term, only for a log at least as up to date as its own.', ['s1>s2|vote?|gold', 's1>s3|vote?|gold'], [], ['RequestVote']],
    ['Majority: Node 1 is leader', '2 of 3 is enough. It now sends heartbeats.', ['s2>s1|yes|sage', 's3>s1|yes|sage'], ['s1|leader|terra'], ['one leader per term']],
    ['A client writes x = 5', 'Only the leader accepts writes and appends to its log.', ['c>s1|x = 5|sky'], ['s1|log: x=5|terra'], ['not yet committed']],
    ['Replicate', 'The leader sends AppendEntries to the followers.', ['s1>s2|append x=5|gold', 's1>s3|append x=5|gold'], ['s2|log: x=5|sage'], ['replication']],
    ['Commit on majority', 'Two copies exist (leader + Node 2), so it is committed even if Node 3 is slow. Then reply to the client.', ['s2>s1|ok|sage', 's1>c|done|sage'], ['s1|committed|sage'], ['2f+1 nodes survive f failures'], 'Paxos solves the same problem; Raft is the easier one to follow.']
  ], 'CONSENSUS');

  H.flow(D, '24.7', 'Vector clocks: what happened before what?', 'Each process keeps a counter per process.', ['p1|server|P1|sky', 'p2|server|P2|sage', 'p3|server|P3|lilac'], [
    ['All counters start at zero', 'Wall clocks disagree, so we count events instead.', [], ['p1|0,0,0|sky', 'p2|0,0,0|sage', 'p3|0,0,0|lilac'], ['[P1, P2, P3]']],
    ['P1 does something', 'It increments its own entry.', [], ['p1|1,0,0|terra'], ['local event']],
    ['P1 sends a message', 'Increment, then attach the whole vector.', ['p1>p2|2,0,0|gold'], ['p1|2,0,0|terra'], ['send']],
    ['P2 receives it', 'Take the element-wise maximum, then increment your own.', [], ['p2|2,1,0|terra'], ['merge + 1']],
    ['P3 works alone', 'It knows nothing about the others.', [], ['p3|0,0,1|terra'], ['local event']],
    ['Compare', '[2,0,0] ≤ [2,1,0]: the send <b>happened before</b> the receive. [2,1,0] and [0,0,1]: neither is ≤ the other, so they are <b>concurrent</b> (a possible write conflict).', [], ['p2|2,1,0|sage', 'p3|0,0,1|sage'], ['≤ in every entry = before']],
    ['Gossip spreads state', 'Each node periodically tells a few random peers what it knows; all nodes hear it in about log n rounds. Used for membership in Cassandra and Consul.', ['p2>p3|gossip|gold', 'p2>p1|gossip|gold'], ['p1|2,1,0|sage', 'p3|2,1,1|sage'], ['epidemic protocol'], 'Vector clocks order causes; gossip spreads them.']
  ], 'CAUSALITY');

  H.tbl(D, '24.8', 'Snowflake IDs', '64 bits: 41 time, 10 machine, 12 sequence.', 4, 4, function (t) {
    t.row(0, ['part', 'bits', 'value', 'range']);
    t.step('Unique ids without a central counter', 'They must also sort roughly by creation time.', { note: ['64-bit number'] });
    t.row(1, ['time', 41, 1234567, '69 yrs']); t.step('Milliseconds since a custom epoch', '41 bits last about 69 years.', { cur: cells(1, 0, 3), note: ['ms in the top bits'] });
    t.row(2, ['machine', 10, 5, '1024']); t.step('Which worker made it', 'Up to 1024 machines generate at once without talking.', { cur: cells(2, 0, 3) });
    t.row(3, ['seq', 12, 0, '4096']); t.step('Counter within the millisecond', '4096 ids per ms per machine; wait for the next ms if it overflows.', { cur: cells(3, 0, 3) });
    var id = (BigInt(1234567) << 22n) | (5n << 12n);
    t.step('id = (time << 22) | (machine << 12) | seq', 'Here: <b>' + id.toString() + '</b>, and the next one is ' + (id + 1n).toString() + '. In JS send it as a string: it exceeds 2⁵³ for realistic times.', { used: col(2, 1, 3), note: ['sortable by time'] });
    t.step('Watch the clock', 'If the clock jumps backwards, ids could repeat: refuse to issue until it catches up. UUIDv7 and ULID use the same time-first idea.', { note: ['clock skew'], k: 'Time first, so index inserts stay local.' });
  }, { nt: 'ID LAYOUT' });

  H.tbl(D, '24.9', 'Inverted index, TF-IDF and BM25', 'd1 "cat sat", d2 "dog sat sat", d3 "cat and dog and cat".', 6, 5, function (t) {
    var docs = [['cat', 'sat'], ['dog', 'sat', 'sat'], ['cat', 'and', 'dog', 'and', 'cat']], terms = ['cat', 'dog', 'sat', 'and'];
    t.row(0, ['term', 'd1', 'd2', 'd3', 'idf']);
    t.step('Index by word, not by document', 'For each term list the documents that contain it: search touches only those.', { note: ['3 documents'] });
    terms.forEach(function (w, r) {
      var tf = docs.map(function (d) { return d.filter(function (x) { return x === w; }).length; }), df = tf.filter(Boolean).length, idf = Math.log(3 / df);
      t.row(r + 1, [w].concat(tf, [idf.toFixed(2)]));
      t.step('Postings for "' + w + '"', 'In ' + df + ' of 3 documents, so idf = ln(3/' + df + ') = ' + idf.toFixed(2) + '. Rare words weigh more.', { cur: cells(r + 1, 0, 4), note: ['tf × idf'] });
    });
    var avg = 10 / 3, k = 1.2, b = .75, df = 2, idf = Math.log(1 + (3 - df + .5) / (df + .5));
    var sc = docs.map(function (d) { var f = d.filter(function (x) { return x === 'cat'; }).length; return (idf * f * (k + 1) / (f + k * (1 - b + b * d.length / avg))).toFixed(2); });
    t.row(5, ['BM25'].concat(sc, ['cat']));
    t.step('Query "cat": BM25 scores', 'd3 ' + sc[2] + ', d1 ' + sc[0] + ', d2 ' + sc[1] + '. BM25 lets extra repetitions saturate and penalises long documents.', { cur: cells(5, 1, 3), note: ['k1 = 1.2, b = 0.75'], k: 'Lucene and Elasticsearch use BM25 by default.' });
  }, { nt: 'SEARCH' });

  H.tbl(D, '24.10', 'Similarity search with cosine', 'Which document vector points most like the query [1,1,0]?', 5, 5, function (t) {
    var q = [1, 1, 0], docs = [['d1', [1, 1, 1]], ['d2', [0, 1, 1]], ['d3', [1, 0, 0]]], res = [];
    t.row(0, ['vec', 'x', 'y', 'z', 'cos']); t.row(1, ['query'].concat(q, ['-']));
    function len(v) { return Math.sqrt(v.reduce(function (s, x) { return s + x * x; }, 0)); }
    t.step('Text and images become vectors', 'Similar meaning means a small angle between the vectors.', { cur: cells(1, 0, 3), note: ['cos = a·b / |a||b|'] });
    docs.forEach(function (d, i) { var dot = d[1].reduce(function (s, x, k) { return s + x * q[k]; }, 0), c = dot / (len(q) * len(d[1])); res.push([d[0], c]); t.row(i + 2, [d[0]].concat(d[1], [c.toFixed(3)])); t.step(d[0] + ': cos = ' + c.toFixed(3), 'Dot product ' + dot + ' divided by both lengths.', { cur: cells(i + 2, 0, 4), used: cells(1, 0, 3), note: ['1 = same direction'] }); });
    res.sort(function (a, b) { return b[1] - a[1]; });
    t.step('Ranking: ' + res.map(function (r) { return r[0]; }).join(' > '), 'Exact k-NN compares against everything: O(n·d).', { cur: col(4, 2, 4), note: ['top: ' + res[0][0]] });
    t.step('Approximate search', 'Vector databases use <b>HNSW</b> graphs, inverted lists or LSH: far fewer comparisons for slightly lower recall.', { note: ['recall vs speed'], k: 'Normalise once, then cosine is just a dot product.' });
  }, { nt: 'VECTORS' });

  H.tbl(D, '24.11', 'CPU scheduling and page replacement', 'Bursts: P1 = 6, P2 = 2, P3 = 4, all ready at time 0.', 4, 5, function (t) {
    var B = [6, 2, 4];
    t.row(0, ['policy', 'P1', 'P2', 'P3', 'avg wait']);
    function show(r, name, wait, text) { var a = (wait[0] + wait[1] + wait[2]) / 3; t.row(r, [name].concat(wait, [a.toFixed(2)])); t.step(name + ': average wait ' + a.toFixed(2), text, { cur: cells(r, 0, 4), note: ['waiting times'] }); }
    t.step('Who runs first?', 'Waiting time = time spent ready but not running.', { note: ['lower is better'] });
    show(1, 'FCFS', [0, 6, 8], 'First come, first served. A long job makes the others wait (convoy effect).');
    show(2, 'SJF', [6, 0, 2], 'Shortest first is optimal for average wait, but long jobs can starve.');
    var rem = B.slice(), time = 0, fin = []; while (rem.some(function (x) { return x > 0; })) for (var i = 0; i < 3; i++) if (rem[i] > 0) { var d = Math.min(2, rem[i]); rem[i] -= d; time += d; if (!rem[i]) fin[i] = time; }
    show(3, 'RR q=2', fin.map(function (f, i) { return f - B[i]; }), 'Round robin gives each a time slice: fair and responsive, with context-switch overhead.');
    t.step('Priority scheduling', 'Run the highest priority first and <b>age</b> waiting processes so none starves.', { note: ['aging'] });
    t.step('Page replacement', 'Same question for memory frames: FIFO (can suffer Belady’s anomaly), LRU or its "clock" approximation, and Optimal as the benchmark.', { note: ['FIFO / LRU / OPT'], k: 'No policy is best for every measure.' });
  }, { nt: 'SCHEDULING' });

  H.tbl(D, '24.12', "Banker's algorithm", 'Grant only if some order lets every process finish. Resources A B C, available 3 3 2.', 7, 4, function (t) {
    var al = [[0, 1, 0], [2, 0, 0], [3, 0, 2], [2, 1, 1], [0, 0, 2]], mx = [[7, 5, 3], [3, 2, 2], [9, 0, 2], [2, 2, 2], [4, 3, 3]], work = [3, 3, 2], done = [], seq = [];
    var need = mx.map(function (m, i) { return m.map(function (v, k) { return v - al[i][k]; }); });
    t.row(0, ['proc', 'alloc', 'need', 'work']); al.forEach(function (a, i) { t.row(i + 1, ['P' + i, a.join(' '), need[i].join(' '), '']); });
    t.set(6, 0, 'free'); t.set(6, 3, work.join(' '));
    t.step('Need = max − allocated', 'A process can finish if its need fits in what is free now.', { cur: col(2, 1, 5), note: ['free = 3 3 2'] });
    var moved = true;
    while (moved) { moved = false; for (var i = 0; i < 5; i++) if (!done[i] && need[i].every(function (v, k) { return v <= work[k]; })) { work = work.map(function (v, k) { return v + al[i][k]; }); done[i] = true; seq.push('P' + i); moved = true; t.set(i + 1, 3, work.join(' ')); t.set(6, 3, work.join(' ')); t.step('P' + i + ' can finish', 'Its need ' + need[i].join(' ') + ' fits. When done it returns ' + al[i].join(' ') + ', so free = ' + work.join(' ') + '.', { cur: cells(i + 1, 0, 3), note: ['order: ' + seq.join(' ')] }); } }
    t.step('Safe state', 'All finished in the order ' + seq.join(' → ') + '. A request is granted only if the state stays safe. Deadlock needs four conditions; breaking any one prevents it.', { used: col(3, 1, 5), note: [seq.join(' ')], k: 'Avoidance checks before granting; detection checks after.' });
  }, { nt: 'SAFETY' });

  H.map(D, '24.13', 'Algorithms in real systems', 'Which one solves which operational problem.', 'hub', [
    ['disc:system', 'Start from the problem', 'Too much traffic, too much data, or too many failures?'],
    ['Token bucket', 'Protect a service', 'Rate limiting with bursts.', 'overload'],
    ['db:LRU / LFU', 'Speed up reads', 'Caching and eviction.', 'latency'],
    ['Backoff', 'Survive failures', 'Retries with jitter, circuit breakers.', 'errors'],
    ['Consistent hash', 'Spread data', 'Few keys move when nodes change.', 'scale'],
    ['server:Raft', 'Agree on truth', 'Replicated logs and leader election.', 'consistency'],
    ['Sketches', 'Count huge streams', 'Bloom, HyperLogLog, Count-Min.', 'volume']
  ], 'Name the trade-off you accept with each choice.');
})();
