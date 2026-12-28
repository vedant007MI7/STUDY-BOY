/* JS LAB: patterns, runtime, data structures and algorithms in JavaScript */
(function () {
  var V = window.ARCVIZ; if (!V || !V.h) return;
  var H = V.h, J = 'jslab', F = H.flow, T = H.tbl, G = H.graph, M = H.map;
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
  function range(a, b) { var o = []; for (var i = a; i <= b; i++) o.push(i); return o; }

  /* ---------------- MODULES AND PATTERNS ---------------- */
  G(J, 'modules', 'How ES modules load', 'main imports math and logger; logger imports math.', { m: [-3, -.3], a: [2.6, -.3], l: [-.2, 1.8] }, [['m', 'a'], ['m', 'l'], ['l', 'a']], function (s) {
    var all = [['m', 'a'], ['m', 'l'], ['l', 'a']];
    s('A file is a module', 'Its own scope; you share with <code>export</code> and use with <code>import</code>.', { edges: all, note: ['3 files'] });
    s('Static structure', 'Imports are read before any code runs, so tools can analyse and tree-shake them.', { edges: all, cur: 'm', tree: [['m', 'a'], ['m', 'l']], note: ['graph first'] });
    s('Dependencies run first', 'math, then logger, then main.', { edges: all, cur: 'a', tree: [['l', 'a']], note: ['bottom up'] });
    s('Evaluated once', 'Two importers share <b>one</b> instance of math.', { edges: all, cur: 'a', vis: ['m', 'l'], note: ['singleton'] });
    s('Live bindings', 'If math changes an exported <code>let</code>, importers see the new value; they cannot assign it.', { edges: all, cur: ['a', 'm'], note: ['read-only view'] });
    s('CommonJS', '<code>require</code> is synchronous and cached; destructuring a primitive takes a copy.', { edges: all, alt: ['m', 'l'], note: ['module.exports'] });
    s('Dynamic import', '<code>await import("./heavy.js")</code> loads on demand. Avoid cycles.', { edges: all, vis: ['m', 'a', 'l'], note: ['code splitting'], k: 'Imports form a graph; each node runs once.' });
  }, { dir: true, text: { m: 'main', a: 'math', l: 'log' }, nt: 'MODULES', nw: 1.2 });

  R('url-encoding-clone', 'URLs, encoding and cloning', 'Use the built-ins, not string glue.', ['call', 'result'], [
    ['Encode a value', 'For one query value: spaces and <code>&amp;</code> are escaped.', ['component', 'a%20b%26c'], 'encodeURIComponent'],
    ['Encode a whole URL', '<code>encodeURI</code> leaves separators such as <code>&amp;</code>.', ['encodeURI', 'a%20b&c']],
    ['URLSearchParams', 'Builds query strings; spaces become +.', ['params', 'q=a+b']],
    ['Parse', '<code>new URL(href)</code> gives host, pathname, search and hash; a relative URL needs a base.', ['.port', '8080']],
    ['Base64', 'An encoding, <b>not</b> encryption. <code>btoa</code> handles Latin-1 only; use TextEncoder for other text.', ['btoa("hi")', 'aGk=']],
    ['structuredClone', 'A deep copy that keeps Date, Map and Set; functions throw.', ['Map copy', 'Map'], 'deep', 'Never build URLs from raw user input.']
  ], 'ENCODING');

  R('regex-text-recipes', 'Everyday text recipes', 'split, replace, matchAll and Map.', ['task', 'result'], [
    ['Slug', 'Lower-case, turn non-letters into dashes, trim them: "Hello World!".', ['slug', 'hello-world']],
    ['camel → kebab', '<code>replace(/[A-Z]/g, c =&gt; "-" + c.toLowerCase())</code>', ['userId', 'user-id']],
    ['Template fill', 'Replace <code>{name}</code> with a callback that looks up the key.', ['Hi {n}', 'Hi Asha']],
    ['Word count', 'Match words and count in a Map: "to be or not to be".', ['to, be', '2, 2']],
    ['Escape for a RegExp', 'User text may contain special characters.', ['a.b', 'a\\.b']],
    ['CSV', 'Splitting on commas breaks on quoted fields: use a parser for real files.', null, 'quoted commas', 'Test recipes on empty and odd input.']
  ], 'RECIPES');

  M(J, 'patterns-creational', 'Ways to create objects in JavaScript', 'Often lighter than in classic OOP.', 'hub', [
    ['disc:create', 'Control how objects are made', 'Use a pattern only when it removes a problem.'],
    ['lock:Module', 'Module', 'A closure or ES module exposing a small public API.', 'hide'],
    ['server:Factory', 'Factory', 'A function returns the right object: no <code>new</code> at the call site.', 'choose'],
    ['cube:Singleton', 'Singleton', 'One shared instance; an ES module export already is one.', 'one'],
    ['box:Builder', 'Builder', 'Chain calls to assemble a complex object, then <code>build()</code>.', 'steps'],
    ['chip:Prototype', 'Prototype', '<code>Object.create(proto)</code> or cloning an existing example.', 'copy']
  ], 'A plain function or object literal is often enough.', 'PATTERNS');

  F(J, 'observer-pubsub', 'One event, many listeners', 'emitter.on("paid", handler)', ['p|laptop|Order code|sky', 'e|cube|Emitter|gold', 'm|server|Email|sage', 'a|server|Analytics|lilac'], [
    ['Subscribe', 'Each listener registers for a topic.', ['m>e|on("paid")|sage', 'a>e|on("paid")|lilac'], ['e|2 listeners|info'], ['Map of arrays']],
    ['Publish', 'The publisher does not know who listens.', ['p>e|emit("paid")|sky'], [], ['decoupled']],
    ['Notify', 'Listeners run in subscription order.', ['e>m|order 7|sage', 'e>a|order 7|lilac'], ['m|sent|sage', 'a|counted|sage'], ['fan out']],
    ['One listener fails', 'Catch per listener, so one error does not stop the others.', ['e>m|order 8|terra', 'e>a|order 8|lilac'], ['m|threw|terra', 'a|counted|sage'], ['isolate errors']],
    ['Unsubscribe', 'Return an <code>off</code> function and call it, or listeners leak.', ['a>e|off()|terra'], ['e|1 listener|info'], ['clean up']],
    ['Observer vs pub/sub', 'Observer: subscribers know the subject. Pub/sub: both only know the topic.', [], ['e|topic bus|info'], ['EventEmitter'], 'Emit facts, and let others decide what to do.']
  ], 'EVENTS');

  G(J, 'strategy-state-command', 'An order as a state machine', 'Allowed moves are data.', { d: [-3.2, -.6], p: [-1, -.6], a: [1.2, -.6], s: [3.3, -.6], x: [.1, 1.7] }, [['d', 'p'], ['p', 'a'], ['a', 's'], ['p', 'x'], ['a', 'x']], function (q) {
    var all = [['d', 'p'], ['p', 'a'], ['a', 's'], ['p', 'x'], ['a', 'x']];
    q('States and transitions', 'A table says which event is allowed in which state.', { edges: all, cur: 'd', note: ['draft'] });
    q('place', 'draft → placed.', { edges: all, tree: [['d', 'p']], cur: 'p', vis: ['d'], note: ['placed'] });
    q('pay', 'placed → paid.', { edges: all, tree: [['d', 'p'], ['p', 'a']], cur: 'a', vis: ['d', 'p'], note: ['paid'] });
    q('Illegal move', '"ship" from draft is not in the table, so it is rejected. No scattered if/else.', { edges: all, cur: 'd', alt: 's', note: ['rejected'] });
    q('Command and undo', 'Store each action with its inverse on a stack; cancel pops and runs the inverse.', { edges: all, tree: [['a', 'x']], cur: 'x', vis: ['d', 'p', 'a'], note: ['undo stack'] });
    q('Strategy', 'Pass the algorithm in: <code>ship(order, pricing)</code> where pricing is just a function.', { edges: all, cur: 's', vis: ['d', 'p', 'a'], note: ['swap behaviour'] });
    q('Decorator', 'Wrap a function to add logging or retries without changing it.', { edges: all, vis: ['d', 'p', 'a', 's', 'x'], note: ['wrap'], k: 'Turn behaviour into data: maps and functions.' });
  }, { dir: true, text: { d: 'draft', p: 'placed', a: 'paid', s: 'ship', x: 'cancel' }, nt: 'MACHINE', nw: 1.2 });

  F(J, 'middleware-chain', 'A request through the middleware onion', 'log → auth → handler', ['c|laptop|Request|sky', 'l|box|logger|gold', 'a|lock|auth|lilac', 'h|server|handler|sage'], [
    ['Enter the chain', 'Each function gets the context and <code>next</code>.', ['c>l|GET /me|sky'], [], ['ordered list']],
    ['logger calls next()', 'It starts a timer and hands over.', ['l>a|next()|gold'], ['l|t0|info'], ['before']],
    ['auth passes', 'A valid token, so it calls next too.', ['a>h|next()|lilac'], ['a|user ok|sage'], ['guard']],
    ['handler answers', 'It sets the response.', ['h>a|200|sage'], ['h|done|sage'], ['end of chain']],
    ['Unwind', 'Code after <code>await next()</code> runs on the way back: the logger records the duration.', ['a>l|return|sage', 'l>c|200 (12 ms)|sage'], ['l|t1 − t0|sage'], ['after']],
    ['Stop early', 'Without a token, auth answers 401 and never calls next.', ['c>l|GET /me|sky', 'l>a|next()|gold', 'a>c|401|terra'], ['h|never runs|terra'], ['short circuit'], 'Order matters: logging first, auth before handlers.']
  ], 'CHAIN');

  G(J, 'dependency-injection', 'Pass dependencies in', 'createOrderService({ repo, clock, mailer })', { s: [0, 0], r: [-2.9, -1.6], c: [-2.9, 0], m: [-2.9, 1.6], fr: [2.9, -1.6], fc: [2.9, 0], fm: [2.9, 1.6] }, [['s', 'r'], ['s', 'c'], ['s', 'm'], ['s', 'fr'], ['s', 'fc'], ['s', 'fm']], function (q) {
    var real = [['s', 'r'], ['s', 'c'], ['s', 'm']], fake = [['s', 'fr'], ['s', 'fc'], ['s', 'fm']];
    q('A hidden dependency', 'A service that imports the database itself cannot be tested without one.', { edges: [['s', 'r']], hide: ['c', 'm', 'fr', 'fc', 'fm'], alt: 's', note: ['hard wired'] });
    q('Inject them', 'The factory receives what it needs as arguments.', { edges: real, hide: ['fr', 'fc', 'fm'], cur: 's', note: ['no framework'] });
    q('Production wiring', 'One place (the composition root) creates the real parts.', { edges: real, hide: ['fr', 'fc', 'fm'], cur: ['r', 'c', 'm'], note: ['main.js'] });
    q('Test wiring', 'Pass fakes: an array repository, a fixed clock, a recording mailer.', { edges: fake, hide: ['r', 'c', 'm'], cur: ['fr', 'fc', 'fm'], note: ['fast tests'] });
    q('Deterministic', 'A fixed <code>now()</code> makes time-based logic repeatable.', { edges: fake, hide: ['r', 'c', 'm'], cur: 'fc', note: ['no real time'] });
    q('Repository', 'The service speaks in domain terms (<code>repo.findById</code>), not SQL, so storage can change.', { edges: fake, hide: ['r', 'c', 'm'], cur: 'fr', vis: ['s'], note: ['swap storage'], k: 'Depend on a shape, not on a module.' });
  }, { dir: true, text: { s: 'svc', r: 'DB', c: 'clock', m: 'SMTP', fr: 'fake', fc: '12:00', fm: 'spy' }, nt: 'WIRING', nw: 1.1 });

  H.arr(J, 'lru-ttl-cache', 'LRU cache of size 3', 'Most recently used on the left.', ['', '', ''], function (c, s) {
    function set(a) { for (var i = 0; i < 3; i++) c.a[i].v = a[i] || ''; }
    s('Empty cache', 'It needs a rule for what to forget.', { note: ['capacity 3'] });
    set(['A']); s('set A', 'New entries go to the front.', { hi: [0], note: ['A'] });
    set(['C', 'B', 'A']); s('set B, set C', 'A is now the oldest.', { hi: [0, 1], note: ['C B A'] });
    set(['A', 'C', 'B']); s('get A', 'Reading counts as use: A moves to the front.', { found: [0], note: ['A C B'] });
    set(['D', 'A', 'C']); s('set D: evict B', 'Full, so the least recently used one is dropped.', { hi: [0], note: ['B evicted'] });
    set(['D', 'A']); s('TTL: C expires', 'Each entry also has a deadline; an expired one is treated as missing and removed when read.', { dim: [2], note: ['get C → miss'] });
    s('In JavaScript', 'A <code>Map</code> keeps insertion order: delete and set again to refresh, evict <code>map.keys().next().value</code>. All O(1). Inject <code>now()</code>.', { done: [0, 1], note: ['Map is enough'], k: 'LRU bounds size; TTL bounds staleness.' });
  }, { flat: true, nt: 'CACHE', legend: [['written', 'terra'], ['kept', 'sage'], ['read', 'gold']] });

  G(J, 'rate-limit-breaker', 'Circuit breaker states', 'Protect a failing dependency.', { c: [-2.8, -.8], o: [2.8, -.8], h: [0, 1.7] }, [['c', 'o'], ['o', 'h'], ['h', 'c'], ['h', 'o']], function (s) {
    var all = [['c', 'o'], ['o', 'h'], ['h', 'c'], ['h', 'o']];
    s('Closed: calls pass', 'Failures are counted.', { edges: all, cur: 'c', txt: { c: 'closed' }, note: ['failures 0'] });
    s('Threshold reached', 'After 5 failures in a row, open the circuit.', { edges: all, tree: [['c', 'o']], cur: 'o', note: ['failures 5'] });
    s('Open: fail fast', 'Calls are refused at once, giving the service time to recover.', { edges: all, cur: 'o', note: ['no calls sent'] });
    s('Half-open: probe', 'After a cool-down, let one trial call through.', { edges: all, tree: [['o', 'h']], cur: 'h', note: ['one test call'] });
    s('Probe fails', 'Back to open for another cool-down.', { edges: all, tree: [['h', 'o']], cur: 'o', note: ['wait again'] });
    s('Probe succeeds', 'Close the circuit and reset the count.', { edges: all, tree: [['h', 'c']], cur: 'c', note: ['healthy'] });
    s('Rate limiter: the other side', 'It guards <b>you</b> from callers: fixed window, sliding window or token bucket, answering 429.', { edges: all, vis: ['c', 'o', 'h'], note: ['inject a clock'], k: 'Limit what comes in; break what keeps failing going out.' });
  }, { dir: true, text: { c: 'closed', o: 'open', h: 'half' }, nt: 'BREAKER', nw: 1.3 });

  R('performance-bigo', 'What built-ins cost', 'The same-looking line can differ a lot.', ['operation', 'cost'], [
    ['End of an array', '<code>push</code> and <code>pop</code>, amortised.', ['push/pop', 'O(1)']],
    ['Front of an array', 'Everything moves.', ['shift', 'O(n)']],
    ['Searching an array', '<code>includes</code> and <code>indexOf</code> scan it. Inside a loop that becomes O(n²).', ['includes', 'O(n)']],
    ['Set and Map', 'Hashed lookup.', ['set.has', 'O(1)']],
    ['Sorting', 'Do it once, outside the loop.', ['sort', 'O(n log n)']],
    ['Spread inside reduce', 'Copying the accumulator every time is quadratic.', ['[...acc,x]', 'O(n²)'], 'mutate acc'],
    ['Measure', 'Engines optimise surprises: profile before rewriting, and test with realistic sizes.', null, 'profile', 'Build a Set once, then look up in O(1).']
  ], 'COST');

  /* ---------------- RUNTIME ---------------- */
  G(J, 'dom-events-sim', 'Capture, target, bubble', 'You click an <li> inside a list.', { w: [-3.2, -1.9], d: [-1.6, -.95], b: [0, 0], u: [1.6, .95], l: [3.2, 1.9] }, [['w', 'd'], ['d', 'b'], ['b', 'u'], ['u', 'l'], ['l', 'u'], ['u', 'b'], ['b', 'd'], ['d', 'w']], function (s) {
    var down = [['w', 'd'], ['d', 'b'], ['b', 'u'], ['u', 'l']], up = [['l', 'u'], ['u', 'b'], ['b', 'd'], ['d', 'w']];
    s('The path', 'window → document → body → ul → li.', { edges: down, note: ['one path'] });
    s('1 · Capture', 'From the root down. Only listeners with <code>{ capture: true }</code> run.', { edges: down, tree: down, vis: ['w', 'd', 'b', 'u'], note: ['top down'] });
    s('2 · Target', 'Listeners on the clicked element.', { edges: down, cur: 'l', note: ['event.target'] });
    s('3 · Bubble', 'Back up: most listeners run here.', { edges: up, tree: up, vis: ['u', 'b', 'd', 'w'], note: ['bottom up'] });
    s('Delegation', 'One listener on the ul handles every li, including ones added later.', { edges: up, cur: 'u', vis: ['l'], note: ['closest("li")'] });
    s('stopPropagation', 'Stops the journey: ancestors never hear it.', { edges: up, tree: [['l', 'u']], cur: 'u', alt: ['b', 'd', 'w'], note: ['use rarely'] });
    s('preventDefault', 'A different thing: it cancels the browser’s action (following a link), not propagation.', { edges: up, cur: 'l', note: ['default action'], k: 'Listen high, act on event.target.' });
  }, { dir: true, text: { w: 'win', d: 'doc', b: 'body', u: 'ul', l: 'li' }, nt: 'EVENT' });

  M(J, 'browser-apis', 'Web APIs worth knowing', 'Keep your logic pure and testable.', 'hub', [
    ['disc:browser', 'Beyond the language', 'The browser provides these, not ECMAScript.'],
    ['cloud:fetch', 'fetch', 'Rejects only on network failure: check <code>res.ok</code> for HTTP errors.', 'network'],
    ['db:Storage', 'Web Storage and IndexedDB', 'localStorage is small, synchronous and string only; IndexedDB holds more.', 'keep'],
    ['person:Observers', 'Observers', 'IntersectionObserver for lazy loading; Mutation and Resize observers.', 'watch'],
    ['lock:Abort', 'AbortController', 'Cancel requests and remove listeners.', 'cancel'],
    ['chip:Workers', 'Web Workers', 'Run CPU work off the main thread and pass messages.', 'parallel'],
    ['box:History', 'URL and History', 'Change the address without reloading: how single-page apps route.', 'route']
  ], 'Never trust stored or fetched data without checking it.', 'WEB APIS');

  M(J, 'node-core-sim', 'The Node.js event loop phases', 'libuv runs this cycle; V8 runs your JavaScript.', 'cycle', [
    ['disc:timers', '1 · Timers', 'Due <code>setTimeout</code> and <code>setInterval</code> callbacks.'],
    ['box:pending', '2 · Pending callbacks', 'Some deferred system callbacks.', ''],
    ['db:poll', '3 · Poll', 'Waits for and runs I/O callbacks: files, sockets.', 'I/O'],
    ['chip:check', '4 · Check', '<code>setImmediate</code> callbacks run here.', ''],
    ['lock:close', '5 · Close callbacks', 'Such as <code>socket.on("close")</code>.', ''],
    ['cube:microtasks', 'Between every callback', '<code>process.nextTick</code> first, then promise jobs.', 'between']
  ], 'Never block the loop: use async APIs, streams or worker threads.', 'NODE');

  F(J, 'express-concepts', 'An Express request', 'app.use(…), app.get(…), error handler', ['c|laptop|Client|sky', 'm|box|Middleware|gold', 'r|server|Route|sage', 'e|lock|Error handler|lilac'], [
    ['A request arrives', 'Middleware runs in the order it was registered.', ['c>m|POST /orders|sky'], [], ['stack']],
    ['Parse and check', '<code>express.json()</code> fills <code>req.body</code>; auth sets <code>req.user</code>; each calls <code>next()</code>.', [], ['m|body, user|sage'], ['(req, res, next)']],
    ['The route', 'Method and path match; <code>req.params</code> and <code>req.query</code> are available.', ['m>r|next()|gold'], ['r|creating|info'], ['router']],
    ['Respond once', 'Send a status and body. Sending twice throws.', ['r>c|201 JSON|sage'], ['c|done|sage'], ['res.status().json()']],
    ['Errors', '<code>next(err)</code> jumps to the handler with four arguments. Express 5 also forwards rejected promises.', ['r>e|next(err)|terra'], ['e|500|terra'], ['(err, req, res, next)']],
    ['Nothing matched', 'A final middleware returns 404.', ['c>m|GET /nope|sky', 'm>c|404|terra'], [], ['last'], 'Every request must end in a response or next().']
  ], 'EXPRESS');

  M(J, 'es-versions-tooling', 'From proposal to your build', 'ECMAScript and the usual tools.', 'chain', [
    ['disc:TC39', 'TC39 stages', 'A proposal moves from stage 0 to 4; stage 4 features ship in the next yearly edition.'],
    ['box:Engines', 'Engines implement', 'ES2015 brought let/const, classes, modules and promises; check support for new ones.', 'ship'],
    ['chip:Transpile', 'Transpile', 'Babel or TypeScript rewrite new syntax for old targets; polyfills add missing methods.', 'adapt'],
    ['cube:Bundle', 'Bundle', 'Vite, esbuild or webpack combine, tree-shake and minify.', 'pack'],
    ['lock:Quality', 'Lint, format, test', 'ESLint, Prettier and a test runner in CI.', 'check'],
    ['server:npm', 'Packages', '<code>package.json</code> and a committed lock file give repeatable installs.', 'depend']
  ], 'Target what your users run; let tools do the rest.', 'TOOLING');

  R('csharp-pitfalls', 'Output drills for C# and Java developers', 'Guess before you press next.', ['code', 'prints'], [
    ['typeof null', 'Not "null".', ['typeof null', 'object']],
    ['Array vs boolean', 'Both sides become numbers: 0 == 0.', ['[] == false', 'true']],
    ['String comparison', 'Compared character by character: "2" &gt; "1".', ["'2' > '12'", 'true']],
    ['Decimals', 'There is no decimal type.', ['.1+.2==.3', 'false']],
    ['var in a loop with timers', 'One shared <code>i</code>, read after the loop ends. <code>let</code> prints 0 1 2.', ['var i <3', '3 3 3']],
    ['Default sort', 'Numbers sorted as text.', ['sort 10,1,2', '1,10,2']],
    ['Lost this', '<code>const f = user.greet; f()</code> loses the object: use bind or an arrow.', null, 'this is dynamic', 'Types are on values, and this is set by the call.']
  ], 'DRILLS');

  /* ---------------- DATA STRUCTURES ---------------- */
  H.arr(J, 'ds-queue-deque', 'A queue without shift()', 'A head index moves instead of the items.', ['', '', '', '', '', ''], function (c, s) {
    s('Empty', 'Queue: first in, first out.', { ptr: { head: 0, tail: 0 }, note: ['size 0'] });
    ['A', 'B', 'C', 'D'].forEach(function (v, i) { c.a[i].v = v; }); s('enqueue A B C D', 'Push at the tail: O(1).', { hi: [3], ptr: { head: 0, tail: 4 }, note: ['size 4'] });
    c.a[0].v = ''; s('dequeue → A', 'Read at head and move head on. No elements shift.', { dim: [0], found: [1], ptr: { head: 1, tail: 4 }, note: ['size 3'] });
    c.a[1].v = ''; s('dequeue → B', 'Still O(1), while <code>shift()</code> can be O(n).', { dim: [0, 1], found: [2], ptr: { head: 2, tail: 4 }, note: ['size 2'] });
    s('Reclaim space', 'Now and then drop the dead front, or use a ring buffer with modulo indexes.', { dim: [0, 1], ptr: { head: 2, tail: 4 }, note: ['compact rarely'] });
    c.a[1].v = 'X'; s('Deque', 'Add and remove at both ends: <code>pushFront(X)</code>.', { hi: [1], dim: [0], ptr: { head: 1, tail: 4 }, note: ['both ends'], k: 'Used by BFS, schedulers and sliding-window maximum.' });
  }, { flat: true, nt: 'QUEUE', legend: [['added', 'terra'], ['next out', 'gold']] });

  G(J, 'ds-dsu', 'Union-Find with path compression', 'Each node points to its parent.', { n0: [-1.6, -1.6], n1: [-3, .2], n2: [-.6, .2], n3: [-.6, 2.1], n4: [1.4, -1.6], n5: [3.1, -1.6] }, [['n1', 'n0'], ['n3', 'n2'], ['n2', 'n0'], ['n3', 'n0']], function (s) {
    var a = [['n1', 'n0']], b = a.concat([['n3', 'n2']]), c = b.concat([['n2', 'n0']]), d = a.concat([['n2', 'n0'], ['n3', 'n0']]);
    s('Six separate sets', '<code>parent[i] = i</code>.', { edges: [], note: ['6 sets'] });
    s('union(0, 1)', 'Point one root at the other.', { edges: a, cur: ['n0', 'n1'], note: ['5 sets'] });
    s('union(2, 3)', 'Another pair.', { edges: b, cur: ['n2', 'n3'], note: ['4 sets'] });
    s('union(1, 3)', 'Join the <b>roots</b> (0 and 2), not the nodes. Attach the smaller tree under the larger.', { edges: c, cur: ['n2', 'n0'], note: ['3 sets'] });
    s('find(3)', 'Walk up: 3 → 2 → 0.', { edges: c, tree: [['n3', 'n2'], ['n2', 'n0']], cur: 'n3', note: ['root 0'] });
    s('Path compression', 'On the way, point 3 straight at the root.', { edges: d, tree: [['n3', 'n0']], cur: 'n3', vis: ['n0'], note: ['flatter'] });
    s('Connected?', 'find(1) === find(3), so yes. Each operation is almost O(1).', { edges: d, vis: ['n0', 'n1', 'n2', 'n3'], note: ['Kruskal, islands'], k: 'Union roots, compress paths.' });
  }, { dir: true, text: { n0: '0', n1: '1', n2: '2', n3: '3', n4: '4', n5: '5' }, nt: 'PARENTS' });

  G(J, 'ds-trie', 'A trie holding cat, car, dog', 'One node per character.', { r: [0, -2.2], c: [-1.8, -1], d: [1.8, -1], a: [-1.8, .3], o: [1.8, .3], t: [-2.9, 1.7], rr: [-.7, 1.7], g: [1.8, 1.7] }, [['r', 'c'], ['r', 'd'], ['c', 'a'], ['a', 't'], ['a', 'rr'], ['d', 'o'], ['o', 'g']], function (s) {
    var cat = [['r', 'c'], ['c', 'a'], ['a', 't']], car = cat.concat([['a', 'rr']]), all = car.concat([['r', 'd'], ['d', 'o'], ['o', 'g']]);
    s('Start at the root', 'The root is the empty prefix.', { edges: [], hide: ['c', 'd', 'a', 'o', 't', 'rr', 'g'], cur: 'r', note: ['empty'] });
    s('insert cat', 'One node per letter; mark the last as a word.', { edges: cat, hide: ['d', 'o', 'rr', 'g'], tree: cat, cur: 't', note: ['cat'] });
    s('insert car', '"ca" already exists, so only <b>r</b> is added.', { edges: car, hide: ['d', 'o', 'g'], cur: 'rr', vis: ['c', 'a'], note: ['shared prefix'] });
    s('insert dog', 'A new branch.', { edges: all, cur: ['d', 'o', 'g'], note: ['3 words'] });
    s('search "ca"', 'Follow c then a: found, but it is only a prefix.', { edges: all, tree: [['r', 'c'], ['c', 'a']], cur: 'a', note: ['prefix yes, word no'] });
    s('words starting "ca"', 'Collect every word below that node: cat, car.', { edges: all, cur: ['t', 'rr'], vis: ['a'], note: ['cat, car'], k: 'Cost depends on word length, not on how many words.' });
  }, { dir: true, text: { r: '•', c: 'c', d: 'd', a: 'a', o: 'o', t: 't*', rr: 'r*', g: 'g*' }, nt: 'TRIE' });

  G(J, 'ds-linked-list', 'Reverse a linked list', '1 → 2 → 3', { a: [-2.8, 0], b: [0, 0], c: [2.8, 0] }, [['a', 'b'], ['b', 'c'], ['b', 'a'], ['c', 'b']], function (s) {
    s('Three nodes', 'Each holds a value and <code>next</code>.', { edges: [['a', 'b'], ['b', 'c']], note: ['prev = null'] });
    s('cur = 1', 'Remember <code>next</code> (2), then point 1 at prev, which is null.', { edges: [['b', 'c']], cur: 'a', q: ['b'], note: ['1 → null'] });
    s('Move forward', 'prev = 1, cur = 2.', { edges: [['b', 'c']], cur: 'b', vis: ['a'], q: ['c'], note: ['next = 3'] });
    s('Flip 2', '2 now points back to 1.', { edges: [['b', 'a']], cur: 'b', vis: ['a'], tree: [['b', 'a']], note: ['2 → 1'] });
    s('Flip 3', '3 points to 2.', { edges: [['b', 'a'], ['c', 'b']], cur: 'c', vis: ['a', 'b'], tree: [['c', 'b']], note: ['3 → 2 → 1'] });
    s('Return prev', 'prev is the new head. O(n) time, O(1) space.', { edges: [['b', 'a'], ['c', 'b']], vis: ['a', 'b', 'c'], note: ['head = 3'], k: 'Save next before you overwrite it.' });
  }, { dir: true, text: { a: '1', b: '2', c: '3' }, nt: 'POINTERS' });

  H.tree(J, 'ds-trees', 'Four ways to walk a tree', 'A binary search tree.', [8, 3, 10, 1, 6, null, 14], function (s) {
    s('The BST rule', 'Smaller values go left, larger go right.', { note: ['6 nodes'] });
    s('Search 6', '8 → left to 3 → right to 6.', { vis: ['n0', 'n1'], cur: 'n4', note: ['3 comparisons'] });
    s('In-order: left, node, right', '1, 3, 6, 8, 10, 14: <b>sorted</b>.', { vis: ['n3', 'n1', 'n4', 'n0', 'n2', 'n6'], note: ['1 3 6 8 10 14'] });
    s('Pre-order: node first', '8, 3, 1, 6, 10, 14: good for copying a tree.', { cur: 'n0', vis: ['n1', 'n3', 'n4', 'n2', 'n6'], note: ['8 3 1 6 10 14'] });
    s('Post-order: node last', '1, 6, 3, 14, 10, 8: good for deleting or summing.', { cur: 'n0', vis: ['n3', 'n4', 'n1', 'n6', 'n2'], note: ['1 6 3 14 10 8'] });
    s('Level order (BFS)', 'A queue visits level by level: 8 | 3 10 | 1 6 14.', { cur: 'n0', q: ['n1', 'n2'], alt: ['n3', 'n4', 'n6'], note: ['queue'] });
    s('Height matters', 'Balanced: O(log n). Inserting sorted data makes a chain: O(n).', { note: ['balance it'], k: 'Depth-first uses a stack or recursion; breadth-first uses a queue.' });
  }, { nt: 'TRAVERSAL' });

  T(J, 'ds-fenwick-lru', 'Fenwick tree: who stores what', 'tree[i] sums the last (i & -i) values ending at i.', 4, 9, function (t) {
    var a = [3, 2, -1, 6, 5, 4, -3, 3], lb = [1, 2, 1, 4, 1, 2, 1, 8];
    t.set(0, 0, 'i'); t.set(1, 0, 'value'); t.set(2, 0, 'covers'); t.set(3, 0, 'tree');
    a.forEach(function (v, i) { t.set(0, i + 1, i + 1); t.set(1, i + 1, v); });
    t.step('The array', 'We want fast prefix sums <b>and</b> fast updates.', { note: ['both O(log n)'] });
    a.forEach(function (_, i) { var n = i + 1, from = n - lb[i] + 1; t.set(2, n, from === n ? n : from + '–' + n); });
    t.step('Each slot covers a block', 'Its length is the lowest set bit of i.', { cur: range(1, 8).map(function (i) { return [2, i]; }), note: ['i & -i'] });
    var tree = a.map(function (_, i) { var s = 0; for (var k = i + 1 - lb[i]; k <= i; k++) s += a[k]; return s; });
    tree.forEach(function (v, i) { t.set(3, i + 1, v); });
    t.step('The stored sums', 'tree[4] = 3+2−1+6 = 10.', { cur: [[3, 4]], used: [[1, 1], [1, 2], [1, 3], [1, 4]], note: ['tree[4] = 10'] });
    t.step('prefix(7)', 'Jump down by lowbit: 7, 6, 4. −3 + 9 + 10 = <b>16</b>.', { cur: [[3, 7], [3, 6], [3, 4]], note: ['16'] });
    t.set(1, 3, 1); t.set(3, 3, 1); t.set(3, 4, 12); t.set(3, 8, 21);
    t.step('add(3, +2)', 'Jump up by lowbit: update 3, 4, 8 only.', { cur: [[3, 3], [3, 4], [3, 8]], used: [[1, 3]], note: ['3 updates'] });
    t.step('And the LRU cache', 'A Map in use order gives O(1) get and put; the oldest key is first.', { note: ['see LRU lesson'], k: 'Partial sums make updates and queries both cheap.' });
  }, { nt: 'BIT' });

  /* ---------------- ALGORITHMS ---------------- */
  H.arr(J, 'algo-binary-search', 'First value at least 4', 'Sorted: halve the range each time.', [1, 3, 3, 5, 8, 9], function (c, s) {
    s('The question', 'Find the first index where <code>a[i] &gt;= 4</code>. The answers look like false…false, true…true.', { ptr: { lo: 0 }, note: ['lo 0, hi 6'] });
    s('mid = 3', 'a[3] = 5 ≥ 4: the answer is here or to the left. hi = 3.', { hi: [3], dim: [4, 5], ptr: { lo: 0, mid: 3 }, note: ['lo 0, hi 3'] });
    s('mid = 1', 'a[1] = 3 &lt; 4: go right. lo = 2.', { hi: [1], dim: [0, 1, 4, 5], ptr: { mid: 1 }, note: ['lo 2, hi 3'] });
    s('mid = 2', 'a[2] = 3 &lt; 4: lo = 3.', { hi: [2], dim: [0, 1, 2, 4, 5], ptr: { mid: 2 }, note: ['lo 3, hi 3'] });
    s('lo === hi', 'Index 3 is the lower bound.', { found: [3], dim: [0, 1, 2, 4, 5], ptr: { ans: 3 }, note: ['answer 3'] });
    s('Binary search the answer', 'The same loop works on any monotonic predicate: smallest capacity, minimum speed, square roots.', { found: [3], note: ['O(log n)'], k: 'Keep the invariant: the answer is always in [lo, hi].' });
  }, { flat: true, nt: 'RANGE', legend: [['mid', 'terra'], ['answer', 'gold']] });

  G(J, 'algo-graphs', 'BFS and topological sort', 'Tasks and their prerequisites.', { a: [-3, 0], b: [-1, -1.5], c: [-1, 1.5], d: [1, 0], e: [3, 0] }, [['a', 'b'], ['a', 'c'], ['b', 'd'], ['c', 'd'], ['d', 'e']], function (s) {
    s('Adjacency list', 'For each node, the list of neighbours.', { note: ['a: [b, c]'] });
    s('BFS from a', 'A queue visits nearest first.', { cur: 'a', q: ['b', 'c'], note: ['queue b c'] });
    s('Level 1', 'b and c, each 1 step away. Mark them when queued, so d is added once.', { cur: ['b', 'c'], vis: ['a'], q: ['d'], tree: [['a', 'b'], ['a', 'c'], ['b', 'd']], note: ['queue d'] });
    s('Levels 2 and 3', 'd, then e: distances in edges.', { cur: ['e'], vis: ['a', 'b', 'c', 'd'], tree: [['a', 'b'], ['a', 'c'], ['b', 'd'], ['d', 'e']], note: ['dist e = 3'] });
    s('Topological order', 'Kahn: repeatedly take a node with no unmet prerequisite. Start with a.', { cur: 'a', bd: { a: '0', b: '1', c: '1', d: '2', e: '1' }, note: ['in-degrees'] });
    s('Remove and repeat', 'Order: a, b, c, d, e.', { vis: ['a', 'b', 'c', 'd', 'e'], bd: { a: '1st', b: '2nd', c: '3rd', d: '4th', e: '5th' }, note: ['valid order'] });
    s('Cycles and components', 'If nodes remain but none is free, there is a cycle. DFS from each unvisited node counts components.', { vis: ['a', 'b', 'c', 'd', 'e'], note: ['cycle check'], k: 'Queue for shortest steps; in-degrees for ordering.' });
  }, { dir: true, text: { a: 'a', b: 'b', c: 'c', d: 'd', e: 'e' }, nt: 'GRAPH' });

  G(J, 'algo-dijkstra', 'Dijkstra from A', 'Always settle the closest unfinished node.', { A: [-3, 0], B: [-.7, -1.6], C: [-.7, 1.6], D: [1.4, 0], E: [3.3, 0] }, [['A', 'B', 4], ['A', 'C', 1], ['C', 'B', 2], ['B', 'D', 1], ['C', 'D', 5], ['D', 'E', 3]], function (s) {
    function bd(a, b, c, d) { return { A: '0', B: a, C: b, D: c, E: d }; }
    s('Start', 'Distance to A is 0, everything else unknown.', { cur: 'A', bd: bd('∞', '∞', '∞', '∞'), note: ['heap: A0'] });
    s('Relax from A', 'B via A costs 4, C costs 1.', { cur: 'A', q: ['B', 'C'], bd: bd('4', '1', '∞', '∞'), note: ['heap: C1, B4'] });
    s('Settle C (1)', 'Through C, B costs 3, better than 4. D costs 6.', { cur: 'C', vis: ['A'], q: ['B', 'D'], bd: bd('3', '1', '6', '∞'), note: ['B improved'] });
    s('Settle B (3)', 'D via B is 4.', { cur: 'B', vis: ['A', 'C'], q: ['D'], bd: bd('3', '1', '4', '∞'), note: ['D improved'] });
    s('Settle D (4)', 'E is 4 + 3 = 7.', { cur: 'D', vis: ['A', 'C', 'B'], q: ['E'], bd: bd('3', '1', '4', '7'), note: ['heap: E7'] });
    s('Done', 'Shortest path to E: A → C → B → D → E.', { vis: ['A', 'B', 'C', 'D', 'E'], tree: [['A', 'C'], ['C', 'B'], ['B', 'D'], ['D', 'E']], bd: bd('3', '1', '4', '7'), note: ['cost 7'] });
    s('Which algorithm', 'Equal weights: BFS. Weights 0 or 1: deque. Negative edges: Bellman-Ford.', { vis: ['A', 'B', 'C', 'D', 'E'], bd: bd('3', '1', '4', '7'), note: ['no negatives'], k: 'Once popped, a distance is final only if weights are not negative.' });
  }, { text: { A: 'A', B: 'B', C: 'C', D: 'D', E: 'E' }, nt: 'DIJKSTRA' });

  H.arr(J, 'algo-window-pointers', 'Longest substring without repeats', '"abcabcbb"', ['a', 'b', 'c', 'a', 'b', 'c', 'b', 'b'], function (c, s) {
    s('A moving window', 'Grow on the right; shrink from the left when a letter repeats.', { note: ['best 0'] });
    s('"abc"', 'No repeats yet.', { found: [0, 1, 2], ptr: { L: 0, R: 2 }, note: ['best 3'] });
    s('a repeats', 'Move L past the old a.', { found: [1, 2, 3], alt: [0], ptr: { L: 1, R: 3 }, note: ['best 3'] });
    s('b, then c repeat', 'L keeps jumping forward; it never goes back.', { found: [3, 4, 5], ptr: { L: 3, R: 5 }, note: ['best 3'] });
    s('b again', 'L jumps to 5.', { found: [5, 6], alt: [4], ptr: { L: 5, R: 6 }, note: ['length 2'] });
    s('bb', 'Only "b" remains.', { found: [7], alt: [6], ptr: { L: 7, R: 7 }, note: ['answer 3'] });
    s('Why O(n)', 'Each index enters and leaves once. On sorted arrays, two pointers from both ends find a pair sum the same way.', { note: ['O(n)'], k: 'Move pointers only forward.' });
  }, { flat: true, nt: 'WINDOW', legend: [['window', 'gold'], ['dropped', 'lilac']] });

  H.arr(J, 'algo-prefix-stack', 'Count subarrays that sum to 3', 'nums = [1, 2, 3, −2, 2]', [1, 2, 3, -2, 2], function (c, s) {
    s('Prefix sums', 'A subarray sum is the difference of two prefixes. Store how often each prefix occurred: {0: 1}.', { note: ['k = 3'] });
    var sum = 0, seen = { 0: 1 }, n = 0;
    c.a.slice().map(function (z) { return z.v; }).forEach(function (v, i) {
      sum += v; var hit = seen[sum - 3] || 0; n += hit; seen[sum] = (seen[sum] || 0) + 1;
      s('i = ' + i + ': prefix ' + sum, 'Look for prefix ' + sum + ' − 3 = ' + (sum - 3) + ': seen ' + hit + ' time(s).', { hi: [i], done: range(0, i - 1), note: ['count ' + n] });
    });
    s('Answer 4', 'One pass, O(n), and it works with negative numbers, where a sliding window fails.', { done: [0, 1, 2, 3, 4], note: ['4 subarrays'] });
    s('Monotonic stack', 'For "next greater element", keep a decreasing stack: each new value pops everything smaller. Also O(n).', { note: ['stack of indexes'], k: 'Remember what you have seen so you do not rescan.' });
  }, { flat: true, nt: 'PREFIX', legend: [['current', 'terra'], ['processed', 'sage']] });

  H.tree(J, 'algo-backtracking-dp', 'Subsets: choose, explore, un-choose', 'Include or skip each of 1, 2, 3.', ['·', '1', '-', '12', '1', '2', '-', '123', '12', '13', '1', '23', '2', '3', '-'], function (s) {
    s('Decision tree', 'Level by level, take the next number (left) or skip it (right).', { cur: 'n0', note: ['2³ = 8 leaves'] });
    s('Choose 1, 2, 3', 'Go deep first.', { q: ['n0', 'n1', 'n3'], cur: 'n7', note: ['path 123'] });
    s('Un-choose 3', 'Pop, then try without it: {1, 2}.', { q: ['n0', 'n1', 'n3'], vis: ['n7'], cur: 'n8', note: ['path 12'] });
    s('Back to {1}', 'Skip 2 and continue: {1, 3} and {1}.', { q: ['n0', 'n1', 'n4'], vis: ['n7', 'n8'], cur: ['n9', 'n10'], note: ['13, 1'] });
    s('The other half', 'Without 1: {2,3}, {2}, {3}, {}.', { vis: ['n7', 'n8', 'n9', 'n10'], cur: ['n11', 'n12', 'n13', 'n14'], note: ['all 8'] });
    s('When choices repeat: DP', 'Coins [1,3,4] for 6: greedy takes 4+1+1; DP stores the best for every amount and finds 3+3.', { vis: ['n7', 'n8', 'n9', 'n10', 'n11', 'n12', 'n13', 'n14'], note: ['overlapping states'], k: 'Backtracking lists solutions; DP reuses sub-answers.' });
  }, { nt: 'SEARCH', nw: .7 });

  H.arr(J, 'algo-bits-math', 'Bit tricks on 12', '12 = 00001100', ['0', '0', '0', '0', '1', '1', '0', '0'], function (c, s) {
    function set(n) { var b = (n >>> 0).toString(2); while (b.length < 8) b = '0' + b; var on = []; for (var i = 0; i < 8; i++) { c.a[i].v = b[i]; if (b[i] === '1') on.push(i); } return on; }
    s('12 in bits', '8 + 4.', { hi: set(12), note: ['12'] });
    s('n & 1 → 0', 'The lowest bit says even or odd.', { alt: [7], note: ['even'] });
    s('n & (n − 1) → 8', 'Clears the lowest set bit.', { found: set(12 & 11), note: ['8'] });
    s('n & −n → 4', 'Isolates the lowest set bit.', { found: set(12 & -12), note: ['4'] });
    s('Count the bits', 'Repeat n &amp; (n − 1) until zero: 12 → 8 → 0, so two set bits.', { hi: set(12), note: ['popcount 2'] });
    s('Power of two?', '<code>n &gt; 0 &amp;&amp; (n &amp; (n − 1)) === 0</code>: false for 12.', { hi: set(12), note: ['no'] });
    s('Math helpers', 'gcd by Euclid: <code>gcd(a, b) = gcd(b, a % b)</code>. Use BigInt or a modulus when products pass 2^53.', { note: ['mind 32 bits'], k: 'Bit operations work on 32-bit integers only.' });
  }, { flat: true, nt: 'BITS', legend: [['set bits', 'terra'], ['result', 'gold'], ['checked', 'lilac']] });

  M(J, 'sysdesign-blocks', 'System-design blocks in plain JavaScript', 'Small, testable primitives.', 'hub', [
    ['disc:inject', 'Inject time and randomness', 'Pass <code>now()</code> and <code>random()</code> in, and every block is testable.'],
    ['box:Bucket', 'Token bucket', 'Refill by elapsed time; take one token per request.', 'limit'],
    ['chip:LRU', 'LRU + TTL cache', 'A Map in use order with expiry times.', 'cache'],
    ['lock:Breaker', 'Circuit breaker', 'closed → open → half-open.', 'protect'],
    ['cube:Pub/sub', 'Pub/sub', 'Topics to subscriber lists.', 'events'],
    ['server:Queue', 'Job queue with retry', 'Backoff, a maximum of attempts and a dead-letter list.', 'async'],
    ['db:Hash ring', 'Consistent hashing', 'Sorted node hashes; binary search for a key’s owner.', 'shard']
  ], 'Build each in a few lines, then combine them.', 'BLOCKS');
})();
