/* OOPS: design patterns */
(function () {
  var V = window.ARCVIZ; if (!V || !V.h) return;
  var H = V.h, O = 'oops';
  function F(id, t, sub, a, s, nt) { H.flow(O, id, t, sub, a, s, nt); }
  function G(id, t, sub, n, e, run, o) { H.graph(O, id, t, sub, n, e, run, o); }
  function M(id, t, sub, layout, items, key, nt) { H.map(O, id, t, sub, layout, items, key, nt); }
  function cells(r, n) { var o = []; for (var i = 0; i < n; i++) o.push([r, i]); return o; }
  function R(id, title, sub, head, steps, nt) {
    var n = 1 + steps.filter(function (s) { return s[2]; }).length;
    H.tbl(O, id, title, sub, n, head.length, function (t) {
      var r = 0; t.row(0, head);
      steps.forEach(function (s) {
        var o = { note: s[3] ? [s[3]] : [], k: s[4] };
        if (s[2]) { r++; t.row(r, s[2]); o.cur = cells(r, head.length); }
        t.step(s[0], s[1], o);
      });
    }, { nt: nt || 'TRACE' });
  }

  F('pat-singleton', 'One instance, shared by all', 'Config.getInstance()', ['a|laptop|Service A|sky', 'k|box|Config|gold', 'b|laptop|Service B|lilac', 'i|cube|instance|sage|0'], [
    ['First request', 'A asks for the instance; none exists yet.', ['a>k|getInstance|sky'], [], ['lazy']],
    ['Create it once', 'The private constructor runs a single time.', ['+i', 'k>i|new|sage'], [['i', 'created', 'ok']], ['private ctor']],
    ['Second request', 'B gets the <b>same</b> object.', ['b>k|getInstance|lilac', 'k>b|same ref|sage'], [['i', 'shared', 'ok']], ['no new']],
    ['Threads', 'Two threads may both find it missing: use eager initialisation, a lazy holder, or locking.', [], [['k', 'race?', 'warn']], ['Lazy<T>']],
    ['The cost', 'It is a hidden global dependency that tests cannot easily replace.', [], [['a', 'coupled', 'bad']], ['hard to test']],
    ['Usually better', 'Create one instance at start-up and inject it where needed.', [], [], ['DI'], 'One instance is a wiring choice, not a reason for global access.']
  ], 'SINGLETON');

  F('pat-factory', 'Ask for a product, not a class', 'factory.create("email")', ['c|laptop|client|sky', 'f|box|factory|gold', 'e|cube|Email|sage|0', 's|cube|SMS|lilac|0'], [
    ['The problem', '<code>new EmailNotifier()</code> scattered in client code ties it to concrete classes.', [], [['c', 'new …', 'bad']], ['coupled']],
    ['Ask the factory', 'The client says what it wants.', ['c>f|"email"|sky'], [], ['one request']],
    ['It chooses the class', 'And returns it as a <code>Notifier</code>.', ['+e', 'f>e|new|sage', 'e>c|Notifier|sage'], [['e', 'send()', 'ok']], ['hides new']],
    ['Another kind', 'The client code is the same.', ['+s', 'c>f|"sms"|sky', 'f>s|new|lilac'], [['s', 'send()', 'ok']], ['same interface']],
    ['Factory Method', 'A base class declares <code>create()</code> and each subclass decides which product to build.', [], [['f', 'override', 'info']], ['subclass decides']],
    ['When it pays', 'Creation logic is non-trivial or the set of types grows.', [], [], ['not for one type'], 'Creating and using are two different jobs.']
  ], 'FACTORY');

  G('pat-abstract-factory', 'Families that match', 'GUI kit for Windows or Mac', { f: [0, -1.9], w: [-2.2, -.4], m: [2.2, -.4], b: [-3.2, 1.6], c: [-1.2, 1.6], d: [1.2, 1.6], e: [3.2, 1.6] }, [['w', 'f'], ['m', 'f'], ['w', 'b'], ['w', 'c'], ['m', 'd'], ['m', 'e']], function (s) {
    var up = [['w', 'f'], ['m', 'f']], win = up.concat([['w', 'b'], ['w', 'c']]), all = win.concat([['m', 'd'], ['m', 'e']]);
    s('One factory interface', '<code>createButton()</code> and <code>createCheckbox()</code>.', { edges: [], hide: ['w', 'm', 'b', 'c', 'd', 'e'], cur: 'f', note: ['2 methods'] });
    s('A concrete factory per family', 'Windows and Mac.', { edges: up, hide: ['b', 'c', 'd', 'e'], cur: ['w', 'm'], note: ['2 families'] });
    s('Windows products', 'Its factory builds a matching pair.', { edges: win, hide: ['d', 'e'], cur: ['b', 'c'], vis: ['w'], note: ['Win + Win'] });
    s('Mac products', 'The other factory builds its own pair.', { edges: all, cur: ['d', 'e'], vis: ['m'], note: ['Mac + Mac'] });
    s('The client picks once', 'It receives one factory at start-up and never names a concrete class.', { edges: all, tree: [['w', 'f']], cur: 'f', vis: ['w', 'b', 'c'], alt: ['m', 'd', 'e'], note: ['no mixing'] });
    s('The catch', 'A new <b>family</b> is easy; a new <b>product</b> type means changing every factory.', { edges: all, vis: ['f', 'w', 'm', 'b', 'c', 'd', 'e'], note: ['trade-off'], k: 'Use it when products must be used together.' });
  }, { dir: true, text: { f: 'GUI', w: 'Win', m: 'Mac', b: 'WBtn', c: 'WChk', d: 'MBtn', e: 'MChk' }, nt: 'FAMILY', nw: 1.2 });

  R('pat-builder', 'Build step by step', 'new Request.Builder().url(…).build()', ['call', 'url', 'method', 'body'], [
    ['A new builder', 'Nothing is set; defaults apply.', ['new', '-', 'GET', '-']],
    ['.url("/pay")', 'Each call sets one part and returns the builder.', ['url', '/pay', 'GET', '-']],
    ['.method("POST")', 'Only what you need, in any order.', ['method', '/pay', 'POST', '-']],
    ['.body("{…}")', 'No long list of positional arguments.', ['body', '/pay', 'POST', '{…}']],
    ['.build()', 'Validate the combination, then return an immutable Request.', ['build', '/pay', 'POST', '{…}']],
    ['When it pays', 'Many optional parameters, or rules that span several of them. Named arguments may be enough in Python or C#.', null, 'readable', 'The builder is mutable; the product need not be.']
  ], 'BUILDER');

  F('pat-prototype', 'Copy a ready-made example', 'registry.get("goblin").clone()', ['c|laptop|game|sky', 'r|db|registry|gold', 'p|cube|prototype|sage', 'q|cube|clone|lilac|0'], [
    ['Prepare once', 'An expensive, fully configured object is stored.', ['p>r|register|sage'], [['p', 'hp 100', 'info']], ['costly setup']],
    ['Ask for one', 'The caller names the prototype.', ['c>r|"goblin"|sky'], [], ['no class name']],
    ['Clone it', 'A copy is far cheaper than rebuilding.', ['+q', 'p>q|clone()|lilac'], [['q', 'hp 100', 'info']], ['copy']],
    ['Customise the copy', 'The prototype is not affected.', ['c>q|hp = 60|sky'], [['q', 'hp 60', 'ok'], ['p', 'hp 100', 'ok']], ['independent']],
    ['Mind the depth', 'Nested objects must be copied too, or the clones share them.', [], [['p', 'deep?', 'warn']], ['deep copy']],
    ['JavaScript', '<code>Object.create(proto)</code> links to a prototype; <code>structuredClone</code> copies data.', [], [], ['two meanings'], 'Clone when construction is expensive or configuration is rich.']
  ], 'PROTOTYPE');

  F('pat-adapter', 'Make a foreign interface fit', 'pay(₹499) → legacy makeTxn(49900)', ['c|laptop|checkout|sky', 'a|chip|Adapter|gold', 'l|server|LegacySDK|sage'], [
    ['Your code expects', '<code>PaymentGateway.pay(rupees)</code>.', [], [['c', 'pay()', 'info']], ['target']],
    ['The library offers', 'A different name and a different unit.', [], [['l', 'makeTxn()', 'info']], ['mismatch']],
    ['Call the adapter', 'It implements your interface.', ['c>a|pay(499)|sky'], [], ['same shape']],
    ['It translates', 'Method name, arguments and units.', ['a>l|makeTxn(49900)|gold'], [['a', '×100 paise', 'warn']], ['convert']],
    ['And translates back', 'Their status codes become your result type.', ['l>a|code 00|sage', 'a>c|success|sage'], [], ['errors too']],
    ['Swap vendors', 'Only a new adapter is needed.', [], [['c', 'unchanged', 'ok']], ['isolated'], 'Keep third-party shapes at the edge of your code.']
  ], 'ADAPTER');

  F('pat-decorator', 'Wrap to add behaviour', 'sugar(milk(espresso)).cost()', ['s|cube|Sugar|lilac', 'm|cube|Milk|gold', 'e|cube|Espresso|sage'], [
    ['A base component', 'Espresso costs ₹50.', [], [['e', '₹50', 'info']], ['cost()']],
    ['Wrap it in Milk', 'Milk has the <b>same</b> interface and holds the espresso.', [], [['m', '+₹10', 'info'], ['e', '₹50', 'info']], ['has-a']],
    ['Wrap again in Sugar', 'Layers stack at run time.', [], [['s', '+₹5', 'info'], ['m', '+₹10', 'info'], ['e', '₹50', 'info']], ['stack']],
    ['The call goes inward', 'Sugar asks Milk, which asks Espresso.', ['s>m|cost()|sky', 'm>e|cost()|sky'], [], ['delegate']],
    ['Sums come back out', '50, then 60, then 65.', ['e>m|50|sage', 'm>s|60|gold'], [['s', '₹65', 'ok']], ['add on return']],
    ['Real examples', 'Java stream wrappers, logging or caching around a service, Express middleware.', [], [], ['no subclasses'], 'Add behaviour by wrapping, not by multiplying subclasses.']
  ], 'DECORATOR');

  F('pat-facade', 'One simple door to many parts', 'cinema.bookMovie()', ['c|laptop|client|sky', 'f|box|Facade|gold', 'p|server|Payment|sage', 's|db|Seats|lilac', 'e|chip|Email|terra'], [
    ['Without a facade', 'The client must know each subsystem and the order to call them.', [], [['c', 'too much', 'bad']], ['many links']],
    ['One method', '<code>bookMovie(show, seats)</code>', ['c>f|book()|sky'], [], ['simple API']],
    ['Hold the seats', 'The facade coordinates.', ['f>s|lock|lilac'], [['s', 'held', 'ok']], ['step 1']],
    ['Take payment', 'Then charge.', ['f>p|charge|sage'], [['p', 'paid', 'ok']], ['step 2']],
    ['Notify', 'And send the ticket.', ['f>e|ticket|terra', 'f>c|booked|sage'], [['e', 'sent', 'ok']], ['step 3']],
    ['Not a wall', 'Advanced callers may still use the parts directly. Keep the facade from becoming a God class.', [], [], ['thin'], 'A facade simplifies; it should not own the business rules.']
  ], 'FACADE');

  F('pat-proxy', 'A stand-in that controls access', 'proxy.getReport()', ['c|laptop|client|sky', 'p|lock|Proxy|gold', 'r|server|Real|sage|0'], [
    ['Same interface', 'The client cannot tell the proxy from the real thing.', ['c>p|getReport|sky'], [], ['stand-in']],
    ['Access check', 'It refuses callers without permission.', [], [['p', 'allowed?', 'warn']], ['protection']],
    ['Create lazily', 'The expensive real object is built only when first needed.', ['+r', 'p>r|create|sage'], [['r', 'loaded', 'ok']], ['virtual']],
    ['Delegate', 'And it keeps the answer.', ['p>r|getReport|gold', 'r>p|data|sage', 'p>c|data|sage'], [['p', 'cached', 'ok']], ['caching']],
    ['Next call', 'Served from the cache without touching the real object.', ['c>p|getReport|sky', 'p>c|cached|sage'], [['r', 'idle', 'idle']], ['fast']],
    ['Proxy vs decorator', 'A proxy controls access to an object; a decorator adds behaviour. JS even has a built-in <code>Proxy</code>.', [], [], ['intent differs'], 'Same shape, extra control.']
  ], 'PROXY');

  G('pat-composite', 'Treat one and many alike', 'size() on a file or a folder', { r: [0, -1.9], s: [-2, -.1], d: [2, -.1], x: [-3, 1.8], y: [-1, 1.8] }, [['r', 's'], ['r', 'd'], ['s', 'x'], ['s', 'y']], function (g) {
    var all = [['r', 's'], ['r', 'd'], ['s', 'x'], ['s', 'y']];
    g('A tree', 'Folders contain files and folders.', { edges: all, note: ['2 folders'] });
    g('One interface', 'Both implement <code>size()</code>.', { edges: all, cur: ['r', 's', 'd', 'x', 'y'], note: ['Node'] });
    g('Leaves answer directly', 'Files return their own size.', { edges: all, cur: ['x', 'y', 'd'], bd: { x: '30', y: '20', d: '10' }, note: ['leaf'] });
    g('A folder asks its children', 'src = 30 + 20.', { edges: all, tree: [['s', 'x'], ['s', 'y']], cur: 's', vis: ['x', 'y'], bd: { x: '30', y: '20', d: '10', s: '50' }, note: ['recursion'] });
    g('All the way up', 'root = 50 + 10.', { edges: all, tree: [['r', 's'], ['r', 'd']], cur: 'r', vis: ['s', 'd', 'x', 'y'], bd: { x: '30', y: '20', d: '10', s: '50', r: '60' }, note: ['60 total'] });
    g('The client is simple', 'It calls <code>size()</code> and never checks whether it has a file or a folder.', { edges: all, vis: ['r', 's', 'd', 'x', 'y'], bd: { r: '60' }, note: ['uniform'], k: 'Good for any part-whole tree: UI, menus, org charts.' });
  }, { text: { r: 'root', s: 'src', d: 'a.md', x: 'x.js', y: 'y.js' }, nt: 'COMPOSITE', nw: 1.2 });

  G('pat-bridge', 'Two hierarchies, one link', 'Shape has a Color', { s: [-2.2, -1.2], c: [2.2, -1.2], a: [-3.2, 1.2], b: [-1.2, 1.2], r: [1.2, 1.2], u: [3.2, 1.2] }, [['a', 's'], ['b', 's'], ['s', 'c'], ['r', 'c'], ['u', 'c']], function (q) {
    var shapes = [['a', 's'], ['b', 's']], cols = [['r', 'c'], ['u', 'c']], all = shapes.concat(cols, [['s', 'c']]);
    q('The explosion', 'RedCircle, BlueCircle, RedSquare, BlueSquare… M shapes × N colours.', { edges: [], hide: ['s', 'c'], cur: ['a', 'b', 'r', 'u'], note: ['M × N'] });
    q('One hierarchy: shapes', 'Circle and Square.', { edges: shapes, hide: ['c', 'r', 'u'], cur: 's', note: ['what'] });
    q('Another: colours', 'Red and Blue.', { edges: shapes.concat(cols), cur: 'c', note: ['how'] });
    q('The bridge', 'A Shape holds a reference to a Color.', { edges: all, tree: [['s', 'c']], cur: ['s', 'c'], note: ['composition'] });
    q('Draw', '<code>circle.draw()</code> delegates the painting to its colour object.', { edges: all, tree: [['a', 's'], ['s', 'c'], ['r', 'c']], cur: ['a', 'r'], vis: ['s', 'c'], note: ['red circle'] });
    q('Grow either side', 'A new shape or a new colour is one class: M + N.', { edges: all, vis: ['s', 'c', 'a', 'b', 'r', 'u'], note: ['M + N'], k: 'Split the two reasons to change and join them by reference.' });
  }, { dir: true, text: { s: 'Shape', c: 'Color', a: 'Circle', b: 'Square', r: 'Red', u: 'Blue' }, nt: 'BRIDGE', nw: 1.3 });

  R('pat-flyweight', 'Share what is the same', '1,000,000 trees in a game', ['what', 'copies', 'memory'], [
    ['Naive', 'Every tree stores its mesh and texture, about 1 KB.', ['naive', '1,000,000', '≈1 GB']],
    ['Split the state', '<b>Intrinsic</b> (mesh, texture) is identical. <b>Extrinsic</b> (position) differs.', ['split', '2 kinds', '-']],
    ['Share the intrinsic part', 'One TreeType object per species.', ['TreeType', '1', '≈1 KB']],
    ['Keep only the rest', 'Each tree holds x, y and a reference: about 16 bytes.', ['trees', '1,000,000', '≈16 MB']],
    ['Pass it in', '<code>type.draw(x, y)</code> receives the changing data as arguments.', null, 'stateless'],
    ['Cautions', 'The shared object must be immutable. Text editors and string interning use the same idea.', null, 'immutable', 'Worth it only with very many similar objects.']
  ], 'FLYWEIGHT');

  R('pat-command', 'Actions as objects', 'execute() and undo()', ['action', 'document', 'undo stack'], [
    ['Start', 'An empty document.', ['start', '""', '[]']],
    ['Type "Hi"', 'Run the command and push it.', ['Add("Hi")', '"Hi"', '[A1]']],
    ['Type " all"', 'Every action is an object that knows how to reverse itself.', ['Add(" all")', '"Hi all"', '[A1,A2]']],
    ['Undo', 'Pop the last command and call <code>undo()</code>.', ['undo', '"Hi"', '[A1]']],
    ['Undo again', 'Back to the start.', ['undo', '""', '[]']],
    ['Beyond undo', 'Commands can be queued, logged, retried, scheduled or sent over a network.', null, 'decoupled', 'The invoker knows execute(), not the details.']
  ], 'COMMAND');

  G('pat-state', 'Behaviour changes with state', 'A document workflow', { d: [-2.8, -.4], r: [0, -.4], p: [2.8, -.4], x: [0, 1.7] }, [['d', 'r'], ['r', 'p'], ['r', 'd'], ['p', 'x'], ['x', 'd']], function (s) {
    var all = [['d', 'r'], ['r', 'p'], ['r', 'd'], ['p', 'x'], ['x', 'd']];
    s('The smell', '<code>switch (status)</code> repeated in every method.', { edges: [], cur: ['d', 'r', 'p', 'x'], note: ['copy-paste'] });
    s('One class per state', 'Each implements <code>publish()</code> and <code>reject()</code>.', { edges: all, cur: 'd', note: ['same interface'] });
    s('Draft: publish()', 'The Draft object moves the context to Review.', { edges: all, tree: [['d', 'r']], cur: 'r', vis: ['d'], note: ['delegate'] });
    s('Review: reject()', 'Back to Draft.', { edges: all, tree: [['r', 'd']], cur: 'd', vis: ['r'], note: ['transition'] });
    s('Review: publish()', 'Now Published.', { edges: all, tree: [['r', 'p']], cur: 'p', vis: ['d', 'r'], note: ['approved'] });
    s('Published: publish()', 'This state simply refuses or does nothing: no if needed.', { edges: all, cur: 'p', note: ['no-op'] });
    s('State vs Strategy', 'Same structure. States switch themselves; a strategy is chosen from outside.', { edges: all, vis: ['d', 'r', 'p', 'x'], note: ['who switches?'], k: 'Adding a state means adding a class, not editing a switch.' });
  }, { dir: true, text: { d: 'Draft', r: 'Review', p: 'Publ', x: 'Arch' }, nt: 'STATE', nw: 1.3 });

  F('pat-template', 'Fixed steps, custom details', 'exporter.export()', ['b|box|Exporter|gold', 'c|cube|CSV|sky', 'j|cube|JSON|sage|0'], [
    ['The base class owns the order', '<code>export()</code> calls read, format, write.', [], [['b', 'export()', 'info']], ['skeleton']],
    ['Shared step: read', 'Written once in the parent.', [], [['b', 'read()', 'ok']], ['reuse']],
    ['Custom step: format', 'The parent calls down into the subclass.', ['b>c|format()|sky'], [['c', 'a,b,c', 'ok']], ['override']],
    ['Shared step: write', 'Back in the parent.', ['c>b|text|sage'], [['b', 'write()', 'ok']], ['reuse']],
    ['A second variant', 'Only <code>format</code> differs.', ['+j', 'b>j|format()|sage'], [['j', '{…}', 'ok']], ['one method']],
    ['Hooks', 'Optional steps may have empty defaults. Composing functions (Strategy) is the alternative.', [], [], ['don’t call us'], 'The parent calls you; keep export() non-overridable.']
  ], 'TEMPLATE');

  R('pat-iterator', 'Walk a collection without knowing it', 'it.next()', ['call', 'value', 'done'], [
    ['Ask for an iterator', 'The collection returns an object that remembers its position. Here: a linked list 10 → 20 → 30.', ['iterator', '-', '-']],
    ['next()', 'One item and a flag.', ['next 1', '10', 'false']],
    ['next()', 'It advanced by itself.', ['next 2', '20', 'false']],
    ['next()', 'The last item.', ['next 3', '30', 'false']],
    ['next()', 'Nothing left.', ['next 4', 'undefined', 'true']],
    ['Built in', '<code>for…of</code> in JS, <code>Iterable</code> in Java and <code>IEnumerable</code> with <code>yield return</code> in C# use this shape.', null, 'lazy', 'Callers never see whether it is an array, a tree or a stream.']
  ], 'ITERATOR');

  F('pat-chain', 'Pass it along until someone handles it', 'Expense approval', ['e|person|request|sky', 'l|box|Lead|gold', 'm|box|Manager|sage', 'd|box|Director|lilac'], [
    ['A request of ₹40,000', 'It enters at the first handler.', ['e>l|₹40,000|sky'], [['l', '≤5,000', 'info'], ['m', '≤25,000', 'info'], ['d', '≤1 lakh', 'info']], ['limits']],
    ['Lead cannot', 'Above the limit, so pass it on.', ['l>m|next|gold'], [['l', 'pass', 'idle']], ['not mine']],
    ['Manager cannot', 'Pass it on again.', ['m>d|next|sage'], [['m', 'pass', 'idle']], ['not mine']],
    ['Director approves', 'The sender never knew who would.', ['d>e|approved|lilac'], [['d', 'handles', 'ok']], ['decoupled']],
    ['End of the chain', 'If nobody handles it, decide what happens: a default or an error.', [], [['d', 'else?', 'warn']], ['fallback']],
    ['Elsewhere', 'Middleware, servlet filters, logging levels.', [], [], ['reorderable'], 'Add, remove or reorder handlers without touching the sender.']
  ], 'CHAIN');

  G('pat-mediator', 'Talk through a hub', 'A chat room', { a: [-2.6, -1.4], b: [2.6, -1.4], c: [-2.6, 1.4], d: [2.6, 1.4], m: [0, 0] }, [['a', 'b'], ['a', 'c'], ['a', 'd'], ['b', 'c'], ['b', 'd'], ['c', 'd'], ['a', 'm'], ['b', 'm'], ['c', 'm'], ['d', 'm']], function (s) {
    var mesh = [['a', 'b'], ['a', 'c'], ['a', 'd'], ['b', 'c'], ['b', 'd'], ['c', 'd']], hub = [['a', 'm'], ['b', 'm'], ['c', 'm'], ['d', 'm']];
    s('Everyone to everyone', 'Four users need six links.', { edges: mesh, hide: ['m'], note: ['n(n−1)/2'] });
    s('It gets worse', 'Every new user must know all the others.', { edges: mesh, hide: ['m'], cur: ['a', 'b', 'c', 'd'], note: ['tangled'] });
    s('Add a mediator', 'Each user knows only the room.', { edges: hub, cur: 'm', note: ['4 links'] });
    s('Send', 'A tells the room.', { edges: hub, tree: [['a', 'm']], cur: 'a', vis: ['m'], note: ['1 call'] });
    s('Room distributes', 'It decides who receives it, and can filter or log.', { edges: hub, tree: [['b', 'm'], ['c', 'm'], ['d', 'm']], cur: ['b', 'c', 'd'], vis: ['m', 'a'], note: ['rules in one place'] });
    s('The risk', 'All the logic moves to the hub: keep it from becoming a God object.', { edges: hub, cur: 'm', note: ['keep thin'], k: 'Many-to-many becomes many-to-one.' });
  }, { text: { a: 'A', b: 'B', c: 'C', d: 'D', m: 'Room' }, nt: 'MEDIATOR', nw: 1.2 });

  G('pat-visitor', 'New operations, same classes', 'Syntax tree of 2 + 3 × 4', { p: [0, -1.8], a: [-2, 0], t: [2, 0], b: [.8, 1.8], c: [3.2, 1.8] }, [['p', 'a'], ['p', 't'], ['t', 'b'], ['t', 'c']], function (s) {
    var txt = { p: '+', a: '2', t: '×', b: '3', c: '4' };
    s('A stable structure', 'Number, Add and Multiply nodes.', { cur: 'p', txt: txt, note: ['3 node types'] });
    s('Each node accepts', '<code>accept(v)</code> calls <code>v.visitAdd(this)</code> or <code>v.visitNumber(this)</code>: double dispatch.', { cur: 'p', q: ['a', 't'], txt: txt, note: ['accept'] });
    s('Evaluator visitor', 'Visit the children first: 3 and 4.', { cur: ['b', 'c'], vis: ['a'], txt: txt, bd: { b: '3', c: '4' }, note: ['leaves'] });
    s('Multiply', '3 × 4 = 12.', { cur: 't', vis: ['a', 'b', 'c'], txt: txt, bd: { b: '3', c: '4', t: '12' }, note: ['combine'] });
    s('Add', '2 + 12 = 14.', { cur: 'p', vis: ['a', 'b', 'c', 't'], txt: txt, bd: { a: '2', t: '12', p: '14' }, note: ['result 14'] });
    s('Another visitor', 'A printer produces “2 + 3 × 4” without touching the node classes.', { vis: ['p', 'a', 't', 'b', 'c'], txt: txt, note: ['new operation'] });
    s('The trade-off', 'New operations are easy; a new node type means changing every visitor.', { alt: ['p', 'a', 't', 'b', 'c'], txt: txt, note: ['pick wisely'], k: 'Use it when types are stable and operations grow.' });
  }, { text: { p: '+', a: '2', t: '×', b: '3', c: '4' }, nt: 'VISITOR' });

  R('pat-memento', 'Snapshots for undo', 'editor.save() and restore()', ['action', 'text', 'history'], [
    ['Start', 'The editor holds the state.', ['start', '"A"', '[]']],
    ['save()', 'The editor creates a memento of itself; the caretaker stores it.', ['save', '"A"', '[m1]']],
    ['Type more', 'State changes freely.', ['type', '"AB"', '[m1]']],
    ['save() and type', 'Another snapshot, then another change.', ['save+type', '"ABC"', '[m1,m2]']],
    ['Undo', 'Pop the last snapshot and restore it.', ['undo', '"AB"', '[m1]']],
    ['Encapsulation kept', 'The caretaker holds the memento but cannot read or edit it.', null, 'opaque'],
    ['Memory', 'Full snapshots can be large: cap the history, or store commands or diffs.', null, 'limit it', 'Memento restores state; Command reverses actions.']
  ], 'MEMENTO');

  M('pat-others', 'More patterns worth knowing', 'Short names for common solutions.', 'hub', [
    ['disc:more', 'Beyond the classic set', 'You will meet these in real code bases.'],
    ['db:Pool', 'Object pool', 'Reuse expensive objects such as database connections and threads.', 'reuse'],
    ['cube:Null', 'Null object', 'A do-nothing object replaces scattered <code>if (x != null)</code> checks.', 'default'],
    ['server:Repository', 'Repository and Unit of Work', 'A collection-like face over storage; commit changes together.', 'data'],
    ['laptop:MVC', 'MVC, MVP, MVVM', 'Separate data, screen and the glue between them.', 'UI'],
    ['box:Spec', 'Specification', 'Business rules as objects you can combine with and, or, not.', 'rules'],
    ['cloud:CQRS', 'CQRS and event sourcing', 'Separate reads from writes; store the history of events.', 'scale']
  ], 'Name a pattern only when it helps others understand.', 'PATTERNS');
})();
