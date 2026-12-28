/* JS LAB lessons (flow kit) */
(function () {
  var V = window.ARCVIZ; if (!V || !V.flow) return;
  var J = function (t, d) { V.flow('jslab', t, d); };

  J('event-loop', { title: 'The event loop: stack, queues and microtasks', sub: 'Why a resolved promise runs before a setTimeout of 0.', noteTitle: 'ORDER',
    actors: [['cs', 'box', 'call stack', 'terra'], ['mq', 'box', 'microtask queue', 'gold'], ['tq', 'box', 'task queue', 'sky'], ['lp', 'chip', 'event loop', 'sage']],
    steps: [
      { t: 'Run the script synchronously', x: 'The main script runs on the <b>call stack</b> to completion. <code>setTimeout(f,0)</code> hands f to the timer API; <code>Promise.resolve().then(g)</code> queues g as a <b>microtask</b>.', b: [['cs', 'sync code', 'info']], n: ['console.log("A")'] },
      { t: 'Callbacks wait in queues', x: 'When the timer fires, f is placed in the <b>task (macrotask) queue</b>. g sits in the <b>microtask queue</b>.', m: [['cs', 'tq', 'setTimeout f', 'sky'], ['cs', 'mq', 'then g', 'gold']], n: ['two different queues'] },
      { t: 'Stack empty: drain microtasks first', x: 'When the stack empties, the loop runs <b>all</b> microtasks (promise reactions, queueMicrotask) before taking the next task, even those added meanwhile.', m: [['lp', 'mq', 'drain all', 'sage'], ['mq', 'cs', 'run g', 'gold']], n: ['output: A, g'] },
      { t: 'Then one task, then repeat', x: 'The loop takes <b>one</b> task (f), runs it, drains microtasks again, may render, and repeats. Output order: <code>A, g, f</code>. A long synchronous task blocks everything, including rendering.', m: [['lp', 'tq', 'take one', 'sage'], ['tq', 'cs', 'run f', 'sky']], n: ['A, g, f'], k: 'Microtasks always finish before the next macrotask.' }
    ] });

  J('closures', { title: 'A closure keeps its scope alive', sub: 'The inner function remembers the variables it was created with.', noteTitle: 'SCOPE',
    actors: [['mk', 'box', 'makeCounter() call', 'sky'], ['sc', 'db', 'scope: count = 0', 'gold'], ['fn', 'chip', 'returned function', 'terra'], ['gl', 'laptop', 'global: counter', 'sage']],
    steps: [
      { t: 'Call the outer function', x: '<code>function makeCounter(){ let count=0; return () =&gt; ++count; }</code>. A new scope holding <code>count</code> is created.', m: [['mk', 'sc', 'creates', 'sky']], n: ['count = 0'] },
      { t: 'Return the inner function', x: 'The arrow function is returned and stored in <code>counter</code>. It keeps a hidden reference to the scope where it was defined.', m: [['mk', 'fn', 'returns', 'sky'], ['fn', 'sc', 'remembers', 'terra'], ['fn', 'gl', 'stored', 'terra']], n: ['closure = function + scope'] },
      { t: 'The outer call is finished, the scope survives', x: 'makeCounter has returned, but its scope is not garbage collected because the closure still references it.', g: ['sc'], b: [['sc', 'kept alive', 'ok']], n: ['not collected'] },
      { t: 'Each call updates the same variable', x: '<code>counter()</code> → 1, 2, 3. A second <code>makeCounter()</code> creates an independent scope, so counters do not interfere. Closures give private state; beware accidental leaks and the classic <code>var</code> in loops bug.', m: [['gl', 'fn', 'counter()', 'sage'], ['fn', 'sc', '++count', 'terra']], b: [['sc', 'count = 3', 'info']], n: ['private state', 'one scope per call'], k: 'A closure is a function bundled with the variables it can still see.' }
    ] });

  J('this-binding', { title: 'How `this` is decided', sub: 'It depends on how a function is called, not where it is defined.', noteTitle: 'RULES',
    actors: [['c', 'chip', 'call site', 'sky'], ['r', 'box', 'binding rules', 'gold'], ['t', 'cube', 'this', 'terra']],
    steps: [
      { t: 'Method call: the object before the dot', x: '<code>user.greet()</code> → <code>this === user</code>.', m: [['c', 'r', 'obj.method()', 'sky'], ['r', 't', 'obj', 'gold']], n: ['implicit binding'] },
      { t: 'Plain call: undefined (strict) or global', x: '<code>const g = user.greet; g()</code> loses the object: <code>this</code> is <code>undefined</code> in strict mode/modules. A classic bug with callbacks.', m: [['c', 'r', 'g()', 'sky'], ['r', 't', 'undefined', 'gold']], b: [['t', 'lost', 'bad']], n: ['detached method'] },
      { t: 'Explicit: call, apply, bind', x: '<code>g.call(user)</code> or <code>g.bind(user)</code> sets this explicitly. <code>new Foo()</code> makes this the new object.', m: [['c', 'r', 'g.call(user)', 'sky'], ['r', 't', 'user', 'gold']], b: [['t', 'fixed', 'ok']], n: ['explicit + new binding'] },
      { t: 'Arrow functions have no own this', x: 'Arrows capture <code>this</code> lexically from the surrounding scope, so they are ideal for callbacks inside methods, and wrong as object methods that need their own this.', n: ['lexical this'], k: 'Look at the call site, except for arrows: look at the definition site.' }
    ] });

  J('promises', { title: 'Promise states and chaining', sub: 'pending → fulfilled or rejected, then handlers run as microtasks.', noteTitle: 'STATE',
    actors: [['p', 'cube', 'Promise', 'gold'], ['th', 'chip', '.then(onOk)', 'sky'], ['ct', 'chip', '.catch(onErr)', 'terra'], ['fi', 'chip', '.finally()', 'sage']],
    steps: [
      { t: 'Pending', x: '<code>new Promise((resolve, reject) =&gt; …)</code> starts <b>pending</b>. Handlers attached with then/catch wait.', b: [['p', 'pending', 'info']], n: ['one-way: settles once'] },
      { t: 'Fulfilled: value flows down the chain', x: '<code>resolve(42)</code> settles it. <code>.then</code> receives 42 and its return value becomes the next promise\'s value; returning a promise <b>flattens</b> it.', m: [['p', 'th', '42', 'gold']], b: [['p', 'fulfilled', 'ok']], n: ['handlers run as microtasks'] },
      { t: 'Rejected: skips to the nearest catch', x: 'A rejection or a <b>throw</b> inside then jumps over later <code>.then</code>s to the next <code>.catch</code>. A catch that returns normally recovers the chain.', m: [['p', 'ct', 'Error', 'terra']], b: [['p', 'rejected', 'bad']], n: ['errors propagate'] },
      { t: 'finally and unhandled rejections', x: '<code>.finally</code> runs either way (no value). A rejection with no handler triggers <b>unhandledrejection</b> (crashes Node by default). Always return promises from handlers and end chains with a catch, or use async/await with try/catch.', m: [['p', 'fi', 'cleanup', 'sage']], n: ['always handle rejections'], k: 'A promise settles once; handlers see the result asynchronously.' }
    ] });

  J('prototype-chain', { title: 'Property lookup along the prototype chain', sub: 'If the object does not have it, ask its prototype.', noteTitle: 'LOOKUP',
    actors: [['o', 'cube', 'dog (own: name)', 'sky'], ['p1', 'cube', 'Dog.prototype (bark)', 'gold'], ['p2', 'cube', 'Animal.prototype (eat)', 'terra'], ['p3', 'cube', 'Object.prototype', 'sage']],
    steps: [
      { t: 'Own property first', x: '<code>dog.name</code> is found directly on the object. Lookup stops.', b: [['o', 'name found', 'ok']], n: ['own property'] },
      { t: 'Not found: follow [[Prototype]]', x: '<code>dog.bark()</code>: not on dog, so JS looks at <code>Object.getPrototypeOf(dog)</code> = Dog.prototype and finds it there.', m: [['o', 'p1', 'bark?', 'sky']], b: [['p1', 'bark found', 'ok']], n: ['one hop'] },
      { t: 'Keep walking up', x: '<code>dog.eat()</code> goes dog → Dog.prototype → Animal.prototype and finds eat. <code>dog.toString()</code> reaches Object.prototype.', m: [['p1', 'p2', 'eat?', 'gold'], ['p2', 'p3', 'toString?', 'terra']], n: ['chain ends at null'] },
      { t: 'End of chain: undefined', x: 'If no object has it the result is <code>undefined</code>. Writes create <b>own</b> properties (shadowing), they never modify the prototype. <code>class</code> syntax is sugar over this; <code>hasOwn</code> checks own properties only.', b: [['p3', 'missing -> undefined', 'warn']], n: ['assignment shadows', 'classes = prototypes'], k: 'Reads walk the chain; writes stay on the object.' }
    ] });

  J('async-await', { title: 'async/await is promises with pauses', sub: 'await suspends the function and frees the thread.', noteTitle: 'FLOW',
    actors: [['f', 'box', 'async function', 'sky'], ['p', 'cube', 'awaited promise', 'gold'], ['lp', 'chip', 'event loop', 'sage'], ['c', 'laptop', 'caller', 'terra']],
    steps: [
      { t: 'Call runs synchronously until the first await', x: 'An async function runs like normal until it hits <code>await</code>, and always returns a <b>promise</b> to the caller.', m: [['c', 'f', 'call', 'terra'], ['f', 'c', 'returns Promise', 'sky']], n: ['caller continues immediately'] },
      { t: 'await suspends the function', x: '<code>const r = await fetch(url)</code> parks the function, its locals saved, and returns control to the event loop. Nothing is blocked.', m: [['f', 'p', 'await', 'sky'], ['f', 'lp', 'yield control', 'sage']], b: [['f', 'suspended', 'info']], n: ['non-blocking wait'] },
      { t: 'Resumes as a microtask', x: 'When the promise fulfils, the continuation is queued as a microtask and resumes with the value; a rejection is thrown at the await so <code>try/catch</code> works.', m: [['p', 'f', 'value or throw', 'gold']], b: [['f', 'resumed', 'ok']], n: ['try/catch for rejections'] },
      { t: 'Sequential vs parallel', x: 'Two awaits in a row run <b>one after the other</b>. For independent work start both first: <code>await Promise.all([a(), b()])</code>. Do not use <code>await</code> inside <code>forEach</code>; use a for…of loop or Promise.all with map.', n: ['Promise.all for parallel', 'forEach ignores await'], k: 'await pauses only this function, never the whole program.' }
    ] });

  J('memory-gc-leaks', { title: 'Garbage collection and common leaks', sub: 'Reachable from a root means kept; forgotten references leak.', noteTitle: 'REACHABILITY',
    actors: [['root', 'box', 'roots (global, stack)', 'terra'], ['a', 'cube', 'live object', 'sage'], ['b', 'cube', 'unreachable object', 'sky'], ['lk', 'cube', 'forgotten cache / listener', 'gold']],
    steps: [
      { t: 'Mark: what is reachable?', x: 'The collector starts at <b>roots</b> and follows references; everything reached is live.', m: [['root', 'a', 'reachable', 'terra']], b: [['a', 'kept', 'ok']], n: ['mark and sweep'] },
      { t: 'Sweep: free the rest', x: 'Objects nothing can reach are freed, even if they reference each other (cycles are fine).', b: [['b', 'collected', 'info']], n: ['no manual free'] },
      { t: 'Leak: a reference you forgot', x: 'A growing global <b>array/Map cache</b>, an <b>event listener</b> never removed, a <b>timer</b> never cleared, or a closure capturing a big object keeps it reachable forever.', m: [['root', 'lk', 'still referenced', 'gold']], b: [['lk', 'never freed', 'bad']], n: ['listeners, timers, caches'] },
      { t: 'Prevent and detect', x: 'Remove listeners and clear timers on teardown, bound caches (LRU), use <b>WeakMap/WeakRef</b> for metadata about objects. Find leaks with heap snapshots comparisons in DevTools or <code>--inspect</code>.', n: ['WeakMap for object-keyed data', 'compare heap snapshots'], k: 'JS frees what is unreachable, so leaks are references you still hold.' }
    ] });

  J('ds-heap', { title: 'Binary heap as an array', sub: 'Parent of i is (i-1)>>1; children 2i+1 and 2i+2.', noteTitle: 'HEAP',
    actors: [['arr', 'db', 'array [2, 5, 3, 9, 7]', 'sky'], ['up', 'chip', 'sift up (push)', 'gold'], ['dn', 'chip', 'sift down (pop)', 'terra']],
    steps: [
      { t: 'A tree stored in an array', x: 'No pointers needed: the min-heap rule says every parent ≤ its children, so the root (index 0) is the minimum. Peek is O(1).', b: [['arr', 'min at index 0', 'info']], n: ['complete binary tree'] },
      { t: 'push: add at the end, sift up', x: 'Append the value, then swap with the parent while it is smaller. At most log n swaps, so O(log n).', m: [['arr', 'up', 'append + swap up', 'sky']], n: ['O(log n)'] },
      { t: 'pop: move last to root, sift down', x: 'Take the root, move the last element to index 0, then swap with the <b>smaller</b> child until the heap rule holds. O(log n).', m: [['arr', 'dn', 'swap with smaller child', 'sky']], n: ['O(log n)'] },
      { t: 'Uses', x: 'Priority queues, top-K (keep a heap of size K), merging K sorted lists, schedulers, Dijkstra. JS has no built-in heap: write a small class or use a library; building from an array with heapify is O(n).', n: ['top-K, Dijkstra, schedulers'], k: 'The array layout is the tree.' }
    ] });

})();
