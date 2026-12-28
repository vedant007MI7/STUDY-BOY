// Machine coding problems for the Interview Room.
// Each: id, title, level, mins, statement, reqs, api, starter, tests [{n, b, e}], hints, rubric, solution.
// A test body runs after the user's code; its return value is compared (as JSON) with e.
// Helper available in tests: throws(fn) -> true when fn throws.
// Check every solution and starter with:  node verify.js

const COMMON = [
  'Each class has one clear job; no hidden global state',
  'Invalid input is rejected with a clear error',
  'Data structures fit the required complexity, and you can say what it is',
  'A new variant could be added without editing many places',
  'Names are clear and there is no dead code',
];

const P = [];
const problem = (p) => P.push({ ...p, rubric: [...(p.rubric || []), ...COMMON] });

// --------------------------------------------------------------------------------------------
problem({
  id: 'lru-cache', title: 'LRU Cache', level: 'SDE-1', mins: 30,
  statement: 'Build a cache that holds at most `capacity` keys. When it is full and a new key arrives, drop the key that has gone unused for the longest time.',
  reqs: ['`get` and `put` run in O(1)', 'Both `get` and `put` count as using a key', '`get` returns -1 for a missing key', 'A capacity below 1 is an error'],
  api: 'new LRUCache(capacity)\nget(key)\nput(key, value)\nsize()',
  starter: `class LRUCache {
  constructor(capacity) {
    // your code
  }
  get(key) {}
  put(key, value) {}
  size() {}
}
`,
  tests: [
    { n: 'evicts the least recently used key', b: 'const c=new LRUCache(2); c.put(1,1); c.put(2,2); const a=c.get(1); c.put(3,3); const b=c.get(2); c.put(4,4); return [a,b,c.get(1),c.get(3),c.get(4)];', e: [1, -1, -1, 3, 4] },
    { n: 'updating a key makes it recent', b: "const c=new LRUCache(2); c.put('a',1); c.put('b',2); c.put('a',10); c.put('c',3); return [c.get('a'),c.get('b'),c.get('c'),c.size()];", e: [10, -1, 3, 2] },
    { n: 'works with capacity 1', b: "const c=new LRUCache(1); c.put('a',1); c.put('b',2); return [c.get('a'),c.get('b'),c.size()];", e: [-1, 2, 1] },
    { n: 'keeps values such as 0', b: "const c=new LRUCache(2); c.put('x',0); return c.get('x');", e: 0 },
    { n: 'rejects a capacity below 1', b: 'return throws(()=>new LRUCache(0));', e: true },
    { n: 'stays O(1) with many operations', b: 'const c=new LRUCache(30000); for(let i=0;i<100000;i++){c.put(i,i); c.get(i-50);} return [c.get(69999), c.get(70000), c.size()];', e: [-1, 70000, 30000] },
  ],
  hints: ['You need fast lookup and a fast way to reorder by last use.', 'A hash map plus a doubly linked list does both. In JavaScript a `Map` also remembers insertion order.', 'To mark a key as recent, delete it and set it again.'],
  rubric: ['Can explain the hash map + doubly linked list version, not only the `Map` shortcut'],
  solution: `class LRUCache {
  constructor(capacity) {
    if (!Number.isInteger(capacity) || capacity < 1) throw new Error('capacity must be a positive integer');
    this.capacity = capacity;
    this.map = new Map(); // a Map keeps insertion order: first key = least recently used
  }
  get(key) {
    if (!this.map.has(key)) return -1;
    const value = this.map.get(key);
    this.map.delete(key);
    this.map.set(key, value); // move to the recent end
    return value;
  }
  put(key, value) {
    if (this.map.has(key)) this.map.delete(key);
    else if (this.map.size === this.capacity) this.map.delete(this.map.keys().next().value);
    this.map.set(key, value);
  }
  size() { return this.map.size; }
}
`,
});

// --------------------------------------------------------------------------------------------
problem({
  id: 'kv-store', title: 'Key-value store with transactions', level: 'SDE-2', mins: 45,
  statement: 'Build an in-memory key-value store that supports nested transactions, like a tiny database.',
  reqs: ['`set`, `get`, `delete`, and `count(value)` (how many keys hold that value)', 'Transactions nest: `begin`, `rollback`, `commit`', '`commit()` merges the innermost transaction into the one around it', '`rollback()` and `commit()` return false when there is no open transaction', '`count` must not scan all keys, and rollback must not copy the whole store'],
  api: 'new KVStore()\nset(key, value)\nget(key)        // value or null\ndelete(key)     // true if it existed\ncount(value)\nbegin()\nrollback()      // true or false\ncommit()        // true or false',
  starter: `class KVStore {
  constructor() {
    // your code
  }
  set(key, value) {}
  get(key) {}
  delete(key) {}
  count(value) {}
  begin() {}
  rollback() {}
  commit() {}
}
`,
  tests: [
    { n: 'set, get and delete', b: "const s=new KVStore(); s.set('a',1); return [s.get('a'), s.delete('a'), s.get('a'), s.delete('a')];", e: [1, true, null, false] },
    { n: 'count follows changes', b: "const s=new KVStore(); s.set('a','x'); s.set('b','x'); s.set('c','y'); const r=[s.count('x')]; s.delete('a'); r.push(s.count('x')); s.set('b','y'); r.push(s.count('x'), s.count('y')); return r;", e: [2, 1, 0, 2] },
    { n: 'rollback restores values and counts', b: "const s=new KVStore(); s.set('a',1); s.begin(); s.set('a',2); s.set('b',3); s.delete('a'); s.rollback(); return [s.get('a'), s.get('b'), s.count(1), s.count(3)];", e: [1, null, 1, 0] },
    { n: 'nested transactions', b: "const s=new KVStore(); s.begin(); s.set('a',1); s.begin(); s.set('a',2); s.rollback(); const r=[s.get('a')]; r.push(s.commit(), s.get('a'), s.rollback()); return r;", e: [1, true, 1, false] },
    { n: 'outer rollback undoes an inner commit', b: "const s=new KVStore(); s.set('a',0); s.begin(); s.begin(); s.set('a',5); s.commit(); s.rollback(); return [s.get('a'), s.count(0), s.count(5)];", e: [0, 1, 0] },
    { n: 'nothing to commit or roll back', b: 'const s=new KVStore(); return [s.commit(), s.rollback()];', e: [false, false] },
    { n: 'count and transactions stay fast on 100k keys', b: "const s=new KVStore(); for(let i=0;i<100000;i++) s.set('k'+i, i%10); let t=0; for(let i=0;i<2000;i++){ s.begin(); s.set('k'+i,'z'); t+=s.count('z'); s.rollback(); } return [t, s.count(3), s.get('k7')];", e: [2000, 10000, 7] },
  ],
  hints: ['Do not snapshot the whole store on `begin`.', 'For each open transaction keep an undo log: the value each changed key had before its first change in that transaction.', 'Keep a second map from value to how many keys hold it.'],
  rubric: ['Rollback cost depends on the number of changes, not on store size'],
  solution: `class KVStore {
  constructor() {
    this.data = new Map();
    this.counts = new Map(); // value -> number of keys holding it
    this.logs = [];          // one undo log per open transaction
  }
  set(key, value) { this.record(key); this.write(key, value); }
  get(key) { return this.data.has(key) ? this.data.get(key) : null; }
  delete(key) {
    if (!this.data.has(key)) return false;
    this.record(key);
    this.write(key, undefined);
    return true;
  }
  count(value) { return this.counts.get(value) || 0; }
  begin() { this.logs.push(new Map()); }
  rollback() {
    const log = this.logs.pop();
    if (!log) return false;
    for (const [key, old] of log) this.write(key, old);
    return true;
  }
  commit() {
    const log = this.logs.pop();
    if (!log) return false;
    const parent = this.logs[this.logs.length - 1];
    if (parent) for (const [key, old] of log) if (!parent.has(key)) parent.set(key, old);
    return true;
  }
  // remember the value a key had before its first change in this transaction
  record(key) {
    const log = this.logs[this.logs.length - 1];
    if (log && !log.has(key)) log.set(key, this.data.get(key));
  }
  // apply a change and keep the counts right; undefined means "remove"
  write(key, value) {
    if (this.data.has(key)) this.bump(this.data.get(key), -1);
    if (value === undefined) this.data.delete(key);
    else { this.data.set(key, value); this.bump(value, 1); }
  }
  bump(value, by) {
    const n = (this.counts.get(value) || 0) + by;
    if (n) this.counts.set(value, n);
    else this.counts.delete(value);
  }
}
`,
});

