/* OOPS: low-level design exercises and senior-level topics */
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

  M('lld-approach', 'An order of work for LLD', 'Clarify first, code last.', 'cycle', [
    ['disc:Clarify', 'Clarify requirements', 'Users, features, scale and what is out of scope.'],
    ['box:Entities', 'List entities and actions', 'Nouns become classes, verbs become methods.', 'nouns'],
    ['chip:Relations', 'Define relationships', 'Is-a or has-a, and who owns what.', 'links'],
    ['lock:Principles', 'Apply principles', 'One responsibility, small interfaces, depend on abstractions.', 'SOLID'],
    ['cube:Patterns', 'Pick patterns only where they fit', 'Strategy for pricing, State for lifecycles, Observer for notifications.', 'if needed'],
    ['server:Code', 'Code the core flow', 'Sketch classes and the sequence, then write the main path.', 'build'],
    ['cloud:Extend', 'Discuss change and failure', 'Extensions, concurrency and edge cases, then loop back with the answers.', 'review']
  ], 'Say your assumptions aloud before you design.', 'LLD ROUND');

  R('uml-basics', 'Reading a class diagram', 'Box: name, attributes, methods', ['relation', 'line', 'head'], [
    ['The class box', 'Three parts. <code>+</code> public, <code>-</code> private, <code>#</code> protected.', null, '3 sections'],
    ['Association', 'Objects know each other.', ['associate', 'solid', 'arrow']],
    ['Aggregation', 'Has-a; the part can live alone. Hollow diamond at the owner.', ['aggregate', 'solid', '◇']],
    ['Composition', 'Owns the part. Filled diamond at the owner.', ['compose', 'solid', '◆']],
    ['Dependency', 'Uses it briefly.', ['depend', 'dashed', 'arrow']],
    ['Inheritance', 'Hollow triangle pointing at the parent.', ['extends', 'solid', '△']],
    ['Realization', 'A class implements an interface.', ['implements', 'dashed', '△']],
    ['Multiplicity and sequences', '<code>1</code>, <code>0..1</code>, <code>0..*</code> at line ends. A sequence diagram shows messages in time order.', null, '1 … *', 'Draw only what supports the discussion.']
  ], 'UML');

  G('lld-parking', 'Parking lot: the entities', 'From nouns to classes', { l: [0, -1.9], f: [-2.2, -.5], s: [-3.2, 1.2], a: [.2, -.2], p: [2.6, -.5], t: [0, 1.4], v: [2.6, 1.6] }, [['l', 'f'], ['f', 's'], ['l', 'a'], ['l', 'p'], ['t', 's'], ['t', 'v']], function (q) {
    var lot = [['l', 'f'], ['f', 's']], strat = lot.concat([['l', 'a'], ['l', 'p']]), all = strat.concat([['t', 's'], ['t', 'v']]);
    q('The lot', 'ParkingLot coordinates the flow.', { edges: [], hide: ['f', 's', 'a', 'p', 't', 'v'], cur: 'l', note: ['orchestrator'] });
    q('Floors and slots', 'A lot has floors; a floor has slots of type bike, car or truck.', { edges: lot, hide: ['a', 'p', 't', 'v'], cur: ['f', 's'], note: ['composition'] });
    q('Rules that change', 'Slot allocation and pricing are strategies behind interfaces.', { edges: strat, hide: ['t', 'v'], cur: ['a', 'p'], note: ['swappable'] });
    q('Vehicle and ticket', 'Entry creates a Ticket that links a vehicle to a slot.', { edges: all, cur: ['t', 'v'], note: ['record'] });
    q('Entry flow', 'Gate → allocator finds a slot → issue ticket.', { edges: all, tree: [['l', 'a'], ['l', 'f'], ['f', 's'], ['t', 's']], cur: 't', vis: ['l', 'a', 's'], note: ['enter'] });
    q('Exit flow', 'Look up the ticket, price by duration and type, take payment, free the slot.', { edges: all, tree: [['l', 'p']], cur: 'p', vis: ['t', 's'], note: ['leave'] });
    q('Follow-ups', 'Two gates must not get the same slot: lock the allocation. EV slots are a new type plus a rule.', { edges: all, cur: ['a', 's'], note: ['concurrency'], k: 'Put what varies behind an interface.' });
  }, { dir: true, text: { l: 'Lot', f: 'Floor', s: 'Slot', a: 'Alloc', p: 'Price', t: 'Ticket', v: 'Car' }, nt: 'MODEL', nw: 1.2 });

  G('lld-library', 'Library: title or copy?', 'Many copies share one title.', { l: [-3, -1.6], b: [-.4, -1.6], c: [2.4, -1.6], m: [-3, 1.2], n: [-.2, .3], f: [2.6, 1.4], r: [-.6, 1.9] }, [['l', 'b'], ['b', 'c'], ['m', 'n'], ['n', 'c'], ['n', 'f'], ['r', 'b'], ['m', 'r']], function (q) {
    var cat = [['l', 'b'], ['b', 'c']], loan = cat.concat([['m', 'n'], ['n', 'c']]), fine = loan.concat([['n', 'f']]), all = fine.concat([['r', 'b'], ['m', 'r']]);
    q('Catalog', 'The Library holds Books: title and ISBN.', { edges: [['l', 'b']], hide: ['c', 'm', 'n', 'f', 'r'], cur: 'b', note: ['metadata'] });
    q('Copies', 'Each physical copy has its own barcode and status.', { edges: cat, hide: ['m', 'n', 'f', 'r'], cur: 'c', note: ['1 book, n copies'] });
    q('A loan', 'It links a member to one <b>copy</b>, with a due date.', { edges: loan, hide: ['f', 'r'], cur: 'n', vis: ['m', 'c'], note: ['borrow'] });
    q('Rules', 'A borrow limit, and a fine policy for late returns.', { edges: fine, hide: ['r'], cur: 'f', vis: ['n'], note: ['strategy'] });
    q('Reservation', 'It is on the <b>book</b>, not a copy: the next free copy goes to the first in the queue.', { edges: all, cur: 'r', vis: ['b', 'm'], note: ['queue'] });
    q('Notify', 'When a copy returns, tell the next member (Observer).', { edges: all, tree: [['r', 'b'], ['m', 'r']], cur: 'm', note: ['event'], k: 'Separate what a thing is from each physical instance.' });
  }, { dir: true, text: { l: 'Lib', b: 'Book', c: 'Copy', m: 'Member', n: 'Loan', f: 'Fine', r: 'Hold' }, nt: 'MODEL', nw: 1.2 });

  G('lld-atm', 'ATM as a state machine', 'Each state allows different actions.', { i: [-3, -1], c: [-1, -1], p: [1.1, -1], t: [3.1, -1], o: [0, 1.6] }, [['i', 'c'], ['c', 'p'], ['p', 't'], ['t', 'i'], ['c', 'i'], ['i', 'o']], function (s) {
    var all = [['i', 'c'], ['c', 'p'], ['p', 't'], ['t', 'i'], ['c', 'i'], ['i', 'o']];
    s('Idle', 'Only “insert card” is allowed.', { edges: all, cur: 'i', note: ['waiting'] });
    s('Card inserted', 'The ATM asks for the PIN.', { edges: all, tree: [['i', 'c']], cur: 'c', vis: ['i'], note: ['read card'] });
    s('PIN verified', 'The Bank interface checks it; three failures keep the card.', { edges: all, tree: [['c', 'p']], cur: 'p', vis: ['i', 'c'], note: ['authenticated'] });
    s('Transaction', 'Withdraw, deposit or balance. Debit and dispense must both happen or neither.', { edges: all, tree: [['p', 't']], cur: 't', vis: ['i', 'c', 'p'], note: ['atomic'] });
    s('Dispense ₹3,800', 'A chain of handlers: 2000 ×1, 500 ×3, 200 ×1, 100 ×1.', { edges: all, cur: 't', note: ['2000+1500', '+200+100'] });
    s('Back to Idle', 'The card is returned.', { edges: all, tree: [['t', 'i']], cur: 'i', vis: ['c', 'p', 't'], note: ['done'] });
    s('Out of service', 'Empty cassette or hardware fault: refuse new cards.', { edges: all, tree: [['i', 'o']], cur: 'o', note: ['fail safe'], k: 'State for the lifecycle, Chain for the notes.' });
  }, { dir: true, text: { i: 'Idle', c: 'Card', p: 'PIN', t: 'Txn', o: 'Down' }, nt: 'STATES', nw: 1.2 });

  R('lld-elevator', 'Serving stops with SCAN', 'At floor 3 going up; calls for 5, 8, 2, 1', ['event', 'floor', 'dir', 'pending'], [
    ['Start', 'Requests above and below are waiting.', ['start', '3', 'up', '5,8,2,1']],
    ['Keep going up', 'Serve the next stop in this direction.', ['stop', '5', 'up', '8,2,1']],
    ['The highest stop', 'Still the same direction.', ['stop', '8', 'up', '2,1']],
    ['Reverse', 'Nothing more above, so turn around (LOOK).', ['turn', '8', 'down', '2,1']],
    ['Going down', 'Serve on the way.', ['stop', '2', 'down', '1']],
    ['Last stop', 'Then idle.', ['stop', '1', 'down', '-']],
    ['Which lift?', 'A dispatcher strategy picks the nearest lift that is idle or already heading that way.', null, 'strategy', 'Finish one direction before reversing, so no request starves.']
  ], 'SWEEP');

  H.tbl(O, 'lld-tictactoe-chess', 'Win check without scanning', 'Keep counters per row, column and diagonal.', 3, 3, function (t) {
    t.step('An empty board', 'Instead of scanning after each move, count marks per line per player.', { note: ['O(1) check'] });
    t.set(0, 0, 'X'); t.step('X at (0,0)', 'X: row0 = 1, col0 = 1, diagonal = 1.', { cur: [[0, 0]], note: ['row0 X: 1'] });
    t.set(1, 0, 'O'); t.step('O at (1,0)', 'O: row1 = 1, col0 = 1.', { cur: [[1, 0]], note: ['row1 O: 1'] });
    t.set(0, 1, 'X'); t.step('X at (0,1)', 'X: row0 = 2.', { cur: [[0, 1]], note: ['row0 X: 2'] });
    t.set(1, 1, 'O'); t.step('O at (1,1)', 'O: row1 = 2.', { cur: [[1, 1]], note: ['row1 O: 2'] });
    t.set(0, 2, 'X'); t.step('X at (0,2) wins', 'row0 reaches 3, the board size: only the lines through this move are checked.', { cur: [[0, 2]], used: [[0, 0], [0, 1]], note: ['row0 X: 3'] });
    t.step('For chess', 'Let each Piece decide its moves (<code>rook.canMove</code>) instead of one giant switch, and keep a Move history for undo.', { used: [[0, 0], [0, 1], [0, 2]], note: ['polymorphism'], k: 'Board, Game, Player, Piece, Move: each with one job.' });
  }, { nt: 'BOARD', legend: [['last move', 'terra'], ['winning line', 'gold'], ['played', 'sage']] });

  M('lld-vending-splitwise', 'Three classic designs', 'Know the one idea behind each.', 'hub', [
    ['disc:3 classics', 'One main idea each', 'Find what varies, then choose the pattern.'],
    ['box:Vending', 'Vending machine', 'A State per situation: idle, has money, dispensing, out of stock.', 'State'],
    ['chip:Stock', 'Inventory and coins', 'Separate classes for stock and cash handling.', 'split jobs'],
    ['db:Splitwise', 'Splitwise', 'A balance per user; each split (equal, exact, percent) is a Strategy.', 'Strategy'],
    ['cube:Settle', 'Simplify debts', 'Match the biggest creditor with the biggest debtor, using heaps.', 'greedy'],
    ['lock:Seats', 'BookMyShow', 'Hold seats with an expiring lock, then confirm after payment.', 'locking'],
    ['server:Payment', 'Payment and expiry', 'A failed or late payment releases the seats.', 'timeout']
  ], 'State for lifecycles, Strategy for rules, locks for scarce items.', 'DESIGNS');

  F('lldc-parking', 'Park and leave, step by step', 'lot.park("KA01", "car")', ['g|laptop|gate|sky', 'l|box|ParkingLot|gold', 'a|chip|FirstFree|sage', 'p|chip|Hourly|lilac'], [
    ['Build the lot', 'Slots 1 and 2 for cars, 3 for bikes. Allocator and pricing are passed in.', [], [['l', '3 slots', 'info']], ['injected']],
    ['Park a car', 'The lot delegates the choice.', ['g>l|park KA01|sky', 'l>a|pick(car)|gold'], [], ['strategy']],
    ['Slot 1 is free', 'Mark it busy and create a frozen ticket.', ['a>l|slot 1|sage', 'l>g|ticket 1|sky'], [['l', '1 busy', 'warn']], ['ticket 1']],
    ['Leave after 90 min', 'The ticket is found by id.', ['g>l|unpark 1|sky'], [], ['lookup']],
    ['Price it', 'Hours are rounded up: 2 × ₹20.', ['l>p|90 min|gold', 'p>l|₹40|lilac'], [['p', 'ceil(1.5)=2', 'info']], ['fee 40']],
    ['Free the slot', 'Delete the ticket and return the fee.', ['l>g|fee 40|sage'], [['l', '1 free', 'ok']], ['done']],
    ['No truck slot', '<code>park("A", "truck")</code> throws a clear error.', ['g>l|truck?|terra', 'l>g|error|terra'], [['a', 'none', 'bad']], ['fail fast'], 'New pricing or allocation needs no change in ParkingLot.']
  ], 'PARKING');

  G('lldc-vending', 'Vending machine as states', 'A1 Chips ₹20 (1 left)', { i: [-2.4, 0], h: [2.4, 0] }, [['i', 'h'], ['h', 'i']], function (s) {
    var all = [['i', 'h'], ['h', 'i']];
    s('Idle: select A1', 'Refused: insert money first.', { edges: all, cur: 'i', bd: { i: '₹0' }, note: ['qty 1'] });
    s('insert(10)', 'Idle adds the money and switches to HasMoney.', { edges: all, tree: [['i', 'h']], cur: 'h', bd: { h: '₹10' }, note: ['balance 10'] });
    s('select A1', 'Not enough: need 10 more. The state stays.', { edges: all, cur: 'h', bd: { h: '₹10' }, note: ['need 10'] });
    s('insert(15)', 'Balance 25.', { edges: all, cur: 'h', bd: { h: '₹25' }, note: ['balance 25'] });
    s('select A1', 'Dispense Chips, give ₹5 change, go back to Idle.', { edges: all, tree: [['h', 'i']], cur: 'i', bd: { i: '₹0' }, note: ['change 5', 'qty 0'] });
    s('Money again', '<code>insert(50)</code> → HasMoney.', { edges: all, tree: [['i', 'h']], cur: 'h', bd: { h: '₹50' }, note: ['balance 50'] });
    s('select A1', 'Sold out: the money stays until cancel refunds it.', { edges: all, cur: 'h', bd: { h: '₹50' }, note: ['sold out'], k: 'Each state handles the same calls its own way: no big switch.' });
  }, { dir: true, text: { i: 'Idle', h: 'Money' }, nt: 'MACHINE', nw: 1.3 });

  G('lldc-lru', 'LRU cache, capacity 2', 'Hash map + doubly linked list', { h: [-3.3, 0], a: [-1.1, 0], b: [1.1, 0], t: [3.3, 0] }, [['h', 'a'], ['a', 'b'], ['b', 't'], ['h', 't']], function (s) {
    var one = [['h', 'a'], ['a', 'b']], full = [['h', 'a'], ['a', 'b'], ['b', 't']];
    s('Empty', 'Sentinel head and tail avoid null checks.', { edges: [['h', 't']], hide: ['a', 'b'], note: ['map { }'] });
    s('put(1, "a")', 'New node goes to the front, after head.', { edges: [['h', 'a'], ['a', 't']], hide: ['b'], cur: 'a', txt: { a: '1' }, note: ['map {1}'] });
    s('put(2, "b")', 'Now 2 is the most recent.', { edges: full, cur: 'a', txt: { a: '2', b: '1' }, note: ['map {1,2}'] });
    s('get(1) → "a"', 'Unlink node 1 and move it to the front.', { edges: full, cur: 'a', txt: { a: '1', b: '2' }, note: ['1 is recent'] });
    s('put(3, "c"): full', 'Evict the node before tail: key 2.', { edges: full, cur: 'b', alt: 'b', txt: { a: '1', b: '2' }, note: ['evict 2'] });
    s('3 goes in front', 'Delete 2 from the map too.', { edges: full, cur: 'a', txt: { a: '3', b: '1' }, note: ['map {1,3}'] });
    s('Results', 'get(2) = −1, get(1) = "a", get(3) = "c". Every operation is O(1).', { edges: full, vis: ['a', 'b'], txt: { a: '3', b: '1' }, note: ['LFU: freq lists'], k: 'The map finds the node; the list keeps the order.' });
  }, { text: { h: 'head', a: '1', b: '2', t: 'tail' }, nt: 'LRU', nw: 1.2 });

  R('lldc-ratelimiter', 'Token bucket: 2 tokens, 1 per second', 'An injected clock makes it testable.', ['time', 'tokens', 'result'], [
    ['Full bucket', 'A new key starts with 2 tokens.', ['t = 0', '2', '-']],
    ['Request 1', 'Take one.', ['req 1', '1', 'allow']],
    ['Request 2', 'Take the last one.', ['req 2', '0', 'allow']],
    ['Request 3', 'Nothing left.', ['req 3', '0', 'deny']],
    ['1.1 seconds later', 'Refill by elapsed time: 1.1 tokens.', ['t = 1.1s', '1.1', '-']],
    ['Request 4', 'One token is available again.', ['req 4', '0.1', 'allow']],
    ['Another strategy', 'A sliding log keeps timestamps inside the window: exact, but more memory.', null, 'same allow()', 'Swap the algorithm; keep the interface.']
  ], 'LIMITER');

  R('lldc-splitwise', 'Who owes whom', 'Net balance per person', ['event', 'A', 'B', 'C'], [
    ['Start', 'Everyone is at zero.', ['start', '0', '0', '0']],
    ['A pays ₹300, split equally', 'A is owed 200; B and C owe 100 each.', ['A pays 300', '+200', '-100', '-100']],
    ['B pays ₹90, split 50/30/20', 'A’s share 45, B’s 27, C’s 18.', ['B pays 90', '+155', '-37', '-118']],
    ['The balances sum to zero', 'A good invariant to assert.', null, '155−37−118=0'],
    ['Simplify', 'Biggest debtor pays biggest creditor: C pays A 118.', ['C pays 118', '+37', '-37', '0']],
    ['Finish', 'B pays A 37. Two payments settle everything.', ['B pays 37', '0', '0', '0'], 'settled', 'Store net balances, not every pair of debts.']
  ], 'LEDGER');

  F('lldc-elevator', 'Two lifts, one controller', 'request(floor)', ['c|laptop|hall calls|sky', 'k|box|Controller|gold', 'a|cube|Lift 0|sage', 'b|cube|Lift 1|lilac'], [
    ['Both idle at floor 0', 'Each can report a cost for a floor.', [], [['a', 'floor 0', 'info'], ['b', 'floor 0', 'info']], ['cost()']],
    ['Call from floor 3', 'Costs are 3 and 3; a tie goes to lift 0.', ['c>k|request(3)|sky', 'k>a|add 3|sage'], [['a', 'up: {3}', 'warn']], ['cheapest']],
    ['Call from floor 1', 'Lift 0 has not moved: cost 1 for both, so lift 0 again.', ['c>k|request(1)|sky', 'k>a|add 1|sage'], [['a', 'up: {3,1}', 'warn']], ['on the way']],
    ['tick', 'Lift 0 reaches floor 1 and drops that stop.', [], [['a', 'floor 1', 'ok'], ['b', 'floor 0', 'idle']], ['1 floor/tick']],
    ['tick, tick', 'It arrives at floor 3.', [], [['a', 'floor 3', 'ok'], ['b', 'floor 0', 'idle']], ['final [3, 0]']],
    ['Cost rule', 'Moving towards the floor: the distance. Moving away: 100 + distance, so another lift usually wins.', [], [], ['strategy'], 'Keep dispatch logic in one replaceable place.']
  ], 'DISPATCH');

  R('lldc-bookmyshow', 'Seats are never booked twice', 'lock all or none, then confirm', ['call', 'A1', 'A2', 'A3'], [
    ['A new show', 'Every seat is available.', ['start', 'free', 'free', 'free']],
    ['u1 locks A1 and A2', 'Both free, so both are held for 5 s.', ['u1 lock', 'u1 hold', 'u1 hold', 'free']],
    ['u2 wants A2 and A3', 'A2 is held: the whole request fails and A3 stays free.', ['u2 lock ✗', 'u1 hold', 'u1 hold', 'free']],
    ['u1 pays and confirms', 'Only the holder can confirm.', ['u1 confirm', 'booked', 'booked', 'free']],
    ['u2 takes A3', 'Now it works.', ['u2 lock ✓', 'booked', 'booked', 'u2 hold']],
    ['Expiry', 'A lock past its time is released before the next operation. In a database use a conditional update or row lock.', null, 'atomic', 'Check and lock must be one atomic step.']
  ], 'SEATS');

  F('lldc-library', 'Borrow and return', 'limit 2 · 14 days · ₹5 a day', ['m|person|asha|sky', 'l|box|Library|gold', 'c|cube|copy c1|sage', 'r|chip|fine rule|lilac'], [
    ['Stock', 'Two copies, c1 and c2, of one book.', [], [['l', '2 copies', 'info']], ['Book ≠ Copy']],
    ['Borrow on day 0', 'Is she under the limit?', ['m>l|borrow 111|sky'], [['l', '0 of 2', 'ok']], ['check limit']],
    ['Find a free copy', 'c1 is marked out and a loan is created, due on day 14.', ['l>c|take|gold', 'l>m|c1|sage'], [['c', 'out', 'warn']], ['due day 14']],
    ['Return on day 20', 'The loan is found by copy id.', ['m>l|return c1|sky', 'l>c|free|sage'], [['c', 'in', 'ok']], ['6 days late']],
    ['Fine', '6 late days × ₹5 = ₹30.', ['l>r|20 − 14|lilac', 'r>m|₹30|lilac'], [['r', '30', 'warn']], ['policy']],
    ['Errors', 'Over the limit or no free copy: throw a clear error. Reservations are a queue per book.', [], [], ['fail fast'], 'Rules live in the domain, not in the screen.']
  ], 'LIBRARY');

  M('anti-patterns', 'Code smells', 'Signs a design is going wrong', 'hub', [
    ['disc:smells', 'Symptoms, not proof', 'A smell says “look closer”.'],
    ['server:God', 'God class', 'One class does everything. Split it by responsibility.', 'too much'],
    ['flat:Anemic', 'Anemic domain model', 'Entities are data bags and all logic sits in services. Move rules to the data.', 'no behaviour'],
    ['laptop:Envy', 'Feature envy', 'A method uses another class’s data more than its own. Move it there.', 'move'],
    ['cloud:Shotgun', 'Shotgun surgery', 'One change forces edits in many classes. Gather what changes together.', 'scattered'],
    ['cube:Primitive', 'Primitive obsession', 'Strings everywhere instead of small types such as Email or Money.', 'types'],
    ['box:Long list', 'Long parameter list', 'Group values that travel together into an object.', 'group']
  ], 'Refactor in small steps with tests.', 'SMELLS');

  F('testing-oop', 'Inject, then fake', 'Test OrderService without a database', ['t|laptop|test|sky', 's|box|OrderService|gold', 'r|db|FakeRepo|sage', 'm|chip|MockMailer|lilac'], [
    ['Arrange', 'Build the service with test doubles.', ['t>s|new(fakes)|sky'], [['r', 'in memory', 'info'], ['m', 'records', 'info']], ['no network']],
    ['Act', 'Place one order.', ['t>s|place(o)|sky'], [], ['one behaviour']],
    ['The fake works for real', 'It stores the order in an array.', ['s>r|save|sage'], [['r', '1 order', 'ok']], ['fake']],
    ['The mock records the call', 'So the test can verify the interaction.', ['s>m|send|lilac'], [['m', 'called 1×', 'ok']], ['mock']],
    ['Assert', 'State in the repo and one email.', ['r>t|order|sage', 'm>t|1 call|lilac'], [['t', 'pass', 'ok']], ['verify']],
    ['What makes it possible', 'No <code>new</code> of collaborators inside, no statics, clock and random injected. A stub only returns canned values.', [], [], ['seams'], 'If it is hard to test, the design is telling you something.']
  ], 'TEST');

  R('concurrency-oop', 'A lost update', 'Two threads withdraw ₹10 from ₹100', ['step', 'T1', 'T2', 'balance'], [
    ['Start', 'Shared mutable state.', ['start', '-', '-', '100']],
    ['Both read', 'Each thread sees 100.', ['read', '100', '100', '100']],
    ['T1 writes', '100 − 10.', ['T1 write', '90', '-', '90']],
    ['T2 writes', 'It uses its stale value: one withdrawal vanished.', ['T2 write', '-', '90', '90']],
    ['With a lock', 'Read and write become one critical section.', ['lock: T1', '100→90', 'waits', '90']],
    ['T2 goes next', 'It reads the fresh value.', ['lock: T2', '-', '90→80', '80'], 'correct'],
    ['Other tools', 'Immutable objects, atomic types, thread confinement or message passing. Take multiple locks in one order to avoid deadlock.', null, 'design it out', 'Protect the invariant, not just a line of code.']
  ], 'RACE');

  R('lang-compare', 'OOP in five languages', 'Same ideas, different rules', ['feature', 'Java', 'C++', 'Python', 'JS', 'C#'], [
    ['Multiple inheritance', 'Java and C# allow many interfaces only; JS uses mixins.', ['2 parents', 'iface only', 'yes', 'yes (MRO)', 'mixins', 'iface only']],
    ['Are methods virtual?', 'C++ and C# need you to ask for it.', ['dispatch', 'virtual', 'opt-in', 'virtual', 'virtual', 'opt-in']],
    ['Privacy', 'Python relies on naming.', ['private', 'private', 'private', '_name', '#name', 'private']],
    ['Cleanup', 'Deterministic in C++; elsewhere use a scope construct.', ['cleanup', 'GC+close', 'RAII', 'with', 'GC', 'using']],
    ['Operator overloading', 'Not in Java or JS.', ['operators', 'no', 'yes', 'yes', 'no', 'yes']],
    ['Generics', 'Erased, templated, duck typed, none, or kept at run time.', ['generics', 'erased', 'template', 'duck', 'none', 'reified'], 'TS adds types', 'Say which language you mean when you answer.']
  ], 'LANGUAGES');

  M('qbank-rapid', 'Rapid-fire answers', 'Answer each in one breath, then press next.', 'hub', [
    ['disc:rapid', 'Keep answers short', 'State the rule, then one example if asked.'],
    ['box:abstract', 'Abstract class or interface?', 'Abstract: state, constructors, one parent. Interface: a contract, many allowed, no instance state.', 'state?'],
    ['lock:private', 'Override private or static?', 'No. Private is not visible to subclasses; static methods are hidden, chosen by reference type.', 'no'],
    ['cube:equals', '== or equals()?', '<code>==</code> compares references or primitives; <code>equals</code> compares meaning, if overridden.', 'identity'],
    ['chip:binding', 'Static or dynamic binding?', 'Compile time for overloads, static, private and final; run time for overrides.', 'when'],
    ['cloud:coupling', 'Coupling or cohesion?', 'Want low dependence between classes and high relatedness inside one.', 'low / high'],
    ['server:diamond', 'Why no multiple classes in Java?', 'To avoid the diamond problem; interfaces cover the need.', 'diamond']
  ], 'Virtual destructor: needed in C++ to delete through a base pointer.', 'QUICK');

  M('s2-expect', 'What SDE-2 adds', 'Beyond correct classes', 'cycle', [
    ['disc:SDE-1', 'The base', 'You can model the problem with clean classes.'],
    ['chip:Trade-offs', 'Say the trade-offs', 'Why Strategy here and a plain function there; what you will not build.', 'why'],
    ['lock:Races', 'Concurrency and failure', 'Races, idempotency, partial failure and retries.', 'what if'],
    ['cube:Change', 'Evolution', 'How the design takes the next three requirements without a rewrite.', 'next ask'],
    ['box:Bounds', 'Boundaries', 'Layers, ports and adapters, stable APIs, seams for tests.', 'edges'],
    ['server:Operate', 'Operations', 'Logging, metrics, configuration and hot spots.', 'run it']
  ], 'Over-engineering reads as junior, not senior.', 'SDE-2');

  R('s2-concurrent', 'Bounded blocking queue', 'capacity 2', ['call', 'queue', 'waiting'], [
    ['Empty', 'One mutex and two conditions: not full and not empty.', ['start', '[]', '-']],
    ['put(1)', 'There is room.', ['put 1', '[1]', '-']],
    ['put(2)', 'Now it is full.', ['put 2', '[1,2]', '-']],
    ['put(3) blocks', 'The producer waits on “not full”: this is backpressure.', ['put 3', '[1,2]', 'producer']],
    ['take() → 1', 'A slot frees and the producer is signalled.', ['take', '[2]', 'signal']],
    ['The producer resumes', 'It re-checks the condition in a <code>while</code> loop, then adds.', ['resume', '[2,3]', '-']],
    ['Why while, not if', 'Wake-ups can be spurious, or another thread may take the slot first. JavaScript models the waiting with promises.', null, 'loop', 'Wait in a loop; signal after changing state.']
  ], 'QUEUE');

  F('s2-ddd', 'Talk to the aggregate root', 'Order with its lines', ['c|laptop|use case|sky', 'o|box|Order (root)|gold', 'l|cube|OrderLine|sage|0', 'b|cloud|events|lilac|0'], [
    ['Entity and value', 'Order #42 has an identity; Money is defined only by its value.', [], [['o', '#42', 'info']], ['identity']],
    ['Add a line', 'Outside code calls the root, never the line.', ['+l', 'c>o|add(sku, 2)|sky', 'o>l|create|sage'], [['l', 'qty 2', 'info']], ['one door']],
    ['Invariants', 'The root rejects a bad quantity or a change after placing.', ['c>o|add(x, −1)|terra'], [['o', 'rejected', 'bad']], ['rules inside']],
    ['Place the order', 'One transaction covers the whole aggregate.', ['c>o|place()|sky'], [['o', 'PLACED', 'ok']], ['consistent']],
    ['Domain event', 'Something happened: publish it after the change.', ['+b', 'o>b|OrderPlaced|lilac'], [], ['past tense']],
    ['Repository and context', 'Load and save whole aggregates. “Customer” can mean different things in Billing and Support.', [], [], ['bounded context'], 'Use DDD where the rules are complex, not for plain CRUD.']
  ], 'DDD');

  G('s2-clean', 'Dependencies point inward', 'Domain ← use cases ← adapters', { f: [3, 0], a: [1, 0], u: [-1, 0], d: [-3, 0], m: [1, 1.8] }, [['f', 'a'], ['a', 'u'], ['u', 'd'], ['m', 'u']], function (s) {
    var all = [['f', 'a'], ['a', 'u'], ['u', 'd']];
    s('Domain', 'Entities and business rules. It imports nothing outside.', { edges: [], hide: ['f', 'a', 'u', 'm'], cur: 'd', note: ['pure'] });
    s('Use cases', 'They orchestrate domain objects and declare <b>ports</b> (interfaces).', { edges: [['u', 'd']], hide: ['f', 'a', 'm'], cur: 'u', note: ['ports'] });
    s('Adapters', 'HTTP controllers, database repositories, queues: they implement the ports.', { edges: [['a', 'u'], ['u', 'd']], hide: ['f', 'm'], cur: 'a', note: ['implements'] });
    s('Frameworks', 'Web server, ORM and drivers sit at the edge.', { edges: all, cur: 'f', note: ['outermost'] });
    s('The rule', 'Source code dependencies only point inward.', { edges: all, tree: all, vis: ['d', 'u', 'a', 'f'], note: ['inward'] });
    s('Swap for a test', 'A memory adapter implements the same port, so the use case runs with no database.', { edges: all.concat([['m', 'u']]), tree: [['m', 'u']], cur: 'm', vis: ['u', 'd'], note: ['fake'], k: 'The database is a detail you plug in.' });
  }, { dir: true, text: { f: 'ORM', a: 'Repo', u: 'UseC', d: 'Domain', m: 'Fake' }, nt: 'HEXAGON', nw: 1.3 });

  R('s2-tradeoffs', 'Choose, then name the cost', 'Say both sides out loud.', ['decision', 'choose A', 'cost'], [
    ['Inheritance or composition', 'Inherit for a true, stable is-a; compose when behaviour varies.', ['inherit?', 'stable', 'coupling']],
    ['Strategy or switch', 'Strategy when variants keep arriving; a switch for two stable cases.', ['strategy?', 'growing', 'classes']],
    ['Singleton or DI', 'Prefer one instance wired by DI; a global hides dependencies.', ['singleton?', 'rarely', 'hidden']],
    ['Immutable or mutable', 'Immutable for shared values; mutable for large, hot state.', ['immutable?', 'shared', 'alloc']],
    ['Sync or async', 'Sync when the caller needs the answer now; async to absorb load.', ['async?', 'spiky', 'delays']],
    ['Eager or lazy', 'Eager if cheap and always used; lazy if costly or rare.', ['lazy?', 'costly', 'first hit'], 'it depends', 'Every choice has a price: state it before you are asked.']
  ], 'TRADE-OFF');

  R('s2-refactor', 'Replace a switch with classes', 'payBefore(e) → e.pay()', ['type', 'class', 'pay'], [
    ['Before', 'One function switches on the type, and grows with each new one.', null, 'switch'],
    ['1 · Write tests', 'Record today’s results first.', null, 'safety net'],
    ['Salaried', 'Its branch moves into its own class: 120000 / 12.', ['salaried', 'Salaried', '10000']],
    ['Hourly', '500 × 8 hours.', ['hourly', 'Hourly', '4000']],
    ['Commission', '1000 + 5% of 20000.', ['commission', 'Commiss.', '2000']],
    ['One place to create', 'A map from type name to class replaces the switch.', null, 'factory map'],
    ['After', 'A new type is one class and one map entry; callers just call <code>pay()</code>.', null, 'same results', 'Refactor in small steps with the tests green.']
  ], 'REFACTOR');

  M('s2-extend', '“Now add X”: where does it go?', 'A good design bends in one place.', 'hub', [
    ['disc:add X', 'Name the seam', 'Say which class changes and which stay untouched.'],
    ['box:EV slot', 'Parking: EV slots', 'A new slot type, an allocator rule and pricing. ParkingLot is unchanged.', 'strategy'],
    ['chip:Cards', 'Vending: card payment', 'A PaymentStrategy; the states call <code>charge()</code>.', 'interface'],
    ['cube:TTL', 'LRU: expiry', 'Store the expiry in the node, check on get, and sweep if needed.', 'field'],
    ['lock:Tiers', 'Rate limiter: per tier', 'A map from tier to limiter.', 'map'],
    ['db:Money', 'Multiple currencies', 'A Money type (amount + currency) and a converter port.', 'value type'],
    ['server:Threads', 'Make it thread safe', 'Find shared mutable state and invariants, then take the narrowest lock.', 'lock']
  ], 'If one change touches many files, the seam is in the wrong place.', 'EXTEND');

  R('s2-api', 'Make misuse hard', 'Before and after', ['rule', 'avoid', 'prefer'], [
    ['Valid by construction', 'A type that validates itself cannot hold a bad value.', ['types', 'string', 'Email']],
    ['Clear units', 'Name them.', ['units', 'timeout', 'timeoutMs']],
    ['No null for “empty”', 'Callers forget to check.', ['empty', 'null', '[]']],
    ['Defensive copies', 'Do not hand out your internal list.', ['lists', 'the field', 'a copy']],
    ['Evolve safely', 'Add, do not change; deprecate before removing.', ['change', 'rename', 'add new']],
    ['Retries', 'Accept an idempotency key so a repeat returns the first result.', ['retries', 'twice', 'idem key'], 'every public member is a promise', 'Design the call you would like to read.']
  ], 'API');

  F('s2-events', 'Save and publish without losing', 'The transactional outbox', ['s|box|Service|gold', 'd|db|DB|sage', 'r|chip|Relay|sky', 'q|server|Consumer|lilac'], [
    ['The dual-write problem', 'Saving to the database and publishing to a broker cannot be atomic across two systems.', [], [['s', '2 writes?', 'bad']], ['either may fail']],
    ['One transaction', 'Write the order <b>and</b> an outbox row together.', ['s>d|order + event|sage'], [['d', 'committed', 'ok']], ['atomic']],
    ['The relay publishes', 'It reads unsent rows and sends them.', ['d>r|unsent|sky', 'r>q|OrderPlaced|lilac'], [['q', 'email sent', 'ok']], ['at least once']],
    ['It crashes before marking', 'So the same event is sent again.', ['r>q|OrderPlaced|terra'], [['r', 'retry', 'warn']], ['duplicate']],
    ['Idempotent consumer', 'It remembers processed ids and skips repeats.', [], [['q', 'seen: skip', 'ok']], ['dedupe']],
    ['The result', 'No lost events and no double effects.', ['r>d|mark sent|sage'], [], ['eventual'], 'At-least-once delivery plus idempotency.']
  ], 'OUTBOX');

  M('s2-qbank', 'Senior design questions', 'Say the answer before you press next.', 'hub', [
    ['disc:SDE-2', 'Short and concrete', 'Give the choice and the reason.'],
    ['chip:Clock', 'Testing time and randomness?', 'Inject a Clock and a Random port and use fakes.', 'inject'],
    ['box:Entity', 'Service or entity?', 'An entity has identity and behaviour; a domain service holds operations that belong to none.', 'identity'],
    ['server:God', 'Avoiding a God service?', 'One class per use case; push rules into domain objects.', 'split'],
    ['lock:Locks', 'Optimistic or pessimistic?', 'Lock the row first, or check a version on write and retry. Optimistic suits low contention.', 'version'],
    ['cube:Mock', 'Mock or fake?', 'A fake is a light working version; a mock verifies interactions.', 'verify'],
    ['cloud:Version', 'Changing a public API?', 'Add, deprecate, keep behaviour, and ignore unknown fields.', 'add only']
  ], 'Use a class for state with rules; a function for pure transforms.', 'ANSWERS');
})();
