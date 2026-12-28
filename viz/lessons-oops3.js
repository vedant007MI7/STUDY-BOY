/* OOPS: equality, relationships, SOLID and JavaScript objects */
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

  F('equality-hash', 'Equal objects must hash alike', 'map.put(k1, v); map.get(k2)', ['k|cube|key k1|sky', 'h|chip|hashCode|gold', 'b|db|buckets|sage', 'j|cube|equal k2|lilac|0'], [
    ['put(k1)', 'The hash code picks a bucket.', ['k>h|hash|sky', 'h>b|bucket 3|sage'], [['b', 'k1 in #3', 'ok']], ['step 1: hash']],
    ['get(k2)', 'k2 is a different object with the same value.', ['+j', 'j>h|hash|lilac'], [], ['same value?']],
    ['Same hash, same bucket', 'Only then can the map find it.', ['h>b|bucket 3|sage'], [['h', 'same', 'ok']], ['contract']],
    ['equals confirms', 'Within the bucket, <code>equals</code> picks the right entry.', ['b>j|value|sage'], [['j', 'found', 'ok']], ['step 2: equals']],
    ['Break the contract', 'Override <code>equals</code> only and k2 hashes elsewhere: the entry is never found.', ['h>b|bucket 7|terra'], [['j', 'null', 'bad']], ['override both']],
    ['In JavaScript', 'There is no <code>equals</code> or hash hook: Map and Set compare objects by identity, so use a string key.', [], [['h', 'id:42', 'info']], ['stable key'], 'Equal objects must give equal hash codes; keys should not change.']
  ], 'HASHING');

  G('copying-cloning', 'Shallow copy or deep copy', 'user = { name, address }', { a: [-2.9, -1.3], x: [-.2, -1.3], s: [-2.9, 1.3], d: [.6, 1.3], y: [3.1, 1.3] }, [['a', 'x'], ['s', 'x'], ['d', 'y']], function (q) {
    q('The original', 'It holds a reference to a nested address object.', { edges: [['a', 'x']], hide: ['s', 'd', 'y'], cur: 'a', note: ['2 objects'] });
    q('Shallow copy', '<code>{ ...a }</code> copies the top level only.', { edges: [['a', 'x'], ['s', 'x']], hide: ['d', 'y'], cur: 's', note: ['3 objects'] });
    q('Shared inside', 'Changing <code>s.address.city</code> also changes the original’s.', { edges: [['a', 'x'], ['s', 'x']], hide: ['d', 'y'], cur: 'x', txt: { x: 'Pune' }, note: ['surprise!'] });
    q('Deep copy', '<code>structuredClone(a)</code> copies the whole graph.', { edges: [['a', 'x'], ['s', 'x'], ['d', 'y']], cur: ['d', 'y'], txt: { x: 'Pune', y: 'Pune' }, note: ['5 objects'] });
    q('Independent', 'Changing the deep copy leaves the others alone.', { edges: [['a', 'x'], ['s', 'x'], ['d', 'y']], cur: 'y', txt: { x: 'Pune', y: 'Goa' }, note: ['isolated'] });
    q('Other ways', 'A copy constructor or a static factory is clearer than Java’s <code>clone()</code>. <code>structuredClone</code> throws on functions and drops class prototypes and private fields.', { edges: [['a', 'x'], ['s', 'x'], ['d', 'y']], txt: { x: 'Pune', y: 'Goa' }, note: ['know the limits'], k: 'Decide how deep a copy must go.' });
  }, { dir: true, text: { a: 'user', x: 'addr', s: 'shallow', d: 'deep', y: 'addr2' }, nt: 'COPY', nw: 1.3 });

  F('destructor-gc', 'Memory is automatic, files are not', 'using var file = File.Open(…)', ['c|laptop|code|sky', 'f|db|file handle|gold', 'g|cloud|GC|sage'], [
    ['Open a resource', 'A file or socket is held by the operating system.', ['c>f|open|sky'], [['f', 'open', 'warn']], ['acquired']],
    ['Use it', 'Read and write.', ['c>f|write|sky'], [['f', 'open', 'warn']], ['in use']],
    ['Release it yourself', 'Leaving the <code>using</code> block closes it, even if an exception is thrown.', ['c>f|close|sage'], [['f', 'closed', 'ok']], ['deterministic']],
    ['Memory comes later', 'The garbage collector frees the object’s memory when it chooses.', ['g>f|collect|sage'], [['g', 'some time', 'info']], ['not now']],
    ['Finalizers', 'They run late or never: do not rely on them.', [], [['g', 'no promise', 'bad']], ['unreliable']],
    ['Per language', 'C++ destructors run at end of scope (RAII). Java: try-with-resources. C#: <code>using</code>. Python: <code>with</code>. JS: <code>try/finally</code>.', [], [], ['scope = lifetime'], 'Whoever opens a resource makes sure it is closed.']
  ], 'CLEANUP');

  R('operator-overloading', 'Operators on your own types', 'Vector a + b', ['expression', 'becomes'], [
    ['Define the operator', 'C#: <code>public static Vec operator +(Vec a, Vec b)</code>.', ['a + b', 'op_Add']],
    ['It returns a new value', 'Neither operand changes.', ['(1,2)+(3,4)', '(4,6)']],
    ['Pairs go together', 'Overload <code>==</code> and you must also overload <code>!=</code>, and should override Equals and GetHashCode.', ['a == b', 'by value']],
    ['Python', 'The same idea uses special methods.', ['a + b', '__add__']],
    ['Java and JavaScript', 'No overloading: write a named method.', ['a.plus(b)', 'method']],
    ['Good taste', 'Use it only where the meaning is obvious, such as maths and money.', null, 'no surprises', 'An operator should do what a reader expects.']
  ], 'OPERATORS');

  G('multiple-inheritance', 'The diamond problem', 'D inherits B and C, which both extend A.', { a: [0, -1.9], b: [-2, 0], c: [2, 0], d: [0, 1.9] }, [['b', 'a'], ['c', 'a'], ['d', 'b'], ['d', 'c']], function (s) {
    var all = [['b', 'a'], ['c', 'a'], ['d', 'b'], ['d', 'c']];
    s('One parent', 'A defines <code>hello()</code>.', { edges: [], hide: ['b', 'c', 'd'], cur: 'a', note: ['A.hello'] });
    s('Two children override', 'B and C each give their own version.', { edges: [['b', 'a'], ['c', 'a']], hide: ['d'], cur: ['b', 'c'], note: ['2 versions'] });
    s('D inherits both', 'Which <code>hello()</code> does D get? And does it hold one A or two?', { edges: all, cur: 'd', q: ['b', 'c'], note: ['ambiguous'] });
    s('C++', 'Without virtual inheritance D contains two copies of A; <code>virtual</code> shares one, and you still pick the method.', { edges: all, cur: 'a', note: ['virtual base'] });
    s('Python', 'The method resolution order is D, B, C, A: the first match wins.', { edges: all, tree: [['d', 'b'], ['b', 'a']], cur: 'b', bd: { d: '1', b: '2', c: '3', a: '4' }, note: ['C3 MRO'] });
    s('Java and C#', 'One parent class, many interfaces. If two default methods clash, the class must override and choose.', { edges: all, cur: 'd', note: ['explicit'] });
    s('JavaScript', 'A single prototype chain; mixins copy methods, and the last one applied wins.', { edges: all, vis: ['a', 'b', 'c', 'd'], note: ['mixins'], k: 'Prefer interfaces and composition to two parents.' });
  }, { dir: true, text: { a: 'A', b: 'B', c: 'C', d: 'D' }, nt: 'DIAMOND' });

  G('mixins-traits', 'Add abilities without a parent', 'Object.assign(Duck.prototype, Flyer, Swimmer)', { f: [-2.8, -1.4], s: [.2, -1.4], w: [3, -1.4], d: [-1.6, 1.3], i: [1.8, 1.3] }, [['f', 'd'], ['s', 'd'], ['s', 'i'], ['w', 'i']], function (q) {
    var all = [['f', 'd'], ['s', 'd'], ['s', 'i'], ['w', 'i']];
    q('A bag of methods', 'Fly, Swim and Walk are small, separate behaviours.', { edges: [], hide: ['d', 'i'], cur: ['f', 's', 'w'], note: ['3 mixins'] });
    q('Duck takes two', 'It can fly and swim.', { edges: [['f', 'd'], ['s', 'd']], hide: ['i'], cur: 'd', note: ['fly, swim'] });
    q('Penguin takes others', 'It swims and walks but never flies, and no awkward base class is needed.', { edges: all, cur: 'i', note: ['swim, walk'] });
    q('Reuse without IS-A', 'Swim is written once and used by both.', { edges: all, cur: 's', vis: ['d', 'i'], note: ['shared'] });
    q('Name clashes', 'If two mixins define the same method, one wins silently: name methods carefully.', { edges: all, alt: ['d'], note: ['watch order'] });
    q('Elsewhere', 'Traits in Rust, PHP and Scala; default interface methods in Java and C#.', { edges: all, vis: ['f', 's', 'w', 'd', 'i'], note: ['same idea'], k: 'Compose abilities instead of deepening the tree.' });
  }, { dir: true, text: { f: 'Fly', s: 'Swim', w: 'Walk', d: 'Duck', i: 'Pengu' }, nt: 'MIXINS', nw: 1.2 });

  R('friend-protected', 'Selected access', 'Between private and public', ['keyword', 'opens to'], [
    ['C++ friend', 'A class names another class or function that may touch its private members.', ['friend', 'named one']],
    ['Java default', 'No keyword: visible inside the package.', ['(none)', 'package']],
    ['C# internal', 'Visible inside the assembly.', ['internal', 'assembly']],
    ['protected internal', 'Either a subclass or the same assembly.', ['prot int.', 'either']],
    ['private protected', 'A subclass, and only inside the same assembly.', ['priv prot.', 'both']],
    ['Typical use', 'A collection and its iterator, or tests reaching internals with <code>InternalsVisibleTo</code>.', null, 'use sparingly', 'Each extra door weakens encapsulation.']
  ], 'ACCESS');

  F('exceptions-oop', 'An exception unwinds the stack', 'controller → service → repo', ['c|laptop|controller|sky', 's|box|service|gold', 'r|db|repo|sage'], [
    ['Calls go down', 'Each call adds a frame to the stack.', ['c>s|place()|sky', 's>r|save()|gold'], [], ['3 frames']],
    ['Something fails', 'The repo cannot save and throws.', [], [['r', 'throw!', 'bad']], ['DbError']],
    ['It travels up', 'The service does not catch it, but its <code>finally</code> still runs.', ['r>s|DbError|terra'], [['s', 'finally', 'info']], ['cleanup']],
    ['Translate at the boundary', 'Wrap low-level errors in a domain error and keep the cause.', ['s>c|OrderError|terra'], [['s', 'cause kept', 'info']], ['meaningful']],
    ['Someone handles it', 'The controller turns it into a response.', [], [['c', '503', 'warn']], ['one place']],
    ['Rules', 'Never swallow silently. Java has checked and unchecked exceptions; C#, JS and Python only unchecked.', [], [], ['no empty catch'], 'Throw where you find the problem; catch where you can do something.']
  ], 'EXCEPTIONS');

  G('assoc-agg-comp', 'Association, aggregation, composition', 'How long does the part live?', { t: [-3, -1.6], s: [-.4, -1.6], p: [-3, 0], q: [-.4, 0], h: [-3, 1.6], r: [-.4, 1.6] }, [['t', 's'], ['p', 'q'], ['h', 'r']], function (g) {
    var all = [['t', 's'], ['p', 'q'], ['h', 'r']];
    g('Association', 'Teacher and Student know each other; neither owns the other.', { edges: [['t', 's']], hide: ['p', 'q', 'h', 'r'], cur: ['t', 's'], note: ['knows'] });
    g('Aggregation', 'A Department has Professors, who exist on their own.', { edges: [['t', 's'], ['p', 'q']], hide: ['h', 'r'], cur: ['p', 'q'], note: ['has, shared'] });
    g('Composition', 'A House owns its Rooms: they are part of it.', { edges: all, cur: ['h', 'r'], note: ['owns'] });
    g('Delete the department', 'The professor is still there.', { edges: [['t', 's'], ['h', 'r']], hide: ['p'], cur: 'q', note: ['part survives'] });
    g('Demolish the house', 'Its rooms go with it.', { edges: [['t', 's']], hide: ['p', 'h', 'r'], cur: 'q', note: ['part dies'] });
    g('Dependency', 'The weakest link: a method uses a Logger passed to it, and keeps nothing.', { edges: all, vis: ['t', 's', 'p', 'q', 'h', 'r'], note: ['uses briefly'], k: 'Ask who creates the part and who ends its life.' });
  }, { text: { t: 'Teach', s: 'Stud', p: 'Dept', q: 'Prof', h: 'House', r: 'Room' }, nt: 'HAS-A', nw: 1.3 });

  G('composition-over-inheritance', 'Stop the class explosion', 'Ducks that fly, quack or neither.', { d: [0, -1.8], a: [-3, .2], b: [-1, .2], c: [1, .2], e: [3, .2], x: [0, 1.9] }, [['a', 'd'], ['b', 'd'], ['c', 'd'], ['e', 'd'], ['x', 'b']], function (s) {
    var tree = [['a', 'd'], ['b', 'd']];
    s('Start with inheritance', 'Duck with two subclasses: one flies, one does not.', { edges: tree, hide: ['c', 'e', 'x'], cur: 'd', txt: { a: 'Fly', b: 'NoFly' }, note: ['2 classes'] });
    s('Add quacking', 'Now you need every combination.', { edges: [['a', 'd'], ['b', 'd'], ['c', 'd'], ['e', 'd']], hide: ['x'], cur: ['a', 'b', 'c', 'e'], txt: { a: 'F+Q', b: 'F', c: 'Q', e: 'none' }, note: ['4 classes'] });
    s('Another ability', 'Each new trait doubles the number of classes.', { edges: [['a', 'd'], ['b', 'd'], ['c', 'd'], ['e', 'd'], ['x', 'b']], cur: 'x', txt: { a: 'F+Q', b: 'F', c: 'Q', e: 'none', x: '8…' }, note: ['2ⁿ'] });
    s('Compose instead', 'One Duck class <b>has</b> behaviour objects.', { edges: [['a', 'd'], ['b', 'd']], hide: ['c', 'e', 'x'], cur: 'd', txt: { a: 'fly()', b: 'quack()' }, note: ['has-a'] });
    s('Swap at run time', 'Give the duck a rocket behaviour without a new subclass.', { edges: [['a', 'd'], ['b', 'd']], hide: ['c', 'e', 'x'], cur: 'a', txt: { a: 'rocket', b: 'quack()' }, note: ['replace part'] });
    s('When to inherit', 'Use it for a real, stable IS-A with shared behaviour.', { edges: [['a', 'd'], ['b', 'd']], hide: ['c', 'e', 'x'], vis: ['d', 'a', 'b'], txt: { a: 'rocket', b: 'quack()' }, note: ['n parts'], k: 'Favour composition; inherit only for substitutability.' });
  }, { dir: true, text: { d: 'Duck', a: 'Fly', b: 'NoFly', c: 'Q', e: 'none', x: '8' }, nt: 'DESIGN', nw: 1.3 });

  G('coupling-cohesion', 'High cohesion, low coupling', 'Order, Billing, Email, Stock', { o: [-2.6, -1.4], b: [2.6, -1.4], e: [-2.6, 1.4], s: [2.6, 1.4], i: [0, 0] }, [['o', 'b'], ['o', 'e'], ['o', 's'], ['b', 'e'], ['b', 's'], ['e', 's'], ['o', 'i'], ['b', 'i'], ['e', 'i'], ['s', 'i']], function (q) {
    var mesh = [['o', 'b'], ['o', 'e'], ['o', 's'], ['b', 'e'], ['b', 's'], ['e', 's']], hub = [['o', 'i'], ['b', 'i'], ['e', 'i'], ['s', 'i']];
    q('Everyone knows everyone', 'Each class reaches into the others’ details.', { edges: mesh, hide: ['i'], cur: ['o', 'b', 'e', 's'], note: ['6 links'] });
    q('A change spreads', 'Edit Billing and three other classes may break.', { edges: mesh, hide: ['i'], cur: 'b', alt: ['o', 'e', 's'], note: ['tight coupling'] });
    q('Add an interface or events', 'Classes depend on a small contract instead of each other.', { edges: hub, cur: 'i', note: ['4 links'] });
    q('Change is local', 'Billing can change behind the contract.', { edges: hub, cur: 'b', vis: ['i'], note: ['loose coupling'] });
    q('Cohesion', 'Inside each class, everything serves one purpose: Billing bills, and does not send mail.', { edges: hub, cur: ['o', 'b', 'e', 's'], note: ['one job'] });
    q('How to get there', 'Interfaces, dependency injection, events and small public APIs.', { edges: hub, vis: ['o', 'b', 'e', 's', 'i'], note: ['narrow APIs'], k: 'Things that change together belong together.' });
  }, { text: { o: 'Order', b: 'Bill', e: 'Mail', s: 'Stock', i: 'API' }, nt: 'DESIGN', nw: 1.2 });

  F('law-of-demeter', 'Talk to friends, not strangers', 'order.getCustomer().getAddress().getCity()', ['c|laptop|caller|sky', 'o|box|Order|gold', 'u|person|Customer|sage', 'a|db|Address|lilac'], [
    ['Reach through the object', 'The caller asks for the customer…', ['c>o|customer?|sky', 'o>c|Customer|gold'], [], ['1 dot']],
    ['…then the address', 'It now depends on Customer’s shape.', ['c>u|address?|terra', 'u>c|Address|sage'], [], ['2 dots']],
    ['…then the city', 'Three classes are now known. A change to any of them breaks the caller.', ['c>a|city?|terra'], [['c', 'fragile', 'bad']], ['train wreck']],
    ['Ask the object', '<code>order.shippingCity()</code> instead.', ['c>o|city?|sky'], [], ['one friend']],
    ['It delegates', 'Each object talks to its own neighbour.', ['o>u|city?|gold', 'u>a|city|sage'], [], ['hidden path']],
    ['Tell, don’t ask', 'Prefer <code>order.ship()</code> to pulling data out and deciding outside.', ['c>o|ship()|sage'], [['o', 'decides', 'ok']], ['behaviour'], 'Put the decision next to the data.']
  ], 'DEMETER');

  F('ocp', 'Extend without editing', 'checkout.total(cart, discount)', ['s|box|Checkout|gold', 'f|cube|Flat|sky', 'p|cube|Percent|sage', 'b|cube|BuyOne|lilac|0'], [
    ['The smell', '<code>switch (type)</code> inside Checkout grows with every new discount, and each edit risks old cases.', [], [['s', 'switch', 'bad']], ['edit to extend']],
    ['Introduce an abstraction', 'Checkout calls <code>discount.apply(total)</code>.', ['s>f|apply()|sky'], [['s', 'apply()', 'info']], ['interface']],
    ['Variants are classes', 'Flat and Percent implement it.', ['s>p|apply()|sage'], [['f', '−₹50', 'ok'], ['p', '−10%', 'ok']], ['one each']],
    ['New rule arrives', 'Write a new class.', ['+b', 's>b|apply()|lilac'], [['b', 'new', 'ok']], ['add, not edit']],
    ['Checkout unchanged', 'Its tests still pass as they are.', [], [['s', 'untouched', 'ok']], ['closed']],
    ['Do not overdo it', 'Add the extension point when a second or third variant shows up, not before.', [], [], ['YAGNI'], 'Open for extension, closed for modification.']
  ], 'OPEN/CLOSED');

  R('lsp', 'A square that breaks a rectangle', 'Square extends Rectangle', ['call', 'Rectangle', 'Square'], [
    ['A promise', 'Callers expect width and height to change independently.', ['new', '0 × 0', '0 × 0']],
    ['setW(5)', 'The square must keep its sides equal, so it sets both.', ['setW(5)', '5 × 0', '5 × 5']],
    ['setH(4)', 'Again the square changes both.', ['setH(4)', '5 × 4', '4 × 4']],
    ['area()', 'The caller expected 20 and gets 16.', ['area()', '20', '16']],
    ['The violation', 'A subtype changed behaviour callers rely on. Same story: a Penguin that throws from <code>fly()</code>.', null, 'surprise'],
    ['Fix', 'Do not inherit: make both implement a read-only <code>Shape</code> with <code>area()</code>, or make shapes immutable.', null, 'redesign', 'A subclass must keep every promise of its parent.']
  ], 'SUBSTITUTE');

  G('isp', 'Split fat interfaces', 'Worker { work(); eat(); }', { w: [0, -1.7], e: [2.4, -1.7], h: [-2.4, 1.3], r: [2.4, 1.3] }, [['h', 'w'], ['r', 'w'], ['h', 'e']], function (s) {
    s('One big interface', 'Worker demands work and eat.', { edges: [], hide: ['e', 'h', 'r'], cur: 'w', txt: { w: 'Worker' }, note: ['2 methods'] });
    s('A human fits', 'Both methods make sense.', { edges: [['h', 'w']], hide: ['e', 'r'], cur: 'h', txt: { w: 'Worker' }, note: ['fine'] });
    s('A robot does not', 'It is forced to write an <code>eat()</code> that throws or does nothing.', { edges: [['h', 'w'], ['r', 'w']], hide: ['e'], cur: 'r', txt: { w: 'Worker' }, bd: { r: 'eat()?' }, note: ['forced stub'] });
    s('Split it', 'Workable and Feedable.', { edges: [], cur: ['w', 'e'], txt: { w: 'Work', e: 'Feed' }, note: ['2 interfaces'] });
    s('Implement what you need', 'The human takes both, the robot only Workable.', { edges: [['h', 'w'], ['h', 'e'], ['r', 'w']], cur: ['h', 'r'], txt: { w: 'Work', e: 'Feed' }, note: ['no stubs'] });
    s('The benefit', 'A change to eating cannot affect robots.', { edges: [['h', 'w'], ['h', 'e'], ['r', 'w']], vis: ['w', 'e', 'h', 'r'], txt: { w: 'Work', e: 'Feed' }, note: ['isolated'], k: 'No client should depend on methods it does not use.' });
  }, { dir: true, text: { w: 'Worker', e: 'Feed', h: 'Human', r: 'Robot' }, nt: 'ISP', nw: 1.3 });

  G('dip', 'Point dependencies at abstractions', 'OrderService and its database', { s: [-2.8, 0], i: [.3, 0], m: [3, -1.3], f: [3, 1.3] }, [['s', 'm'], ['s', 'i'], ['m', 'i'], ['f', 'i']], function (q) {
    q('Direct dependency', 'The business rule imports the MySQL class.', { edges: [['s', 'm']], hide: ['i', 'f'], cur: 's', note: ['high → low'] });
    q('The problem', 'You cannot test it without a database, or change the database without editing the rule.', { edges: [['s', 'm']], hide: ['i', 'f'], cur: 'm', alt: 's', note: ['welded'] });
    q('Add an abstraction', 'OrderService declares what it needs: <code>OrderRepo</code>.', { edges: [['s', 'i']], hide: ['m', 'f'], cur: 'i', note: ['owned by rules'] });
    q('Details implement it', 'Now MySQL points <b>at</b> the interface: the arrow is inverted.', { edges: [['s', 'i'], ['m', 'i']], hide: ['f'], cur: 'm', vis: ['s', 'i'], note: ['inversion'] });
    q('Swap freely', 'A fake repo serves the tests.', { edges: [['s', 'i'], ['m', 'i'], ['f', 'i']], cur: 'f', vis: ['s', 'i'], note: ['testable'] });
    q('With injection', 'Someone outside passes the implementation in; that is dependency injection.', { edges: [['s', 'i'], ['m', 'i'], ['f', 'i']], vis: ['s', 'i', 'm', 'f'], note: ['wiring'], k: 'Policy and detail both depend on the abstraction.' });
  }, { dir: true, text: { s: 'Order', i: 'Repo', m: 'MySQL', f: 'Fake' }, nt: 'DIP', nw: 1.3 });

  M('dry-kiss-yagni', 'Rules of thumb', 'Short names for good habits.', 'hub', [
    ['disc:sane code', 'Guides, not laws', 'Each one helps until it is pushed too far.'],
    ['box:DRY', 'Do not repeat yourself', 'One authoritative place for each piece of knowledge. Code that merely looks alike may not be the same knowledge.', 'knowledge'],
    ['cube:KISS', 'Keep it simple', 'Pick the simplest design that works.', 'simple'],
    ['chip:YAGNI', 'You aren’t gonna need it', 'Do not build for a future that has not arrived.', 'later'],
    ['lock:Fail fast', 'Fail fast', 'Detect bad input early and say clearly what is wrong.', 'early'],
    ['cloud:Least surprise', 'Least astonishment', 'Names and behaviour should match what a reader expects.', 'obvious'],
    ['person:Boy scout', 'Leave it cleaner', 'Small improvements each time you pass through.', 'habit']
  ], 'Wait for the third copy before abstracting (rule of three).', 'PRINCIPLES');

  /* ---- JavaScript object model ---- */
  G('js-prototypes', 'Walking the prototype chain', 'rex.toString()', { r: [-3, -1.5], d: [-1.2, -.6], a: [.6, .3], o: [2.2, 1.1], n: [3.6, 1.9] }, [['r', 'd'], ['d', 'a'], ['a', 'o'], ['o', 'n']], function (s) {
    var all = [['r', 'd'], ['d', 'a'], ['a', 'o'], ['o', 'n']];
    s('Every object has a link', 'It points to a prototype object.', { edges: all, cur: 'r', note: ['[[Prototype]]'] });
    s('Own property', '<code>rex.name</code> is found on rex itself.', { edges: all, cur: 'r', bd: { r: 'name' }, note: ['found'] });
    s('A class method', '<code>rex.bark()</code> is not on rex, so look at <code>Dog.prototype</code>.', { edges: all, tree: [['r', 'd']], cur: 'd', vis: ['r'], bd: { d: 'bark' }, note: ['1 hop'] });
    s('An inherited one', '<code>rex.eat()</code> is one level further.', { edges: all, tree: [['r', 'd'], ['d', 'a']], cur: 'a', vis: ['r', 'd'], bd: { a: 'eat' }, note: ['2 hops'] });
    s('From Object', '<code>toString</code> lives near the top.', { edges: all, tree: [['r', 'd'], ['d', 'a'], ['a', 'o']], cur: 'o', vis: ['r', 'd', 'a'], bd: { o: 'toString' }, note: ['3 hops'] });
    s('The end', 'Past <code>Object.prototype</code> comes <code>null</code>: a missing property is <code>undefined</code>.', { edges: all, tree: all, cur: 'n', vis: ['r', 'd', 'a', 'o'], note: ['stop'] });
    s('class is syntax over this', 'Methods sit on <code>Class.prototype</code>, shared by all instances; <code>extends</code> links the prototypes.', { edges: all, vis: ['d', 'a', 'o'], cur: 'r', note: ['shared methods'], k: 'Reads walk up the chain; writes go on the object itself.' });
  }, { dir: true, text: { r: 'rex', d: 'Dog', a: 'Animal', o: 'Object', n: 'null' }, nt: 'CHAIN', nw: 1.3 });

  R('js-classes', 'What an ES class can hold', 'class Account extends Base { … }', ['syntax', 'lives on'], [
    ['constructor', 'Runs on <code>new</code>; call <code>super()</code> first in a subclass.', ['ctor', 'instance']],
    ['Methods', 'Written once and shared.', ['pay() {}', 'prototype']],
    ['Public fields', '<code>x = 1</code> is created per object.', ['x = 1', 'instance']],
    ['Private members', '<code>#balance</code> is unreachable from outside the class.', ['#balance', 'instance']],
    ['static', 'Members of the class itself, including <code>static {}</code> blocks.', ['static n', 'class']],
    ['Getters and setters', 'Look like properties, run code.', ['get total', 'prototype']],
    ['Differences from functions', 'A class cannot be used before its declaration line, needs <code>new</code>, and its body is always strict.', null, 'TDZ, strict', 'Know which things are per object and which are shared.']
  ], 'CLASS');

  F('js-factory-closure', 'Objects without class or this', 'createCounter()', ['c|laptop|caller|sky', 'f|box|factory|gold', 'x|cube|counter A|sage|0', 'y|cube|counter B|lilac|0'], [
    ['A plain function', 'It declares a local <code>count</code>.', [], [['f', 'count = 0', 'info']], ['factory']],
    ['It returns an object', 'The methods inside refer to <code>count</code>.', ['+x', 'c>f|create|sky', 'f>x|{inc, get}|sage'], [['x', 'count 0', 'info']], ['closure']],
    ['State survives', 'The factory has returned, but its variable stays alive.', ['c>x|inc()|sky'], [['x', 'count 1', 'ok']], ['remembered']],
    ['Truly private', 'No outside code can touch <code>count</code> directly.', [], [['x', 'hidden', 'ok']], ['privacy']],
    ['Each call, new scope', 'A second counter is independent.', ['+y', 'f>y|{inc, get}|lilac'], [['x', 'count 1', 'ok'], ['y', 'count 0', 'info']], ['separate']],
    ['Trade-off', 'No <code>this</code> or <code>new</code> pitfalls and easy composition, but every object gets its own copies of the methods.', [], [], ['memory'], 'Use factories for small composable objects, classes for many instances.']
  ], 'FACTORY');

  R('js-this-binding', 'Which this wins?', 'Highest precedence first', ['rule', 'example', 'this'], [
    ['1 · new', 'Beats everything else.', ['new', 'new F()', 'new obj']],
    ['2 · explicit', '<code>call</code>, <code>apply</code> or <code>bind</code>.', ['explicit', 'f.call(a)', 'a']],
    ['3 · implicit', 'The object left of the dot.', ['implicit', 'a.f()', 'a']],
    ['4 · default', 'A bare call: undefined in strict mode, the global object otherwise.', ['default', 'f()', 'undefined']],
    ['Arrow functions', 'They ignore all four and take <code>this</code> from where they were written.', ['arrow', '() => {}', 'lexical']],
    ['bind is sticky', 'A bound function keeps its <code>this</code> even when called with <code>call</code>.', null, 'cannot rebind'],
    ['The classic bug', '<code>setTimeout(user.greet, 0)</code> loses the object. Pass an arrow or a bound method.', null, 'lost this', 'Ask: how was it called?']
  ], 'BINDING');

  F('js-duck-instanceof', 'If it quacks, use it', 'makeItTalk(x) { x.quack() }', ['f|box|makeItTalk|gold', 'd|cube|duck|sky', 'r|chip|robot|sage|0', 'n|disc|rock|lilac|0'], [
    ['Only the method matters', 'The function never asks what class <code>x</code> is.', ['f>d|quack()|sky'], [['d', 'Quack', 'ok']], ['duck typing']],
    ['An unrelated object works', 'The robot shares no parent but has <code>quack</code>.', ['+r', 'f>r|quack()|sage'], [['r', 'Beep', 'ok']], ['no hierarchy']],
    ['Missing method', 'The failure only appears at run time.', ['+n', 'f>n|quack()|terra'], [['n', 'TypeError', 'bad']], ['run time']],
    ['Check the ability', '<code>typeof x.quack === "function"</code>', [], [['f', 'guard', 'info']], ['feature test']],
    ['instanceof', 'It checks whether a prototype is in the object’s chain, not what the object can do.', [], [['d', 'Duck ✓', 'ok'], ['r', 'Duck ✗', 'idle']], ['chain test']],
    ['Cautions', 'Use <code>Array.isArray</code> for arrays (it works across frames). TypeScript checks shapes at compile time.', [], [], ['structural types'], 'Ask what it can do, not what it is.']
  ], 'TYPES');

  R('js-symbols-protocols', 'Plug into the language', 'Well-known symbols', ['symbol', 'enables'], [
    ['A symbol', 'A unique key that cannot clash with your property names.', ['Symbol()', 'unique']],
    ['Symbol.iterator', 'Makes an object work with <code>for…of</code> and spread.', ['iterator', 'for...of']],
    ['Symbol.asyncIterator', 'The same for <code>for await</code>.', ['asyncIter.', 'for await']],
    ['Symbol.toPrimitive', 'Controls how your object converts to a number or string.', ['toPrimit.', 'coercion']],
    ['Symbol.hasInstance', 'Customises <code>instanceof</code>.', ['hasInst.', 'instanceof']],
    ['Symbol.toStringTag', 'Changes what <code>Object.prototype.toString</code> reports.', ['toStrTag', '[object X]']],
    ['A protocol', 'No base class needed: implement the right method and the syntax works.', null, 'by convention', 'Symbols are hooks the language calls for you.']
  ], 'SYMBOLS');
})();
