/* CS CORE: Compiler Design and Discrete Mathematics */
(function () {
  var V = window.ARCVIZ; if (!V || !V.h) return;
  var H = V.h, C = 'cscore', F = H.flow, T = H.tbl;

  /* ---------------- COMPILER DESIGN ---------------- */
  F(C, 'cd-phases', 'One statement through the compiler', 'total = price + qty * 2.5   (qty is an int)', ['s|laptop|Source|sky', 'f|box|Front end|gold', 'i|chip|IR|lilac', 'b|server|Back end|sage', 't|cube|Target code|sky'], [
    ['Source text', 'The compiler receives a stream of characters.', [], ['s|characters|info'], ['total = price', '  + qty * 2.5']],
    ['Lexical analysis', 'Characters are grouped into tokens and spaces are dropped.', ['s>f|chars|sky'], ['f|tokens|gold'], ['id = id + id * num']],
    ['Syntax analysis', 'The tokens are checked against the grammar and built into a tree; * binds tighter than +.', [], ['f|tree|gold'], ['=(total,', '  +(price,', '    *(qty, 2.5)))']],
    ['Semantic analysis', 'Names must be declared and types must fit. <code>qty</code> is an int, so a conversion is inserted.', [], ['f|int → float|terra'], ['symbol table:', 'qty : int']],
    ['Intermediate code', 'The front end hands over a machine-independent form.', ['f>i|IR|lilac'], ['i|3-address|info'], ['t1 = float(qty)', 't2 = t1 * 2.5', 'total = price + t2']],
    ['Optimise', 'Passes over the IR remove waste: here the extra temporary <code>t2</code> can be merged away.', [], ['i|optimised|sage'], ['t1 = float(qty)', 't1 = t1 * 2.5', 'total = price + t1']],
    ['Generate target code', 'The back end picks instructions and registers for one machine.', ['i>b|IR|lilac', 'b>t|instructions|sage'], ['t|runs|sage'], ['CVT F1, qty', 'MULF F1, #2.5', 'ADDF F1, price', 'STF total, F1'], 'Analysis depends on the language, synthesis on the machine; the IR joins them.']
  ], 'OUTPUT');

  H.graph(C, 'cd-lexical', 'A lexer is a finite automaton', 'Input: x1>=42', { s: [-2.6, 0], i: [0, -1.9], g: [0, 0], n: [0, 1.9], e: [2.6, 0] }, [['s', 'i', 'a-z'], ['s', 'g', '>'], ['s', 'n', '0-9'], ['g', 'e', '=']], function (s) {
    s('Start state', 'The lexer starts in one state and moves once per character. Each labelled edge is allowed input.', { cur: 's', note: ['left: x1>=42', 'tokens: none'] });
    s('Read x', 'A letter leads to the identifier state.', { cur: 'i', vis: ['s'], note: ['lexeme: x'] });
    s('Read 1', 'Letters and digits keep it in the identifier state.', { cur: 'i', vis: ['s'], bd: { i: 'loop' }, note: ['lexeme: x1'] });
    s('Stop and emit', '<code>&gt;</code> cannot extend an identifier, so <b>ID(x1)</b> is emitted and the lexer restarts.', { cur: 's', alt: ['i'], note: ['tokens: ID(x1)'] });
    s('Read >', 'This could be GT, but the next character may extend it.', { cur: 'g', vis: ['s'], note: ['lexeme: >'] });
    s('Longest match', '<code>=</code> follows, so the lexer takes <b>&gt;=</b> as one token (GE) rather than two.', { cur: 'e', vis: ['s', 'g'], note: ['tokens: ID(x1) GE'] });
    s('Read 4 and 2', 'Digits lead to the number state; at the end of input <b>NUM(42)</b> is emitted.', { cur: 'n', vis: ['s'], note: ['tokens:', 'ID(x1) GE NUM(42)'], k: 'Regex → NFA → DFA: one move per character, so scanning is linear.' });
  }, { text: { s: 'start', i: 'ID', g: 'GT', n: 'NUM', e: 'GE' }, dir: true, nt: 'LEXER', nw: 1 });

  H.graph(C, 'cd-grammar', 'One sentence, two parse trees', 'E → E + E | E * E | id     input: id + id * id',
    { a: [-2.4, -2], a1: [-3.5, -.5], a2: [-1.5, -.5], a3: [-2.5, 1], a4: [-.6, 1], b: [2.4, -2], b1: [1.5, -.5], b2: [3.5, -.5], b3: [.6, 1], b4: [2.5, 1] },
    [['a', 'a1'], ['a', 'a2'], ['a2', 'a3'], ['a2', 'a4'], ['b', 'b1'], ['b', 'b2'], ['b1', 'b3'], ['b1', 'b4']], function (s) {
      var all = ['a', 'a1', 'a2', 'a3', 'a4', 'b', 'b1', 'b2', 'b3', 'b4'];
      function only(ids) { return all.filter(function (x) { return ids.indexOf(x) < 0; }); }
      var t1 = [['a', 'a1'], ['a', 'a2']], t1b = t1.concat([['a2', 'a3'], ['a2', 'a4']]);
      s('Start with +', 'Use <code>E → E + E</code> first.', { hide: only(['a', 'a1', 'a2']), edges: t1, cur: 'a', note: ['id + (rest)'] });
      s('Expand the right side', 'The right E becomes <code>E * E</code>: this tree means id + (id * id).', { hide: only(['a', 'a1', 'a2', 'a3', 'a4']), edges: t1b, cur: 'a2', txt: { a2: '*' }, note: ['id + (id * id)'] });
      s('Or start with *', 'Use <code>E → E * E</code> first instead.', { hide: only(['a', 'a1', 'a2', 'a3', 'a4', 'b', 'b1', 'b2']), edges: t1b.concat([['b', 'b1'], ['b', 'b2']]), cur: 'b', txt: { a2: '*' }, note: ['(rest) * id'] });
      s('Expand the left side', 'The left E becomes <code>E + E</code>: this tree means (id + id) * id.', { edges: t1b.concat([['b', 'b1'], ['b', 'b2'], ['b1', 'b3'], ['b1', 'b4']]), cur: 'b1', txt: { a2: '*' }, note: ['(id + id) * id'] });
      s('Ambiguous', 'Two different trees for the same input, so two different meanings.', { edges: t1b.concat([['b', 'b1'], ['b', 'b2'], ['b1', 'b3'], ['b1', 'b4']]), alt: ['a', 'b'], txt: { a2: '*' }, note: ['2 trees'] });
      s('Fix with levels', 'Write <code>E → E + T | T</code> and <code>T → T * F | F</code>. Now * is always lower in the tree, and only the first tree is possible.', { hide: only(['a', 'a1', 'a2', 'a3', 'a4']), edges: t1b, vis: ['a', 'a1', 'a2', 'a3', 'a4'], txt: { a2: '*' }, note: ['one tree'], k: 'Precedence and associativity are built into the shape of the grammar.' });
    }, { text: { a: '+', a1: 'id', a2: 'E', a3: 'id', a4: 'id', b: '*', b1: '+', b2: 'id', b3: 'id', b4: 'id' }, nt: 'MEANING', nw: .85 });

  T(C, 'cd-topdown', 'Building an LL(1) table', "E → T E'    E' → + T E' | ε    T → num | ( E )", 4, 6, function (t) {
    t.row(0, ['M', 'num', '(', '+', ')', '$']); t.set(1, 0, 'E'); t.set(2, 0, "E'"); t.set(3, 0, 'T');
    t.step('An empty table', 'Rows are non-terminals, columns are the next input token. Each cell will say which rule to use.', { note: ['row: what to expand', 'column: next token'] });
    t.set(1, 1, "TE'"); t.set(1, 2, "TE'");
    t.step('Row E', 'FIRST(E) = { num, ( }, so both columns use <code>E → T E\'</code>.', { cur: [[1, 1], [1, 2]], note: ['FIRST(E)={num, (}'] });
    t.set(3, 1, 'num'); t.set(3, 2, '(E)');
    t.step('Row T', 'The first token decides: a number, or an opening bracket.', { cur: [[3, 1], [3, 2]], note: ['FIRST(T)={num, (}'] });
    t.set(2, 3, "+TE'");
    t.step("Row E': plus", 'On <code>+</code> another term follows.', { cur: [[2, 3]], note: ["E' → + T E'"] });
    t.set(2, 4, 'ε'); t.set(2, 5, 'ε');
    t.step("Row E': empty", "E' may vanish. That is chosen when the next token is in <b>FOLLOW(E')</b>: <code>)</code> or end of input.", { cur: [[2, 4], [2, 5]], note: ["FOLLOW(E')={), $}"] });
    t.step('One rule per cell', 'No cell holds two rules, so the grammar is <b>LL(1)</b>: one token of lookahead is always enough.', { used: [[1, 1], [1, 2], [2, 3], [2, 4], [2, 5], [3, 1], [3, 2]], note: ['no conflicts'] });
    t.step('Parse num + num', 'E on num, T on num, then E\' on +, T on num, and E\' on $.', { cur: [[1, 1], [3, 1], [2, 3], [2, 5]], note: ['E, T, E\', T, E\''], k: 'The table replaces guessing: (non-terminal, next token) picks exactly one rule.' });
  }, { nt: 'SETS' });

  T(C, 'cd-bottomup', 'Shift-reduce parsing', 'E → E + id | id     input: id + id', 7, 3, function (t) {
    t.row(0, ['stack', 'input', 'action']);
    function line(r, a, b, c) { t.row(r, [a, b, c]); }
    function cur(r) { return [[r, 0], [r, 1], [r, 2]]; }
    line(1, '$', 'id+id$', 'shift');
    t.step('Shift', 'Nothing to reduce yet, so push the first token.', { cur: cur(1), note: ['bottom-up'] });
    line(2, '$id', '+id$', 'E→id');
    t.step('Reduce', 'The top of the stack is a <b>handle</b>: replace <code>id</code> with E.', { cur: cur(2), note: ['handle: id'] });
    line(3, '$E', '+id$', 'shift');
    t.step('Shift +', 'No rule ends here, so keep reading.', { cur: cur(3), note: ['lookahead: +'] });
    line(4, '$E+', 'id$', 'shift');
    t.step('Shift id', 'Push the second identifier.', { cur: cur(4), note: ['lookahead: id'] });
    line(5, '$E+id', '$', 'E→E+id');
    t.step('Choose the right handle', 'The whole <code>E + id</code> is the handle, not just the last <code>id</code>. LR tables make this decision.', { cur: cur(5), note: ['handle: E+id'] });
    line(6, '$E', '$', 'accept');
    t.step('Accept', 'Only the start symbol is left and the input is used up.', { cur: cur(6), note: ['done'], k: 'Reading the reductions from last to first gives a rightmost derivation.' });
  }, { nt: 'PARSER', legend: [['this move', 'terra'], ['earlier', 'sage']] });

  H.tree(C, 'cd-semantic', 'Attributes flow up the tree', '3 + 4 * 2', ['+', '3', '*', null, null, '4', '2'], function (s) {
    s('The tree', 'The parser built this shape, so * is evaluated before +.', { note: ['no values yet'] });
    s('Leaf values', 'A number takes its value from the lexer: <code>F.val = num.value</code>.', { cur: ['n1', 'n5', 'n6'], bd: { n1: 'val 3', n5: 'val 4', n6: 'val 2' }, note: ['synthesized'] });
    s('Multiply node', '<code>T.val = T1.val * F.val</code>: computed from its children.', { cur: 'n2', vis: ['n5', 'n6'], bd: { n1: 'val 3', n5: 'val 4', n6: 'val 2', n2: 'val 8' }, note: ['4 * 2 = 8'] });
    s('Root', '<code>E.val = E1.val + T.val</code>.', { cur: 'n0', vis: ['n1', 'n2', 'n5', 'n6'], bd: { n1: 'val 3', n5: 'val 4', n6: 'val 2', n2: 'val 8', n0: 'val 11' }, note: ['3 + 8 = 11'] });
    s('Types work the same way', 'Type checking also rises from the leaves: int * int gives int, and int + double would insert a conversion.', { vis: ['n0', 'n1', 'n2', 'n5', 'n6'], bd: { n0: 'int', n1: 'int', n2: 'int', n5: 'int', n6: 'int' }, note: ['type check'] });
    s('Inherited attributes', 'Some information goes the other way: in <code>int a, b, c</code> the type flows down and across to every name.', { alt: ['n0'], note: ['int → a, b, c'], k: 'Synthesized goes up from children; inherited comes down or across.' });
  }, { nt: 'ATTRIBUTES', nw: .9 });

  H.graph(C, 'cd-ir', 'Basic blocks and the control flow graph', 'for (i = 0; i < n; i++) sum += a[i];', { b1: [-2.9, -1.7], b2: [-.2, -1.7], b3: [2.6, -.2], b4: [.2, 1.7], b5: [-2.6, .8] }, [['b1', 'b2'], ['b2', 'b3'], ['b3', 'b4'], ['b4', 'b2'], ['b2', 'b5']], function (s) {
    s('Cut into blocks', 'A block is entered only at the top and left only at the bottom.', { note: ['5 blocks'] });
    s('B1: set up', 'Straight-line code before the loop.', { cur: 'b1', note: ['sum = 0', 'i = 0'] });
    s('B2: the test', 'A jump target starts a new block, and a conditional jump ends it.', { cur: 'b2', vis: ['b1'], tree: [['b1', 'b2']], note: ['if i >= n', '  goto B5'] });
    s('B3: the body', 'Runs when the test is false. One operator per instruction.', { cur: 'b3', vis: ['b1', 'b2'], tree: [['b2', 'b3']], note: ['t1 = i * 4', 't2 = a[t1]', 'sum = sum + t2'] });
    s('B4: step and jump back', 'The edge back to B2 forms the loop.', { cur: 'b4', vis: ['b1', 'b2', 'b3'], tree: [['b3', 'b4'], ['b4', 'b2']], note: ['i = i + 1', 'goto B2'] });
    s('B5: exit', 'When the test succeeds, control leaves the loop.', { cur: 'b5', vis: ['b1', 'b2', 'b3', 'b4'], tree: [['b2', 'b5']], note: ['use sum'] });
    s('Why it matters', 'The optimiser finds loops in this graph and moves invariant work out of them.', { vis: ['b1', 'b5'], alt: ['b2', 'b3', 'b4'], tree: [['b2', 'b3'], ['b3', 'b4'], ['b4', 'b2']], note: ['loop: B2-B3-B4'], k: 'Blocks are nodes and jumps are edges; analyses walk this graph.' });
  }, { text: { b1: 'B1', b2: 'B2', b3: 'B3', b4: 'B4', b5: 'B5' }, dir: true, nt: 'CODE', nw: 1 });

  F(C, 'cd-optimize', 'The same program, pass by pass', 'Each pass keeps the behaviour and removes work.', ['p|doc|Program|sky', 'o|chip|Optimiser|gold', 'm|server|Machine|sage'], [
    ['Before', 'A constant expression, repeated work in a loop and a value nobody reads.', [], [], ['x = 60 * 60', 'loop i:', '  a[i] = y*z + i*4', 'dead = x + 1']],
    ['Constant folding', '<code>60 * 60</code> is computed now, not at run time.', ['p>o|fold|gold'], ['o|3600|info'], ['x = 3600', 'loop i:', '  a[i] = y*z + i*4', 'dead = x + 1']],
    ['Dead code elimination', '<code>dead</code> is never read, so the line goes.', [], ['o|remove|terra'], ['x = 3600', 'loop i:', '  a[i] = y*z + i*4']],
    ['Move invariant code', '<code>y * z</code> is the same on every iteration: compute it once, before the loop.', [], ['o|hoist|info'], ['x = 3600', 't = y * z', 'loop i:', '  a[i] = t + i*4']],
    ['Strength reduction', 'Replace the multiplication <code>i * 4</code> with an addition each time round.', [], ['o|* → +|info'], ['x = 3600', 't = y * z ; p = 0', 'loop i:', '  a[i] = t + p', '  p = p + 4']],
    ['Emit', 'The back end then tidies small windows of instructions (peephole) and outputs the code.', ['o>m|optimised|sage'], ['m|faster|sage'], ['same results,', 'fewer operations'], 'An optimisation is only valid if the program still behaves the same.']
  ], 'PROGRAM');

  H.graph(C, 'cd-codegen', 'Register allocation by graph colouring', 'a=1; b=2; c=a+b; d=c+b; return d', { a: [-2.4, -.6], b: [0, -.6], c: [2.4, -.6], d: [0, 1.6] }, [['a', 'b'], ['b', 'c']], function (s) {
    s('One node per value', 'Which values are needed at the same time?', { edges: [], note: ['live ranges first'] });
    s('a and b overlap', 'Both are still needed when <code>c = a + b</code> runs, so join them.', { edges: [['a', 'b']], cur: ['a', 'b'], note: ['a — b'] });
    s('b and c overlap', '<code>d = c + b</code> needs both. <code>a</code> is already dead.', { edges: [['a', 'b'], ['b', 'c']], cur: ['b', 'c'], note: ['b — c'] });
    s('Colour a', 'Give <code>a</code> register R1.', { edges: [['a', 'b'], ['b', 'c']], tint: { a: 'sage' }, bd: { a: 'R1' }, note: ['R1: a'] });
    s('Colour b', 'A neighbour of <code>a</code> needs a different register.', { edges: [['a', 'b'], ['b', 'c']], tint: { a: 'sage', b: 'gold' }, bd: { a: 'R1', b: 'R2' }, note: ['R2: b'] });
    s('Colour c and d', '<code>c</code> and <code>d</code> can reuse R1: neither is joined to anything using R1.', { edges: [['a', 'b'], ['b', 'c']], tint: { a: 'sage', b: 'gold', c: 'sage', d: 'sage' }, bd: { a: 'R1', b: 'R2', c: 'R1', d: 'R1' }, note: ['R1: a, c, d', 'R2: b'] });
    s('If there is only one register', 'One value must be <b>spilled</b>: kept in memory and loaded when needed.', { edges: [['a', 'b'], ['b', 'c']], tint: { a: 'sage', b: 'lilac', c: 'sage', d: 'sage' }, bd: { b: 'spill' }, note: ['b → memory'], k: 'Overlapping lifetimes need different registers; colouring finds such an assignment.' });
  }, { text: { a: 'a', b: 'b', c: 'c', d: 'd' }, nt: 'ALLOCATOR', nw: 1, legend: [['R1', 'sage'], ['R2', 'gold'], ['spilled', 'lilac']] });

  /* ---------------- DISCRETE MATHEMATICS ---------------- */
  T(C, 'dm-logic', 'The truth table of implication', 'p → q, its contrapositive and its converse.', 5, 5, function (t) {
    t.row(0, ['p', 'q', 'p→q', '¬q→¬p', 'q→p']);
    [['T', 'T'], ['T', 'F'], ['F', 'T'], ['F', 'F']].forEach(function (v, i) { t.row(i + 1, v); });
    t.step('All cases', 'Two propositions give four rows.', { note: ['2^2 = 4 rows'] });
    t.set(1, 2, 'T'); t.set(2, 2, 'F'); t.set(3, 2, 'T'); t.set(4, 2, 'T');
    t.step('p implies q', 'It is false only in one case: p is true and q is false. A false premise promises nothing.', { cur: [[2, 2]], used: [[2, 0], [2, 1]], note: ['F only for T, F'] });
    t.set(1, 3, 'T'); t.set(2, 3, 'F'); t.set(3, 3, 'T'); t.set(4, 3, 'T');
    t.step('Contrapositive', '"not q implies not p" matches in every row, so it is <b>equivalent</b>.', { cur: [[1, 3], [2, 3], [3, 3], [4, 3]], used: [[1, 2], [2, 2], [3, 2], [4, 2]], note: ['same column'] });
    t.set(1, 4, 'T'); t.set(2, 4, 'T'); t.set(3, 4, 'F'); t.set(4, 4, 'T');
    t.step('Converse', '"q implies p" differs in two rows: do not assume it.', { cur: [[2, 4], [3, 4]], used: [[2, 2], [3, 2]], note: ['not equivalent'] });
    t.step('As OR', 'p → q equals <code>!p || q</code>. By De Morgan its negation is <code>p &amp;&amp; !q</code>.', { cur: [[2, 0], [2, 1]], note: ['!(p→q) = p && !q'], k: 'To disprove "if p then q", find one case where p holds and q does not.' });
  }, { nt: 'RULE' });

  H.graph(C, 'dm-sets', 'Equivalence classes split a set', 'Relation: same remainder when divided by 3.',
    { x0: [-2.6, -1.8], x3: [-2.6, 0], x6: [-2.6, 1.8], x1: [0, -1.8], x4: [0, 0], x7: [0, 1.8], x2: [2.6, -1.8], x5: [2.6, 0], x8: [2.6, 1.8] },
    [['x0', 'x3'], ['x3', 'x6'], ['x1', 'x4'], ['x4', 'x7'], ['x2', 'x5'], ['x5', 'x8']], function (s) {
      var A = [['x0', 'x3'], ['x3', 'x6']], B = [['x1', 'x4'], ['x4', 'x7']], Cc = [['x2', 'x5'], ['x5', 'x8']];
      s('The set', 'Nine numbers, 0 to 8.', { edges: [], note: ['{0,...,8}'] });
      s('Check the properties', 'Every number matches itself (reflexive), the match works both ways (symmetric), and it chains (transitive).', { edges: [], cur: ['x0'], note: ['equivalence'] });
      s('Class of 0', '0, 3 and 6 all leave remainder 0.', { edges: A, tint: { x0: 'sage', x3: 'sage', x6: 'sage' }, note: ['[0] = {0,3,6}'] });
      s('Class of 1', 'Remainder 1.', { edges: A.concat(B), tint: { x0: 'sage', x3: 'sage', x6: 'sage', x1: 'gold', x4: 'gold', x7: 'gold' }, note: ['[1] = {1,4,7}'] });
      s('Class of 2', 'Remainder 2.', { edges: A.concat(B, Cc), tint: { x0: 'sage', x3: 'sage', x6: 'sage', x1: 'gold', x4: 'gold', x7: 'gold', x2: 'lilac', x5: 'lilac', x8: 'lilac' }, note: ['[2] = {2,5,8}'] });
      s('A partition', 'The classes do not overlap and together cover the set. Union-find maintains exactly this.', { edges: A.concat(B, Cc), tint: { x0: 'sage', x3: 'sage', x6: 'sage', x1: 'gold', x4: 'gold', x7: 'gold', x2: 'lilac', x5: 'lilac', x8: 'lilac' }, note: ['3 classes'], k: 'An equivalence relation is the same thing as a partition.' });
    }, { text: { x0: '0', x1: '1', x2: '2', x3: '3', x4: '4', x5: '5', x6: '6', x7: '7', x8: '8' }, nt: 'CLASSES', nw: .9, legend: [['rem 0', 'sage'], ['rem 1', 'gold'], ['rem 2', 'lilac']] });

  T(C, 'dm-counting', "Pascal's triangle counts combinations", 'Row n, column r holds C(n, r).', 6, 6, function (t) {
    t.row(0, ['n\\r', '0', '1', '2', '3', '4']); for (var n = 0; n <= 4; n++) t.set(n + 1, 0, n);
    t.set(1, 1, 1);
    t.step('Choose nothing', 'There is exactly one way to choose 0 items from 0.', { cur: [[1, 1]], note: ['C(0,0) = 1'] });
    t.row(2, [1, 1], 1);
    t.step('Row 1', 'With one item: leave it or take it.', { cur: [[2, 1], [2, 2]], used: [[1, 1]], note: ['edges are 1'] });
    t.row(3, [1, 2, 1], 1);
    t.step('Add the two above', 'C(2,1) = C(1,0) + C(1,1): either the new item is chosen or it is not.', { cur: [[3, 2]], used: [[2, 1], [2, 2]], note: ['1 + 1 = 2'] });
    t.row(4, [1, 3, 3, 1], 1);
    t.step('Row 3', 'Each inner cell is again the sum of two cells above.', { cur: [[4, 2], [4, 3]], used: [[3, 1], [3, 2], [3, 3]], note: ['1 3 3 1'] });
    t.row(5, [1, 4, 6, 4, 1], 1);
    t.step('Row 4', 'C(4,2) = 3 + 3 = 6.', { cur: [[5, 3]], used: [[4, 2], [4, 3]], note: ['C(4,2) = 6'] });
    t.step('Each row sums to 2^n', 'Row 4: 1+4+6+4+1 = 16, the number of subsets of 4 items.', { cur: [[5, 1], [5, 2], [5, 3], [5, 4], [5, 5]], note: ['16 = 2^4'] });
    t.step('Order or not', 'Permutations count order too: P(4,2) = C(4,2) x 2! = 12.', { cur: [[5, 3]], note: ['12 ordered pairs'], k: 'Combinations ignore order; multiply by r! to get permutations.' });
  }, { nt: 'COUNT' });

  H.tree(C, 'dm-probability', "Bayes' theorem with counts", '1% of requests are bad; the filter is right 99% / 95% of the time.', ['10000', '100', '9900', '99', '1', '495', '9405'], function (s) {
    var none = ['n1', 'n2', 'n3', 'n4', 'n5', 'n6'];
    s('Start with counts', 'Counting people or requests is easier than juggling percentages.', { hide: none, edges: [], cur: 'n0', note: ['10000 requests'] });
    s('Base rate', 'Only 1% are bad.', { hide: ['n3', 'n4', 'n5', 'n6'], edges: [['n0', 'n1'], ['n0', 'n2']], tint: { n1: 'terra', n2: 'sage' }, bd: { n1: 'bad', n2: 'good' }, note: ['100 bad', '9900 good'] });
    s('Filter on bad ones', 'It flags 99% of the 100 bad requests.', { hide: ['n5', 'n6'], edges: [['n0', 'n1'], ['n0', 'n2'], ['n1', 'n3'], ['n1', 'n4']], tint: { n1: 'terra', n2: 'sage', n3: 'terra' }, bd: { n1: 'bad', n2: 'good', n3: 'flag', n4: 'miss' }, note: ['99 caught'] });
    s('Filter on good ones', 'It wrongly flags 5% of 9900 good ones, which is a lot of requests.', { tint: { n1: 'terra', n2: 'sage', n3: 'terra', n5: 'gold' }, bd: { n1: 'bad', n2: 'good', n3: 'flag', n4: 'miss', n5: 'flag', n6: 'pass' }, note: ['495 false alarms'] });
    s('Look only at flagged', 'Given a flag, the request is one of these two groups.', { tint: { n3: 'terra', n5: 'gold' }, bd: { n3: 'flag', n5: 'flag' }, cur: ['n3', 'n5'], note: ['99 + 495 = 594'] });
    s('The answer', 'P(bad | flagged) = 99 / 594 = 1/6, about 17%, although the filter looks "99% accurate".', { tint: { n3: 'terra', n5: 'gold' }, bd: { n3: '99', n5: '495' }, cur: ['n3'], note: ['99/594 ≈ 17%'], k: 'With a rare condition, most alarms can be false. Always use the base rate.' });
  }, { nt: 'BAYES', nw: 1.1, legend: [['bad', 'terra'], ['good', 'sage'], ['false alarm', 'gold']] });

  H.arr(C, 'dm-proofs', 'Induction: 1 + 2 + ... + n = n(n+1)/2', 'Prove the first case, then each next one.', [1, 2, 3, 4, 5], function (c, s) {
    s('The claim', 'We want it for <b>every</b> n, and testing examples can never cover them all.', { note: ['sum = n(n+1)/2'] });
    s('Base case n = 1', 'Left side 1. Right side 1 x 2 / 2 = 1.', { hi: [0], note: ['1 = 1 ✓'] });
    s('Assume it for k', 'Say it holds up to k = 3: the sum is 3 x 4 / 2 = 6.', { done: [0, 1, 2], note: ['assume: 6'] });
    s('Step to k + 1', 'Add the next bar: 6 + 4 = 10, and the formula gives 4 x 5 / 2 = 10.', { done: [0, 1, 2], hi: [3], note: ['6 + 4 = 10 ✓'] });
    s('The general step', 'k(k+1)/2 + (k+1) = (k+1)(k+2)/2. This works for any k.', { done: [0, 1, 2, 3], hi: [4], note: ['k → k+1'] });
    s('So it holds for all n', 'True at 1, and truth passes from each k to the next, like falling dominoes.', { done: [0, 1, 2, 3, 4], note: ['15 = 5 x 6 / 2'], k: 'A loop invariant is induction over the iterations of a loop.' });
  }, { nt: 'PROOF', legend: [['new term', 'terra'], ['already proved', 'sage']] });

  H.tree(C, 'dm-recurrence', 'The recursion tree of merge sort', 'T(n) = 2T(n/2) + n with n = 8', ['8', '4', '4', '2', '2', '2', '2'], function (s) {
    var up = [['n0', 'n1'], ['n0', 'n2']], all = up.concat([['n1', 'n3'], ['n1', 'n4'], ['n2', 'n5'], ['n2', 'n6']]);
    s('Root', 'Merging 8 items costs 8, plus two smaller problems.', { hide: ['n1', 'n2', 'n3', 'n4', 'n5', 'n6'], edges: [], cur: 'n0', note: ['level 0: 8'] });
    s('Level 1', 'Two problems of size 4: together 8 again.', { hide: ['n3', 'n4', 'n5', 'n6'], edges: up, cur: ['n1', 'n2'], vis: ['n0'], note: ['level 1: 4+4 = 8'] });
    s('Level 2', 'Four problems of size 2: again 8.', { edges: all, cur: ['n3', 'n4', 'n5', 'n6'], vis: ['n0', 'n1', 'n2'], note: ['level 2: 2x4 = 8'] });
    s('How many levels?', 'The size halves each level, so there are log2 8 = 3 levels of merging (size 1 needs none).', { edges: all, vis: ['n0', 'n1', 'n2', 'n3', 'n4', 'n5', 'n6'], note: ['log2 n = 3'] });
    s('Add them up', 'Cost per level x number of levels = 8 x 3 = 24, that is n log n.', { edges: all, vis: ['n0', 'n1', 'n2', 'n3', 'n4', 'n5', 'n6'], bd: { n0: '8', n1: '8', n3: '8' }, note: ['Θ(n log n)'] });
    s('Master theorem', 'a = 2, b = 2, so n^(log_b a) = n, the same order as f(n) = n: every level counts equally.', { edges: all, alt: ['n0', 'n1', 'n2', 'n3', 'n4', 'n5', 'n6'], note: ['case 2'], k: 'Compare the work at the root with the number of leaves: whichever wins sets the bound.' });
  }, { nt: 'COST', nw: .9 });

  H.graph(C, 'dm-graphs', 'Degrees and an Euler path', 'A square A-B-C-D with the diagonal A-C.', { a: [-2, -1.6], b: [2, -1.6], c: [2, 1.6], d: [-2, 1.6] }, [['a', 'b'], ['b', 'c'], ['c', 'd'], ['d', 'a'], ['a', 'c']], function (s) {
    var deg = { a: 'deg 3', b: 'deg 2', c: 'deg 3', d: 'deg 2' };
    s('The graph', '4 vertices and 5 edges.', { note: ['V = 4, E = 5'] });
    s('Degrees', 'Count the edges at each vertex: 3 + 2 + 3 + 2 = 10 = 2 x 5.', { bd: deg, cur: ['a', 'c'], note: ['sum = 2E'] });
    s('Two odd vertices', 'Exactly A and C have odd degree, so an Euler path runs from one to the other.', { bd: deg, alt: ['a', 'c'], note: ['start A, end C'] });
    s('Walk A → B → C', 'Use each edge once.', { cur: 'c', vis: ['a', 'b'], tree: [['a', 'b'], ['b', 'c']], note: ['A B C'] });
    s('Then D → A → C', 'All five edges are used exactly once.', { cur: 'c', vis: ['a', 'b', 'd'], tree: [['a', 'b'], ['b', 'c'], ['c', 'd'], ['d', 'a'], ['a', 'c']], note: ['A B C D A C'] });
    s('Not bipartite', 'A-B-C is a cycle of length 3. An odd cycle cannot be coloured with two colours.', { alt: ['a', 'b', 'c'], tree: [['a', 'b'], ['b', 'c'], ['a', 'c']], note: ['3 colours needed'] });
    s('A spanning tree', 'Keep V - 1 = 3 edges that connect everything with no cycle.', { vis: ['a', 'b', 'c', 'd'], tree: [['a', 'b'], ['b', 'c'], ['c', 'd']], note: ['V - 1 = 3 edges'], k: '0 odd vertices: Euler circuit. 2: Euler path. More: neither.' });
  }, { text: { a: 'A', b: 'B', c: 'C', d: 'D' }, nt: 'GRAPH', nw: 1, legend: [['current', 'terra'], ['visited', 'sage'], ['odd / cycle', 'lilac']] });

  T(C, 'dm-number', "Euclid's algorithm", 'gcd(48, 18)', 5, 3, function (t) {
    t.row(0, ['a', 'b', 'a mod b']);
    function cur(r) { return [[r, 0], [r, 1], [r, 2]]; }
    t.row(1, [48, 18, 12]);
    t.step('First division', '48 = 2 x 18 + 12. Any number dividing 48 and 18 also divides 12.', { cur: cur(1), note: ['gcd(48,18)'] });
    t.row(2, [18, 12, 6]);
    t.step('Shift along', 'Now solve the smaller problem gcd(18, 12).', { cur: cur(2), used: [[1, 1], [1, 2]], note: ['= gcd(18,12)'] });
    t.row(3, [12, 6, 0]);
    t.step('Remainder 0', '6 divides 12 exactly.', { cur: cur(3), used: [[2, 1], [2, 2]], note: ['= gcd(12,6)'] });
    t.row(4, [6, 0, '—']);
    t.step('Stop', 'When b is 0, a is the answer: <b>6</b>.', { cur: [[4, 0]], used: [[4, 1]], note: ['gcd = 6'] });
    t.step('LCM from GCD', 'lcm = 48 / 6 x 18 = 144. Divide first to avoid overflow.', { cur: [[4, 0]], note: ['lcm = 144'] });
    t.step('Why it is fast', 'The numbers at least halve every two steps, so it takes O(log n) divisions.', { note: ['O(log n)'], k: 'The same halving idea powers fast exponentiation and modular inverses.' });
  }, { nt: 'GCD', legend: [['this step', 'terra'], ['carried over', 'gold'], ['done', 'sage']] });
})();
