/* JS LAB: arrays, strings, collections, async and built-ins */
(function () {
  var V = window.ARCVIZ; if (!V || !V.h) return;
  var H = V.h, J = 'jslab', F = H.flow, T = H.tbl, G = H.graph;
  function cells(r, n) { var o = []; for (var i = 0; i < n; i++) o.push([r, i]); return o; }
  function R(id, title, sub, head, steps, nt) {
    var n = 1 + steps.filter(function (s) { return s[2]; }).length;
    T(J, id, title, sub, n, head.length, function (t) {
      var r = 0; t.row(0, head);
      steps.forEach(function (s) {
        var o = { note: s[3] ? [s[3]] : [], k: s[4] };
        if (s[2]) { r++; t.row(r, s[2]); o.cur = cells(r, head.length); }
        t.step(s[0], s[1], o);
      });
    }, { nt: nt || 'TRACE' });
  }
  // fixed-width array trace; '' shows an empty slot
  function A(id, title, sub, init, run, nt, legend) {
    H.arr(J, id, title, sub, init, function (c, s) {
      function set(a) { for (var i = 0; i < c.n; i++) c.a[i].v = i < a.length ? a[i] : ''; }
      run(c, s, set);
    }, { flat: true, nt: nt, legend: legend || [['touched', 'terra'], ['done', 'sage'], ['found', 'gold']] });
  }

  /* ---------------- ARRAYS AND STRINGS ---------------- */
  A('array-mutating', 'Methods that change the array', 'What moves, and what it costs.', [3, 1, 4, '', '', ''], function (c, s, set) {
    s('Start', 'These methods change the array itself, so every holder sees it.', { note: ['[3, 1, 4]'] });
    set([3, 1, 4, 5]); s('push(5)', 'Adds at the end: O(1). <code>pop</code> removes there, also O(1).', { hi: [3], note: ['O(1)'] });
    set([0, 3, 1, 4, 5]); s('unshift(0)', 'Adds at the front: every element shifts, O(n). <code>shift</code> is O(n) too.', { hi: [0], alt: [1, 2, 3, 4], note: ['O(n)'] });
    set([0, 3, 9, 4, 5]); s('splice(2, 1, 9)', 'Removes 1 item at index 2 and inserts 9. It returns the removed items.', { hi: [2], note: ['returns [1]'] });
    set([5, 4, 9, 3, 0]); s('reverse()', 'Reverses in place.', { done: [0, 1, 2, 3, 4], note: ['mutates'] });
    set([0, 3, 4, 5, 9]); s('sort((a, b) => a - b)', 'Sorts in place and returns the same array.', { done: [0, 1, 2, 3, 4], note: ['mutates'] });
    set([0, 0, 0, 0, 0]); s('fill(0)', 'Overwrites. Copy first if someone else holds the array, for example React state.', { alt: [0, 1, 2, 3, 4], note: ['copy before mutating'], k: 'push, pop, shift, unshift, splice, sort, reverse and fill mutate.' });
  }, 'ARRAY', [['touched', 'terra'], ['done', 'sage'], ['shifted', 'lilac']]);

  A('array-iteration', 'map, filter, reduce, some, every', 'Callbacks get (item, index, array).', [1, 2, 3, 4], function (c, s, set) {
    s('The array', 'None of these methods mutate it.', { note: ['[1, 2, 3, 4]'] });
    set([10, 20, 30, 40]); s('map', 'Same length, new values: <code>x =&gt; x * 10</code>.', { done: [0, 1, 2, 3], note: ['new array'] });
    set([1, 2, 3, 4]); s('filter', 'Keeps matches: <code>x =&gt; x % 2 === 0</code> gives [2, 4].', { found: [1, 3], dim: [0, 2], note: ['[2, 4]'] });
    s('reduce', '<code>(sum, x) =&gt; sum + x, 0</code> folds to one value: 10. Always pass the initial value.', { done: [0, 1, 2, 3], note: ['10'] });
    s('some stops early', '<code>x &gt; 1</code>: true at the second item; the rest are not visited.', { hi: [1], done: [0], dim: [2, 3], note: ['true'] });
    s('every stops early', '<code>x &lt; 3</code>: fails at 3, so false.', { hi: [2], done: [0, 1], dim: [3], note: ['false'] });
    set(['1', '2', '3']); s('A famous trap', '<code>["1","2","3"].map(parseInt)</code> gives <code>[1, NaN, NaN]</code>: the index arrives as the radix.', { alt: [1, 2], note: ['1, NaN, NaN'] });
    s('forEach', 'Returns undefined, cannot break, and does not wait for async callbacks.', { note: ['use for…of'], k: 'Choose by what you need back: array, value or yes/no.' });
  }, 'METHOD');

  A('array-search', 'Searching an array', '[5, NaN, 8, 12]', [5, 'NaN', 8, 12], function (c, s) {
    s('The data', 'Pick by the return value and the equality rule.', { note: ['4 items'] });
    s('indexOf(8) → 2', 'Uses <code>===</code>; -1 when missing.', { found: [2], done: [0, 1], note: ['index 2'] });
    s('indexOf(NaN) → -1', '<code>NaN === NaN</code> is false, so it is never found.', { alt: [1], note: ['-1'] });
    s('includes(NaN) → true', '<code>includes</code> treats NaN as equal to NaN.', { found: [1], note: ['true'] });
    s('find(x => x > 6) → 8', 'Returns the first matching <b>element</b>, or undefined.', { hi: [0, 1], found: [2], note: ['element'] });
    s('findIndex → 2', 'Same test, returns the position.', { found: [2], note: ['position'] });
    s('findLast → 12', 'Searches from the end.', { found: [3], note: ['from the right'], k: 'Objects are matched by reference: use find with a test.' });
  }, 'RESULT');

  A('array-sort', 'sort and comparators', '[10, 9, 1, 30]', [10, 9, 1, 30], function (c, s, set) {
    s('Unsorted', '<code>sort</code> works in place.', { note: ['[10, 9, 1, 30]'] });
    set([1, 10, 30, 9]); s('sort() compares strings', 'Without a comparator "10" comes before "9".', { alt: [0, 1, 2, 3], note: ['1, 10, 30, 9'] });
    set([1, 9, 10, 30]); s('(a, b) => a - b', 'Negative: a first. Positive: b first. Zero: keep order.', { done: [0, 1, 2, 3], note: ['ascending'] });
    set([30, 10, 9, 1]); s('(a, b) => b - a', 'Descending.', { done: [0, 1, 2, 3], note: ['descending'] });
    s('Stable', 'Equal items keep their original order, so you can sort by a second key first.', { note: ['stable since ES2019'] });
    set(['a', 'b', 'é', 'z']); s('Text', '<code>a.localeCompare(b)</code> sorts letters the way people expect; <code>undefined</code> always goes last.', { found: [0, 1, 2, 3], note: ['localeCompare'], k: 'Always pass a comparator for numbers.' });
  }, 'ORDER', [['as strings', 'lilac'], ['sorted', 'sage'], ['by locale', 'gold']]);

  R('array-immutable', 'Copying versions of the mutators', 'a = [3, 1, 2]', ['method', 'returns', 'a after'], [
    ['sort mutates', 'The original is changed.', ['sort()', '[1,2,3]', 'changed'], 'careful'],
    ['toSorted', 'A sorted <b>copy</b>.', ['toSorted()', '[1,2,3]', '[3,1,2]']],
    ['toReversed', 'A reversed copy.', ['toReversed', '[2,1,3]', '[3,1,2]']],
    ['toSpliced', 'A copy with items removed or inserted.', ['toSpliced', '[3,2]', '[3,1,2]']],
    ['with', 'A copy with one index replaced: <code>a.with(1, 9)</code>.', ['with(1,9)', '[3,9,2]', '[3,1,2]']],
    ['Availability', 'ES2023: Node 20+ and current browsers. Older targets use <code>[...a].sort()</code>.', null, 'ES2023', 'Prefer copies for shared state.']
  ], 'COPIES');

  R('array-flat-group', 'Reshaping arrays', 'flat, groupBy, chunk, zip, uniq', ['operation', 'result'], [
    ['flat()', 'One level: <code>[1,[2,[3]]]</code>.', ['flat()', '1,2,[3]']],
    ['flat(Infinity)', 'All levels. <code>flatMap</code> is map then flat(1).', ['flat(∞)', '1,2,3']],
    ['groupBy', '<code>Object.groupBy([1,2,3], parity)</code>', ['groupBy', 'odd, even']],
    ['chunk', 'Split into pieces of 2 with slice in a loop.', ['chunk 2', '[1,2][3]']],
    ['zip', 'Pair items by position.', ['zip', '[1,a][2,b]']],
    ['uniq', '<code>[...new Set(a)]</code> removes duplicates, keeping the first order.', ['uniq', '1,2,3'], 'Set', 'A Map or Set turns O(n²) reshaping into O(n).']
  ], 'RESHAPE');

  A('string-basics', 'Strings are immutable', '"hello"', ['h', 'e', 'l', 'l', 'o'], function (c, s, set) {
    s('Index access', '<code>s[0]</code> is "h"; <code>s[99]</code> is undefined.', { hi: [0], note: ['length 5'] });
    s('slice(1, 4) → "ell"', 'End is excluded; negative numbers count from the end.', { found: [1, 2, 3], note: ['"ell"'] });
    s('indexOf("l") → 2', 'The first match; <code>includes</code>, <code>startsWith</code> answer yes or no.', { found: [2], note: ['2'] });
    s('s[0] = "J" does nothing', 'A string cannot be changed (strict mode throws).', { alt: [0], note: ['immutable'] });
    set(['H', 'E', 'L', 'L', 'O']); s('toUpperCase()', 'Returns a <b>new</b> string.', { done: [0, 1, 2, 3, 4], note: ['new value'] });
    set(['h', 'e', 'L', 'l', 'o']); s('replace vs replaceAll', '<code>replace("l", "L")</code> changes the first match only.', { hi: [2], note: ['first only'] });
    s('split and join', '<code>s.split("")</code> gives characters; build long text with join, or +=, which engines optimise.', { note: ['split, join'], k: 'Every string method returns a new value.' });
  }, 'STRING');

  F(J, 'template-tagged', 'Tagged templates', 'A function receives the pieces.', ['c|laptop|html`…`|sky', 't|box|Tag function|gold', 'o|cube|Result|sage'], [
    ['Plain template', '<code>`Hi ${name}!`</code> interpolates and allows line breaks.', [], ['c|interpolation|info'], ['backticks']],
    ['Add a tag', '<code>html`Hi ${name}!`</code> calls <code>html</code> instead of joining.', ['c>t|call|sky'], [], ['no parentheses']],
    ['What it receives', 'The literal parts <code>["Hi ", "!"]</code>, then each value.', ['c>t|strings + values|sky'], ['t|2 parts, 1 value|info'], ['separated']],
    ['Treat values as data', 'The tag escapes <code>&lt;script&gt;</code> in the value but not in your literal text.', ['t>o|escaped|sage'], ['t|escape|gold'], ['prevents XSS']],
    ['Return anything', 'A string, an object, a query with parameters.', ['t>o|{sql, params}|lilac'], [], ['safe SQL']],
    ['String.raw', 'A built-in tag that keeps backslashes: handy for Windows paths and regexes.', [], ['t|C:\\new|info'], ['raw strings'], 'Tags separate code from data.']
  ], 'TAGGED');

  A('string-unicode', 'One family emoji, three lengths', '👨‍👩‍👧 as UTF-16 code units.', ['D83D', 'DC68', '200D', 'D83D', 'DC69', '200D', 'D83D', 'DC67'], function (c, s) {
    s('What you see', 'One picture on screen.', { note: ['👨‍👩‍👧'] });
    s('Code units: 8', '<code>.length</code> counts 16-bit units.', { done: [0, 1, 2, 3, 4, 5, 6, 7], note: ['length = 8'] });
    s('Surrogate pairs', 'Each person needs two units. Cutting between them breaks the character.', { hi: [0, 1], alt: [3, 4, 6, 7], note: ['pairs'] });
    s('Zero-width joiners', '<code>200D</code> glues the three people together.', { found: [2, 5], note: ['ZWJ'] });
    s('Code points: 5', '<code>[...s]</code> and <code>for…of</code> keep pairs together: 3 people + 2 joiners.', { done: [0, 1, 3, 4, 6, 7], found: [2, 5], note: ['5'] });
    s('Graphemes: 1', '<code>Intl.Segmenter</code> gives what a user calls one character.', { done: [0, 1, 2, 3, 4, 5, 6, 7], note: ['1 grapheme'], k: 'Count and cut by grapheme for user text.' });
  }, 'LENGTH', [['one pair', 'terra'], ['counted', 'sage'], ['joiner', 'gold']]);

  R('string-intl-locale', 'Sorting and formatting by language', 'words: b, a, Z, ä', ['how', 'result'], [
    ['Default sort', 'Compares code units: capitals first, ä last.', ['sort()', 'Z,a,b,ä']],
    ['localeCompare', 'Follows the language (German here).', ['locale', 'a,ä,b,Z']],
    ['Numbers in India', 'Lakh and crore grouping.', ['en-IN', '12,34,567.5']],
    ['In the US', 'Groups of three.', ['en-US', '1,234,567.5']],
    ['In Germany', 'Dot and comma swap roles.', ['de-DE', '1.234.567,5']],
    ['Reuse the collator', 'Create <code>Intl.Collator</code> once and pass <code>collator.compare</code>. Use <code>{ numeric: true }</code> so "file10" follows "file9".', null, 'cache it', 'Never hand-format numbers or sort names by code.']
  ], 'LOCALE');

  A('regex-basics', 'A pattern walking a string', '/\\d+/g over "a12b345"', ['a', '1', '2', 'b', '3', '4', '5'], function (c, s) {
    s('The pattern', '<code>\\d</code> is a digit, <code>+</code> means one or more, <code>g</code> means all matches.', { note: ['/\\d+/g'] });
    s('Scan from the left', '"a" does not match, so move on.', { alt: [0], note: ['index 0'] });
    s('First match: "12"', '<code>+</code> is greedy: it takes as many digits as it can.', { found: [1, 2], note: ['"12"'] });
    s('Carry on', '"b" fails.', { found: [1, 2], alt: [3], note: ['index 3'] });
    s('Second match: "345"', 'With <code>g</code>, <code>match</code> returns both.', { found: [1, 2, 4, 5, 6], note: ['["12","345"]'] });
    s('Anchors and classes', '<code>^</code> and <code>$</code> pin to the ends; <code>\\w \\s [a-z]</code> are classes; <code>i</code> ignores case.', { note: ['^ $ \\w \\s'] });
    s('A trap', 'A <code>g</code> regex remembers <code>lastIndex</code>, so calling <code>test</code> twice can alternate true and false.', { note: ['stateful with g'], k: 'Read a regex left to right, one token at a time.' });
  }, 'REGEX');

  R('regex-advanced', 'Groups and lookarounds', 'Each pattern and what it returns.', ['feature', 'match'], [
    ['Named groups', '<code>(?&lt;y&gt;\\d{4})-(?&lt;m&gt;\\d\\d)</code> gives <code>groups.y</code>.', ['named', 'y=2026']],
    ['Lookahead', '<code>\\d+(?=px)</code> on "12px 5em": followed by px, not included.', ['(?=px)', '12']],
    ['Lookbehind', '<code>(?&lt;=₹)\\d+</code> on "₹500".', ['(?<=₹)', '500']],
    ['Greedy', '<code>&lt;.+&gt;</code> on "&lt;a&gt;&lt;b&gt;" takes as much as possible.', ['<.+>', '<a><b>']],
    ['Lazy', '<code>&lt;.+?&gt;</code> takes as little as possible.', ['<.+?>', '<a>']],
    ['matchAll', 'Iterates every match with its groups and index; the regex needs <code>g</code>. Nested repeats like <code>(a+)+</code> can backtrack badly.', null, 'catastrophic backtracking', 'Lookarounds assert without consuming.']
  ], 'REGEX');

  /* ---------------- COLLECTIONS AND ITERATION ---------------- */
  R('map-set', 'Map and Set vs plain objects', 'Both keep insertion order.', ['aspect', 'Object', 'Map'], [
    ['Key types', 'A Map accepts objects, functions and NaN as keys.', ['keys', 'string', 'any']],
    ['Order', 'Objects put integer-like keys first.', ['order', 'mixed', 'inserted']],
    ['Size', 'Maps know it.', ['size', 'count', '.size']],
    ['Default keys', 'An object inherits from its prototype.', ['inherited', 'yes', 'no']],
    ['JSON', 'A Map needs converting first.', ['JSON', 'yes', 'no']],
    ['Set', 'Unique values, using SameValueZero: <code>new Set([1, 1, NaN, NaN])</code> has size 2.', null, 'O(1) has', 'Use Map and Set when keys are data.']
  ], 'KEYED');

  R('set-methods-typed', 'Set algebra and typed arrays', 'A = {1,2,3}, B = {3,4}', ['operation', 'result'], [
    ['union', 'Everything in either.', ['union', '1,2,3,4']],
    ['intersection', 'In both.', ['intersect', '3']],
    ['difference', 'In A, not B.', ['A − B', '1,2']],
    ['symmetricDifference', 'In exactly one.', ['sym diff', '1,2,4']],
    ['isSubsetOf', 'A question, so it returns a boolean.', ['A ⊆ B ?', 'false'], 'ES2025'],
    ['Uint8Array', 'Fixed-type memory: 300 wraps to 300 − 256.', ['U8 = 300', '44']],
    ['Uint8ClampedArray', 'Clamps instead, as used for pixels.', ['clamp 300', '255'], 'binary data', 'Typed arrays hold raw bytes; Sets hold unique values.']
  ], 'SETS');

  F(J, 'iterators', 'What for…of really does', 'Two small protocols.', ['l|laptop|for…of loop|sky', 'i|box|Iterable|gold', 't|cube|Iterator|sage'], [
    ['Ask for an iterator', 'The loop calls <code>obj[Symbol.iterator]()</code>.', ['l>i|[Symbol.iterator]()|sky', 'i>l|iterator|gold'], [], ['iterable']],
    ['next()', 'Returns <code>{ value, done }</code>.', ['l>t|next()|sky', 't>l|1, false|sage'], ['t|at 1|info'], ['iterator']],
    ['Again', 'The iterator remembers its position.', ['l>t|next()|sky', 't>l|2, false|sage'], ['t|at 2|info'], ['stateful']],
    ['Finished', '<code>done: true</code> ends the loop.', ['l>t|next()|sky', 't>l|done: true|terra'], ['t|exhausted|terra'], ['one pass']],
    ['Early exit', 'On <code>break</code> the loop calls <code>return()</code>, so resources can be closed.', ['l>t|return()|terra'], [], ['cleanup']],
    ['Who uses it', 'Spread, destructuring, <code>Array.from</code>, <code>new Map</code>, <code>Promise.all</code>. Arrays, strings, Maps and Sets are built in; plain objects are not.', [], ['i|add it yourself|info'], ['lazy sequences'], 'Implement Symbol.iterator and your object joins the language.']
  ], 'ITERATION');

  F(J, 'generators', 'A generator pauses at yield', 'x = yield 1; yield x * 2; return "end"', ['c|laptop|Caller|sky', 'g|box|Generator|gold'], [
    ['Calling does not run it', '<code>const it = gen()</code> returns a generator object.', ['c>g|gen()|sky'], ['g|not started|info'], ['lazy']],
    ['next()', 'Runs to the first <code>yield</code> and pauses.', ['c>g|next()|sky', 'g>c|1, false|sage'], ['g|paused at yield 1|terra'], ['suspended']],
    ['next(10)', '10 becomes the value of that <code>yield</code>: x = 10. It runs to the next one.', ['c>g|next(10)|gold', 'g>c|20, false|sage'], ['g|paused at yield 2|terra'], ['two-way']],
    ['next()', 'The return value arrives with <code>done: true</code>.', ['c>g|next()|sky', 'g>c|end, true|terra'], ['g|finished|sage'], ['done']],
    ['Infinite sequences', 'A <code>while (true) yield n++</code> is safe: values are produced on demand.', ['c>g|take 3|sky', 'g>c|0 1 2|sage'], [], ['on demand']],
    ['Delegation', '<code>yield*</code> passes through another iterable.', [], ['g|yield*|info'], ['compose'], 'Generators are iterators you write as ordinary code.']
  ], 'YIELD');

  F(J, 'async-iterators', 'for await over pages', 'Each page is fetched when the loop asks.', ['l|laptop|for await loop|sky', 'g|box|async function*|gold', 'a|server|API|sage'], [
    ['Start', '<code>for await (const page of pages())</code> asks for an async iterator.', ['l>g|next()|sky'], [], ['Symbol.asyncIterator']],
    ['Fetch page 1', 'The generator awaits the request.', ['g>a|?page=1|gold', 'a>g|20 items|sage'], ['l|waiting|info'], ['promise']],
    ['Yield it', 'The promise resolves with the page; the loop body runs.', ['g>l|page 1|sage'], ['l|processing|terra'], ['one at a time']],
    ['Only then page 2', 'The next request waits until the body finishes: natural backpressure.', ['l>g|next()|sky', 'g>a|?page=2|gold', 'a>g|7 items|sage'], [], ['no flooding']],
    ['Done', 'No next cursor, so the generator returns.', ['g>l|done: true|terra'], ['l|loop ends|sage'], ['finished']],
    ['Errors and early exit', 'A rejected fetch throws inside the loop, so try/catch works; <code>break</code> closes the generator.', [], ['g|cleanup|info'], ['try / catch'], 'Async iteration reads like a loop and waits like a stream.']
  ], 'ASYNC ITERATION');

  /* ---------------- ASYNC ---------------- */
  F(J, 'callbacks', 'Callbacks, and why promises arrived', 'readFile(path, (err, data) => …)', ['a|laptop|Your code|sky', 'f|db|File system|sage'], [
    ['Pass a function', 'You hand over what to do later.', ['a>f|read, callback|sky'], [], ['call me back']],
    ['Carry on', 'The call returns at once; your code keeps running.', [], ['a|not blocked|sage'], ['async']],
    ['Error first', 'Node’s convention: <code>(err, data)</code>. Check <code>err</code> first.', ['f>a|cb(null, data)|sage'], [], ['convention']],
    ['Nesting', 'Read, then parse, then save: callbacks inside callbacks.', ['a>f|read A|gold', 'a>f|read B|gold', 'a>f|write C|gold'], ['a|pyramid|terra'], ['hard to follow']],
    ['Lost control', 'The callee may call you twice, never, or synchronously. Throws inside do not reach your try/catch.', ['f>a|cb twice?|terra'], ['a|surprised|terra'], ['inversion of control']],
    ['Promisify', 'Wrap it in a promise, or use <code>fs/promises</code>, and write <code>await</code>.', ['f>a|promise|sage'], ['a|await|sage'], ['flat code'], 'Callbacks are still right for events; use promises for one-off results.']
  ], 'CALLBACKS');

  R('promise-combinators', 'all, allSettled, race, any', 'P1 fails at 10 ms, P2 ok at 20, P3 ok at 30.', ['method', 'settles', 'gives'], [
    ['Promise.all', 'Fails fast on the first rejection; otherwise all values in input order.', ['all', '10 ms', 'reject P1']],
    ['allSettled', 'Waits for every one and reports each status. Never rejects.', ['settled', '30 ms', '3 reports']],
    ['race', 'The first to settle, either way.', ['race', '10 ms', 'reject P1']],
    ['any', 'The first to <b>fulfil</b>; rejects only if all fail (AggregateError).', ['any', '20 ms', 'P2 value']],
    ['Others keep running', 'Combinators do not cancel anything. Use AbortController for that.', null, 'no cancel'],
    ['Empty input', '<code>all([])</code> fulfils at once, <code>any([])</code> rejects and <code>race([])</code> never settles.', null, 'edge cases', 'all = need everything; any = need one; allSettled = need the report.']
  ], 'COMBINATORS');

  T(J, 'timers-debounce-throttle', 'Debounce and throttle on a timeline', 'Events at 0, 1, 2, 6, 7. Wait = 3.', 4, 12, function (t) {
    var ev = [0, 1, 2, 6, 7];
    t.set(0, 0, 't'); for (var i = 0; i <= 10; i++) t.set(0, i + 1, i); t.set(1, 0, 'events'); t.set(2, 0, 'throttle'); t.set(3, 0, 'debounce');
    t.step('Timers are minimums', '<code>setTimeout(fn, 0)</code> still waits for the stack to empty. Five events arrive.', { note: ['delay ≥ ms'] });
    ev.forEach(function (e) { t.set(1, e + 1, '●'); });
    t.step('The events', 'Two bursts.', { cur: ev.map(function (e) { return [1, e + 1]; }), note: ['5 events'] });
    t.set(2, 1, 'run'); t.step('Throttle at 0', 'Run at once, then ignore for 3.', { cur: [[2, 1]] });
    t.set(2, 7, 'run'); t.step('Throttle at 6', 'The next allowed event runs; 7 is ignored.', { cur: [[2, 7]] });
    t.set(3, 6, 'run'); t.step('Debounce at 5', 'Each event restarts the timer. It fires 3 after the last one of the burst.', { cur: [[3, 6]] });
    t.set(3, 11, 'run'); t.step('Debounce at 10', 'Once more for the second burst.', { cur: [[3, 11]] });
    t.step('Cancel and clean up', 'Keep the id and <code>clearTimeout</code> it; clear intervals when a component goes away.', { note: ['clearTimeout'], k: 'Throttle for scrolling; debounce for typing.' });
  }, { nt: 'TIMELINE' });

  F(J, 'retry-timeout-abort', 'Retry, time out, cancel', 'base = 100 ms, up to 3 tries.', ['c|laptop|Client|sky', 's|server|Service|sage'], [
    ['Attempt 1', 'The server answers 503.', ['c>s|GET|sky', 's>c|503|terra'], ['s|overloaded|terra'], ['transient']],
    ['Back off', 'Wait 100 ms plus random jitter, so clients do not retry in step.', [], ['c|wait 100 ms|gold'], ['base × 2^n']],
    ['Attempt 2 times out', '<code>AbortSignal.timeout(2000)</code> cancels a stalled request.', ['c>s|GET + signal|sky'], ['c|aborted|terra'], ['timeout']],
    ['Back off longer', '200 ms this time.', [], ['c|wait 200 ms|gold'], ['exponential']],
    ['Attempt 3', 'Success.', ['c>s|GET|sky', 's>c|200|sage'], ['c|done|sage'], ['3rd time']],
    ['What not to retry', '4xx errors will fail again, and non-idempotent calls may repeat a side effect.', ['s>c|400|terra'], ['c|give up|terra'], ['retry wisely']],
    ['Cancel by the user', 'Call <code>controller.abort()</code>, for example when the page changes.', ['c>s|abort()|terra'], ['c|AbortError|info'], ['AbortController'], 'Bound the attempts, grow the wait, honour cancellation.']
  ], 'RESILIENCE');

  T(J, 'concurrency-pool', 'At most two at a time', 'Durations: A=3, B=1, C=2, D=1, E=2.', 3, 6, function (t) {
    t.set(0, 0, 't'); for (var i = 1; i <= 5; i++) t.set(0, i, i); t.set(1, 0, 'slot 1'); t.set(2, 0, 'slot 2');
    function put(r, from, to, v) { var o = []; for (var k = from; k <= to; k++) { t.set(r, k, v); o.push([r, k]); } return o; }
    t.step('Five tasks, limit 2', '<code>Promise.all</code> would start all five at once.', { note: ['pool of 2'] });
    t.step('A and B start', 'Both slots are full; C, D and E wait.', { cur: put(1, 1, 3, 'A').concat(put(2, 1, 1, 'B')), note: ['queue C D E'] });
    t.step('B ends: C starts', 'A finished slot takes the next task at once.', { cur: put(2, 2, 3, 'C'), note: ['queue D E'] });
    t.step('A and C end at 3', 'D and E start.', { cur: put(1, 4, 4, 'D').concat(put(2, 4, 5, 'E')), note: ['queue empty'] });
    t.step('Done at 5', 'One at a time would take 9; all at once 3, but with five requests open.', { used: put(2, 4, 5, 'E'), note: ['total 5'] });
    t.step('How to write it', 'Start <code>limit</code> async workers that each loop: take the next index, await the task, store the result by index.', { note: ['results keep order'], k: 'Limit what is in flight, not what is queued.' });
  }, { nt: 'POOL' });

  G(J, 'promise-from-scratch', 'The states of a promise', 'What then() returns and when.', { p: [-3, 0], f: [0, -1.6], r: [0, 1.6], t: [3, -1.6], c: [3, 1.6] }, [['p', 'f'], ['p', 'r'], ['f', 't'], ['r', 'c']], function (s) {
    var all = [['p', 'f'], ['p', 'r'], ['f', 't'], ['r', 'c']];
    s('Pending', 'The executor runs immediately and receives <code>resolve</code> and <code>reject</code>.', { edges: all, cur: 'p', note: ['state, value'] });
    s('then before settling', 'Callbacks are stored in a queue.', { edges: all, cur: 'p', q: ['t', 'c'], note: ['remember them'] });
    s('resolve(v)', 'State changes once, to fulfilled. Later calls are ignored.', { edges: all, tree: [['p', 'f']], cur: 'f', note: ['settle once'] });
    s('Run callbacks later', 'Always in a microtask, never synchronously, even if already settled.', { edges: all, tree: [['p', 'f'], ['f', 't']], cur: 't', vis: ['f'], note: ['queueMicrotask'] });
    s('then returns a new promise', 'The callback’s return value resolves it; a returned promise is followed; a throw rejects it.', { edges: all, tree: [['f', 't']], cur: 't', note: ['chaining'] });
    s('Rejection', 'With no handler for it, the reason passes down the chain to the next <code>catch</code>.', { edges: all, tree: [['p', 'r'], ['r', 'c']], cur: ['r', 'c'], note: ['propagates'], k: 'A state machine plus a queue of callbacks.' });
  }, { dir: true, text: { p: 'pend', f: 'ok', r: 'fail', t: 'then', c: 'catch' }, nt: 'PROMISE' });

  /* ---------------- BUILT-INS ---------------- */
  R('json', 'What survives JSON.stringify', 'Only data makes the trip.', ['value', 'becomes'], [
    ['Undefined and functions', 'Object keys holding them vanish.', ['{a:undef}', '{}']],
    ['In arrays', 'They become null to keep positions. NaN and Infinity also become null.', ['[undef,NaN]', '[null,null]']],
    ['Dates', 'Turned into ISO strings by <code>toJSON</code>, and not turned back.', ['new Date(0)', '"1970-…"']],
    ['Map and Set', 'Empty objects: convert with <code>Object.fromEntries</code> first.', ['new Map', '{}']],
    ['BigInt', 'Throws.', ['10n', 'TypeError']],
    ['Hooks', '<code>toJSON()</code> controls output; a <b>replacer</b> filters; a <b>reviver</b> rebuilds values on parse. Cycles throw.', null, 'replacer, reviver', 'Validate what you parse: it is untrusted input.']
  ], 'JSON');

  R('dates', 'Date surprises, in India', 'A Date is milliseconds since 1970 UTC.', ['code', 'gives'], [
    ['Months start at 0', '<code>new Date(2026, 0, 31)</code> is 31 January.', ['month 0', 'January']],
    ['Month arithmetic overflows', 'Adding a month to 31 January gives "31 February", which rolls over.', ['Jan31 +1m', '3 Mar']],
    ['A date-only string is UTC', '<code>new Date("2026-01-01")</code> is midnight UTC: 05:30 in India.', ['"…01-01"', '05:30 IST'], 'UTC'],
    ['With a time it is local', '<code>"2026-01-01T00:00"</code> is local midnight.', ['"…T00:00"', '00:00 IST'], 'local'],
    ['Store and send', 'Keep UTC ISO strings or epoch numbers; convert to a zone only to display.', ['toISOString', '…Z']],
    ['The future', '<code>Temporal</code> fixes these problems; check your runtime before relying on it, or use a library.', null, 'Temporal', 'Know whether a value is UTC or local.']
  ], 'DATES');

  R('intl-formatting', 'Intl formatters', 'No library needed.', ['formatter', 'output'], [
    ['Currency, en-IN', '<code>style: "currency", currency: "INR"</code> on 1234567.', ['INR', '₹12,34,567.00']],
    ['Compact', '<code>notation: "compact"</code>.', ['compact', '12L']],
    ['Date', '<code>dateStyle: "medium"</code> for en-IN.', ['date', '28 Dec 2026']],
    ['Relative time', '<code>numeric: "auto"</code> for −1 day.', ['relative', 'yesterday']],
    ['Plural rules', 'The ordinal category of 2 is "two": 2nd.', ['ordinal 2', 'two']],
    ['List', 'Joins with the language’s "and".', ['list', 'a, b, and c']],
    ['Cache them', 'Creating a formatter is the expensive part: make it once and call <code>format</code> many times.', null, 'reuse', 'Let Intl handle language rules.']
  ], 'INTL');

  R('bigint', 'Integers without limit', 'The n suffix.', ['expression', 'result'], [
    ['Huge values stay exact', '2 to the 64th power.', ['2n ** 64n', '18446…616']],
    ['Division truncates', 'Towards zero.', ['5n / 2n', '2n']],
    ['', 'Also for negatives.', ['-5n / 2n', '-2n']],
    ['No mixing', '<code>1n + 1</code> throws; convert on purpose.', ['1n + 1', 'TypeError']],
    ['Loose equality works', 'Strict equality sees different types.', ['1n == 1', 'true']],
    ['', 'Different types.', ['1n === 1', 'false']],
    ['Limits', 'No <code>Math</code> functions, no decimals, and JSON cannot serialise it.', null, 'send as string', 'Use it for big ids and exact large integers.']
  ], 'BIGINT');

  F(J, 'proxy', 'A Proxy stands in front of an object', 'new Proxy(target, handler)', ['c|laptop|Your code|sky', 'p|lock|Proxy + traps|gold', 't|box|Target|sage'], [
    ['Wrap', 'Operations on the proxy run the handler’s traps.', [], ['p|get, set…|info'], ['interception']],
    ['Read', 'The <code>get</code> trap can log, then forward.', ['c>p|p.name|sky', 'p>t|read|gold', 't>c|"Asha"|sage'], [], ['logging']],
    ['Missing property', 'Return a default, or throw on a typo.', ['c>p|p.nmae|sky', 'p>c|throws|terra'], ['p|no such key|terra'], ['strict objects']],
    ['Write', 'The <code>set</code> trap validates before storing.', ['c>p|p.age = -1|terra', 'p>c|rejected|terra'], [], ['validation']],
    ['Valid write', 'Forwarded with <code>Reflect.set</code>, returning true.', ['c>p|p.age = 30|sky', 'p>t|set|sage'], ['t|age 30|sage'], ['forward']],
    ['Used for', 'Reactive frameworks, mocks and access control. <code>Proxy.revocable</code> can switch it off.', [], ['p|revoke()|info'], ['has a cost'], 'Traps see every operation; keep them small.']
  ], 'PROXY');

  F(J, 'reflect', 'Reflect: operations as functions', 'One method per Proxy trap.', ['c|laptop|Your code|sky', 'r|chip|Reflect|gold', 'o|box|Object|sage'], [
    ['Same operations', '<code>get, set, has, deleteProperty, ownKeys, apply, construct</code> …', [], ['r|mirrors the language|info'], ['namespace']],
    ['Forwarding in a trap', '<code>Reflect.get(t, key, receiver)</code> keeps getters bound to the right <code>this</code>.', ['c>r|get|sky', 'r>o|with receiver|gold'], [], ['use in proxies']],
    ['Return instead of throw', '<code>Reflect.defineProperty</code> answers false where <code>Object.defineProperty</code> throws.', ['c>r|define|sky', 'r>c|false|terra'], [], ['boolean result']],
    ['All own keys', '<code>ownKeys</code> includes symbols and non-enumerable names.', ['c>r|ownKeys|sky', 'r>c|all keys|sage'], [], ['complete list']],
    ['Call and construct', '<code>Reflect.apply(fn, thisArg, args)</code> and <code>Reflect.construct(C, args)</code>.', ['c>r|construct|sky', 'r>o|new C|sage'], [], ['dynamic calls'], 'Reflect pairs with Proxy: trap, then forward.']
  ], 'REFLECT');

  R('well-known-symbols', 'Symbols that change language behaviour', 'Define one, and the language calls it.', ['symbol', 'controls'], [
    ['iterator', 'Makes an object work with <code>for…of</code> and spread.', ['iterator', 'for…of']],
    ['asyncIterator', 'For <code>for await</code>.', ['asyncIter', 'for await']],
    ['toPrimitive', 'Decides the value in <code>+obj</code> or string conversion.', ['toPrimitive', 'coercion']],
    ['toStringTag', 'Changes <code>[object X]</code>.', ['stringTag', '[object X]']],
    ['hasInstance', 'Customises <code>instanceof</code>.', ['hasInstance', 'instanceof']],
    ['Reliable type checks', '<code>Array.isArray</code>, and <code>Object.prototype.toString.call(null)</code> → "[object Null]". <code>typeof</code> and <code>instanceof</code> have gaps.', null, 'check properly', 'Hooks let your objects behave like built-ins.']
  ], 'HOOKS');

  G(J, 'error-types-custom', 'An error class hierarchy', 'class ValidationError extends AppError extends Error', { e: [0, -1.9], t: [-2.8, -.2], g: [-.8, -.2], a: [2.2, -.2], v: [2.2, 1.6] }, [['t', 'e'], ['g', 'e'], ['a', 'e'], ['v', 'a']], function (s) {
    var all = [['t', 'e'], ['g', 'e'], ['a', 'e'], ['v', 'a']];
    s('Built-in errors', '<code>TypeError</code>, <code>RangeError</code> and others extend <code>Error</code>.', { edges: [['t', 'e'], ['g', 'e']], hide: ['a', 'v'], cur: ['t', 'g'], note: ['name, message, stack'] });
    s('Your base class', '<code>class AppError extends Error</code>; call <code>super(message)</code> and set <code>name</code>.', { edges: [['t', 'e'], ['g', 'e'], ['a', 'e']], hide: ['v'], cur: 'a', note: ['domain errors'] });
    s('A specific one', 'Add fields such as <code>field</code> or <code>statusCode</code>.', { edges: all, cur: 'v', note: ['extra data'] });
    s('instanceof walks up', 'A ValidationError is also an AppError and an Error.', { edges: all, cur: ['v', 'a', 'e'], tree: [['v', 'a'], ['a', 'e']], note: ['catch by family'] });
    s('Handle what you know', 'Branch on the class; rethrow everything else.', { edges: all, cur: 'v', vis: ['t', 'g'], note: ['else throw'] });
    s('Throw errors, not strings', 'Only Error objects carry a stack trace.', { edges: all, vis: ['e', 't', 'g', 'a', 'v'], note: ['always an Error'], k: 'A small hierarchy makes handling precise.' });
  }, { dir: true, text: { e: 'Error', t: 'Type', g: 'Range', a: 'App', v: 'Valid' }, nt: 'ERRORS' });

  F(J, 'error-cause-aggregate', 'Wrap errors without losing the cause', 'DB → repository → service.', ['d|db|Database|lilac', 'r|server|Repository|sage', 's|server|Service|gold'], [
    ['The root failure', 'The driver throws "connection reset".', ['d>r|ECONNRESET|terra'], ['r|caught|terra'], ['low level']],
    ['Add context', '<code>new Error("load user 7 failed", { cause: err })</code>', ['r>s|wrapped|gold'], ['s|two layers|info'], ['ES2022 cause']],
    ['Walk the chain', 'A logger follows <code>err.cause</code> until it ends.', [], ['s|cause → cause|info'], ['root visible']],
    ['Several at once', '<code>Promise.any</code> with every attempt failing throws an <b>AggregateError</b> with <code>errors[]</code>.', ['d>r|3 failures|terra', 'r>s|AggregateError|terra'], [], ['many errors']],
    ['Add, do not replace', 'Never drop the original, and never show internal causes to users.', [], ['s|log all, show little|sage'], ['safe output'], 'Each layer adds meaning; the cause keeps the truth.']
  ], 'CAUSE');

  F(J, 'async-error-pitfalls', 'Errors that slip past try/catch', 'Four classic mistakes.', ['c|laptop|Your function|sky', 'p|cube|Promise|gold', 'h|lock|catch block|sage'], [
    ['return without await', '<code>try { return fetchData() } catch {}</code> leaves before the rejection happens.', ['c>p|return|sky', 'p>c|rejects later|terra'], ['h|never runs|terra'], ['await inside try']],
    ['return await', 'Now the rejection is raised inside the try.', ['c>p|await|sky', 'p>h|caught|sage'], ['h|handled|sage'], ['the fix']],
    ['forEach with async', 'It ignores the returned promises: code continues early and errors go unhandled.', ['c>p|forEach(async)|terra'], ['c|already moved on|terra'], ['use for…of']],
    ['Wait for all', '<code>await Promise.all(items.map(async …))</code>, or a loop with await.', ['c>p|Promise.all|sky', 'p>h|first error|sage'], [], ['parallel, caught']],
    ['Unhandled rejection', 'A promise with no handler: Node exits by default.', ['p>c|boom|terra'], ['c|crash|terra'], ['attach a catch']],
    ['Timers and events', 'A throw inside <code>setTimeout</code> is outside your try: wrap it in a promise or catch inside.', ['c>p|setTimeout|gold'], ['h|wrong stack|terra'], ['catch where it runs'], 'If you did not await it, you did not catch it.']
  ], 'PITFALLS');
})();