// --------------------------------------------------------------------------------------------
problem({
  id: 'rate-limiter', title: 'Rate limiter (sliding window)', level: 'SDE-2', mins: 40,
  statement: 'Limit each user to at most `limit` requests in any window of `windowMs` milliseconds. Time is passed in, so the behaviour can be tested.',
  reqs: ['A request exactly `windowMs` old no longer counts', 'Rejected requests do not count', 'Users are independent; times for one user never go backwards', 'Invalid settings are an error', 'Must stay fast under heavy traffic'],
  api: 'new RateLimiter({ limit, windowMs })\nallow(userId, nowMs)       // true or false\nremaining(userId, nowMs)   // requests still allowed right now',
  starter: `class RateLimiter {
  constructor({ limit, windowMs }) {
    // your code
  }
  allow(userId, now) {}
  remaining(userId, now) {}
}
`,
  tests: [
    { n: 'sliding window edges', b: "const r=new RateLimiter({limit:3,windowMs:1000}); return [0,100,200,300,999,1000,1001,1101].map(t=>r.allow('u',t));", e: [true, true, true, false, false, true, false, true] },
    { n: 'users are independent', b: "const r=new RateLimiter({limit:1,windowMs:100}); return [r.allow('a',0), r.allow('b',0), r.allow('a',1)];", e: [true, true, false] },
    { n: 'remaining goes back up as requests expire', b: "const r=new RateLimiter({limit:3,windowMs:1000}); r.allow('u',0); r.allow('u',10); return [r.remaining('u',20), r.remaining('u',1000), r.remaining('u',1010), r.remaining('new',5)];", e: [1, 2, 3, 3] },
    { n: 'rejected requests do not count', b: "const r=new RateLimiter({limit:1,windowMs:100}); return [r.allow('u',0), r.allow('u',50), r.allow('u',100)];", e: [true, false, true] },
    { n: 'rejects bad settings', b: 'return [throws(()=>new RateLimiter({limit:0,windowMs:10})), throws(()=>new RateLimiter({limit:1,windowMs:0}))];', e: [true, true] },
    { n: 'stays fast with a large limit', b: "const r=new RateLimiter({limit:50000,windowMs:1e9}); let ok=0; for(let i=0;i<200000;i++) if(r.allow('u',i)) ok++; return ok;", e: 50000 },
  ],
  hints: ['Store the times of accepted requests per user.', 'Before deciding, drop times that are `windowMs` or more in the past.', 'Removing from the front of an array one by one is slow; move a start index instead.'],
  rubric: ['Can compare with fixed window and token bucket, and say how it would work across several servers'],
  solution: `class RateLimiter {
  constructor({ limit, windowMs }) {
    if (!(limit >= 1) || !(windowMs > 0)) throw new Error('limit and windowMs must be positive');
    this.limit = limit;
    this.windowMs = windowMs;
    this.users = new Map(); // userId -> { times, head }
  }
  log(userId, now) {
    let u = this.users.get(userId);
    if (!u) this.users.set(userId, (u = { times: [], head: 0 }));
    while (u.head < u.times.length && u.times[u.head] <= now - this.windowMs) u.head++;
    if (u.head > 1000 && u.head * 2 > u.times.length) { u.times = u.times.slice(u.head); u.head = 0; }
    return u;
  }
  allow(userId, now) {
    const u = this.log(userId, now);
    if (u.times.length - u.head >= this.limit) return false;
    u.times.push(now);
    return true;
  }
  remaining(userId, now) {
    const u = this.log(userId, now);
    return this.limit - (u.times.length - u.head);
  }
}
`,
});

