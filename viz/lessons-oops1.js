/* OOPS lessons (flow kit) */
(function () {
  var V = window.ARCVIZ; if (!V || !V.flow) return;
  var O = function (t, d) { V.flow('oops', t, d); };

  O('inheritance', { title: 'Inheritance and method lookup', sub: 'Subclass reuses and specialises the parent.', noteTitle: 'IS-A',
    actors: [['an', 'box', 'Animal: eat()', 'gold'], ['dg', 'box', 'Dog extends Animal: bark()', 'sky'], ['ob', 'cube', 'rex = new Dog()', 'terra']],
    steps: [
      { t: 'Parent defines shared behaviour', x: 'Animal holds what every animal does (eat, sleep) so it is written once.', b: [['an', 'eat()', 'info']], n: ['reuse'] },
      { t: 'Child extends and adds', x: '<code>class Dog extends Animal</code> gets eat() for free and adds <code>bark()</code>. The relationship is <b>IS-A</b>: a Dog is an Animal.', m: [['dg', 'an', 'extends', 'sky']], n: ['IS-A relationship'] },
      { t: 'Method lookup', x: '<code>rex.eat()</code>: not in Dog, found in Animal. <code>rex.bark()</code>: found in Dog. Overriding eat() in Dog makes the child version win.', m: [['ob', 'dg', 'bark()?', 'terra'], ['dg', 'an', 'eat()? go up', 'sky']], n: ['search child, then parent'] },
      { t: 'Use with care', x: 'Deep hierarchies are fragile: changing the parent breaks children (<b>fragile base class</b>) and subclasses can violate expectations (see LSP). Prefer <b>composition over inheritance</b> unless the IS-A relationship is real and stable.', n: ['favour composition'], k: 'Inherit for substitutability, not just to reuse code.' }
    ] });

  O('polymorphism', { title: 'Polymorphism: one call, many behaviours', sub: 'The actual object decides which method runs.', noteTitle: 'DISPATCH',
    actors: [['c', 'laptop', 'shape.area()', 'sky'], ['ci', 'cube', 'Circle', 'terra'], ['re', 'cube', 'Rect', 'gold'], ['tr', 'cube', 'Triangle', 'sage']],
    steps: [
      { t: 'Code depends on the abstraction', x: 'A loop over <code>List&lt;Shape&gt;</code> calls <code>shape.area()</code> without knowing concrete types.', n: ['program to an interface'] },
      { t: 'Circle runs its version', x: 'At run time the call is dispatched to the object\'s own method (via vtable or prototype lookup): π·r².', m: [['c', 'ci', 'area()', 'sky']], b: [['ci', 'πr²', 'ok']], n: ['dynamic dispatch'] },
      { t: 'Rect and Triangle run theirs', x: 'Same call, different results, with no <code>if (type == …)</code> chains.', m: [['c', 're', 'area()', 'sky'], ['c', 'tr', 'area()', 'sky']], b: [['re', 'w×h', 'ok'], ['tr', '½bh', 'ok']], n: ['same message, different method'] },
      { t: 'Why it matters', x: 'Adding Hexagon needs <b>no change</b> to the calling code (open/closed principle). Compile-time polymorphism (overloading, generics) is decided before running; run-time polymorphism (overriding) at call time.', n: ['open for extension'], k: 'Replace type checks with polymorphic calls.' }
    ] });

  O('encapsulation', { title: 'Encapsulation protects invariants', sub: 'Hide state, expose behaviour.', noteTitle: 'GUARD',
    actors: [['c', 'laptop', 'client code', 'sky'], ['api', 'lock', 'public methods', 'gold'], ['st', 'db', 'private balance', 'terra']],
    steps: [
      { t: 'Public fields allow anything', x: 'If <code>balance</code> is public, any code can set it to −1000 or skip audit logging. Rules are scattered and unenforceable.', m: [['c', 'st', 'balance = -1000', 'sky']], b: [['st', 'invalid state', 'bad']], n: ['no control'] },
      { t: 'Make the state private', x: 'Mark it private and expose operations: <code>deposit(amount)</code>, <code>withdraw(amount)</code>.', b: [['st', 'private', 'ok']], n: ['access modifiers'] },
      { t: 'Methods enforce the rules', x: 'withdraw checks <code>amount &gt; 0</code> and sufficient funds, then updates the balance and logs. The object can never be in an invalid state.', m: [['c', 'api', 'withdraw(50)', 'sky'], ['api', 'st', 'validated update', 'gold']], b: [['st', 'always valid', 'ok']], n: ['invariants in one place'] },
      { t: 'Freedom to change internals', x: 'Because callers use only the public API you can change storage or calculation later without breaking them. Avoid getters/setters that just mirror fields; expose <b>behaviour</b> ("tell, don\'t ask").', n: ['tell, don\'t ask'], k: 'Hide how, expose what.' }
    ] });

  O('srp', { title: 'Single Responsibility Principle', sub: 'A class should have one reason to change.', noteTitle: 'SRP',
    actors: [['g', 'box', 'Invoice (does everything)', 'terra'], ['c', 'box', 'Invoice: calculate', 'sky'], ['p', 'box', 'InvoicePrinter', 'gold'], ['r', 'box', 'InvoiceRepository', 'sage']],
    steps: [
      { t: 'God class: three reasons to change', x: 'Invoice calculates totals, formats PDFs and saves to the database. A tax rule, a layout tweak and a DB migration all edit the same class.', b: [['g', 'calc + print + save', 'bad']], n: ['tangled responsibilities'] },
      { t: 'Split by reason to change', x: 'Move calculation to the Invoice domain class, rendering to <b>InvoicePrinter</b>, persistence to <b>InvoiceRepository</b>.', m: [['g', 'c', 'domain', 'sky'], ['g', 'p', 'presentation', 'gold'], ['g', 'r', 'persistence', 'sage']], n: ['one reason each'] },
      { t: 'Benefits', x: 'Changes stay local, each class is easy to unit test (fake the repository), and teams can work in parallel. The printer can switch to HTML without touching tax logic.', b: [['p', 'swap freely', 'ok']], n: ['smaller blast radius'] },
      { t: 'Do not over-split', x: 'Responsibility means a reason to change (an actor/stakeholder), not "one method". Splitting into dozens of tiny classes adds indirection without benefit. Split when the parts change for different reasons.', n: ['cohesion over fragmentation'], k: 'Group what changes together; separate what changes apart.' }
    ] });

  O('pat-observer', { title: 'Observer pattern', sub: 'Subjects notify subscribers without knowing them.', noteTitle: 'NOTIFY',
    actors: [['s', 'box', 'Subject (stock price)', 'gold'], ['o1', 'laptop', 'ChartView', 'sky'], ['o2', 'laptop', 'AlertService', 'terra'], ['o3', 'laptop', 'Logger', 'sage']],
    steps: [
      { t: 'Observers subscribe', x: 'Each observer registers via <code>subscribe(observer)</code>. The subject only knows the <b>interface</b> (<code>update()</code>).', m: [['o1', 's', 'subscribe', 'sky'], ['o2', 's', 'subscribe', 'terra'], ['o3', 's', 'subscribe', 'sage']], n: ['loose coupling'] },
      { t: 'State changes', x: 'The price changes from 100 to 105.', b: [['s', 'price = 105', 'info']], n: ['setPrice(105)'] },
      { t: 'Subject notifies all', x: 'It loops through its list calling <code>update(105)</code>. Each observer reacts in its own way.', m: [['s', 'o1', 'update(105)', 'gold'], ['s', 'o2', 'update(105)', 'gold'], ['s', 'o3', 'update(105)', 'gold']], n: ['one-to-many'] },
      { t: 'Pitfalls', x: 'Forgotten <code>unsubscribe</code> leaks memory, notification order is unspecified, a slow or throwing observer can block others, and cascades of updates are hard to debug. Same idea as events, pub/sub and reactive streams.', n: ['unsubscribe', 'isolate failures'], k: 'Observer decouples "something happened" from "who cares".' }
    ] });

  O('pat-strategy', { title: 'Strategy pattern', sub: 'Swap algorithms behind one interface.', noteTitle: 'SWAP',
    actors: [['ctx', 'box', 'Checkout (context)', 'gold'], ['i', 'chip', 'PricingStrategy', 'sky'], ['a', 'cube', 'Regular', 'terra'], ['b', 'cube', 'Seasonal sale', 'sage']],
    steps: [
      { t: 'The problem: if/else growth', x: 'Pricing rules inside Checkout (<code>if (type == "VIP") … else if …</code>) grow with every new rule and must be edited each time.', b: [['ctx', 'conditional sprawl', 'bad']], n: ['violates open/closed'] },
      { t: 'Extract an interface', x: 'Define <code>PricingStrategy.price(cart)</code>; each rule becomes its own class implementing it.', m: [['a', 'i', 'implements', 'terra'], ['b', 'i', 'implements', 'sage']], n: ['one class per algorithm'] },
      { t: 'Inject the strategy', x: 'Checkout holds a PricingStrategy and just calls <code>strategy.price(cart)</code>. The caller (or DI container) chooses which one at construction or run time.', m: [['ctx', 'i', 'price(cart)', 'gold'], ['i', 'b', 'chosen at runtime', 'sky']], n: ['composition over inheritance'] },
      { t: 'Use and compare', x: 'Adding a new rule means adding a class. In languages with first-class functions a strategy can just be a function. Related: <b>State</b> (object changes its own strategy) and <b>Template Method</b> (inheritance-based variation).', n: ['often just a lambda'], k: 'Encapsulate what varies and inject it.' }
    ] });

  O('dependency-injection', { title: 'Dependency injection', sub: 'Receive collaborators instead of creating them.', noteTitle: 'WIRING',
    actors: [['sv', 'box', 'OrderService', 'gold'], ['re', 'chip', 'IOrderRepo (interface)', 'sky'], ['sql', 'db', 'SqlOrderRepo', 'terra'], ['fk', 'cube', 'FakeRepo (test)', 'sage']],
    steps: [
      { t: 'Hard-wired dependency', x: '<code>this.repo = new SqlOrderRepo()</code> inside OrderService ties it to SQL: you cannot unit test without a database or swap implementations.', m: [['sv', 'sql', 'new SqlOrderRepo()', 'gold']], b: [['sv', 'tight coupling', 'bad']], n: ['hard to test'] },
      { t: 'Depend on an abstraction', x: 'OrderService declares the dependency by <b>interface</b> in its constructor: <code>OrderService(IOrderRepo repo)</code>.', m: [['sv', 're', 'uses', 'gold']], n: ['constructor injection'] },
      { t: 'The composition root wires it', x: 'In production the container/main supplies <b>SqlOrderRepo</b>; in tests you pass a <b>FakeRepo</b>. The service never changes.', m: [['sql', 're', 'implements', 'terra'], ['fk', 're', 'implements', 'sage']], b: [['sv', 'testable', 'ok']], n: ['wire at the edge'] },
      { t: 'Lifetimes and pitfalls', x: 'DI containers manage lifetimes (singleton, scoped, transient); injecting a short-lived service into a singleton is a bug. Avoid service-locator style lookups and constructors with many parameters (a sign of too many responsibilities).', n: ['mind lifetimes', 'too many params = SRP smell'], k: 'Dependency inversion in practice: depend on abstractions, inject concretions.' }
    ] });
})();
