/* JS LAB: language basics, functions and objects */
(function () {
  var V = window.ARCVIZ; if (!V || !V.h) return;
  var H = V.h, J = 'jslab', F = H.flow, T = H.tbl, G = H.graph;
  function cells(r, n) { var o = []; for (var i = 0; i < n; i++) o.push([r, i]); return o; }
  // trace table: steps = [title, text, row|null, note, key]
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

  G(J, 'variables-scope', 'Scope: names are looked up outward', 'A block inside a function inside the module.', { g: [-2.8, -1.6], f: [0, 0], b: [2.8, 1.6] }, [['b', 'f'], ['f', 'g']], function (s) {
    s('Three keywords', '<code>var</code> belongs to the whole function; <code>let</code> and <code>const</code> belong to the nearest block <code>{ }</code>.', { note: ['var, let, const'] });
    s('Outer scope', '<code>const tax = 0.1</code> is declared at the top.', { cur: 'g', note: ['top: tax'] });
    s('Function scope', '<code>function total() { var sum = 100 … }</code>', { cur: 'f', note: ['fn: sum'] });
    s('Block scope', 'Inside <code>if { let off = 5; var tag = "A" }</code>: <code>off</code> stays in the block, <code>tag</code> belongs to the function.', { cur: 'b', note: ['block: off', 'fn: sum, tag'] });
    s('Lookup walks outward', 'Reading <code>tax</code> in the block: not here, not in the function, found at the top.', { cur: 'g', vis: ['b', 'f'], tree: [['b', 'f'], ['f', 'g']], note: ['nearest wins'] });
    s('Not inward', 'After the block, <code>off</code> throws a ReferenceError, but <code>tag</code> still works.', { cur: 'f', alt: 'b', note: ['off: gone', 'tag: "A"'] });
    s('const is not frozen', '<code>const u = {n: 1}; u.n = 2</code> is fine. Only rebinding <code>u = {}</code> throws.', { vis: ['g', 'f', 'b'], note: ['binding, not value'], k: 'Use const by default, let when you must reassign.' });
  }, { dir: true, text: { g: 'top', f: 'total()', b: 'if {}' }, nt: 'SCOPES', nw: 1.2 });

  R('hoisting-tdz', 'Hoisting and the temporal dead zone', 'log(a, f); var a = 1; let b = 2; function f() {}', ['moment', 'f', 'var a', 'let b'], [
    ['Creation phase', 'Before any line runs, every declaration is registered.', ['create', 'function', 'undef', 'TDZ'], 'register first'],
    ['Line 1 runs', '<code>f</code> is fully usable and <code>a</code> reads as <code>undefined</code>.', ['log', 'function', 'undef', 'TDZ']],
    ['The dead zone', 'Reading <code>b</code> here throws a <b>ReferenceError</b>: it exists but is not initialised.', null, 'TDZ'],
    ['var a = 1', 'Now the value is assigned.', ['a = 1', 'function', '1', 'TDZ']],
    ['let b = 2', 'The declaration line ends the dead zone.', ['b = 2', 'function', '1', '2']],
    ['Expressions and classes', '<code>var g = () => 1</code> is <code>undefined</code> until that line, so calling it early fails. A <code>class</code> is in the dead zone until declared.', null, 'declare before use', 'Declarations are hoisted; initialisation happens line by line.']
  ], 'HOISTING');

  R('primitives-literals', 'Seven primitives, and typeof', 'Everything else is an object.', ['value', 'typeof'], [
    ['Text', 'Strings are immutable.', ['"hi"', 'string']],
    ['Numbers', 'One type for integers and decimals, plus <code>NaN</code>, <code>Infinity</code> and <code>-0</code>.', ['42', 'number']],
    ['Big integers', 'The <code>n</code> suffix.', ['10n', 'bigint']],
    ['undefined', 'Declared but no value. <code>true</code>/<code>false</code> give "boolean".', ['undefined', 'undefined']],
    ['null: the famous bug', '<code>typeof null</code> is "object", for historical reasons. Test with <code>x === null</code>.', ['null', 'object'], 'a 1995 bug'],
    ['Symbol', 'A unique key.', ['Symbol()', 'symbol']],
    ['Arrays are objects', 'Use <code>Array.isArray</code> to tell them apart.', ['[1, 2]', 'object']],
    ['Functions', 'Objects too, but typeof says "function".', ['() => 1', 'function'], 'value vs object', 'Primitives are compared by value; objects by reference.']
  ], 'TYPES');

  R('type-coercion', 'What JavaScript converts for you', 'ToString, ToNumber, ToBoolean.', ['expression', 'result'], [
    ['+ with a string', 'If either side is a string, <code>+</code> concatenates.', ["'5' + 1", '"51"']],
    ['- is numeric', 'Other arithmetic converts to numbers.', ["'5' - 1", '4']],
    ['Empty string', 'It becomes zero.', ["+''", '0']],
    ['null and undefined', '<code>null</code> converts to 0.', ['null + 1', '1']],
    ['', '<code>undefined</code> converts to NaN.', ['undef + 1', 'NaN']],
    ['Truthiness', 'Any non-empty string is truthy, even "0".', ["!!'0'", 'true']],
    ['Objects first', 'ToPrimitive calls <code>valueOf</code> / <code>toString</code>: arrays become joined strings.', ['[1] + [2]', '"12"']],
    ['Falsy values', 'Only <code>false, 0, -0, 0n, "", null, undefined, NaN</code>.', null, '8 falsy', 'Convert explicitly with Number() or String() when it matters.']
  ], 'COERCION');

  R('equality-truthiness', '==, === and Object.is', 'The same pairs, three rules.', ['a , b', '==', '===', 'is'], [
    ['Number and string', '<code>==</code> converts the types; <code>===</code> never does.', ["1 , '1'", '✓', '✗', '✗']],
    ['Zero and empty', 'Loose equality surprises.', ["0 , ''", '✓', '✗', '✗']],
    ['null and undefined', 'Loosely equal only to each other.', ['null,undef', '✓', '✗', '✗']],
    ['null and 0', 'Not equal, despite <code>null &gt;= 0</code> being true.', ['null , 0', '✗', '✗', '✗']],
    ['NaN', 'Never equal to itself, except with <code>Object.is</code>.', ['NaN,NaN', '✗', '✗', '✓']],
    ['Signed zero', 'Only <code>Object.is</code> tells them apart.', ['0 , -0', '✓', '✓', '✗']],
    ['Two arrays', 'Different objects: compared by reference.', ['[] , []', '✗', '✗', '✗'], 'identity', 'Use === (and x == null when you mean null or undefined).']
  ], 'EQUALITY');

  R('operators', 'Operators that cause bugs', 'Modern operators and precedence.', ['expression', 'result'], [
    ['Remainder', '<code>%</code> keeps the sign of the left side.', ['-7 % 3', '-1']],
    ['Power', '<code>**</code> groups from the right: 3² first, then 2⁹.', ['2**3**2', '512']],
    ['|| takes the first truthy', 'So a real 0 is lost.', ['0 || 10', '10']],
    ['?? only skips null/undefined', 'Zero survives.', ['0 ?? 10', '0']],
    ['Optional chaining', '<code>a?.b</code> stops at null or undefined instead of throwing.', ['null?.x', 'undefined']],
    ['Chained comparison', '<code>3 &lt; 2</code> is false, and <code>false &lt; 1</code> is true!', ['3 < 2 < 1', 'true'], 'write a < b && b < c', 'Add parentheses when precedence is not obvious.']
  ], 'OPERATORS');

  H.arr(J, 'bitwise', 'Bits of 5 and 3', 'Eight of the 32 bits.', ['0', '0', '0', '0', '0', '1', '0', '1'], function (c, s) {
    function set(n) { var b = (n >>> 0).toString(2); while (b.length < 8) b = '0' + b; b = b.slice(-8); for (var i = 0; i < 8; i++) c.a[i].v = b[i]; var on = []; for (i = 0; i < 8; i++) if (b[i] === '1') on.push(i); return on; }
    s('5 in binary', '4 + 1.', { hi: set(5), note: ['5'] });
    s('3 in binary', '2 + 1.', { hi: set(3), note: ['3'] });
    s('5 & 3 = 1', 'AND: a bit is set only if set in both.', { found: set(5 & 3), note: ['1'] });
    s('5 | 3 = 7', 'OR: set in either.', { found: set(5 | 3), note: ['7'] });
    s('5 ^ 3 = 6', 'XOR: set in exactly one.', { found: set(5 ^ 3), note: ['6'] });
    s('5 << 1 = 10', 'Shifting left doubles.', { found: set(5 << 1), note: ['10'] });
    s('~5 = -6', 'NOT flips all 32 bits; in two’s complement that reads as −6 (that is, −x − 1).', { alt: set(~5), note: ['-6'] });
    s('Limits', 'Operands are cut to 32-bit signed integers: <code>2**32 | 0</code> is 0. <code>&gt;&gt;&gt;</code> gives an unsigned result.', { note: ['32 bits only'], k: 'Bit tricks are only safe within 32 bits.' });
  }, { flat: true, nt: 'VALUE', legend: [['set bits', 'terra'], ['result', 'gold'], ['flipped', 'lilac']] });

  R('control-flow', 'switch falls through', 'switch (2) { case 1, case 2, case 3: break, default }', ['clause', 'match?', 'runs'], [
    ['case 1', 'Compared with <code>===</code>: no match.', ['case 1', 'no', '-']],
    ['case 2 matches', 'Its code runs, and there is no <code>break</code>.', ['case 2', 'yes', 'two']],
    ['Falls through', 'The next case runs <b>without</b> being compared.', ['case 3', '(skip)', 'three'], 'fall-through'],
    ['break', 'Leaves the switch, so default does not run.', ['default', '-', '-']],
    ['Loops', '<code>for…of</code> gives values; <code>for…in</code> gives keys (and inherited ones). <code>break</code> and <code>continue</code> accept labels.', null, 'of = values', 'End each case with break or return unless you mean to fall through.']
  ], 'SWITCH');

  R('error-handling-basics', 'try, throw, catch, finally', 'Which lines run?', ['block', 'prints'], [
    ['try begins', 'Code runs normally.', ['try', 'A']],
    ['throw', 'The rest of the try block is skipped.', ['throw', '-'], 'jump to catch'],
    ['catch', 'Receives the thrown value. Throw <code>Error</code> objects, for the stack trace.', ['catch', 'B: bad']],
    ['finally', 'Runs whether or not anything was thrown.', ['finally', 'C']],
    ['Continue', 'Handled, so the program carries on.', ['after', 'D']],
    ['A trap', 'A <code>return</code> inside <code>finally</code> overrides the try’s return and swallows errors.', null, 'no return in finally', 'finally is for cleanup, not for results.']
  ], 'ERRORS');

  R('strict-mode-asi', 'Sloppy vs strict mode', 'ES modules and classes are always strict.', ['code', 'sloppy', 'strict'], [
    ['Undeclared assignment', 'A typo creates a global, or throws.', ['x = 1', 'global', 'RefError']],
    ['this in a plain call', 'The global object, or undefined.', ['f() this', 'global', 'undefined']],
    ['Writing a read-only value', 'Silently ignored, or an error.', ['frozen.a=2', 'ignored', 'TypeError']],
    ['Duplicate parameter names', 'Allowed, or a syntax error.', ['f(a, a)', 'allowed', 'SyntaxErr']],
    ['ASI trap', '<code>return</code> followed by a new line returns <b>undefined</b>: a semicolon is inserted.', ['return ↵{}', 'undefined', 'undefined'], 'same line!'],
    ['Lines starting with ( or [', 'They can join the previous line. Terminate statements with semicolons, or know the rule.', null, 'ASI', 'Write modules: you get strict mode for free.']
  ], 'MODES');

  G(J, 'value-vs-reference', 'Copying a value vs copying a reference', 'Numbers copy; objects are shared.', { a: [-3, -1.8], va: [-.4, -1.8], b: [-3, -.3], vb: [-.4, -.3], o: [-3, 1], p: [-3, 2.3], x: [-.4, 1.6], n: [2.4, 1.6] }, [['a', 'va'], ['b', 'vb'], ['o', 'x'], ['p', 'x'], ['p', 'n']], function (s) {
    var prim = [['a', 'va'], ['b', 'vb']];
    s('let a = 1; let b = a', 'Each variable holds its <b>own copy</b>.', { edges: prim, hide: ['o', 'p', 'x', 'n'], cur: ['b', 'vb'], note: ['two values'] });
    s('b = 2', '<code>a</code> is unaffected.', { edges: prim, hide: ['o', 'p', 'x', 'n'], cur: 'vb', txt: { vb: '2' }, note: ['a = 1, b = 2'] });
    s('o = {x: 1}; p = o', 'Both variables point to <b>one</b> object.', { edges: prim.concat([['o', 'x'], ['p', 'x']]), hide: ['n'], cur: ['p', 'x'], txt: { vb: '2' }, note: ['one object'] });
    s('p.x = 9', 'The change is visible through <code>o</code> too.', { edges: prim.concat([['o', 'x'], ['p', 'x']]), hide: ['n'], cur: 'x', txt: { vb: '2', x: 'x: 9' }, note: ['o.x is 9'] });
    s('Reassigning a parameter', 'Inside <code>f(p)</code>, <code>p = {}</code> repoints only the local name; the caller’s object is untouched.', { edges: prim.concat([['o', 'x'], ['p', 'n']]), cur: ['p', 'n'], txt: { vb: '2', x: 'x: 9' }, note: ['pass by sharing'] });
    s('The rule', 'Arguments are passed by value, and for objects that value is a reference. Copy before you mutate.', { edges: prim.concat([['o', 'x'], ['p', 'n']]), vis: ['a', 'va', 'b', 'vb', 'o', 'x', 'p', 'n'], txt: { vb: '2', x: 'x: 9' }, note: ['copy to protect'], k: 'Mutation is shared; reassignment is local.' });
  }, { dir: true, text: { a: 'a', va: '1', b: 'b', vb: '1', o: 'o', p: 'p', x: 'x: 1', n: '{}' }, nt: 'MEMORY' });

  R('numbers-math', 'Numbers are 64-bit floats', 'Exact integers only up to 2^53 − 1.', ['expression', 'result'], [
    ['Decimals are approximate', 'Binary cannot store 0.1 exactly.', ['0.1 + 0.2', '0.300…04']],
    ['Compare with a tolerance', '<code>Math.abs(a - b) &lt; Number.EPSILON</code>.', ['≈ 0.3 ?', 'true']],
    ['Safe integer limit', 'Past 2^53, neighbours collapse.', ['2**53 + 1', '2**53'], 'use BigInt'],
    ['Rounding halves', '<code>Math.round</code> rounds .5 up, towards +∞.', ['round(-1.5)', '-1']],
    ['Parsing', '<code>parseInt</code> reads a leading number.', ["parseInt'8px", '8']],
    ['', '<code>Number()</code> requires the whole string.', ["Number'8px", 'NaN']],
    ['Testing NaN', '<code>NaN === NaN</code> is false: use <code>Number.isNaN</code>.', ['isNaN(NaN)', 'true'], 'isNaN, not ===', 'For money use integer paise or cents.']
  ], 'NUMBERS');

  R('functions-basics', 'Four ways to write a function', 'They differ in three ways.', ['form', 'hoisted', 'own this', 'new'], [
    ['Declaration', '<code>function add(a, b) {}</code> can be called before its line.', ['declare', '✓', '✓', '✓']],
    ['Expression', '<code>const f = function () {}</code> exists from that line.', ['express', '✗', '✓', '✓']],
    ['Arrow', '<code>(x) =&gt; x * 2</code> takes <code>this</code> and <code>arguments</code> from outside and cannot be constructed.', ['arrow', '✗', '✗', '✗']],
    ['Method shorthand', '<code>{ greet() {} }</code> has its own <code>this</code> but no <code>new</code>.', ['method', '✗', '✓', '✗']],
    ['Functions are values', 'Store them, pass them, return them, give them properties.', null, 'first class', 'Arrows for callbacks; methods for objects.']
  ], 'FUNCTIONS');

  R('parameters', 'What the parameters receive', 'function f(a, b = a * 2, ...rest)', ['call', 'a', 'b', 'rest'], [
    ['One argument', 'The default can use earlier parameters.', ['f(1)', '1', '2', '[]']],
    ['Two arguments', 'The default is ignored.', ['f(1, 5)', '1', '5', '[]']],
    ['Explicit undefined', 'The default applies, and extras go to <code>rest</code>.', ['f(1,undef,3)', '1', '2', '[3]']],
    ['null is a value', 'The default does <b>not</b> apply.', ['f(1, null)', '1', 'null', '[]'], 'only undefined'],
    ['Nothing passed', 'No arity check: <code>a</code> is undefined, so <code>b</code> is NaN.', ['f()', 'undef', 'NaN', '[]']],
    ['Options object', 'For many options prefer <code>f({ size = 10, sort } = {})</code>.', null, 'named parameters', 'Rest collects; arguments is the old, array-like form.']
  ], 'ARGUMENTS');

  G(J, 'closure-patterns', 'A closure keeps its scope alive', 'makeCounter() returns a function that remembers count.', { m: [-3, 0], e1: [0, -1.6], f1: [3, -1.6], e2: [0, 1.6], f2: [3, 1.6] }, [['m', 'e1'], ['f1', 'e1'], ['m', 'e2'], ['f2', 'e2']], function (s) {
    var one = [['m', 'e1'], ['f1', 'e1']], two = one.concat([['m', 'e2'], ['f2', 'e2']]);
    s('The factory', '<code>makeCounter</code> declares <code>count</code> and returns <code>() =&gt; ++count</code>.', { edges: [], hide: ['e1', 'f1', 'e2', 'f2'], cur: 'm', note: ['private state'] });
    s('Call it once', 'A new scope with <code>count = 0</code> is created, and the returned function keeps a link to it.', { edges: one, hide: ['e2', 'f2'], cur: ['e1', 'f1'], note: ['a = makeCounter()'] });
    s('a() → 1', 'The function updates its captured variable.', { edges: one, hide: ['e2', 'f2'], cur: 'e1', txt: { e1: '1' }, note: ['returns 1'] });
    s('a() → 2', 'The value survives between calls, though nothing else can reach it.', { edges: one, hide: ['e2', 'f2'], cur: 'e1', txt: { e1: '2' }, note: ['returns 2'] });
    s('A second counter', '<code>b = makeCounter()</code> gets its <b>own</b> scope, starting at 0.', { edges: two, cur: ['e2', 'f2'], txt: { e1: '2' }, note: ['independent'] });
    s('Where you use it', 'Module pattern, private state, factories, once(), memoize. In loops, <code>let</code> gives each round its own binding.', { edges: two, vis: ['m', 'e1', 'f1', 'e2', 'f2'], txt: { e1: '2' }, note: ['var in loops = one shared'], k: 'A closure is a function plus the variables it captured.' });
  }, { dir: true, text: { m: 'make', e1: '0', f1: 'a()', e2: '0', f2: 'b()' }, nt: 'CLOSURE' });

  R('call-apply-bind', 'Choosing this', 'function greet(word, end) { return word + " " + this.name + end }', ['how', 'this', 'result'], [
    ['call', 'Invoke now, with arguments listed.', ['call', 'asha', 'Hi Asha!']],
    ['apply', 'Invoke now, with arguments in an array.', ['apply', 'ben', 'Yo Ben?']],
    ['bind', 'Returns a <b>new function</b> with this and some arguments fixed. Nothing runs yet.', ['bind', 'asha', '(fn)'], 'later'],
    ['Call the bound one', 'The fixed values are used.', ["bound('.')", 'asha', 'Hey Asha.']],
    ['Cannot be re-bound', '<code>bound.call(ben, ".")</code> still uses asha.', ['bound.call', 'asha', 'Hey Asha.']],
    ['Method borrowing', '<code>Array.prototype.slice.call(arrayLike)</code> uses another type’s method.', null, 'borrowing', 'call = list, apply = array, bind = later.']
  ], 'THIS');

  H.arr(J, 'higher-order-functions', 'Functions that take functions', 'map, filter and reduce over five numbers.', [1, 2, 3, 4, 5], function (c, s) {
    s('The input', 'A higher-order function takes or returns a function.', { note: ['1 2 3 4 5'] });
    [2, 4, 6, 8, 10].forEach(function (v, i) { c.a[i].v = v; });
    s('map(x => x * 2)', 'A new array of the same length. The original is unchanged; here the cubes show the result.', { done: [0, 1, 2, 3, 4], note: ['2 4 6 8 10'] });
    s('filter(x => x > 4)', 'Keeps the items for which the callback returns true.', { found: [2, 3, 4], dim: [0, 1], note: ['6 8 10'] });
    var acc = 0;
    [2, 3, 4].forEach(function (i) { acc += c.a[i].v; s('reduce: add ' + c.a[i].v, 'The callback gets the total so far and the next item.', { hi: [i], dim: [0, 1], note: ['total ' + acc] }); });
    s('Returning a function', 'Higher-order functions also build functions: <code>once(fn)</code>, <code>debounce(fn, ms)</code>, <code>withRetry(fn)</code>.', { done: [2, 3, 4], note: ['sum = 24'], k: 'Pass behaviour in; do not copy the loop around.' });
  }, { flat: true, nt: 'PIPELINE', legend: [['reducing', 'terra'], ['mapped', 'sage'], ['kept', 'gold']] });

  R('currying-composition', 'Currying and composition', 'const add = curry((a, b, c) => a + b + c)', ['call', 'saved', 'returns'], [
    ['add(1)', 'Not enough arguments yet: remember and return a function.', ['add(1)', '[1]', 'fn']],
    ['(2)', 'Still waiting.', ['(2)', '[1,2]', 'fn']],
    ['(3)', 'All three: run it.', ['(3)', '[1,2,3]', '6'], 'arity reached'],
    ['Partial application', 'Fix some arguments now: <code>add.bind(null, 5)</code> or <code>(x) =&gt; add5(x)</code>.', ['add(5)', '[5]', 'fn']],
    ['compose(inc, double)(3)', 'Right to left: double first, then increment.', ['compose', 'x = 3', '7']],
    ['pipe(inc, double)(3)', 'Left to right: increment first.', ['pipe', 'x = 3', '8'], 'order matters', 'Small functions, combined into bigger ones.']
  ], 'COMBINE');

  T(J, 'recursion', 'The call stack of fact(4)', 'fact(n) = n <= 1 ? 1 : n * fact(n - 1)', 6, 3, function (t) {
    t.row(0, ['frame', 'needs', 'returns']);
    t.step('Two parts', 'A <b>base case</b> that stops, and a <b>recursive case</b> that moves towards it.', { note: ['stack is empty'] });
    [4, 3, 2].forEach(function (n, i) { t.row(i + 1, ['fact(' + n + ')', n + ' × f(' + (n - 1) + ')']); t.step('Call fact(' + n + ')', 'It cannot finish until fact(' + (n - 1) + ') returns, so its frame stays.', { cur: [[i + 1, 0], [i + 1, 1]], note: ['depth ' + (i + 1)] }); });
    t.row(4, ['fact(1)', 'base', 1]); t.step('Base case', 'fact(1) returns 1 without recursing.', { cur: cells(4, 3), note: ['depth 4'] });
    [[3, 2], [2, 6], [1, 24]].forEach(function (x) { t.set(x[0], 2, x[1]); t.step('Frame returns ' + x[1], 'Unwinding: each frame multiplies and pops off.', { cur: [[x[0], 2]], used: cells(x[0] + 1, 3), note: ['popping'] }); });
    t.step('Too deep', 'Without a base case, or with a huge n, you get <b>RangeError: Maximum call stack size exceeded</b>. Then use a loop.', { note: ['O(depth) memory'], k: 'Trust the recursive call to solve the smaller problem.' });
  }, { nt: 'CALL STACK' });

  H.tree(J, 'memoization', 'Memoised Fibonacci', 'fib(4) computes fib(2) twice unless we remember it.', [4, 3, 2, 2, 1, 1, 0, 1, 0], function (s) {
    s('The call tree', 'Each node calls two smaller ones: the same work repeats.', { note: ['9 calls'] });
    s('Down the left side', 'fib(4) → fib(3) → fib(2) → fib(1) and fib(0).', { cur: ['n7', 'n8'], q: ['n0', 'n1', 'n3'], note: ['memo {}'] });
    s('Store fib(2)', 'Save the result under its argument.', { cur: 'n3', vis: ['n7', 'n8'], bd: { n3: '=1' }, note: ['memo {2:1}'] });
    s('Store fib(3)', 'fib(1) is the base case.', { cur: 'n1', vis: ['n3', 'n4', 'n7', 'n8'], bd: { n1: '=2' }, note: ['memo {2:1, 3:2}'] });
    s('Cache hit', 'The second fib(2) returns at once: its subtree is never run.', { cur: 'n2', vis: ['n1', 'n3', 'n4', 'n7', 'n8'], hide: ['n5', 'n6'], bd: { n2: 'hit' }, note: ['skipped'] });
    s('Why it matters', 'fib(40) makes about 331 million calls plainly; with a cache it computes 41 values.', { vis: ['n0', 'n1', 'n2', 'n3', 'n4', 'n7', 'n8'], hide: ['n5', 'n6'], bd: { n0: '=3' }, note: ['O(2ⁿ) → O(n)'], k: 'Memoise pure functions; choose the key and the cache size.' });
  }, { nt: 'MEMO' });

  G(J, 'pure-functions-immutability', 'An immutable update shares what did not change', 'Add an item without touching the old state.', { s: [-2.6, -1.2], u: [.2, -2], i: [.2, -.3], n: [-2.6, 1.4], j: [.2, 1.7] }, [['s', 'u'], ['s', 'i'], ['n', 'u'], ['n', 'j']], function (s) {
    var old = [['s', 'u'], ['s', 'i']], neu = old.concat([['n', 'u'], ['n', 'j']]);
    s('Pure function', 'Same input gives the same output, and nothing outside is changed.', { edges: old, hide: ['n', 'j'], note: ['no side effects'] });
    s('The impure way', '<code>state.items.push(x)</code> changes the object every holder shares.', { edges: old, hide: ['n', 'j'], cur: 'i', alt: 's', note: ['mutation'] });
    s('A new outer object', '<code>{ ...state, items: … }</code>', { edges: old.concat([['n', 'u']]), hide: ['j'], cur: 'n', note: ['copy'] });
    s('A new items array', '<code>[...state.items, x]</code> is new, while <code>user</code> is <b>shared</b>.', { edges: neu, cur: 'j', vis: ['u'], note: ['structural sharing'] });
    s('Cheap change detection', '<code>old.items !== new.items</code> tells a UI what to redraw.', { edges: neu, cur: ['i', 'j'], note: ['compare references'] });
    s('Keep effects at the edges', 'Reading the clock, random numbers, the network and the DOM are effects: pass them in or do them outside.', { edges: neu, vis: ['s', 'u', 'i', 'n', 'j'], note: ['testable core'], k: 'Copy what changes, share what does not.' });
  }, { dir: true, text: { s: 'state', u: 'user', i: 'items', n: 'next', j: 'items2' }, nt: 'IMMUTABLE' });

  R('object-basics', 'Keys, values, entries', 'o = { b: 1, 2: "x", a: 3, 1: "y" }', ['method', 'result'], [
    ['Key order', 'Integer-like keys first, ascending; then strings in insertion order.', ['keys', '1,2,b,a'], 'not as written'],
    ['values', 'In the same order.', ['values', 'y,x,1,3']],
    ['entries', 'Pairs, ready for <code>for…of</code> or <code>new Map()</code>.', ['entries', '[k,v] ×4']],
    ['Existence', '<code>Object.hasOwn</code> ignores the prototype; <code>in</code> does not.', ["'toString' in", 'true']],
    ['', 'It is inherited, not own.', ["hasOwn …", 'false']],
    ['Computed and shorthand', '<code>{ [key]: v, name, greet() {} }</code>. Symbol keys are skipped by <code>Object.keys</code>.', null, 'literal syntax', 'Use a Map when keys are data.']
  ], 'OBJECT');

  R('property-descriptors', 'Hidden attributes of a property', 'writable, enumerable, configurable.', ['property', 'write', 'enum', 'config'], [
    ['From a literal', 'All three are true.', ['{a: 1}', '✓', '✓', '✓']],
    ['defineProperty', 'Attributes you leave out default to <b>false</b>.', ['b', '✗', '✗', '✗'], 'defaults false'],
    ['Visibility', '<code>Object.keys</code> and JSON show <code>a</code> only.', null, 'b is hidden'],
    ['Writing b', 'Ignored in sloppy mode, TypeError in strict mode.', null, 'read only'],
    ['Visible but locked', 'Set only <code>enumerable: true</code>.', ['c', '✗', '✓', '✗']],
    ['Accessors', 'An accessor has <code>get</code>/<code>set</code> instead of value and writable. Read them with <code>getOwnPropertyDescriptor</code>.', null, 'get / set', 'Libraries use these to hide and protect properties.']
  ], 'DESCRIPTORS');

  R('freeze-seal', 'Three levels of locking', 'preventExtensions → seal → freeze.', ['action', 'noExtend', 'seal', 'freeze'], [
    ['Add a property', 'All three forbid it.', ['add', '✗', '✗', '✗']],
    ['Delete a property', 'Seal and freeze forbid it.', ['delete', '✓', '✗', '✗']],
    ['Change a value', 'Only freeze forbids it.', ['change', '✓', '✓', '✗']],
    ['Reconfigure', 'Sealed properties are non-configurable.', ['redefine', '✓', '✗', '✗']],
    ['Freeze is shallow', '<code>frozen.inner.x = 2</code> still works. Recurse for a deep freeze.', null, 'one level', 'const protects the name; freeze protects the object.']
  ], 'INTEGRITY');

  G(J, 'copying-objects', 'Shallow copy vs deep copy', 'o = { a: 1, inner: { x: 1 } }', { o: [-3, -1.3], s: [-3, .5], d: [-3, 2.1], i: [.6, -.4], j: [.6, 2.1] }, [['o', 'i'], ['s', 'i'], ['d', 'j']], function (q) {
    var sh = [['o', 'i'], ['s', 'i']], dp = sh.concat([['d', 'j']]);
    q('The original', 'The nested object is held by reference.', { edges: [['o', 'i']], hide: ['s', 'd', 'j'], cur: 'i', note: ['o.inner'] });
    q('Shallow copy', '<code>{ ...o }</code> (also <code>Object.assign</code>, <code>slice</code>) copies the top level only.', { edges: sh, hide: ['d', 'j'], cur: 's', note: ['inner shared'] });
    q('s.inner.x = 9', 'The original changes too.', { edges: sh, hide: ['d', 'j'], cur: 'i', txt: { i: 'x: 9' }, note: ['o.inner.x is 9'] });
    q('structuredClone', 'A deep copy: nested objects, Maps, Sets, Dates and cycles.', { edges: dp, cur: ['d', 'j'], txt: { i: 'x: 9', j: 'x: 9' }, note: ['independent'] });
    q('Its limits', 'Functions and DOM nodes throw; class instances lose their prototype.', { edges: dp, alt: 'j', txt: { i: 'x: 9', j: 'x: 9' }, note: ['data only'] });
    q('The JSON trick', '<code>JSON.parse(JSON.stringify(o))</code> drops undefined and functions and turns Dates into strings.', { edges: dp, vis: ['o', 's', 'd', 'i', 'j'], txt: { i: 'x: 9', j: 'x: 9' }, note: ['lossy'], k: 'Copy only as deep as you are going to change.' });
  }, { dir: true, text: { o: 'o', s: 's', d: 'd', i: 'x: 1', j: 'x: 1' }, nt: 'COPIES' });

  R('destructuring', 'Unpacking arrays and objects', 'By position, or by name.', ['pattern', 'gets'], [
    ['Skip and default', '<code>const [a, , c = 5] = [1, 2]</code>', ['[a,,c=5]', '1, 5']],
    ['Rename with default', '<code>const { x: y = 3 } = {}</code>', ['{x: y=3}', 'y = 3']],
    ['Rest', '<code>const { a, ...rest } = { a:1, b:2, c:3 }</code>', ['{a,...rest}', '{b, c}']],
    ['Swap', '<code>[a, b] = [b, a]</code> needs no temporary.', ['[a,b]=[b,a]', 'swapped']],
    ['Any iterable', 'Sets, Maps and strings work with array patterns.', ["[p,q]='hi'", 'h, i']],
    ['In parameters', '<code>function f({ name = "anon" } = {})</code> is safe to call with nothing.', null, 'default the object', 'Destructuring null or undefined throws.']
  ], 'PATTERNS');

  R('spread-rest', 'Spread expands, rest collects', 'a = [1, 2], b = [3]', ['code', 'result'], [
    ['Spread into an array', 'A new array with the items of both.', ['[...a,...b]', '[1,2,3]']],
    ['Spread into a call', 'Items become separate arguments.', ['max(...a)', '2']],
    ['Spread objects', 'Later keys win: handy for defaults.', ['{...d,...u}', 'u wins']],
    ['Rest in destructuring', 'Collects what is left.', ['[h, ...t]=a', 't = [2]']],
    ['Rest parameters', 'A real array, unlike <code>arguments</code>.', ['f(...nums)', 'array']],
    ['Both are shallow', 'Nested objects are still shared. Spreading null into an object is fine; into an array it throws.', null, 'shallow', 'Same dots: left of = collects, right of = expands.']
  ], 'DOTS');

  F(J, 'getters-setters', 'Accessor properties', 'Looks like a field, runs a function.', ['c|laptop|Caller|sky', 'o|box|user object|gold'], [
    ['Read', '<code>user.fullName</code> calls the getter, which joins first and last.', ['c>o|get fullName|sky', 'o>c|"Asha Rao"|sage'], [], ['no parentheses']],
    ['Write', '<code>user.fullName = "Ben K"</code> calls the setter, which splits it.', ['c>o|set "Ben K"|gold'], ['o|first=Ben|sage'], ['derived data']],
    ['Validate', 'A setter can refuse bad values.', ['c>o|age = -1|terra', 'o>c|throws|terra'], ['o|rejected|terra'], ['guard']],
    ['Read only', 'A getter with no setter: assignment is ignored, or throws in strict mode.', ['c>o|id = 9|terra'], ['o|unchanged|info'], ['computed']],
    ['Where they live', 'In classes accessors sit on the prototype; <code>static get</code> on the class. Names can be computed.', [], ['o|get / set|info'], ['prototype'], 'Keep getters cheap and free of side effects.']
  ], 'ACCESSORS');

  R('symbols', 'Symbol keys are quiet', 'const id = Symbol("id")', ['operation', 'string', 'symbol'], [
    ['Unique', '<code>Symbol("id") === Symbol("id")</code> is false, so keys never collide.', null, 'always unique'],
    ['Object.keys', 'Skips symbol keys.', ['keys', '✓', '✗']],
    ['for…in', 'Skips them too.', ['for in', '✓', '✗']],
    ['JSON.stringify', 'Leaves them out.', ['JSON', '✓', '✗']],
    ['Object spread', 'Copies them.', ['{...o}', '✓', '✓']],
    ['Reflect.ownKeys', 'Lists everything: not truly private.', ['ownKeys', '✓', '✓'], 'not private'],
    ['Global registry', '<code>Symbol.for("app.id")</code> returns the same symbol everywhere.', null, 'shared by name', 'Use symbols for keys that must not clash.']
  ], 'SYMBOLS');

  G(J, 'constructor-new', 'The four things new does', 'const u = new User("Asha")', { c: [-3, -1.5], p: [0, -1.5], op: [3, -1.5], u: [-3, 1.5] }, [['c', 'p'], ['p', 'op'], ['u', 'p']], function (s) {
    var base = [['c', 'p'], ['p', 'op']], all = base.concat([['u', 'p']]);
    s('The constructor', 'A normal function with a capital name; shared methods live on <code>User.prototype</code>.', { edges: base, hide: ['u'], cur: ['c', 'p'], note: ['User'] });
    s('1 · Create an object', 'A fresh empty object.', { edges: base, cur: 'u', note: ['{}'] });
    s('2 · Link the prototype', 'Its <code>[[Prototype]]</code> is <code>User.prototype</code>.', { edges: all, cur: ['u', 'p'], tree: [['u', 'p']], note: ['inherits methods'] });
    s('3 · Run with this', '<code>this.name = "Asha"</code> writes onto the new object.', { edges: all, cur: 'u', txt: { u: 'name' }, note: ['own property'] });
    s('4 · Return it', 'Unless the constructor returns a different <b>object</b>, you get this one.', { edges: all, vis: ['u'], txt: { u: 'name' }, note: ['u'] });
    s('Method lookup', '<code>u.greet()</code> is not on u, so it is found on the prototype: one copy for all instances.', { edges: all, cur: 'p', vis: ['u'], txt: { u: 'name' }, tree: [['u', 'p']], note: ['shared'], k: 'Forgetting new is a bug; classes prevent it.' });
  }, { dir: true, text: { c: 'User', p: '.proto', op: 'Object', u: '{}' }, nt: 'NEW' });

  G(J, 'classes', 'A class and its prototype chain', 'class Dog { name; bark() {} static create() {} }', { cls: [-3, -1.5], pr: [0, -1.5], ob: [3, -1.5], a: [-1.5, 1.5], b: [1.5, 1.5] }, [['cls', 'pr'], ['pr', 'ob'], ['a', 'pr'], ['b', 'pr']], function (s) {
    var base = [['cls', 'pr'], ['pr', 'ob']], all = base.concat([['a', 'pr'], ['b', 'pr']]);
    s('class is a constructor', 'Cleaner syntax over functions and prototypes.', { edges: base, hide: ['a', 'b'], cur: 'cls', note: ['typeof: function'] });
    s('Methods go on the prototype', 'Stored once, not enumerable.', { edges: base, hide: ['a', 'b'], cur: 'pr', note: ['bark()'] });
    s('Instances get fields', '<code>constructor</code> and field declarations create <b>own</b> properties on each object.', { edges: all, cur: ['a', 'b'], note: ['name per object'] });
    s('Calling a method', '<code>a.bark()</code>: not own, found one step up.', { edges: all, cur: 'pr', vis: ['a'], tree: [['a', 'pr']], note: ['prototype lookup'] });
    s('Static members', '<code>Dog.create()</code> is on the class, not on instances.', { edges: all, cur: 'cls', note: ['Dog.create'] });
    s('Stricter rules', 'Classes run in strict mode, must be called with <code>new</code> and are not usable before the declaration.', { edges: all, vis: ['cls', 'pr', 'ob', 'a', 'b'], note: ['TDZ applies'], k: 'Data on the instance, behaviour on the prototype.' });
  }, { dir: true, text: { cls: 'Dog', pr: '.proto', ob: 'Object', a: 'rex', b: 'bo' }, nt: 'CLASS' });

  G(J, 'inheritance-mixins', 'extends, super and mixins', 'class Puppy extends Dog; mix in Swims.', { a: [-3, -1.5], d: [0, -1.5], p: [3, -1.5], x: [3, 1.4], m: [0, 1.6] }, [['d', 'a'], ['p', 'd'], ['x', 'p'], ['m', 'p']], function (s) {
    var chain = [['d', 'a'], ['p', 'd'], ['x', 'p']];
    s('A chain of prototypes', 'Puppy → Dog → Animal: lookup walks up.', { edges: chain, hide: ['m'], cur: 'x', note: ['pup = new Puppy()'] });
    s('super in the constructor', 'Call <code>super(name)</code> before touching <code>this</code>.', { edges: chain, hide: ['m'], cur: ['p', 'd'], tree: [['p', 'd']], note: ['parent builds first'] });
    s('Override and super.method', 'Puppy’s <code>speak</code> wins, and can call <code>super.speak()</code>.', { edges: chain, hide: ['m'], cur: 'p', vis: ['d'], note: ['nearest wins'] });
    s('Mixin', '<code>Object.assign(Puppy.prototype, Swims)</code> copies methods: not a new link in the chain.', { edges: chain.concat([['m', 'p']]), cur: 'm', note: ['copied in'] });
    s('Composition', 'Often better: the object <b>has</b> a swimmer and delegates to it.', { edges: chain.concat([['m', 'p']]), cur: ['m', 'p'], note: ['has-a'] });
    s('Name clashes', 'With mixins the last copy silently wins. Deep class trees are rigid.', { edges: chain.concat([['m', 'p']]), vis: ['a', 'd', 'p', 'x', 'm'], note: ['prefer composition'], k: 'Inherit for is-a, compose for can-do.' });
  }, { dir: true, text: { a: 'Animal', d: 'Dog', p: 'Puppy', x: 'pup', m: 'Swims' }, nt: 'REUSE' });

  R('private-static', 'Private and static members', 'class Account { #balance = 0; static #count = 0 }', ['access', 'inside', 'outside'], [
    ['A public field', 'Reachable from anywhere.', ['a.owner', '✓', '✓']],
    ['A private field', 'Outside the class body it is a <b>syntax error</b>, not undefined.', ['a.#balance', '✓', '✗'], 'truly private'],
    ['A private method', 'Internal helpers stay internal.', ['a.#log()', '✓', '✗']],
    ['A static member', 'Belongs to the class, not to instances.', ['Account.of', '✓', '✓']],
    ['Static on an instance', 'Instances do not have it.', ['a.of', '✗', '✗']],
    ['Static block', '<code>static { … }</code> runs once, to set up complex static state. <code>#x in obj</code> tests whether an object really is one of yours.', null, 'once per class', 'Expose behaviour, hide state.']
  ], 'ACCESS');

  G(J, 'weak-collections', 'WeakMap does not keep keys alive', 'Cache data about an object you do not own.', { r: [-3, -1], o: [0, -1], w: [-3, 1.5], v: [2.6, 1] }, [['r', 'o'], ['w', 'v']], function (s) {
    s('An object and its cache', '<code>cache = new WeakMap(); cache.set(user, stats)</code>', { edges: [['r', 'o'], ['w', 'v']], cur: ['o', 'w'], note: ['key: user'] });
    s('Lookup', '<code>cache.get(user)</code> works while you hold the user.', { edges: [['r', 'o'], ['w', 'v']], cur: 'v', vis: ['r', 'o'], note: ['stats'] });
    s('Drop the last reference', '<code>user = null</code>. The WeakMap’s hold is <b>weak</b>.', { edges: [['w', 'v']], alt: 'o', note: ['nothing strong'] });
    s('Collected', 'The object and its entry can be freed, at a time you cannot predict.', { edges: [], hide: ['o', 'v'], cur: 'w', note: ['no leak'] });
    s('Compare with Map', 'A Map would keep the user alive for ever: a classic leak. So WeakMap has no size and cannot be iterated.', { edges: [['r', 'o'], ['w', 'v']], alt: 'w', note: ['not iterable'] });
    s('Also', 'WeakSet tags objects; WeakRef holds one weakly; FinalizationRegistry runs a callback after collection, with no timing guarantee.', { edges: [['r', 'o'], ['w', 'v']], vis: ['r', 'o', 'w', 'v'], note: ['rarely needed'], k: 'Use weak collections to attach data without owning.' });
  }, { dir: true, text: { r: 'user', o: 'obj', w: 'cache', v: 'stats' }, nt: 'MEMORY' });

  H.arr(J, 'array-basics', 'length and holes', 'Five slots; ∅ means empty.', [1, 2, 3, '∅', '∅'], function (c, s) {
    function set(a) { for (var i = 0; i < 5; i++) c.a[i].v = i < a.length ? a[i] : '∅'; }
    s('A literal', '<code>[1, 2, 3]</code>: length is the highest index + 1.', { done: [0, 1, 2], note: ['length 3'] });
    set([1, 2, 3, '·', 5]); s('a[4] = 5', 'Writing past the end leaves a <b>hole</b> at index 3.', { hi: [4], alt: [3], note: ['length 5'] });
    set([1, 2]); s('a.length = 2', 'Setting length deletes the rest.', { done: [0, 1], note: ['length 2'] });
    set(['·', '·', '·']); s('new Array(3)', 'Three holes, not three undefined values: <code>map</code> skips them.', { alt: [0, 1, 2], note: ['sparse'] });
    set([0, 1, 4]); s('Array.from', '<code>Array.from({ length: 3 }, (_, i) =&gt; i * i)</code> builds a filled array.', { done: [0, 1, 2], note: ['0 1 4'] });
    set([7]); s('Array.of(7)', '<code>[7]</code>, whereas <code>new Array(7)</code> makes seven holes.', { found: [0], note: ['[7]'] });
    s('Array-likes', 'Objects with <code>length</code> and indexes (arguments, NodeList) need <code>Array.from</code> to get array methods.', { note: ['convert first'], k: 'Avoid holes; fill arrays when you create them.' });
  }, { flat: true, nt: 'ARRAY', legend: [['written', 'terra'], ['filled', 'sage'], ['hole', 'lilac']] });
})();