// --------------------------------------------------------------------------------------------
problem({
  id: 'parking-lot', title: 'Parking lot', level: 'SDE-1', mins: 60,
  statement: 'Design a parking lot with small, medium and large spots. Bikes, cars and trucks arrive and leave, and pay by the hour.',
  reqs: ['A bike fits S, M or L; a car fits M or L; a truck fits L', 'Give the smallest size that fits, lowest number first (S1, S2, M1, L1...)', 'Return null when no spot fits', 'Fee per started hour: bike 10, car 20, truck 50; at least one hour', 'Errors: unknown vehicle type, plate already parked, leaving a plate that is not parked'],
  api: "new ParkingLot({ small, medium, large })\npark({ plate, type }, nowHour)  // spot id, or null\nleave(plate, nowHour)           // fee\nfree()                          // { small, medium, large }",
  starter: `class ParkingLot {
  constructor({ small, medium, large }) {
    // your code
  }
  park({ plate, type }, now) {}
  leave(plate, now) {}
  free() {}
}
`,
  tests: [
    { n: 'smallest spot that fits', b: "const p=new ParkingLot({small:1,medium:1,large:1}); const r=[p.park({plate:'b1',type:'bike'},0), p.park({plate:'b2',type:'bike'},0), p.park({plate:'c',type:'car'},0), p.park({plate:'t',type:'truck'},0)]; return [r, p.free()];", e: [['S1', 'M1', 'L1', null], { small: 0, medium: 0, large: 0 }] },
    { n: 'freed spots are reused, lowest number first', b: "const p=new ParkingLot({small:0,medium:3,large:0}); ['A','B','C'].forEach(x=>p.park({plate:x,type:'car'},0)); p.leave('A',1); p.leave('B',1); return [p.park({plate:'D',type:'car'},1), p.park({plate:'E',type:'car'},1)];", e: ['M1', 'M2'] },
    { n: 'fees per started hour', b: "const p=new ParkingLot({small:1,medium:1,large:1}); p.park({plate:'c',type:'car'},2); p.park({plate:'b',type:'bike'},0); p.park({plate:'t',type:'truck'},1); return [p.leave('c',4.5), p.leave('b',0), p.leave('t',3)];", e: [60, 10, 100] },
    { n: 'errors', b: "const p=new ParkingLot({small:2,medium:2,large:2}); p.park({plate:'x',type:'car'},0); return [throws(()=>p.park({plate:'x',type:'car'},1)), throws(()=>p.leave('nobody',1)), throws(()=>p.park({plate:'y',type:'plane'},1))];", e: [true, true, true] },
    { n: 'a car never takes a small spot', b: "const p=new ParkingLot({small:5,medium:0,large:0}); return [p.park({plate:'c',type:'car'},0), p.free().small];", e: [null, 5] },
  ],
  hints: ['Keep vehicle rules (which sizes, what rate) as data, not as `if` chains.', 'One pool of free spot numbers per size; a ticket per parked plate.', 'Keep each free list sorted so the lowest number is easy to take.'],
  rubric: ['Adding a new vehicle type or pricing rule needs no change to park/leave'],
  solution: `const FITS = { bike: ['small', 'medium', 'large'], car: ['medium', 'large'], truck: ['large'] };
const RATES = { bike: 10, car: 20, truck: 50 };

class SpotPool {
  constructor(prefix, count) {
    this.prefix = prefix;
    this.free = []; // sorted high to low, so pop() gives the lowest number
    for (let i = count; i >= 1; i--) this.free.push(i);
  }
  take() { return this.free.length ? this.prefix + this.free.pop() : null; }
  release(id) {
    const n = Number(id.slice(1));
    let i = this.free.findIndex((x) => x < n);
    if (i === -1) i = this.free.length;
    this.free.splice(i, 0, n);
  }
}

class ParkingLot {
  constructor({ small = 0, medium = 0, large = 0 } = {}) {
    this.pools = { small: new SpotPool('S', small), medium: new SpotPool('M', medium), large: new SpotPool('L', large) };
    this.tickets = new Map(); // plate -> { type, size, spot, since }
  }
  park({ plate, type }, now) {
    if (!FITS[type]) throw new Error('unknown vehicle type: ' + type);
    if (this.tickets.has(plate)) throw new Error('already parked: ' + plate);
    for (const size of FITS[type]) {
      const spot = this.pools[size].take();
      if (spot) {
        this.tickets.set(plate, { type, size, spot, since: now });
        return spot;
      }
    }
    return null;
  }
  leave(plate, now) {
    const ticket = this.tickets.get(plate);
    if (!ticket) throw new Error('not parked: ' + plate);
    this.tickets.delete(plate);
    this.pools[ticket.size].release(ticket.spot);
    return Math.max(1, Math.ceil(now - ticket.since)) * RATES[ticket.type];
  }
  free() {
    return { small: this.pools.small.free.length, medium: this.pools.medium.free.length, large: this.pools.large.free.length };
  }
}
`,
});

// --------------------------------------------------------------------------------------------
problem({
  id: 'vending-machine', title: 'Vending machine', level: 'SDE-1', mins: 45,
  statement: 'Model a vending machine: insert coins, pick an item, get the item and your change.',
  reqs: ['Accepts 1, 2, 5, 10 and 20 rupee coins only', 'Change uses the fewest coins, largest first (the machine never runs out)', 'Errors: unknown code, out of stock, not enough money (keep the money)', '`refund` returns the inserted money and resets the balance'],
  api: 'new VendingMachine({ A1: { name, price, stock }, ... })\ninsert(coin)     // new balance\nselect(code)     // { item: name, change: [coins] }\nrefund()         // [coins]\nbalance()',
  starter: `class VendingMachine {
  constructor(items) {
    // your code
  }
  insert(coin) {}
  select(code) {}
  refund() {}
  balance() {}
}
`,
  tests: [
    { n: 'balance grows with coins', b: "const v=new VendingMachine({A1:{name:'Chips',price:15,stock:2}}); return [v.insert(10), v.insert(5), v.balance()];", e: [10, 15, 15] },
    { n: 'exact money gives no change', b: "const v=new VendingMachine({A1:{name:'Chips',price:15,stock:2}}); v.insert(10); v.insert(5); return [v.select('A1'), v.balance()];", e: [{ item: 'Chips', change: [] }, 0] },
    { n: 'change uses the fewest coins', b: "const v=new VendingMachine({A1:{name:'Cola',price:23,stock:1}}); v.insert(20); v.insert(10); return v.select('A1').change;", e: [5, 2] },
    { n: 'not enough money keeps the balance', b: "const v=new VendingMachine({A1:{name:'Cola',price:23,stock:1}}); v.insert(20); return [throws(()=>v.select('A1')), v.balance()];", e: [true, 20] },
    { n: 'out of stock, bad coin, bad code', b: "const v=new VendingMachine({A1:{name:'Gum',price:1,stock:1}}); v.insert(1); v.select('A1'); v.insert(1); return [throws(()=>v.select('A1')), throws(()=>v.insert(3)), throws(()=>v.select('Z9'))];", e: [true, true, true] },
    { n: 'refund returns the money', b: "const v=new VendingMachine({A1:{name:'Gum',price:50,stock:1}}); v.insert(10); v.insert(2); return [v.refund(), v.balance(), v.refund()];", e: [[10, 2], 0, []] },
  ],
  hints: ['State is small: the items and the current balance.', 'For these coin values a greedy choice gives the fewest coins.', 'Check every error before changing any state.'],
  rubric: ['Can describe the State pattern version and what changes if coins can run out'],
  solution: `const COINS = [20, 10, 5, 2, 1];

function toCoins(amount) {
  const out = [];
  for (const coin of COINS) while (amount >= coin) { out.push(coin); amount -= coin; }
  return out;
}

class VendingMachine {
  constructor(items) {
    this.items = new Map(Object.entries(items).map(([code, item]) => [code, { ...item }]));
    this.money = 0;
  }
  insert(coin) {
    if (!COINS.includes(coin)) throw new Error('coin not accepted: ' + coin);
    return (this.money += coin);
  }
  select(code) {
    const item = this.items.get(code);
    if (!item) throw new Error('no such item: ' + code);
    if (item.stock < 1) throw new Error('out of stock');
    if (this.money < item.price) throw new Error('insert ' + (item.price - this.money) + ' more');
    item.stock--;
    const change = toCoins(this.money - item.price);
    this.money = 0;
    return { item: item.name, change };
  }
  refund() {
    const coins = toCoins(this.money);
    this.money = 0;
    return coins;
  }
  balance() { return this.money; }
}
`,
});

