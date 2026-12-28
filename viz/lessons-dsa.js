/* DSA LAB lessons */
(function () {
  var V = window.ARCVIZ; if (!V) return;

  /* ---------- Stack and queue ---------- */
  var SZ = function (k) { return k * 15; };
  V.lesson('dsalab', '7.1', {
    title: 'Stack (LIFO) and Queue (FIFO)',
    sub: 'Same items, opposite order out.',
    grid: [0, 0, 9, 7],
    legend: [['item 1', 'sky'], ['item 2', 'sage'], ['item 3', 'lilac']],
    learn: [['Push and pop on a stack', 1], ['Why a stack is Last-In First-Out', 2], ['Enqueue and dequeue on a queue', 4], ['Where each is used', 5]],
    ents: {
      sbase: { kind: 'flat', x: 1.8, y: 3.4, w: 1.2, d: 1.2, tint: 'cream', label: 'STACK', lp: 'bottom', show: 1 },
      qbase: { kind: 'flat', x: 6.2, y: 3.4, w: 4.6, d: 1.2, tint: 'cream', label: 'QUEUE', lp: 'bottom', show: 1 },
      a: { kind: 'cube', x: 1.8, y: 3.4, z: 5, w: 0.9, d: 0.9, h: 14, tint: 'sky', label: '1', show: 0 },
      b: { kind: 'cube', x: 1.8, y: 3.4, z: 20, w: 0.9, d: 0.9, h: 14, tint: 'sage', label: '2', show: 0 },
      c: { kind: 'cube', x: 1.8, y: 3.4, z: 35, w: 0.9, d: 0.9, h: 14, tint: 'lilac', label: '3', show: 0 },
      q1: { kind: 'cube', x: 4.6, y: 3.4, z: 5, w: 0.9, d: 0.9, h: 14, tint: 'sky', label: '1', show: 0 },
      q2: { kind: 'cube', x: 5.9, y: 3.4, z: 5, w: 0.9, d: 0.9, h: 14, tint: 'sage', label: '2', show: 0 },
      q3: { kind: 'cube', x: 7.2, y: 3.4, z: 5, w: 0.9, d: 0.9, h: 14, tint: 'lilac', label: '3', show: 0 },
      info: { kind: 'note', x: 16, y: 14, head: 1, lines: ['STACK', 'empty'], show: 1 },
      qi: { kind: 'note', x: 300, y: 372, head: 1, lines: ['QUEUE', 'empty'], show: 1 }
    },
    lines: {},
    steps: [
      { tag: 'Setup', title: 'Two ways to order the same items', short: 'Setup',
        text: 'A <b>stack</b> adds and removes at the same end (the top). A <b>queue</b> adds at the back and removes from the front. Both give O(1) insert and remove.',
        do: [['glow', 'sbase', 'qbase']] },
      { tag: 'Concept', title: 'Push 1, 2, 3', short: 'Push',
        text: '<b>push</b> places an item on top. After pushing 1, 2, then 3, the top is <b>3</b>. Only the top is accessible.',
        do: [['show', 'a', 'b', 'c'], ['note', 'info', ['STACK', 'top → 3', '       2', '       1']]] },
      { tag: 'Concept', title: 'Pop returns 3 first', short: 'Pop',
        text: '<b>pop</b> removes the top, so <b>3</b> comes out first, then 2, then 1: <b>Last In, First Out</b>. Popping an empty stack is an underflow error.',
        key: 'push, pop and peek are all O(1) on an array or linked list.',
        do: [['move', 'c', 1.8, 0.4, 35], ['badge', 'c', 'popped', 'ok'], ['glow', 'c'], ['note', 'info', ['STACK', 'popped 3', 'top → 2', '       1']]] },
      { tag: 'Concept', title: 'Enqueue 1, 2, 3', short: 'Enqueue',
        text: 'A <b>queue</b> keeps arrival order. <b>enqueue</b> adds at the <b>back</b>. After 1, 2, 3 the <b>front</b> is 1 and the back is 3.',
        do: [['badge', 'c', ''], ['show', 'q1', 'q2', 'q3'], ['badge', 'q1', 'front', 'ok'], ['badge', 'q3', 'back', 'warn'], ['note', 'qi', ['QUEUE', 'front → 1 2 3 ← back']]] },
      { tag: 'Concept', title: 'Dequeue returns 1 first', short: 'Dequeue',
        text: '<b>dequeue</b> removes from the front, so <b>1</b> leaves first: <b>First In, First Out</b>. A circular array or linked list keeps both ends O(1); a plain array that shifts everything would be O(n).',
        key: 'Stack: reverse order. Queue: same order.',
        do: [['move', 'q1', 4.6, 0.4, 5], ['badge', 'q1', 'served', 'ok'], ['badge', 'q2', 'front', 'ok'], ['glow', 'q1'], ['note', 'qi', ['QUEUE', 'served 1', 'front → 2 3 ← back']]] },
      { tag: 'Result', title: 'Where you will use them', short: 'Uses',
        text: '<b>Stack</b>: function call stack, undo, balanced parentheses, DFS, expression evaluation, monotonic-stack problems. <b>Queue</b>: BFS, task scheduling, rate limiting, producer-consumer buffers. A <b>deque</b> supports both ends and powers sliding-window maximum.',
        do: [['badge', 'q1', ''], ['glow', 'sbase', 'qbase']] }
    ]
  });

  /* ---------- BFS ---------- */
  var N = { A: [4.5, 1], B: [2.5, 3], C: [6.5, 3], D: [1.2, 5.4], E: [3.8, 5.4], F: [6.5, 5.4] };
  function node(k, tint) { return { kind: 'disc', x: N[k][0], y: N[k][1], w: 0.9, h: 8, tint: tint || 'cream', text: k, show: 1 }; }
  V.lesson('dsalab', '15.2', {
    title: 'Breadth-first search, level by level',
    sub: 'A queue makes BFS visit nodes in order of distance from the start.',
    grid: [0, 0, 8, 7],
    legend: [['unseen', 'cream'], ['in queue', 'gold'], ['current', 'terra'], ['visited', 'sage']],
    learn: [['What the queue holds', 1], ['Why BFS finds shortest paths', 2], ['Order of visit', 5], ['Time and space cost', 6]],
    ents: { A: node('A'), B: node('B'), C: node('C'), D: node('D'), E: node('E'), F: node('F'),
      info: { kind: 'note', x: 16, y: 14, head: 1, lines: ['QUEUE', '[ ]', 'visited: -'], show: 1 } },
    lines: { AB: { a: 'A', b: 'B', za: 4, zb: 4 }, AC: { a: 'A', b: 'C', za: 4, zb: 4 }, BD: { a: 'B', b: 'D', za: 4, zb: 4 }, BE: { a: 'B', b: 'E', za: 4, zb: 4 }, CF: { a: 'C', b: 'F', za: 4, zb: 4 }, EF: { a: 'E', b: 'F', za: 4, zb: 4 } },
    steps: [
      { tag: 'Setup', title: 'Start at A', short: 'Start',
        text: 'Explore the graph from <b>A</b>. BFS keeps a <b>queue</b> of nodes to visit and a <b>visited</b> set so no node is processed twice. Put A in the queue and mark it seen.',
        do: [['line', 'AB'], ['line', 'AC'], ['line', 'BD'], ['line', 'BE'], ['line', 'CF'], ['line', 'EF'], ['tint', 'A', 'gold'], ['note', 'info', ['QUEUE', '[ A ]', 'visited: A']]] },
      { tag: 'Concept', title: 'Dequeue A, enqueue its neighbours', short: 'Visit A',
        text: 'Take A from the front. Its unseen neighbours <b>B</b> and <b>C</b> go to the back of the queue and are marked seen immediately (marking on enqueue avoids duplicates).',
        do: [['tint', 'A', 'terra'], ['glow', 'A'], ['tint', 'B', 'gold'], ['tint', 'C', 'gold'], ['note', 'info', ['QUEUE', '[ B, C ]', 'visited: A B C', 'processing: A']]] },
      { tag: 'Concept', title: 'Dequeue B: D and E join', short: 'Visit B',
        text: 'B is at the front. Its new neighbours <b>D</b> and <b>E</b> go behind C. The queue is first-in-first-out, so all nodes at distance 1 are handled <b>before</b> any at distance 2.',
        key: 'That ordering is exactly why BFS gives shortest paths in an unweighted graph.',
        do: [['tint', 'A', 'sage'], ['tint', 'B', 'terra'], ['glow', 'B'], ['tint', 'D', 'gold'], ['tint', 'E', 'gold'], ['note', 'info', ['QUEUE', '[ C, D, E ]', 'visited: A B C D E', 'processing: B']]] },
      { tag: 'Concept', title: 'Dequeue C: F joins', short: 'Visit C',
        text: 'C is next. Its neighbour <b>F</b> is unseen, so F joins the queue. A is already visited, so it is skipped.',
        do: [['tint', 'B', 'sage'], ['tint', 'C', 'terra'], ['glow', 'C'], ['tint', 'F', 'gold'], ['note', 'info', ['QUEUE', '[ D, E, F ]', 'visited: A B C D E F', 'processing: C']]] },
      { tag: 'Detail', title: 'D, E, F: nothing new', short: 'Drain',
        text: 'D, E and F are processed in turn. Every neighbour is already seen (E-F is a cross edge to a node that is already queued), so nothing new is added and the queue empties.',
        do: [['tint', 'C', 'sage'], ['tint', 'D', 'sage'], ['tint', 'E', 'sage'], ['tint', 'F', 'sage'], ['note', 'info', ['QUEUE', '[ ]', 'visited: A B C D E F']]] },
      { tag: 'Result', title: 'Visit order: A B C D E F', short: 'Order',
        text: 'Distances from A: A = 0; B, C = 1; D, E, F = 2. Each node is level-by-level. To recover a <b>path</b>, store each node\'s parent when you enqueue it, then walk back from the target.',
        do: [['glow', 'A', 'B', 'C', 'D', 'E', 'F'], ['note', 'info', ['ORDER', 'A B C D E F', 'dist: A0  B1 C1  D2 E2 F2']]] },
      { tag: 'Result', title: 'Cost', short: 'Cost',
        text: 'Each node is enqueued once and each edge examined once: <b>O(V + E)</b> time, and <b>O(V)</b> space for the queue and visited set. Compare DFS: same time, but it uses a stack (or recursion) and goes deep first, which suits cycle detection and topological order rather than shortest paths.',
        key: 'Unweighted shortest path: BFS. Weighted: Dijkstra.', do: [] }
    ]
  });
})();
