/* OOPS: classes and objects, the pillars, language features */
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

  M('oop-what', 'Objects: state plus behaviour', 'account.withdraw(50)', 'hub', [
    ['disc:object', 'An object', 'It bundles data with the methods that work on that data.'],
    ['laptop:caller', 'Ask, don’t poke', 'You call <code>account.withdraw(50)</code> and the object checks its own rules. Procedural code would edit the balance from outside.', 'call'],
    ['lock:Encapsulate', 'Encapsulation', 'Hide the data and offer safe operations.', 'pillar 1'],
    ['cloud:Abstract', 'Abstraction', 'Show a simple model and hide how it works.', 'pillar 2'],
    ['box:Inherit', 'Inheritance', 'A subclass reuses and specialises a parent.', 'pillar 3'],
    ['cube:Polymorph', 'Polymorphism', 'One call; what runs depends on the real object.', 'pillar 4']
  ], 'Objects own their data and the rules about it.', 'OOP');

  F('class-object', 'One blueprint, many objects', 'class Car { drive() {…} }', ['k|box|class Car|gold', 'a|cube|car1|sky|0', 'b|cube|car2|sage|0'], [
    ['A class is a blueprint', 'It lists fields (colour, speed) and methods (drive). No car exists yet.', [], [], ['shape + abilities']],
    ['new makes an object', '<code>car1 = new Car("red")</code> creates an instance with its <b>own</b> fields.', ['+a', 'k>a|new|sky'], [['a', 'red', 'info']], ['instance 1']],
    ['A second object', 'Same class, different state.', ['+b', 'k>b|new|sage'], [['a', 'red', 'info'], ['b', 'blue', 'info']], ['instance 2']],
    ['State is separate', '<code>car1.drive()</code> changes only car1’s speed.', [], [['a', 'speed 40', 'ok'], ['b', 'speed 0', 'info']], ['own state']],
    ['Methods are shared', 'Both look up <code>drive</code> on the class (in JS, on <code>Car.prototype</code>), so the code exists once.', ['a>k|drive?|sky', 'b>k|drive?|sage'], [], ['one copy of code']],
    ['Identity', 'Two cars with equal fields are still two different objects.', [], [['a', 'id #1', 'info'], ['b', 'id #2', 'info']], ['car1 !== car2'], 'A class describes; an object is a living value made from it.']
  ], 'OBJECTS');

  F('constructor', 'A constructor builds a valid object', 'new User("a@x.com")', ['c|laptop|caller|sky', 'k|box|constructor|gold', 'o|cube|new object|sage|0'], [
    ['new is called', 'First an empty object is allocated.', ['+o', 'c>o|allocate|sky'], [['o', '{ }', 'info']], ['step 1']],
    ['The constructor runs', 'Inside it, <code>this</code> is that new object.', ['c>k|run|sky'], [['o', '{ }', 'info']], ['this is bound']],
    ['Validate first', 'Reject bad input here, so an invalid object can never exist.', [], [['k', 'email ok?', 'warn']], ['fail fast']],
    ['Set the fields', 'Assign <code>this.email</code> and any defaults.', ['k>o|assign|sage'], [['o', 'email set', 'ok']], ['initialise']],
    ['Object returned', 'The caller gets a ready object.', ['o>c|reference|sage'], [['o', 'ready', 'ok']], ['valid state']],
    ['Kinds you will hear about', 'Default, parameterised, copy (from another object), and private constructors used by factories and singletons. JS has one <code>constructor</code> per class.', [], [], ['language varies'], 'A constructor’s job is to leave the object valid.']
  ], 'CONSTRUCT');

  R('this-keyword', 'What does this point to?', 'It depends on how the function is called.', ['call', 'this is'], [
    ['Method call', 'The object before the dot.', ['a.greet()', 'a']],
    ['Plain call', 'No object in front: <code>undefined</code> in strict mode (classes and modules are strict).', ['f()', 'undefined']],
    ['With new', 'A brand new object.', ['new F()', 'new object']],
    ['Explicit', '<code>call</code>, <code>apply</code> and <code>bind</code> choose it.', ['f.call(b)', 'b']],
    ['Arrow function', 'It has no <code>this</code> of its own: it uses the surrounding one.', ['() => this', 'outer this']],
    ['super', 'Calls the parent’s version with the <b>same</b> <code>this</code>.', ['super.m()', 'same this'], 'parent code', 'In JavaScript, look at the call site to know this.']
  ], 'THIS');

  F('static-members', 'One value for the whole class', 'static count = 0', ['k|box|class User|gold', 'a|cube|u1|sky|0', 'b|cube|u2|sage|0'], [
    ['Static belongs to the class', 'It exists once, not once per object.', [], [['k', 'count 0', 'info']], ['one copy']],
    ['First object', 'The constructor runs <code>User.count++</code>.', ['+a', 'a>k|count++|sky'], [['k', 'count 1', 'ok']], ['shared']],
    ['Second object', 'Both objects see the same counter.', ['+b', 'b>k|count++|sage'], [['k', 'count 2', 'ok']], ['shared']],
    ['Static method', '<code>User.guest()</code> is called on the class: a factory or helper. It has no object state.', [], [['k', 'guest()', 'info']], ['no instance']],
    ['Good uses', 'Constants, factory methods and pure helpers.', [], [], ['fine']],
    ['The risk', 'Mutable static state is a global variable: hidden coupling, thread races, and tests that leak into each other.', [], [['k', 'global!', 'bad']], ['hard to mock'], 'Prefer instances that you can pass around.']
  ], 'STATIC');

  R('access-modifiers', 'Who can see a member?', 'C# rules; Java and JS differ a little.', ['modifier', 'class', 'subclass', 'assembly', 'others'], [
    ['public', 'Everyone.', ['public', 'yes', 'yes', 'yes', 'yes']],
    ['protected', 'The class and its subclasses. In Java it also opens to the same package.', ['protected', 'yes', 'yes', 'no', 'no']],
    ['internal', 'Anything in the same assembly (Java’s package-private is similar).', ['internal', 'yes', 'same asm', 'yes', 'no']],
    ['private', 'Only the class itself.', ['private', 'yes', 'no', 'no', 'no']],
    ['JavaScript and Python', 'JS <code>#field</code> is truly private. <code>_name</code> is only a convention, and Python’s <code>__name</code> is just mangled.', ['#field', 'yes', 'no', 'no', 'no'], 'real privacy'],
    ['Rule of thumb', 'Start private and widen only when something needs it.', null, 'least access', 'Every public member is a promise you must keep.']
  ], 'ACCESS');

  G('object-memory', 'Variables hold references', 'Objects live on the heap.', { a: [-3, -1.2], b: [-3, 1.2], x: [.2, -.4], y: [3, 1.2] }, [['a', 'x'], ['b', 'x'], ['a', 'y']], function (s) {
    s('let a = { n: 1 }', 'The object goes on the heap; <code>a</code> holds a reference to it.', { edges: [['a', 'x']], hide: ['b', 'y'], cur: 'x', txt: { x: 'n:1' }, note: ['1 object'] });
    s('let b = a', 'The <b>reference</b> is copied, not the object.', { edges: [['a', 'x'], ['b', 'x']], hide: ['y'], cur: 'b', note: ['2 refs, 1 obj'] });
    s('b.n = 9', 'Seen through <code>a</code> too.', { edges: [['a', 'x'], ['b', 'x']], hide: ['y'], cur: 'x', txt: { x: 'n:9' }, note: ['shared'] });
    s('a = { n: 2 }', '<code>a</code> now points to a new object; <code>b</code> still sees the old one.', { edges: [['a', 'y'], ['b', 'x']], cur: 'y', txt: { x: 'n:9', y: 'n:2' }, note: ['2 objects'] });
    s('b = null', 'Nothing reaches the first object any more.', { edges: [['a', 'y']], alt: 'x', txt: { x: 'n:9', y: 'n:2' }, note: ['unreachable'] });
    s('Garbage collection', 'The collector frees unreachable objects some time later.', { edges: [['a', 'y']], hide: ['x'], txt: { y: 'n:2' }, note: ['freed'] });
    s('Leaks', 'A forgotten array, cache or listener that still holds a reference keeps the object alive.', { edges: [['a', 'y']], hide: ['x'], cur: 'a', txt: { y: 'n:2' }, note: ['drop refs'], k: 'Primitives are copied by value; objects are shared by reference.' });
  }, { dir: true, text: { a: 'a', b: 'b', x: 'n:1', y: 'n:2' }, nt: 'MEMORY' });

  F('immutability', 'Change by creating', 'Money is a value object.', ['a|cube|₹10|gold', 'c|laptop|code|sky', 'b|cube|₹15|sage|0'], [
    ['Fields set once', 'The object is frozen after construction.', [], [['a', 'frozen', 'info']], ['no setters']],
    ['Ask for a change', '<code>a.plus(₹5)</code> does not edit <code>a</code>.', ['c>a|plus(5)|sky'], [], ['read only']],
    ['A new object comes back', 'The result is a second value.', ['+b', 'a>b|new|sage'], [['b', 'frozen', 'info']], ['copy + change']],
    ['The original is untouched', 'Anyone still holding ₹10 is not surprised.', [], [['a', 'still ₹10', 'ok'], ['b', '₹15', 'ok']], ['no side effects']],
    ['Why it helps', 'Safe to share across threads, safe as a map key, easy to cache.', [], [], ['thread safe']],
    ['Value equality', 'Two ₹15 values are equal, even though they are different objects.', [], [], ['by value'], 'Make small values immutable by default.']
  ], 'IMMUTABLE');

  F('abstraction', 'Depend on what, not how', 'PaymentGateway.pay(amount)', ['c|laptop|checkout|sky', 'i|box|Gateway|gold', 'a|server|Stripe|sage', 'b|server|Razorpay|lilac|0'], [
    ['A small promise', 'The interface says only <code>pay(amount)</code>.', [], [['i', 'pay()', 'info']], ['what']],
    ['The caller uses the promise', 'Checkout knows nothing about HTTP calls or keys.', ['c>i|pay(499)|sky'], [], ['hidden how']],
    ['One implementation', 'The details stay behind the interface.', ['i>a|charge|sage'], [['a', 'works', 'ok']], ['details']],
    ['Swap the provider', 'Plug in another class that honours the same promise.', ['+b', '-a', 'c>i|pay(499)|sky', 'i>b|charge|lilac'], [['b', 'works', 'ok']], ['replaceable']],
    ['The caller did not change', 'Only the wiring did.', [], [['c', 'same code', 'ok']], ['stable']],
    ['In code', 'Interfaces, abstract classes and well-named public methods are how you express it.', [], [], ['car pedals'], 'Hide what changes behind what stays.']
  ], 'ABSTRACT');

  R('abstract-interface', 'Abstract class or interface?', 'C#/Java style.', ['question', 'abstract', 'interface'], [
    ['Can it be instantiated?', 'Neither can.', ['new it?', 'no', 'no']],
    ['State', 'An abstract class can hold fields.', ['fields', 'yes', 'no']],
    ['Constructor', 'Only the class has one.', ['ctor', 'yes', 'no']],
    ['Shared code', 'Classes hold implementations; modern Java and C# allow default methods in interfaces too.', ['code', 'yes', 'default']],
    ['How many?', 'One parent class, many interfaces.', ['per class', 'one', 'many']],
    ['When', 'A family sharing state and steps: abstract class. A capability that unrelated types can have: interface.', ['use for', 'family', 'ability'], 'default: interface', 'Start with an interface; add an abstract base when duplication appears.']
  ], 'COMPARE');

  F('method-overriding', 'The object picks the method', 'Shape s = new Circle(); s.area();', ['c|laptop|s.area()|sky', 'v|chip|vtable|gold', 'p|box|Shape.area|lilac', 'q|box|Circle.area|sage'], [
    ['The variable’s type', 'At compile time all we know is that <code>s</code> is a Shape.', [], [], ['static type']],
    ['The object’s type', 'At run time the object is a Circle.', ['c>v|look up|sky'], [['v', 'Circle', 'info']], ['dynamic type']],
    ['The table of methods', 'Each class has a table pointing at its methods (a vtable).', [], [['v', 'area →', 'info']], ['one per class']],
    ['Override wins', 'Circle replaced <code>area</code>, so its version runs.', ['v>q|call|sage'], [['q', 'runs', 'ok'], ['p', 'replaced', 'idle']], ['late binding']],
    ['Overloading is different', 'Same name, different parameters: chosen at <b>compile</b> time from the argument types.', [], [], ['not the same']],
    ['Language rules', 'C++ needs <code>virtual</code>; C# needs <code>virtual</code> and <code>override</code>; Java and JS methods are virtual by default.', [], [], ['know yours'], 'Override: run time. Overload: compile time.']
  ], 'DISPATCH');

  R('final-sealed', 'Ways to lock something', 'final, sealed, readonly, const', ['keyword', 'locks'], [
    ['final variable (Java)', 'It cannot be reassigned. The object it points to can still change.', ['final x', 'reassign']],
    ['final method', 'Subclasses cannot override it.', ['final m()', 'override']],
    ['final or sealed class', 'Nothing can extend it: invariants stay intact.', ['sealed C', 'extend']],
    ['readonly (C#)', 'Set only at declaration or in the constructor.', ['readonly', 'later set']],
    ['const', 'C#: a compile-time constant. JS: the binding only, so object contents can still change.', ['const', 'rebinding']],
    ['Java sealed classes', 'Java 17 can list exactly which classes may extend a type.', ['permits', 'who extends'], 'closed set', 'Lock what must never change; freeze objects if contents must not.']
  ], 'LOCKS');

  F('getters-setters', 'A property that runs code', 'person.age = -1', ['c|laptop|caller|sky', 'p|box|Person|gold', 'd|db|#age|sage'], [
    ['State stays private', 'Outside code cannot reach the field.', [], [['d', '#age 30', 'info']], ['private']],
    ['Read through a getter', 'It looks like a property but runs a method.', ['c>p|get age|sky', 'd>p|30|sage', 'p>c|30|gold'], [], ['computed on read']],
    ['Write through a setter', 'The setter validates before storing.', ['c>p|age = -1|terra'], [['p', 'check', 'warn']], ['validate']],
    ['Rejected', 'The invariant holds: age is still 30.', ['p>c|error|terra'], [['d', '#age 30', 'ok']], ['protected']],
    ['Change the insides later', 'You can switch to storing a birth date without touching callers.', [], [['d', '#born', 'info']], ['same API']],
    ['Do not add them everywhere', 'Getters and setters for every field expose the data again. Prefer methods with intent: <code>account.withdraw(x)</code>, not <code>setBalance</code>.', [], [], ['intent'], 'Add accessors when they protect or compute something.']
  ], 'ACCESSOR');

  M('nested-inner', 'Classes inside classes', 'Show a tight relationship.', 'hub', [
    ['box:Outer', 'An outer class', 'A helper type that only makes sense here can live inside it.'],
    ['cube:Static', 'Static nested', 'No link to an outer object: a normal class with a scoped name, such as a Builder or a Node.', 'no ref'],
    ['chip:Inner', 'Inner (Java)', 'Holds a hidden reference to its outer instance, which can keep that object alive.', 'has ref'],
    ['disc:Local', 'Local class', 'Declared inside a method and visible only there.', 'scoped'],
    ['lock:Anonymous', 'Anonymous class', 'A one-off implementation created inline; a lambda often replaces it.', 'inline'],
    ['cloud:JS', 'In JavaScript', 'Class expressions and closures give the same effect.', 'closures']
  ], 'Prefer static nested unless you really need the outer object.', 'NESTED');

  R('generics', 'One class, many element types', 'Box<T>', ['code', 'T is'], [
    ['Declare a parameter', '<code>class Box&lt;T&gt; { T item; }</code>', ['Box<T>', 'unknown']],
    ['Use with int', 'The compiler checks every use.', ['Box<int>', 'int']],
    ['Use with string', 'Same code, different type.', ['Box<string>', 'string']],
    ['Wrong type', 'Putting a string into <code>Box&lt;int&gt;</code> fails at compile time, with no casts needed.', ['add("x")', 'error']],
    ['Constraints', '<code>where T : IComparable&lt;T&gt;</code> lets you call CompareTo on a T.', ['Max<T>', 'bounded']],
    ['Under the hood', 'Java erases T at run time, C# keeps it, C++ templates generate a copy per type.', null, 'differs', 'Generics give type safety without duplicated code.']
  ], 'GENERICS');

  G('enums', 'A closed set of values', 'enum Status', { n: [-3, -.3], p: [-.6, -.3], s: [1.8, -.3], d: [3.6, -.3], c: [.6, 1.8] }, [['n', 'p'], ['p', 's'], ['s', 'd'], ['n', 'c'], ['p', 'c']], function (q) {
    var all = [['n', 'p'], ['p', 's'], ['s', 'd'], ['n', 'c'], ['p', 'c']];
    q('Only these exist', 'NEW, PAID, SHIPPED, DONE, CANCELLED. A typo cannot create a new value.', { edges: [], note: ['5 values'] });
    q('Better than strings', 'The compiler checks them and switch statements can be checked for coverage.', { edges: [], cur: ['n', 'p', 's', 'd', 'c'], note: ['type safe'] });
    q('Allowed moves', 'Put the rules next to the values.', { edges: all, cur: 'n', note: ['state machine'] });
    q('Pay', 'NEW → PAID.', { edges: all, tree: [['n', 'p']], cur: 'p', vis: ['n'], note: ['ok'] });
    q('Ship', 'PAID → SHIPPED.', { edges: all, tree: [['n', 'p'], ['p', 's']], cur: 's', vis: ['n', 'p'], note: ['ok'] });
    q('Illegal', 'SHIPPED → CANCELLED is not listed, so reject it.', { edges: all, cur: 's', alt: 'c', note: ['refused'] });
    q('Enums with behaviour', 'Java and C# enums can carry data and methods (C# via extension methods). In JS use a frozen object.', { edges: all, vis: ['n', 'p', 's', 'd'], note: ['Object.freeze'], k: 'Use an enum when the set of values is closed.' });
  }, { dir: true, text: { n: 'NEW', p: 'PAID', s: 'SHIP', d: 'DONE', c: 'CANC' }, nt: 'ENUM', nw: 1.2 });

  R('method-chaining', 'Each call returns the object', 'query.select("a").from("t").limit(5)', ['call', 'returns'], [
    ['new Query()', 'An empty query object.', ['new', 'q']],
    ['.select("a")', 'It stores the column and returns <code>this</code>.', ['select', 'q']],
    ['.from("t")', 'Same object again.', ['from', 'q']],
    ['.limit(5)', 'Still q, with three settings.', ['limit', 'q']],
    ['.build()', 'The last call returns the result instead of q.', ['build', 'SQL']],
    ['Keep it predictable', 'Either mutate and return <code>this</code>, or return a new object each time; do not mix.', null, 'fluent', 'Chaining reads like a sentence; it is the heart of builders.']
  ], 'FLUENT');
})();