// --------------------------------------------------------------------------------------------
problem({
  id: 'tic-tac-toe', title: 'Tic-tac-toe on an N x N board', level: 'SDE-1', mins: 30,
  statement: 'Two players take turns on an N x N board. A full row, column or diagonal wins.',
  reqs: ['Player 1 starts, then players alternate', '`move` returns the winner (1 or 2), "draw", or 0 to continue', 'Errors: outside the board, cell taken, wrong turn, game already over', 'Each move must be O(1): do not rescan the board'],
  api: "new TicTacToe(n)\nmove(row, col, player)   // 0, 1, 2 or 'draw'",
  starter: `class TicTacToe {
  constructor(n) {
    // your code
  }
  move(row, col, player) {}
}
`,
  tests: [
    { n: 'row win', b: 'const g=new TicTacToe(3); return [g.move(0,0,1), g.move(1,0,2), g.move(0,1,1), g.move(1,1,2), g.move(0,2,1)];', e: [0, 0, 0, 0, 1] },
    { n: 'column win for player 2', b: 'const g=new TicTacToe(3); g.move(0,0,1); g.move(0,1,2); g.move(2,2,1); g.move(1,1,2); g.move(1,0,1); return g.move(2,1,2);', e: 2 },
    { n: 'both diagonals', b: 'const a=new TicTacToe(3); a.move(0,0,1); a.move(0,1,2); a.move(1,1,1); a.move(0,2,2); const x=a.move(2,2,1); const b=new TicTacToe(3); b.move(0,2,1); b.move(0,0,2); b.move(1,1,1); b.move(0,1,2); return [x, b.move(2,0,1)];', e: [1, 1] },
    { n: 'draw', b: "const g=new TicTacToe(3); const m=[[0,0],[0,1],[0,2],[1,1],[1,0],[1,2],[2,1],[2,0],[2,2]]; let r; m.forEach(([a,c],i)=>{r=g.move(a,c,i%2?2:1)}); return r;", e: 'draw' },
    { n: 'rejects illegal moves', b: 'const g=new TicTacToe(2); const r=[throws(()=>g.move(0,0,2)), throws(()=>g.move(2,0,1))]; g.move(0,0,1); r.push(throws(()=>g.move(0,0,2))); g.move(1,0,2); g.move(0,1,1); r.push(throws(()=>g.move(1,1,2))); return r;', e: [true, true, true, true] },
    { n: 'stays fast on a 1000 x 1000 board', b: 'const g=new TicTacToe(1000); let r=0; for(let c=0;c<999;c++){g.move(0,c,1); g.move(1,c,2);} r=g.move(0,999,1); return r;', e: 1 },
  ],
  hints: ['You do not need to look at the whole board to know if the last move won.', 'Keep a counter per player for every row, column and the two diagonals.', 'A move only touches one row, one column and at most both diagonals.'],
  rubric: ['Win check is O(1) and you can explain why'],
  solution: `class TicTacToe {
  constructor(n) {
    if (!Number.isInteger(n) || n < 1) throw new Error('bad board size');
    this.n = n;
    this.board = new Uint8Array(n * n);
    const tally = () => ({ row: new Int32Array(n), col: new Int32Array(n), diag: 0, anti: 0 });
    this.tally = { 1: tally(), 2: tally() };
    this.turn = 1;
    this.moves = 0;
    this.result = 0;
  }
  move(row, col, player) {
    const { n } = this;
    if (this.result) throw new Error('game is over');
    if (!(row >= 0 && row < n && col >= 0 && col < n)) throw new Error('outside the board');
    if (player !== this.turn) throw new Error('not your turn');
    if (this.board[row * n + col]) throw new Error('cell is taken');
    this.board[row * n + col] = player;
    this.moves++;
    this.turn = 3 - player;

    const t = this.tally[player];
    let won = ++t.row[row] === n;
    won = ++t.col[col] === n || won;
    if (row === col) won = ++t.diag === n || won;
    if (row + col === n - 1) won = ++t.anti === n || won;

    if (won) this.result = player;
    else if (this.moves === n * n) this.result = 'draw';
    return this.result;
  }
}
`,
});

// --------------------------------------------------------------------------------------------
problem({
  id: 'snake-ladder', title: 'Snake and ladder', level: 'SDE-2', mins: 45,
  statement: 'Build the board game. The dice value is passed in, so games can be replayed and tested.',
  reqs: ['Players start at 0 and take turns; a 6 gives the same player another turn', 'A move that would pass the last square does not move the piece', 'Follow snakes and ladders until the square has neither', 'First to reach exactly the last square wins; no moves after that', 'Reject a bad board: snake going up, ladder going down, two starting on one square, or a loop'],
  api: 'new SnakeAndLadder({ size, snakes: [[head, tail]], ladders: [[bottom, top]], players: [names] })\nroll(dice)        // { player, from, to, won }\ncurrent()         // whose turn\nposition(player)\nwinner()          // name or null',
  starter: `class SnakeAndLadder {
  constructor({ size = 100, snakes = [], ladders = [], players = ['A', 'B'] } = {}) {
    // your code
  }
  roll(dice) {}
  current() {}
  position(player) {}
  winner() {}
}
`,
  tests: [
    { n: 'players take turns', b: "const g=new SnakeAndLadder({size:30}); return [g.roll(3), g.roll(4), g.roll(2)];", e: [{ player: 'A', from: 0, to: 3, won: false }, { player: 'B', from: 0, to: 4, won: false }, { player: 'A', from: 3, to: 5, won: false }] },
    { n: 'ladders go up, snakes go down', b: "const g=new SnakeAndLadder({size:30,ladders:[[3,20]],snakes:[[5,1]]}); return [g.roll(3).to, g.roll(5).to];", e: [20, 1] },
    { n: 'a ladder that ends on a snake', b: "const g=new SnakeAndLadder({size:30,ladders:[[3,8]],snakes:[[8,2]]}); return g.roll(3).to;", e: 2 },
    { n: 'a 6 gives another turn', b: "const g=new SnakeAndLadder({size:30}); g.roll(6); const a=g.current(); g.roll(1); return [a, g.current(), g.position('A')];", e: ['A', 'B', 7] },
    { n: 'must land exactly on the last square', b: "const g=new SnakeAndLadder({size:10}); g.roll(5); g.roll(1); const r=g.roll(6); return [r.to, g.current(), g.winner()];", e: [5, 'A', null] },
    { n: 'winning ends the game', b: "const g=new SnakeAndLadder({size:10,ladders:[[2,9]]}); g.roll(2); g.roll(1); const r=g.roll(1); return [r.won, g.winner(), throws(()=>g.roll(1))];", e: [true, 'A', true] },
    { n: 'rejects bad dice and bad boards', b: "const g=new SnakeAndLadder({size:30}); return [throws(()=>g.roll(7)), throws(()=>g.roll(0)), throws(()=>new SnakeAndLadder({size:30,snakes:[[3,9]]})), throws(()=>new SnakeAndLadder({size:30,ladders:[[9,3]]})), throws(()=>new SnakeAndLadder({size:30,ladders:[[3,9]],snakes:[[3,1]]})), throws(()=>new SnakeAndLadder({size:30,ladders:[[3,8]],snakes:[[8,3]]}))];", e: [true, true, true, true, true, true] },
  ],
  hints: ['Snakes and ladders are the same thing: a jump from one square to another.', 'Store them in one map and follow it in a loop.', 'Check for loops once, when the board is built.'],
  rubric: ['Dice, board and turn order are separate concerns, so rules can change'],
  solution: `class SnakeAndLadder {
  constructor({ size = 100, snakes = [], ladders = [], players = ['A', 'B'] } = {}) {
    this.size = size;
    this.jumps = new Map(); // square -> square it sends you to
    const add = (from, to) => {
      if (from <= 0 || from >= size || to <= 0 || to > size || this.jumps.has(from)) throw new Error('bad square ' + from);
      this.jumps.set(from, to);
    };
    for (const [head, tail] of snakes) { if (tail >= head) throw new Error('a snake must go down'); add(head, tail); }
    for (const [bottom, top] of ladders) { if (top <= bottom) throw new Error('a ladder must go up'); add(bottom, top); }
    for (const start of this.jumps.keys()) this.land(start); // throws on a loop

    this.players = [...players];
    this.positions = new Map(players.map((p) => [p, 0]));
    this.turn = 0;
    this.won = null;
  }
  land(square) {
    const seen = new Set();
    while (this.jumps.has(square)) {
      if (seen.has(square)) throw new Error('the board loops');
      seen.add(square);
      square = this.jumps.get(square);
    }
    return square;
  }
  roll(dice) {
    if (this.won) throw new Error('game is over');
    if (!Number.isInteger(dice) || dice < 1 || dice > 6) throw new Error('dice must be 1 to 6');
    const player = this.current();
    const from = this.positions.get(player);
    const to = from + dice > this.size ? from : this.land(from + dice);
    this.positions.set(player, to);
    const won = to === this.size;
    if (won) this.won = player;
    else if (dice !== 6) this.turn = (this.turn + 1) % this.players.length;
    return { player, from, to, won };
  }
  current() { return this.players[this.turn]; }
  position(player) { return this.positions.get(player); }
  winner() { return this.won; }
}
`,
});

// --------------------------------------------------------------------------------------------
problem({
  id: 'splitwise', title: 'Expense sharing (Splitwise)', level: 'SDE-2', mins: 60,
  statement: 'Friends share expenses. Record who paid and how it is split, show who owes whom, and suggest few payments to settle up. All amounts are whole paise.',
  reqs: ['Split types: EQUAL, EXACT (amounts per person) and PERCENT (adds to 100)', 'Left-over paise go one each to the first people in the list', 'Balances are netted between each pair: "B owes A: 600"', '`simplify` settles everyone with at most n-1 payments', 'Errors: unknown user, parts that do not add up'],
  api: "new Splitwise()\naddUser(id)\naddExpense({ paidBy, amount, users, type, values })\nbalances()    // sorted strings 'X owes Y: amount'\nsimplify()    // [{ from, to, amount }]",
  starter: `class Splitwise {
  constructor() {
    // your code
  }
  addUser(id) {}
  addExpense({ paidBy, amount, users, type = 'EQUAL', values = [] }) {}
  balances() {}
  simplify() {}
}
`,
  tests: [
    { n: 'equal split with left-over paise', b: "const s=new Splitwise(); ['A','B','C'].forEach(u=>s.addUser(u)); s.addExpense({paidBy:'A',amount:1000,users:['A','B','C'],type:'EQUAL'}); return s.balances();", e: ['B owes A: 333', 'C owes A: 333'] },
    { n: 'percent split', b: "const s=new Splitwise(); ['A','B','C'].forEach(u=>s.addUser(u)); s.addExpense({paidBy:'B',amount:1001,users:['A','B','C'],type:'PERCENT',values:[50,25,25]}); return s.balances();", e: ['A owes B: 501', 'C owes B: 250'] },
    { n: 'exact split and netting between two people', b: "const s=new Splitwise(); ['A','B'].forEach(u=>s.addUser(u)); s.addExpense({paidBy:'A',amount:1000,users:['B'],type:'EXACT',values:[1000]}); s.addExpense({paidBy:'B',amount:400,users:['A'],type:'EXACT',values:[400]}); return s.balances();", e: ['B owes A: 600'] },
    { n: 'fully settled pairs disappear', b: "const s=new Splitwise(); ['A','B'].forEach(u=>s.addUser(u)); s.addExpense({paidBy:'A',amount:500,users:['B']}); s.addExpense({paidBy:'B',amount:500,users:['A']}); return [s.balances(), s.simplify()];", e: [[], []] },
    { n: 'rejects bad input', b: "const s=new Splitwise(); ['A','B'].forEach(u=>s.addUser(u)); return [throws(()=>s.addExpense({paidBy:'Z',amount:10,users:['A']})), throws(()=>s.addExpense({paidBy:'A',amount:10,users:['A','B'],type:'EXACT',values:[3,3]})), throws(()=>s.addExpense({paidBy:'A',amount:10,users:['A','B'],type:'PERCENT',values:[60,60]}))];", e: [true, true, true] },
    { n: 'simplify settles everyone with few payments', b: "const s=new Splitwise(); ['A','B','C','D'].forEach(u=>s.addUser(u)); s.addExpense({paidBy:'A',amount:4000,users:['A','B','C','D']}); s.addExpense({paidBy:'B',amount:3000,users:['C','D']}); const pay=s.simplify(); const net={}; for(const p of pay){net[p.from]=(net[p.from]||0)-p.amount; net[p.to]=(net[p.to]||0)+p.amount;} return [pay.length<=3, Object.keys(net).sort().map(k=>k+':'+net[k])];", e: [true, ['A:3000', 'B:2000', 'C:-2500', 'D:-2500']] },
  ],
  hints: ['Work in integers to avoid rounding errors.', 'Make each split type a small function that returns one share per user.', 'For simplify, find each person’s net total, then match the biggest debtor with the biggest creditor.'],
  rubric: ['A new split type is one new function, not a change everywhere', 'Knows that the truly minimal number of payments is NP-hard and says the greedy is a practical choice'],
  solution: `const SPLITS = {
  EQUAL: (amount, users) => spread(amount, users.map(() => Math.floor(amount / users.length))),
  PERCENT: (amount, users, values) => {
    if (values.length !== users.length || sum(values) !== 100) throw new Error('percentages must add up to 100');
    return spread(amount, values.map((p) => Math.floor((amount * p) / 100)));
  },
  EXACT: (amount, users, values) => {
    if (values.length !== users.length || sum(values) !== amount) throw new Error('amounts must add up to the total');
    return [...values];
  },
};
const sum = (list) => list.reduce((a, b) => a + b, 0);
// hand out the left-over paise, one each, from the start of the list
function spread(amount, shares) {
  for (let i = 0, rest = amount - sum(shares); i < rest; i++) shares[i]++;
  return shares;
}

class Splitwise {
  constructor() {
    this.users = new Set();
    this.owes = new Map(); // 'debtor|creditor' -> paise
  }
  addUser(id) { this.users.add(id); }
  addExpense({ paidBy, amount, users, type = 'EQUAL', values = [] }) {
    if (![paidBy, ...users].every((u) => this.users.has(u))) throw new Error('unknown user');
    if (!Number.isInteger(amount) || amount <= 0 || !users.length) throw new Error('bad expense');
    if (!SPLITS[type]) throw new Error('unknown split type');
    const shares = SPLITS[type](amount, users, values);
    users.forEach((u, i) => { if (u !== paidBy) this.owe(u, paidBy, shares[i]); });
  }
  // keep a single net amount for each pair
  owe(debtor, creditor, amount) {
    const forward = debtor + '|' + creditor;
    const back = creditor + '|' + debtor;
    const net = (this.owes.get(forward) || 0) - (this.owes.get(back) || 0) + amount;
    this.owes.delete(forward);
    this.owes.delete(back);
    if (net > 0) this.owes.set(forward, net);
    else if (net < 0) this.owes.set(back, -net);
  }
  balances() {
    return [...this.owes].map(([pair, v]) => { const [d, c] = pair.split('|'); return d + ' owes ' + c + ': ' + v; }).sort();
  }
  simplify() {
    const net = new Map();
    for (const [pair, v] of this.owes) {
      const [d, c] = pair.split('|');
      net.set(d, (net.get(d) || 0) - v);
      net.set(c, (net.get(c) || 0) + v);
    }
    const debtors = [...net].filter(([, v]) => v < 0).map(([u, v]) => [u, -v]).sort((a, b) => b[1] - a[1]);
    const creditors = [...net].filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
    const payments = [];
    for (let i = 0, j = 0; i < debtors.length && j < creditors.length; ) {
      const amount = Math.min(debtors[i][1], creditors[j][1]);
      payments.push({ from: debtors[i][0], to: creditors[j][0], amount });
      if (!(debtors[i][1] -= amount)) i++;
      if (!(creditors[j][1] -= amount)) j++;
    }
    return payments;
  }
}
`,
});

// --------------------------------------------------------------------------------------------
problem({
  id: 'library', title: 'Library management', level: 'SDE-1', mins: 45,
  statement: 'A library lends copies of books to members and charges a fine for late returns. Days are passed in as numbers.',
  reqs: ['A loan lasts `loanDays`; the fine is `finePerDay` for each day late', 'A member holds at most `maxPerMember` books and never two copies of one title', 'Adding a known ISBN adds copies', 'Search titles without caring about case, sorted by title'],
  api: 'new Library({ maxPerMember = 3, finePerDay = 5, loanDays = 14 })\naddBook(isbn, title, copies)\nborrow(memberId, isbn, day)     // due day\ngiveBack(memberId, isbn, day)   // fine\navailable(isbn)\nsearch(text)                    // [isbn]\nloans(memberId)                 // [{ isbn, due }]',
  starter: `class Library {
  constructor({ maxPerMember = 3, finePerDay = 5, loanDays = 14 } = {}) {
    // your code
  }
  addBook(isbn, title, copies) {}
  borrow(memberId, isbn, day) {}
  giveBack(memberId, isbn, day) {}
  available(isbn) {}
  search(text) {}
  loans(memberId) {}
}
`,
  tests: [
    { n: 'borrow and return', b: "const l=new Library(); l.addBook('1','Clean Code',2); const due=l.borrow('m','1',10); const a=l.available('1'); const f=l.giveBack('m','1',20); return [due,a,f,l.available('1')];", e: [24, 1, 0, 2] },
    { n: 'late fine', b: "const l=new Library({finePerDay:2,loanDays:7}); l.addBook('1','SICP',1); l.borrow('m','1',0); return l.giveBack('m','1',10);", e: 6 },
    { n: 'copies and limits', b: "const l=new Library({maxPerMember:2}); l.addBook('1','A',1); l.addBook('2','B',2); l.addBook('3','C',1); l.borrow('m','1',0); const r=[throws(()=>l.borrow('n','1',0))]; l.borrow('m','2',0); r.push(throws(()=>l.borrow('m','3',0)), throws(()=>l.borrow('x','9',0))); r.push(throws(()=>{l.addBook('2','B',1); l.borrow('n','2',0); l.borrow('n','2',0)})); return r;", e: [true, true, true, true] },
    { n: 'returning what you do not have', b: "const l=new Library(); l.addBook('1','A',1); return throws(()=>l.giveBack('m','1',1));", e: true },
    { n: 'search and loans', b: "const l=new Library(); l.addBook('2','Refactoring',1); l.addBook('1','Domain Driven Design',1); l.addBook('3','Code Complete',1); l.borrow('m','3',5); return [l.search('de'), l.search('FACTOR'), l.loans('m'), l.loans('nobody')];", e: [['3', '1'], ['2'], [{ isbn: '3', due: 19 }], []] },
  ],
  hints: ['Separate the book (title, copies) from a loan (member, book, due day).', 'Store each member’s loans in a map keyed by ISBN.', 'Check all the rules before changing the counts.'],
  rubric: ['Book, member and loan are modelled separately'],
  solution: `class Library {
  constructor({ maxPerMember = 3, finePerDay = 5, loanDays = 14 } = {}) {
    this.maxPerMember = maxPerMember;
    this.finePerDay = finePerDay;
    this.loanDays = loanDays;
    this.books = new Map();   // isbn -> { title, copies, out }
    this.members = new Map(); // memberId -> Map(isbn -> due day)
  }
  addBook(isbn, title, copies = 1) {
    const book = this.books.get(isbn);
    if (book) book.copies += copies;
    else this.books.set(isbn, { title, copies, out: 0 });
  }
  book(isbn) {
    const book = this.books.get(isbn);
    if (!book) throw new Error('unknown book ' + isbn);
    return book;
  }
  held(memberId) { return this.members.get(memberId) || new Map(); }
  borrow(memberId, isbn, day) {
    const book = this.book(isbn);
    const held = this.held(memberId);
    if (book.out >= book.copies) throw new Error('no copy available');
    if (held.has(isbn)) throw new Error('already borrowed');
    if (held.size >= this.maxPerMember) throw new Error('borrow limit reached');
    const due = day + this.loanDays;
    book.out++;
    this.members.set(memberId, held.set(isbn, due));
    return due;
  }
  giveBack(memberId, isbn, day) {
    const held = this.held(memberId);
    if (!held.has(isbn)) throw new Error('this member does not have that book');
    const fine = Math.max(0, day - held.get(isbn)) * this.finePerDay;
    held.delete(isbn);
    this.book(isbn).out--;
    return fine;
  }
  available(isbn) { const b = this.book(isbn); return b.copies - b.out; }
  search(text) {
    const needle = text.toLowerCase();
    return [...this.books]
      .filter(([, b]) => b.title.toLowerCase().includes(needle))
      .sort((a, b) => a[1].title.localeCompare(b[1].title))
      .map(([isbn]) => isbn);
  }
  loans(memberId) { return [...this.held(memberId)].map(([isbn, due]) => ({ isbn, due })); }
}
`,
});

// --------------------------------------------------------------------------------------------
problem({
  id: 'pubsub', title: 'Message broker (publish / subscribe)', level: 'SDE-2', mins: 45,
  statement: 'Build a small in-memory broker like a tiny Kafka: topics keep messages in order and each consumer tracks its own position.',
  reqs: ['A new subscriber only sees messages published after it subscribed', '`poll` does not move the position; `commit` does (at-least-once delivery)', '`commit` never moves backwards; `seek` can rewind to replay', 'Errors: unknown topic, not subscribed, duplicate topic, offset that does not exist'],
  api: 'new Broker()\ncreateTopic(name)\nsubscribe(topic, consumerId)\npublish(topic, message)                // offset\npoll(topic, consumerId, max = 10)      // [{ offset, message }]\ncommit(topic, consumerId, offset)\nseek(topic, consumerId, offset)\nlag(topic, consumerId)',
  starter: `class Broker {
  constructor() {
    // your code
  }
  createTopic(name) {}
  subscribe(topic, consumerId) {}
  publish(topic, message) {}
  poll(topic, consumerId, max = 10) {}
  commit(topic, consumerId, offset) {}
  seek(topic, consumerId, offset) {}
  lag(topic, consumerId) {}
}
`,
  tests: [
    { n: 'publish and poll', b: "const b=new Broker(); b.createTopic('t'); b.subscribe('t','c'); const o=[b.publish('t','x'), b.publish('t','y')]; return [o, b.poll('t','c'), b.poll('t','c',1)];", e: [[0, 1], [{ offset: 0, message: 'x' }, { offset: 1, message: 'y' }], [{ offset: 0, message: 'x' }]] },
    { n: 'commit moves forward only', b: "const b=new Broker(); b.createTopic('t'); b.subscribe('t','c'); ['a','b','c'].forEach(m=>b.publish('t',m)); b.commit('t','c',1); const r=[b.poll('t','c').map(x=>x.message), b.lag('t','c')]; b.commit('t','c',0); r.push(b.lag('t','c')); return r;", e: [['c'], 1, 1] },
    { n: 'consumers are independent and new ones start at the end', b: "const b=new Broker(); b.createTopic('t'); b.subscribe('t','a'); b.publish('t',1); b.subscribe('t','b'); b.publish('t',2); b.commit('t','a',1); return [b.lag('t','a'), b.poll('t','b').map(x=>x.message)];", e: [0, [2]] },
    { n: 'seek replays', b: "const b=new Broker(); b.createTopic('t'); b.subscribe('t','c'); b.publish('t','a'); b.publish('t','b'); b.commit('t','c',1); b.seek('t','c',0); return [b.lag('t','c'), b.poll('t','c').length];", e: [2, 2] },
    { n: 'errors', b: "const b=new Broker(); b.createTopic('t'); return [throws(()=>b.createTopic('t')), throws(()=>b.publish('zz',1)), throws(()=>b.poll('t','ghost')), throws(()=>{b.subscribe('t','c'); b.commit('t','c',0)})];", e: [true, true, true, true] },
    { n: 'stays fast with many messages', b: "const b=new Broker(); b.createTopic('t'); b.subscribe('t','c'); for(let i=0;i<50000;i++) b.publish('t',i); let n=0,last=-1; while(b.lag('t','c')){ const batch=b.poll('t','c',5); n+=batch.length; last=batch[batch.length-1].message; b.commit('t','c',batch[batch.length-1].offset); } return [n,last];", e: [50000, 49999] },
  ],
  hints: ['A topic is an append-only list; a consumer position is just an index into it.', 'Keep one next-offset per (topic, consumer).', 'poll is a slice; commit and seek only change the index.'],
  rubric: ['Can explain at-least-once versus at-most-once and why consumers should be idempotent'],
  solution: `class Broker {
  constructor() {
    this.topics = new Map(); // name -> { log: [], next: Map(consumerId -> offset) }
  }
  createTopic(name) {
    if (this.topics.has(name)) throw new Error('topic exists');
    this.topics.set(name, { log: [], next: new Map() });
  }
  topic(name) {
    const t = this.topics.get(name);
    if (!t) throw new Error('unknown topic ' + name);
    return t;
  }
  position(name, consumerId) {
    const t = this.topic(name);
    if (!t.next.has(consumerId)) throw new Error('not subscribed');
    return { t, next: t.next.get(consumerId) };
  }
  subscribe(name, consumerId) {
    const t = this.topic(name);
    if (!t.next.has(consumerId)) t.next.set(consumerId, t.log.length);
  }
  publish(name, message) {
    return this.topic(name).log.push(message) - 1;
  }
  poll(name, consumerId, max = 10) {
    const { t, next } = this.position(name, consumerId);
    return t.log.slice(next, next + max).map((message, i) => ({ offset: next + i, message }));
  }
  check(t, offset) {
    if (!Number.isInteger(offset) || offset < 0 || offset >= t.log.length) throw new Error('no such offset');
  }
  commit(name, consumerId, offset) {
    const { t, next } = this.position(name, consumerId);
    this.check(t, offset);
    t.next.set(consumerId, Math.max(next, offset + 1));
  }
  seek(name, consumerId, offset) {
    const { t } = this.position(name, consumerId);
    this.check(t, offset);
    t.next.set(consumerId, offset);
  }
  lag(name, consumerId) {
    const { t, next } = this.position(name, consumerId);
    return t.log.length - next;
  }
}
`,
});

// --------------------------------------------------------------------------------------------
problem({
  id: 'file-system', title: 'In-memory file system', level: 'SDE-2', mins: 60,
  statement: 'Build folders and files in memory, addressed by paths such as /home/notes.txt.',
  reqs: ['`mkdir` creates all missing folders (like mkdir -p)', '`write` creates or replaces a file; its folder must already exist', '`ls` returns sorted names for a folder, or [name] for a file', '`rm` removes a file or a whole folder; removing / is an error', '`find` returns every full path under a folder whose name matches, sorted'],
  api: 'new FileSystem()\nmkdir(path)\nwrite(path, text)\nappend(path, text)\nread(path)\nls(path)\nrm(path)\nfind(path, name)',
  starter: `class FileSystem {
  constructor() {
    // your code
  }
  mkdir(path) {}
  write(path, text) {}
  append(path, text) {}
  read(path) {}
  ls(path) {}
  rm(path) {}
  find(path, name) {}
}
`,
  tests: [
    { n: 'mkdir and ls', b: "const f=new FileSystem(); f.mkdir('/a/b'); f.mkdir('/a/c'); f.mkdir('/a/b'); return [f.ls('/'), f.ls('/a')];", e: [['a'], ['b', 'c']] },
    { n: 'write, append and read', b: "const f=new FileSystem(); f.mkdir('/d'); f.write('/d/x.txt','hi'); f.append('/d/x.txt',' there'); const r=[f.read('/d/x.txt'), f.ls('/d/x.txt')]; f.write('/d/x.txt','new'); r.push(f.read('/d/x.txt')); return r;", e: ['hi there', ['x.txt'], 'new'] },
    { n: 'errors', b: "const f=new FileSystem(); f.mkdir('/d'); f.write('/d/x','1'); return [throws(()=>f.read('/nope')), throws(()=>f.write('/no/x','1')), throws(()=>f.mkdir('/d/x')), throws(()=>f.read('/d')), throws(()=>f.write('/d','t')), throws(()=>f.rm('/'))];", e: [true, true, true, true, true, true] },
    { n: 'rm removes a whole folder', b: "const f=new FileSystem(); f.mkdir('/a/b'); f.write('/a/b/c','1'); f.rm('/a/b'); return [f.ls('/a'), throws(()=>f.read('/a/b/c'))];", e: [[], true] },
    { n: 'find by name', b: "const f=new FileSystem(); f.mkdir('/a/x'); f.mkdir('/b/y/x'); f.write('/b/x','1'); return [f.find('/','x'), f.find('/b','x'), f.find('/a','zzz')];", e: [['/a/x', '/b/x', '/b/y/x'], ['/b/x', '/b/y/x'], []] },
  ],
  hints: ['A folder and a file are both nodes; a folder holds a map from name to node.', 'Write one helper that walks a path and returns the node, or throws.', 'find is a depth-first walk.'],
  rubric: ['Uses the Composite idea: files and folders share one node type or interface'],
  solution: `class Folder { constructor() { this.children = new Map(); } }
class File { constructor(text = '') { this.text = text; } }

const parts = (path) => path.split('/').filter(Boolean);

class FileSystem {
  constructor() { this.root = new Folder(); }
  node(names) {
    let node = this.root;
    for (const name of names) {
      node = node instanceof Folder ? node.children.get(name) : undefined;
      if (!node) throw new Error('not found: /' + names.join('/'));
    }
    return node;
  }
  parent(path) {
    const names = parts(path);
    const name = names.pop();
    if (!name) throw new Error('not allowed on /');
    const folder = this.node(names);
    if (!(folder instanceof Folder)) throw new Error('not a folder');
    return { folder, name };
  }
  mkdir(path) {
    let node = this.root;
    for (const name of parts(path)) {
      let next = node.children.get(name);
      if (!next) node.children.set(name, (next = new Folder()));
      if (!(next instanceof Folder)) throw new Error('a file is in the way: ' + name);
      node = next;
    }
  }
  write(path, text) {
    const { folder, name } = this.parent(path);
    if (folder.children.get(name) instanceof Folder) throw new Error('is a folder');
    folder.children.set(name, new File(text));
  }
  file(path) {
    const node = this.node(parts(path));
    if (!(node instanceof File)) throw new Error('not a file: ' + path);
    return node;
  }
  append(path, text) { this.file(path).text += text; }
  read(path) { return this.file(path).text; }
  ls(path) {
    const node = this.node(parts(path));
    return node instanceof File ? [parts(path).pop()] : [...node.children.keys()].sort();
  }
  rm(path) {
    const { folder, name } = this.parent(path);
    if (!folder.children.delete(name)) throw new Error('not found: ' + path);
  }
  find(path, target) {
    const found = [];
    const walk = (node, prefix) => {
      if (!(node instanceof Folder)) return;
      for (const [name, child] of node.children) {
        if (name === target) found.push(prefix + '/' + name);
        walk(child, prefix + '/' + name);
      }
    };
    const start = parts(path);
    walk(this.node(start), start.length ? '/' + start.join('/') : '');
    return found.sort();
  }
}
`,
});

// --------------------------------------------------------------------------------------------
problem({
  id: 'elevator', title: 'Elevator', level: 'SDE-2', mins: 60,
  statement: 'Control one lift. It keeps going in its current direction while there are calls ahead, then turns round (the SCAN, or "elevator", order).',
  reqs: ['Starts at floor 0, idle', '`step` moves at most one floor and reports whether it stopped there', 'A call for the current floor is served on the next step without moving', 'When idle, head for the nearest call; if two are equally near, go up', 'Calls outside 0..floors-1 are an error'],
  api: "new Elevator({ floors })\ncall(floor)\nstep()    // { floor, direction: 'up' | 'down' | 'idle', stopped }\nrun()     // step until no calls remain; returns floors served in order",
  starter: `class Elevator {
  constructor({ floors }) {
    // your code
  }
  call(floor) {}
  step() {}
  run() {}
}
`,
  tests: [
    { n: 'one call, step by step', b: 'const e=new Elevator({floors:10}); e.call(2); return [e.step(), e.step(), e.step()];', e: [{ floor: 1, direction: 'up', stopped: false }, { floor: 2, direction: 'up', stopped: true }, { floor: 2, direction: 'idle', stopped: false }] },
    { n: 'serves calls on the way', b: 'const e=new Elevator({floors:10}); [5,2,8].forEach(f=>e.call(f)); return e.run();', e: [2, 5, 8] },
    { n: 'finishes one direction before turning', b: 'const e=new Elevator({floors:10}); e.call(5); e.step(); e.step(); e.step(); e.call(1); e.call(7); return e.run();', e: [5, 7, 1] },
    { n: 'comes down from the top', b: 'const e=new Elevator({floors:10}); e.call(9); e.run(); e.call(2); e.call(5); return e.run();', e: [5, 2] },
    { n: 'idle: nearest first, ties go up', b: 'const e=new Elevator({floors:10}); e.call(5); e.run(); e.step(); e.call(3); e.call(7); const a=e.run(); e.step(); e.call(0); e.call(4); return [a, e.run()];', e: [[7, 3], [4, 0]] },
    { n: 'same floor, repeats and bad floors', b: 'const e=new Elevator({floors:10}); e.call(0); const r=[e.step()]; e.call(3); e.call(3); r.push(e.run(), throws(()=>e.call(10)), throws(()=>e.call(-1))); return r;', e: [{ floor: 0, direction: 'idle', stopped: true }, [3], true, true] },
  ],
  hints: ['Keep the pending floors in a set.', 'At each step decide the direction first, then move, then check whether to stop.', 'Turn round only when nothing is left ahead.'],
  rubric: ['Can say how several lifts would be scheduled and why plain first-come-first-served is poor'],
  solution: `class Elevator {
  constructor({ floors }) {
    this.floors = floors;
    this.floor = 0;
    this.direction = 'idle';
    this.pending = new Set();
  }
  call(floor) {
    if (!Number.isInteger(floor) || floor < 0 || floor >= this.floors) throw new Error('no such floor');
    this.pending.add(floor);
  }
  status(stopped) { return { floor: this.floor, direction: this.direction, stopped }; }
  chooseDirection() {
    const calls = [...this.pending];
    if (this.direction === 'idle') {
      // nearest call; on a tie the higher floor wins
      const nearest = calls.sort((a, b) => Math.abs(a - this.floor) - Math.abs(b - this.floor) || b - a)[0];
      return nearest > this.floor ? 'up' : 'down';
    }
    const ahead = calls.some((f) => (this.direction === 'up' ? f > this.floor : f < this.floor));
    if (ahead) return this.direction;
    return this.direction === 'up' ? 'down' : 'up';
  }
  step() {
    if (this.pending.delete(this.floor)) return this.status(true);
    if (!this.pending.size) {
      this.direction = 'idle';
      return this.status(false);
    }
    this.direction = this.chooseDirection();
    this.floor += this.direction === 'up' ? 1 : -1;
    return this.status(this.pending.delete(this.floor));
  }
  run() {
    const served = [];
    while (this.pending.size) {
      const s = this.step();
      if (s.stopped) served.push(s.floor);
    }
    return served;
  }
}
`,
});

module.exports = P;
