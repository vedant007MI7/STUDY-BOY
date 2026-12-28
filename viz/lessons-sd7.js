/* SYSTEM DESIGN batch: fundamentals, data, caching, distributed */
(function () {
  var V = window.ARCVIZ; if (!V || !V.h) return;
  var H = V.h, S = 'sdlab', F = H.flow, M = H.map, T = H.tbl;
  function cells(r, c0, c1) { var o = []; for (var i = c0; i <= c1; i++) o.push([r, i]); return o; }
  function col(c, r0, r1) { var o = []; for (var i = r0; i <= r1; i++) o.push([i, c]); return o; }

  F(S, 'fundamentals-osi-tcpip', 'Layers, and why L4 vs L7 matters', 'A load balancer can stop at ports, or read the request.', ['c|laptop|Client|sky', 'l4|server|L4 balancer|gold', 'l7|server|L7 proxy|lilac', 'api|server|API|sage', 'st|db|Static|sage'], [
    ['Seven layers, four in practice', 'Application (HTTP, DNS, gRPC), transport (TCP, UDP), internet (IP), link (Ethernet, Wi-Fi). OSI adds presentation, session and physical.', [], [], ['L7 app', 'L4 transport', 'L3 network']],
    ['A request leaves the client', 'It is wrapped layer by layer: HTTP inside TCP inside IP inside a frame.', ['c>l4|packets|sky'], [], ['HTTP in TCP in IP']],
    ['L4 sees only addresses and ports', 'It picks a backend by hashing (source, destination, ports) and forwards without reading the payload: very fast.', ['l4>l7|TCP stream|gold'], ['l4|sees IP:port|terra'], ['fast, protocol blind']],
    ['L7 reads HTTP', 'It terminates TLS and routes by path, host or header.', [], ['l7|sees /api/users|terra'], ['path, host, cookie']],
    ['/api goes to the API', 'It can also rate limit, retry and do canary releases here.', ['l7>api|/api/…|sage'], [], ['smart routing']],
    ['/static goes elsewhere', 'Different paths, different pools.', ['l7>st|/static/…|sage'], [], ['content routing']],
    ['Which to choose', 'L4 for raw throughput, non-HTTP and database traffic. L7 for microservice routing, sticky cookies and observability. Large sites stack both.', [], [], ['L4 in front, L7 behind'], 'L4 forwards connections; L7 understands requests.']
  ], 'LAYERS');

  F(S, 'fundamentals-tcp-udp', 'TCP handshake, loss, and UDP', 'Reliability costs round trips and waiting.', ['c|laptop|Client|sky', 's|server|Server|sage'], [
    ['SYN', 'TCP starts by agreeing on sequence numbers.', ['c>s|SYN|gold'], [], ['1. SYN']],
    ['SYN-ACK', 'The server acknowledges and sends its own number.', ['s>c|SYN-ACK|gold'], [], ['2. SYN-ACK']],
    ['ACK: connected', 'One round trip passed before any data. TLS adds more.', ['c>s|ACK + data|sage'], ['s|connection state|sage'], ['setup = 1 RTT']],
    ['A segment is lost', 'Segments 2 and 3 are sent; 2 never arrives.', ['c>s|seg 3 (2 lost)|terra'], ['s|waiting for 2|terra'], ['gap detected']],
    ['Head-of-line blocking', 'Segment 3 is here but cannot be delivered until 2 is retransmitted.', ['c>s|seg 2 again|gold'], ['s|3 held back|terra'], ['in-order delivery']],
    ['UDP just sends', 'No handshake, no ordering, no retransmit. A lost video frame is simply skipped.', ['c>s|datagram|sky', 'c>s|datagram|sky'], ['s|no state|sage'], ['games, voice, DNS']],
    ['QUIC: the middle way', 'HTTP/3 builds reliability on UDP with independent streams, so one loss blocks only its own stream, and setup is faster.', [], [], ['reliable per stream'], 'TCP for correctness, UDP for freshness.']
  ], 'TRANSPORT');

  T(S, 'fundamentals-latency-throughput', 'Averages lie: read the percentiles', 'Latency of 10 requests in milliseconds.', 3, 10, function (t) {
    var a = [12, 40, 10, 14, 900, 11, 13, 12, 18, 15], s = a.slice().sort(function (x, y) { return x - y; });
    t.row(0, a); t.step('Latency is per request', 'Throughput is requests finished per second; bandwidth is the pipe’s capacity. These are ten latencies.', { note: ['ms per request'] });
    t.row(1, s); t.step('Sort them', 'Percentiles are positions in this sorted list.', { cur: cells(1, 0, 9), note: ['sorted'] });
    var avg = a.reduce(function (x, y) { return x + y; }) / 10;
    t.set(2, 0, avg); t.step('Average = ' + avg + ' ms', 'One slow request pulls the average far above what most users saw.', { cur: [[2, 0]], alt: [[1, 9]], note: ['avg = ' + avg] });
    t.set(2, 1, (s[4] + s[5]) / 2); t.step('p50 = ' + (s[4] + s[5]) / 2 + ' ms', 'Half of requests are faster than this: the typical user.', { cur: [[2, 1]], used: [[1, 4], [1, 5]], note: ['median'] });
    t.set(2, 2, s[8]); t.step('p90 = ' + s[8] + ' ms', '90% of requests finish within this.', { cur: [[2, 2]], used: [[1, 8]], note: ['p90'] });
    t.set(2, 3, s[9]); t.step('p99 = ' + s[9] + ' ms', 'The tail. With fan-out to many services, most page loads hit someone’s tail.', { cur: [[2, 3]], used: [[1, 9]], note: ['tail latency'], k: 'Set targets on p95 or p99, never on the average.' });
  }, { nt: 'LATENCY' });

  T(S, 'fundamentals-estimation', 'Back-of-the-envelope: URL shortener', '100M new URLs a month, 100 reads per write, 500 bytes each.', 6, 3, function (t) {
    t.row(0, ['what', 'how', 'result']);
    t.step('Anchors to memorise', 'A day is about 86,400 s, so 1M requests a day ≈ 12 per second. Peak is 2–3× average.', { note: ['round hard'] });
    [['writes', '1e8/2.6e6', '40 QPS', 'Writes per second', '100M ÷ (30 × 86,400) ≈ 40.'], ['reads', '40×100', '4k QPS', 'Reads per second', 'The read to write ratio is 100:1.'], ['peak', '4k×3', '12k QPS', 'Plan for the peak', 'Multiply by 2–3 for the busiest hour.'], ['storage', '500B×6e9', '3 TB', 'Five years of storage', '500 bytes × 100M × 12 × 5 ≈ 3 TB, before replication.'], ['cache', '20% hot', '~35 GB', 'Cache the hot set', 'About 4k × 86,400 ≈ 350M reads a day. Caching 20% as many records × 500 B ≈ 35 GB: it fits in one cache node.']].forEach(function (x, i) { t.row(i + 1, [x[0], x[1], x[2]]); t.step(x[3] + ': ' + x[2], x[4], { cur: cells(i + 1, 0, 2), note: [x[2]] }); });
    t.step('Say what it means', 'One database can hold the data, but 4k–12k reads per second justify a cache and replicas.', { used: col(2, 1, 5), note: ['numbers → design'], k: 'The goal is the order of magnitude, then a decision.' });
  }, { nt: 'ESTIMATE' });

  T(S, 'fundamentals-latency-numbers', 'Latency numbers, on a human scale', 'Pretend an L1 cache hit takes one second.', 7, 3, function (t) {
    t.row(0, ['operation', 'real', 'if 1ns=1s']);
    t.step('Each step is far slower', 'Knowing the orders of magnitude is enough to judge a design.', { note: ['10× to 1000× steps'] });
    [['L1 cache', '1 ns', '1 s', 'Right at hand.'], ['RAM', '100 ns', '2 min', 'About 100 times slower than L1.'], ['SSD read', '100 µs', '1 day', 'A thousand times slower than RAM.'], ['DC round trip', '0.5 ms', '6 days', 'Every extra service hop costs this.'], ['HDD seek', '10 ms', '4 months', 'Avoid random disk access: append and batch.'], ['continent RTT', '150 ms', '5 years', 'Put data and caches near users.']].forEach(function (x, i) { t.row(i + 1, [x[0], x[1], x[2]]); t.step(x[0] + ': ' + x[1], x[3], { cur: cells(i + 1, 0, 2), note: ['≈ ' + x[2] + ' scaled'] }); });
    t.step('The takeaway', 'Memory ≫ SSD ≫ network across regions. Cache in memory, batch round trips, and use a CDN.', { used: col(2, 1, 6), note: ['memory, SSD, network'], k: 'Count the slow hops in your request path.' });
  }, { nt: 'ORDERS' });

  M(S, 'fundamentals-requirements', 'Functional vs non-functional', 'What it does, and how well it must do it.', 'hub', [
    ['disc:requirements', 'Ask before drawing', 'Spend the first five minutes listing both kinds and confirming them.'],
    ['box:Functional', 'What the system does', '"A user can post a tweet", "a driver can accept a ride".', 'features'],
    ['server:Availability', 'How often it works', 'For example 99.95% uptime.', 'quality'],
    ['chip:Latency', 'How fast', 'For example p99 under 200 ms for the feed.', 'quality'],
    ['db:Consistency', 'How fresh and safe', 'Strong for payments, eventual for likes. Durability: never lose an order.', 'quality'],
    ['cube:Scale, cost', 'How big, how cheap', 'Users, QPS, storage, security, budget.', 'limits'],
    ['lock:Priority', 'Say what you will trade', 'You cannot have everything: state which requirement wins and why.', 'decide']
  ], 'Non-functional requirements drive the architecture.', 'CLARIFY');

  T(S, 'fundamentals-sla-slo-sli', 'SLI, SLO, SLA and the error budget', 'How much failure is allowed in 30 days?', 4, 4, function (t) {
    t.row(0, ['target', 'bad %', 'per 30 days', 'role']);
    t.step('Measure first', '<b>SLI</b>: a measured value, e.g. the share of requests under 300 ms.', { note: ['SLI = indicator'] });
    t.row(1, ['99.9%', '0.1%', '43.2 min', 'SLO']); t.step('SLO: your internal target', '99.9% over 30 days allows 30 × 24 × 60 × 0.001 = <b>43.2 minutes</b> of failure.', { cur: cells(1, 0, 3), note: ['SLO = objective'] });
    t.row(2, ['99.5%', '0.5%', '3.6 h', 'SLA']); t.step('SLA: the promise with penalties', 'Looser than the SLO, so you notice trouble before owing credits.', { cur: cells(2, 0, 3), note: ['SLA = contract'] });
    t.row(3, ['99.99%', '0.01%', '4.3 min', 'costly']); t.step('Each extra nine is 10× harder', '99.99% leaves 4.3 minutes: no time for manual recovery.', { cur: cells(3, 0, 3), note: ['more nines, more cost'] });
    t.step('Spend the error budget', 'Budget left: ship features. Budget burned: freeze releases and fix reliability.', { used: col(2, 1, 1), note: ['budget = 1 − SLO'], k: 'The error budget turns reliability into a number you can trade.' });
  }, { nt: 'RELIABILITY' });

  M(S, 'os-process-thread', 'Processes vs threads', 'Isolation or cheap sharing.', 'vs', [
    ['server:Process', 'A process has its own memory', 'Its own address space, files and at least one thread.'],
    ['chip:Thread', 'A thread lives inside a process', 'Threads share heap and files; each has its own stack and registers.'],
    ['lock:Isolated', 'Processes are isolated', 'One crashing does not take down the others. They talk by IPC: pipes, sockets, shared memory.'],
    ['cube:Cheap, risky', 'Threads are cheap but shared', 'Fast to create and switch and to communicate, but they need locks, and can race or deadlock.'],
    ['db:Node cluster', 'In practice', 'Node runs one thread per process: use a cluster of processes for cores, worker threads for CPU work.'],
    ['box:Choose', 'Choosing', 'Processes for fault isolation; threads or async I/O for many cheap concurrent tasks.']
  ], 'Share memory and you must synchronise.', 'COMPARE');

  T(S, 'os-memory-virtual', 'Virtual memory: pages, TLB and page faults', 'Each process sees its own addresses; the MMU translates them.', 5, 3, function (t) {
    t.row(0, ['page', 'frame', 'where']); [[0, 7, 'RAM'], [1, 2, 'RAM'], [2, 5, 'RAM'], [3, '-', 'disk']].forEach(function (r, i) { t.row(i + 1, r); });
    t.step('The page table', 'Memory is split into 4 KB pages. The table maps each virtual page to a physical frame.', { note: ['page = 4 KB'] });
    t.step('Read page 2: TLB miss', 'The translation is not cached, so walk the page table: frame 5. Cache it in the TLB.', { cur: cells(3, 0, 2), note: ['TLB: 2→5'] });
    t.step('Read page 2 again: TLB hit', 'No table walk needed. Good locality keeps the hit rate high.', { used: cells(3, 0, 2), note: ['TLB hit'] });
    t.step('Read page 3: page fault', 'It is not in RAM. The OS pauses the thread and loads it from disk.', { alt: cells(4, 0, 2), note: ['slow: ~ms'] });
    t.row(4, [3, 9, 'RAM']); t.step('Loaded into frame 9', 'The table is updated and the instruction restarts.', { cur: cells(4, 0, 2), note: ['fault handled'] });
    t.step('When memory runs short', 'Pages are swapped out; too much of it is <b>thrashing</b>. On servers, watch resident memory and the OOM killer.', { note: ['thrashing'], k: 'Virtual memory gives isolation, at the price of translation.' });
  }, { nt: 'PAGING' });

  T(S, 'os-file-descriptors', 'File descriptors and their limits', 'Files, sockets and pipes are all small integers.', 7, 3, function (t) {
    t.row(0, ['fd', 'refers to', 'state']); [[0, 'stdin'], [1, 'stdout'], [2, 'stderr']].forEach(function (r, i) { t.row(i + 1, [r[0], r[1], 'open']); });
    t.step('Every process starts with three', '0, 1 and 2 are standard input, output and error.', { note: ['per-process table'] });
    t.row(4, [3, 'log.txt', 'open']); t.step('open() → 3', 'The kernel returns the lowest free number.', { cur: cells(4, 0, 2) });
    t.row(5, [4, 'socket', 'open']); t.step('accept() → 4', 'Each client connection uses one descriptor.', { cur: cells(5, 0, 2), note: ['1 per connection'] });
    t.row(4, [3, '-', 'closed']); t.step('close(3)', 'The number becomes free.', { alt: cells(4, 0, 2) });
    t.row(4, [3, 'db conn', 'open']); t.step('Next open reuses 3', 'Using a closed fd by mistake can therefore write into a different file.', { cur: cells(4, 0, 2) });
    t.row(6, ['1024+', 'leaked', 'EMFILE']); t.step('Hitting the limit', 'Leaks or many connections give "too many open files". Close on every path and raise <code>ulimit -n</code> or LimitNOFILE.', { cur: cells(6, 0, 2), note: ['ulimit -n'], k: 'A server’s connection count is bounded by descriptors.' });
  }, { nt: 'FD TABLE' });

  T(S, 'ds-heap-hash-tree', 'Hash map, heap and balanced tree', 'Pick by the operation you need.', 4, 5, function (t) {
    t.row(0, ['struct', 'lookup', 'min', 'range', 'used in']);
    t.step('Three workhorses', 'Most system design blocks rest on these.', { note: ['pick by operation'] });
    t.row(1, ['hash', 'O(1)', 'O(n)', 'no', 'cache']); t.step('Hash map', 'Constant average lookup: caches, counters, indexes. No ordering.', { cur: cells(1, 0, 4), note: ['exact key'] });
    t.row(2, ['heap', 'O(n)', 'O(1)', 'no', 'timers']); t.step('Heap', 'Peek the smallest in O(1), push and pop in O(log n): schedulers, k-way merge, top-K.', { cur: cells(2, 0, 4), note: ['next item'] });
    t.row(3, ['tree', 'O(logn)', 'O(logn)', 'yes', 'DB index']); t.step('Balanced tree', 'Keys stay sorted, so range scans and ordered iteration work: red-black trees and B-trees.', { cur: cells(3, 0, 4), note: ['ordered'] });
    t.step('Combine them', 'LRU = hash map + linked list. Delayed job queue = heap + hash map. Database = B-tree for ranges, hash for equality.', { used: col(4, 1, 3), note: ['compose'], k: 'Exact key: hash. Next by priority: heap. Ranges: tree.' });
  }, { nt: 'CHOOSE' });

  H.graph(S, 'ds-trie', 'Trie for autocomplete', 'car (50), cart (20), cat (30), cow (10): suggest the top 2.', { r: [0, -2.6], c: [0, -1.1], a: [-1.4, .2], o: [1.7, .2], r2: [-2.5, 1.45], t: [-.4, 1.45], w: [1.7, 1.45], t2: [-2.5, 2.65] }, [['r', 'c'], ['c', 'a'], ['c', 'o'], ['a', 'r2'], ['a', 't'], ['o', 'w'], ['r2', 't2']], function (s) {
    var ends = ['r2', 't2', 't', 'w'], bd = { r2: 50, t2: 20, t: 30, w: 10 };
    s('Words share prefixes', 'Badges are search counts at word ends.', { q: ends, bd: bd, note: ['4 words'] });
    s('Type "ca"', 'Walk two edges: O(prefix length), however many words exist.', { cur: 'a', tree: [['r', 'c'], ['c', 'a']], bd: bd, note: ['prefix: ca'] });
    s('Naive suggest', 'Search the whole subtree and sort by count: car, cat, cart.', { cur: ['r2', 't', 't2'], vis: ['a'], tree: [['a', 'r2'], ['a', 't'], ['r2', 't2']], bd: bd, note: ['car 50, cat 30'] });
    s('Too slow for "a"', 'A short prefix has a huge subtree, and users type on every keystroke.', { cur: 'c', vis: ['a', 'o', 'r2', 't', 'w', 't2'], bd: bd, note: ['subtree too big'] });
    s('Cache top-K at each node', 'Store the best suggestions on the node, updated offline. The query becomes walk and return.', { cur: 'a', tree: [['r', 'c'], ['c', 'a']], bd: { a: 'car,cat', c: 'car,cat', o: 'cow' }, note: ['O(L) answer'] });
    s('At scale', 'Shard by prefix, serve from memory, rebuild from query logs in batches, and cache popular prefixes at the edge.', { q: ends, bd: { a: 'car,cat', c: 'car,cat', o: 'cow' }, note: ['precompute'], k: 'Precompute on write so that reads stay trivial.' });
  }, { text: { r: '•', c: 'c', a: 'a', o: 'o', r2: 'r', t: 't', w: 'w', t2: 't' }, dir: true, nt: 'AUTOCOMPLETE' });

  T(S, 'ds-skiplist-ring', 'Ring buffer (and the skip list)', 'A fixed array where head and tail wrap around. Capacity 4.', 3, 5, function (t) {
    var buf = ['', '', '', ''], head = 0, size = 0;
    t.row(0, ['slot', 0, 1, 2, 3]); t.set(1, 0, 'data'); t.set(2, 0, 'ptr');
    function show() { var p = ['', '', '', '']; if (size) p[head] = 'head'; var tail = (head + size) % 4; p[tail] = p[tail] ? 'H,T' : 'tail'; t.row(1, buf, 1); t.row(2, p, 1); }
    show(); t.step('Empty buffer', 'Write at tail, read at head. No shifting, no allocation.', { note: ['capacity 4'] });
    ['A', 'B', 'C', 'D'].forEach(function (x) { var i = (head + size) % 4; buf[i] = x; size++; show(); t.step('Write ' + x, 'Put it at tail, advance tail modulo 4.', { cur: [[1, i + 1]], note: ['size ' + size] }); });
    var r = buf[head]; buf[head] = ''; head = (head + 1) % 4; size--; show(); t.step('Read → ' + r, 'Take from head and advance it. FIFO order.', { alt: [[1, 1]], note: ['size ' + size] });
    var i = (head + size) % 4; buf[i] = 'E'; size++; show(); t.step('Write E wraps around', 'Index 4 becomes 0. If full, either block the writer or overwrite the oldest (logs, metrics).', { cur: [[1, i + 1]], note: ['modulo'] });
    t.step('Skip list, the other one', 'A sorted linked list with random express lanes: expected O(log n) search and insert, ordered ranges, easy concurrency. Redis sorted sets use it.', { note: ['skip list: ordered set'], k: 'Ring buffer: bounded queue. Skip list: simple ordered index.' });
  }, { nt: 'RING' });

  F(S, 'scale-batching-pagination-compression', 'Batching, pagination and compression', 'Fewer round trips and smaller responses.', ['c|laptop|Client|sky', 'a|server|API|gold', 'd|db|Database|sage'], [
    ['The N+1 problem', 'List 20 posts, then one query per author: 21 round trips.', ['a>d|query|terra', 'a>d|query|terra', 'a>d|…×19|terra'], ['d|21 queries|terra'], ['N+1']],
    ['Batch it', 'One query: <code>WHERE id IN (…)</code>. A DataLoader collects ids automatically.', ['a>d|1 batched query|sage'], ['d|2 queries|sage'], ['batching']],
    ['Offset pagination', '<code>LIMIT 20 OFFSET 10000</code> reads and throws away 10,000 rows, and shifts when data changes.', ['a>d|OFFSET 10000|terra'], ['d|scans 10020|terra'], ['slow when deep']],
    ['Cursor pagination', 'Send the last seen key: <code>WHERE id &lt; cursor LIMIT 20</code>. An index seek, stable under inserts.', ['a>d|id < 9981|sage'], ['d|reads 20|sage'], ['keyset']],
    ['Return a next cursor', 'The client asks for more with it. You lose "jump to page 57".', ['a>c|20 items + cursor|sage'], [], ['next_cursor']],
    ['Compress the response', 'gzip or brotli shrinks JSON several times. Skip images and video, which are already compressed, and tiny bodies.', ['a>c|gzip body|gold'], ['c|smaller|sage'], ['CPU for bytes'], 'Ask for less, less often, and send it smaller.']
  ], 'EFFICIENCY');

  F(S, 'net-rpc-messaging-sync-async', 'RPC vs messaging', 'Wait for an answer, or drop a message and move on.', ['o|server|Orders|sky', 'p|server|Payments|gold', 'q|db|Broker|lilac', 'w|server|Email worker|sage'], [
    ['Synchronous RPC', 'Orders calls Payments and waits.', ['o>p|charge()|gold'], ['o|waiting|terra'], ['request / response']],
    ['Answer comes back', 'Simple and immediate, but if Payments is slow or down, so is Orders.', ['p>o|ok|sage'], [], ['coupled in time']],
    ['Publish instead', 'For work that can wait, Orders writes an event to the broker and returns.', ['o>q|OrderPlaced|gold'], ['o|done fast|sage'], ['fire and continue']],
    ['A consumer processes it', 'Email, analytics and others each consume it: fan-out without Orders knowing them.', ['q>w|OrderPlaced|gold'], ['w|sending mail|sage'], ['loose coupling']],
    ['The consumer is down', 'Messages wait in the queue and are retried.', [], ['q|buffering|terra', 'w|down|terra'], ['absorbs spikes']],
    ['Poison messages', 'After N failures, move it to a <b>dead-letter queue</b> to inspect.', ['q>w|retry|terra'], ['q|DLQ 1|terra'], ['DLQ']],
    ['Choose', 'RPC when the user needs the result now. Messaging for side effects, spikes and fan-out; expect eventual consistency and duplicates.', [], [], ['idempotent consumers'], 'Sync for answers, async for work.']
  ], 'STYLES');

  T(S, 'api-rest-resources', 'REST: nouns in the URL, verbs in the method', 'Which calls are safe to repeat?', 7, 4, function (t) {
    t.row(0, ['method', 'path', 'status', 'repeat?']);
    t.step('Model resources', 'Use plural nouns and nesting: <code>/v1/users/42/orders</code>, never <code>/getOrders</code>.', { note: ['resources'] });
    [['GET', '/users/42', 200, 'safe', 'Read', 'Changes nothing; cacheable.'], ['POST', '/users', 201, 'no', 'Create', 'Repeating creates a second user: use an idempotency key.'], ['PUT', '/users/42', 200, 'yes', 'Replace', 'Same body twice gives the same state.'], ['PATCH', '/users/42', 200, 'maybe', 'Partial update', '"set name" repeats safely; "add 1" does not.'], ['DELETE', '/users/42', 204, 'yes', 'Delete', 'Deleting again leaves it deleted.'], ['POST', '…/cancel', 200, 'no', 'Actions', 'A pragmatic verb path for non-CRUD actions.']].forEach(function (x, i) { t.row(i + 1, x.slice(0, 4)); t.step(x[4] + ': ' + x[0], x[5], { cur: cells(i + 1, 0, 3), note: [x[0] + ' → ' + x[2]] }); });
    t.step('Status codes that matter', '400 bad input, 401 who are you, 403 not allowed, 404 missing, 409 conflict, 429 too many, 500 our fault, 503 retry later.', { used: col(2, 1, 6), note: ['4xx client, 5xx server'], k: 'GET, PUT and DELETE are idempotent; POST is not.' });
  }, { nt: 'REST' });

  F(S, 'api-errors-contracts', 'Errors, contracts and headers', 'One predictable shape for every failure.', ['c|laptop|Client|sky', 'a|server|API|gold'], [
    ['A bad request', 'The email field is missing.', ['c>a|POST /users|sky'], [], ['validate first']],
    ['One error shape', '<code>{error:{code, message, requestId, details}}</code> with status 400. Clients branch on <b>code</b>.', ['a>c|400 VALIDATION|terra'], ['a|log full detail|gold'], ['same shape everywhere']],
    ['No leaking', 'Stack traces and SQL stay in your logs, tied to the request id the client can quote.', [], ['a|requestId: r-91|sage'], ['never leak internals']],
    ['Too many requests', 'Return 429 with <code>Retry-After</code> and remaining-limit headers.', ['c>a|burst|sky', 'a>c|429 retry in 30s|terra'], [], ['rate-limit headers']],
    ['Caching headers', 'Send <code>ETag</code> and <code>Cache-Control</code>.', ['a>c|200 + ETag "v7"|sage'], ['c|cached v7|sage'], ['ETag']],
    ['Revalidate', 'The client sends <code>If-None-Match</code>; unchanged data returns 304 with no body.', ['c>a|If-None-Match v7|sky', 'a>c|304|sage'], [], ['saves bytes']],
    ['Publish the contract', 'Describe it in OpenAPI and generate clients, docs and tests from it.', [], [], ['OpenAPI'], 'Errors are part of the API: design them.']
  ], 'CONTRACT');

  M(S, 'db-sql-vs-nosql', 'SQL and the NoSQL family', 'Choose by access pattern.', 'hub', [
    ['disc:your queries', 'Start from the queries', 'What do you read and write, how much, and what must be consistent?'],
    ['db:Relational', 'SQL: joins and transactions', 'Fixed schema, ACID across rows. Scales up first; sharding is manual.', 'relations'],
    ['box:Key-value', 'Key-value: by key only', 'Redis, DynamoDB: sessions, carts, counters.', 'simple'],
    ['flat:Document', 'Document: a JSON object', 'MongoDB: profiles, catalogs with varying fields.', 'nested'],
    ['server:Wide-column', 'Wide-column: huge writes', 'Cassandra: messages, time series, keyed by partition.', 'volume'],
    ['cube:Graph', 'Graph: relationships', 'Neo4j: friends of friends, fraud rings.', 'links'],
    ['lock:Default', 'A sensible default', 'Start relational; add a NoSQL store for the pattern that does not fit.', 'choose']
  ], 'Pick the store whose shape matches the query.', 'DATA STORES');

  T(S, 'db-normalization', 'Normalize or denormalize?', 'Posts that show the author’s name.', 4, 4, function (t) {
    t.row(0, ['post', 'author_id', 'name', 'title']); t.row(1, [1, 7, '·', 'Hi']); t.row(2, [2, 7, '·', 'News']); t.row(3, [3, 9, '·', 'Tips']);
    t.step('Normalized (3NF)', 'The name lives once in <code>users</code>. Reading a feed needs a join.', { note: ['users: 7=Asha, 9=Ravi'] });
    t.step('Rename is trivial', 'Update one row in users; every post shows the new name.', { used: col(1, 1, 2), note: ['1 row to update'] });
    t.row(1, [1, 7, 'Asha', 'Hi']); t.row(2, [2, 7, 'Asha', 'News']); t.row(3, [3, 9, 'Ravi', 'Tips']);
    t.step('Denormalized', 'Copy the name into each post. The feed is one read, no join.', { cur: col(2, 1, 3), note: ['fast reads'] });
    t.row(1, [1, 7, 'Asha K', 'Hi']); t.step('Rename: many writes', 'Every copy must change. Asha’s second post is still old: the data has <b>drifted</b>.', { cur: [[1, 2]], alt: [[2, 2]], note: ['copies diverge'] });
    t.row(2, [2, 7, 'Asha K', 'News']); t.step('Fix with a background job', 'Update copies asynchronously (events or CDC) and accept brief staleness.', { cur: [[2, 2]], note: ['eventual'] });
    t.step('Rule of thumb', 'Normalize first. Denormalize a measured hot read, and decide who keeps the copies right.', { note: ['read heavy → copy'], k: 'Denormalization trades write work for read speed.' });
  }, { nt: 'SCHEMA' });

  T(S, 'db-isolation', 'Isolation levels and anomalies', '✓ means the problem can still happen.', 5, 4, function (t) {
    t.row(0, ['level', 'dirty', 'non-rep', 'phantom']);
    t.step('Three anomalies', '<b>Dirty read</b>: see uncommitted data. <b>Non-repeatable</b>: a row changes between reads. <b>Phantom</b>: new rows appear in a repeated query.', { note: ['weakest → strongest'] });
    [['read uncom.', '✓', '✓', '✓', 'Read Uncommitted', 'Everything can happen.'], ['read com.', '✗', '✓', '✓', 'Read Committed', 'Only committed data is visible. The default in Postgres and SQL Server.'], ['repeatable', '✗', '✗', '✓', 'Repeatable Read', 'Rows you read stay the same. Postgres also blocks phantoms with snapshots; default in MySQL InnoDB.'], ['serializable', '✗', '✗', '✗', 'Serializable', 'Behaves as if transactions ran one at a time; conflicts abort and must be retried.']].forEach(function (x, i) { t.row(i + 1, x.slice(0, 4)); t.step(x[4], x[5], { cur: cells(i + 1, 0, 3), note: [x[4]] }); });
    t.step('Lost updates and write skew', 'Two "read, then write" transactions can still clash. Use <code>SELECT … FOR UPDATE</code>, an atomic update, a version column, or Serializable.', { used: col(0, 1, 4), note: ['lock or compare-and-set'], k: 'Stronger isolation costs concurrency.' });
  }, { nt: 'ISOLATION' });

  F(S, 'db-federation-queries', 'Federation and query optimization', 'Split by function, then make each query cheap.', ['a|server|App|sky', 'u|db|Users DB|gold', 'o|db|Orders DB|sage', 'c|db|Catalog DB|lilac'], [
    ['One database per domain', 'Users, orders and catalog each get their own.', [], ['u|users|gold', 'o|orders|sage', 'c|catalog|info'], ['federation']],
    ['Each scales alone', 'Less contention and smaller blast radius.', ['a>o|orders of 42|sage'], [], ['independent']],
    ['Joins move into the app', 'Fetch orders, then fetch their products by id and combine.', ['a>o|1. orders|gold', 'a>c|2. products IN …|gold'], [], ['app-side join']],
    ['No single transaction', 'Changes across databases need a saga with compensations.', ['a>o|create|sage', 'a>c|reserve|terra'], ['c|out of stock|terra'], ['saga, not ACID']],
    ['Find the slow query', 'Read the plan with <code>EXPLAIN ANALYZE</code>: a sequential scan on a big table is the usual culprit.', ['a>o|EXPLAIN|sky'], ['o|seq scan|terra'], ['measure first']],
    ['Index and trim', 'Add an index matching the filter and sort, select only needed columns, avoid N+1.', [], ['o|index scan|sage'], ['(user_id, created_at)']],
    ['Then replicas, then shards', 'Read replicas scale reads; sharding comes last.', [], [], ['cheapest fix first'], 'Federate by domain before you shard by key.']
  ], 'SCALING SQL');

  M(S, 'db-storage-types', 'Object, block and file storage', 'Three ways to keep bytes.', 'hub', [
    ['disc:bytes', 'Ask how they are accessed', 'Whole objects by key, raw blocks, or a shared folder?'],
    ['db:Object (S3)', 'Object storage', 'Immutable blobs over HTTP, near unlimited, very durable and cheap: media, backups, logs.', 'by key'],
    ['chip:Block (EBS)', 'Block storage', 'A raw disk attached to one machine: databases. Fast, but limited in size.', 'by block'],
    ['server:File (NFS)', 'File storage', 'A shared file system mounted by many machines: shared uploads, legacy apps.', 'by path'],
    ['cloud:CDN', 'Serve objects through a CDN', 'Upload with presigned URLs; keep only the URL and metadata in the database.', 'deliver']
  ], 'Files in object storage, records in the database.', 'STORAGE');

  F(S, 'cache-stampede', 'Stampede, penetration, avalanche', 'Three ways a cache stops protecting the database.', ['c|person|Many users|sky', 'r|chip|Cache|gold', 'd|db|Database|sage'], [
    ['Normal: cache hit', 'Reads are served from memory.', ['c>r|get hot|sky', 'r>c|hit|sage'], ['d|idle|sage'], ['hit ratio high']],
    ['Stampede: a hot key expires', 'Thousands of requests miss at once and all rebuild it.', ['c>r|get|sky', 'r>d|miss ×1000|terra'], ['d|overloaded|terra'], ['thundering herd']],
    ['Fix: single flight', 'One request takes a short lock (<code>SET NX EX</code>) and loads; the others wait or get the stale value.', ['r>d|1 loader|sage'], ['d|calm|sage'], ['lock or stale-while-revalidate']],
    ['Penetration: keys that do not exist', 'Each miss goes to the database, forever.', ['c>r|get id=-1|sky', 'r>d|always miss|terra'], ['d|wasted work|terra'], ['random or bad ids']],
    ['Fix: cache the "no"', 'Store a short-lived null, validate input, or check a Bloom filter first.', ['r>c|cached: none|sage'], ['r|Bloom filter|info'], ['negative caching']],
    ['Avalanche: all expire together', 'Or the cache node dies, and the whole load hits the database.', ['r>d|everything|terra'], ['r|empty|terra', 'd|falling over|terra'], ['mass expiry']],
    ['Fix: jitter and layers', 'Add random TTL offsets, replicate the cache, rate limit and use circuit breakers.', [], ['r|TTL 300±60|sage'], ['spread expiry'], 'Plan for the moment the cache does not help.']
  ], 'FAILURE MODES');

  T(S, 'cache-redis-distributed', 'Redis vs Memcached', 'And how a cache grows past one machine.', 6, 3, function (t) {
    t.row(0, ['feature', 'Redis', 'Memcached']);
    t.step('Two in-memory stores', 'Both answer in well under a millisecond.', { note: ['in memory'] });
    [['types', 'many', 'strings', 'Data types', 'Redis has hashes, lists, sets, sorted sets, streams and HyperLogLog.'], ['persist', 'RDB, AOF', 'none', 'Persistence', 'Redis can snapshot and log writes; Memcached is lost on restart.'], ['threads', 'mostly 1', 'many', 'Threading', 'Redis runs commands on one thread, so each is atomic; Memcached uses all cores.'], ['replicas', 'yes', 'no', 'Replication', 'Redis has replicas and failover.'], ['sharding', 'cluster', 'client', 'Sharding', 'Redis Cluster spreads 16,384 hash slots; Memcached clients use consistent hashing.']].forEach(function (x, i) { t.row(i + 1, x.slice(0, 3)); t.step(x[3], x[4], { cur: cells(i + 1, 0, 2), note: [x[3]] }); });
    t.step('Choose', 'Redis when you need structures, durability or atomic operations (locks, rate limits, leaderboards). Memcached for simple, huge, multi-core caching.', { used: col(1, 1, 5), note: ['Valkey, Dragonfly are alternatives'], k: 'Features or plain speed.' });
  }, { nt: 'COMPARE' });

  T(S, 'search-ranking', 'Ranking search results', 'score = 0.6·bm25 + 0.2·ln(1+clicks) + 0.2·e^(−age/30)', 4, 5, function (t) {
    var D = [['A', .9, 5, 200], ['B', .6, 500, 2], ['C', .7, 50, 10]], sc = [];
    t.row(0, ['doc', 'bm25', 'clicks', 'age d', 'score']); D.forEach(function (d, i) { t.row(i + 1, d); });
    t.step('Retrieve candidates', 'First a cheap pass (inverted index, BM25) pulls a few hundred matches.', { note: ['retrieval'] });
    D.forEach(function (d, i) { var v = .6 * d[1] + .2 * Math.log(1 + d[2]) + .2 * Math.exp(-d[3] / 30); sc.push([d[0], v]); t.set(i + 1, 4, v.toFixed(2)); t.step('Score ' + d[0] + ' = ' + v.toFixed(2), 'Text relevance, popularity and freshness, weighted.', { cur: cells(i + 1, 0, 4), note: ['blend signals'] }); });
    sc.sort(function (a, b) { return b[1] - a[1]; });
    t.step('Order: ' + sc.map(function (x) { return x[0]; }).join(' > '), 'The best text match is not first: fresh and popular wins. Weights are tuned with A/B tests.', { cur: col(4, 1, 3), note: ['order changes with weights'] });
    t.step('The funnel', 'Retrieve thousands → score with a model → re-rank the top few for diversity and business rules.', { note: ['retrieve, rank, re-rank'], k: 'Spend expensive models on few candidates.' });
  }, { nt: 'RANKING' });

  M(S, 'geo-cell-indexes', 'Geohash, quadtree, S2 and H3', 'Turn "near me" into a key lookup.', 'hub', [
    ['disc:near me', 'The problem', 'A normal index cannot search latitude and longitude together well. Divide the map into cells with ids.'],
    ['box:Geohash', 'Geohash: a string', 'Interleaved bits in base 32; shared prefix means same cell. Check the 8 neighbours for edge cases.', 'prefix'],
    ['cube:Quadtree', 'Quadtree: split when full', 'Dense areas get smaller cells; kept in memory.', 'adaptive'],
    ['disc:S2', 'S2: squares on a sphere', 'A Hilbert curve keeps nearby cells close in id order.', 'curve'],
    ['chip:H3', 'H3: hexagons', 'All six neighbours are the same distance: good for supply, demand and surge.', 'hex'],
    ['lock:Query', 'How a query runs', 'Find my cell, add neighbours, fetch their members, then filter by exact distance.', 'refine']
  ], 'Cells give candidates; exact distance finishes.', 'GEO INDEX');

  F(S, 'geo-location-pipeline', 'Driver location updates', 'Millions of pings, two very different uses.', ['dr|person|Driver app|sky', 'g|server|Gateway|gold', 'k|db|Kafka|lilac', 'r|chip|Live store|sage', 'h|db|History|sage'], [
    ['A ping every few seconds', 'Latitude, longitude, driver id and time.', ['dr>g|location|sky'], [], ['every 3–5 s']],
    ['The gateway checks it', 'Authenticate and rate limit, then publish.', ['g>k|publish|gold'], ['g|auth ok|sage'], ['stateless']],
    ['Kafka keeps order per driver', 'Partitioning by driver id keeps one driver’s pings in sequence and absorbs bursts.', [], ['k|key=driver|terra'], ['partition by driver']],
    ['Consumer 1: latest position', 'Overwrite in Redis GEO or an H3 cell map, with a TTL so offline drivers vanish.', ['k>r|upsert cell|sage'], ['r|only latest|sage'], ['hot, in memory']],
    ['Consumer 2: history', 'Append to cheap storage for trip replay, billing and analytics.', ['k>h|append|sage'], ['h|all points|info'], ['cold storage']],
    ['A rider searches', 'Look up nearby cells in the live store only.', ['g>r|near rider|gold', 'r>g|5 drivers|sage'], [], ['reads hit memory']],
    ['Scale tricks', 'Shard by region, send only on movement, and lower the frequency when idle.', [], [], ['write heavy'], 'Separate the live view from the permanent record.']
  ], 'PIPELINE');

  F(S, 'dist-cap-pacelc', 'CAP and PACELC with two replicas', 'What happens when the replicas cannot talk?', ['w|laptop|Client A|sky', 'n1|db|Replica 1|gold', 'n2|db|Replica 2|sage', 'r|laptop|Client B|lilac'], [
    ['Healthy: writes replicate', 'x = 1 reaches both.', ['w>n1|x = 1|sky', 'n1>n2|replicate|gold'], ['n1|x=1|sage', 'n2|x=1|sage'], ['no partition']],
    ['The network splits', 'Replicas cannot reach each other. Partitions do happen.', [], ['n1|x=1|terra', 'n2|cut off|terra'], ['P is a fact']],
    ['A new write arrives', 'Client A sends x = 2 to replica 1.', ['w>n1|x = 2|sky'], ['n1|x=2 ?|terra'], ['now choose']],
    ['CP: refuse', 'To stay consistent, reject or stall requests that cannot reach a majority.', ['n1>w|error|terra'], ['n1|x=1|sage'], ['etcd, ZooKeeper, HBase']],
    ['AP: accept', 'Stay available: take the write; client B may read the old value.', ['w>n1|x = 2|sky', 'r>n2|read x → 1|lilac'], ['n1|x=2|gold', 'n2|x=1 stale|terra'], ['Cassandra, DynamoDB']],
    ['Heal and reconcile', 'AP systems merge later with versions, last-write-wins or CRDTs.', ['n1>n2|sync|gold'], ['n1|x=2|sage', 'n2|x=2|sage'], ['conflicts resolved']],
    ['PACELC: the everyday case', 'If Partition: A or C. <b>Else</b>: Latency or Consistency, since waiting for replicas costs time.', [], [], ['PA/EL vs PC/EC'], 'CAP matters in failures; latency vs consistency matters daily.']
  ], 'CAP');

  F(S, 'dist-idempotency-delivery', 'Idempotency and delivery guarantees', 'A timeout does not tell you whether it worked.', ['c|laptop|Client|sky', 's|server|Payment API|gold', 'd|db|Key store|sage'], [
    ['Send with a key', 'The client creates a unique <code>Idempotency-Key</code> for this payment.', ['c>s|pay ₹500, key k1|sky'], [], ['one key per intent']],
    ['Record it, then act', 'Store the key with a unique constraint, charge, save the result.', ['s>d|insert k1|gold'], ['d|k1: paid|sage'], ['atomic']],
    ['The reply is lost', 'The client times out and cannot know what happened.', ['s>c|ok (lost)|terra'], ['c|timeout|terra'], ['unknown outcome']],
    ['Retry with the same key', 'Never a new key for the same intent.', ['c>s|pay ₹500, key k1|sky'], [], ['safe retry']],
    ['Return the stored result', 'The key exists, so no second charge.', ['s>d|find k1|gold', 's>c|same result|sage'], ['d|k1: paid|sage', 'c|done|sage'], ['charged once']],
    ['Delivery guarantees', '<b>At most once</b> may lose. <b>At least once</b> may duplicate. "<b>Exactly once</b>" in practice is at least once plus idempotent processing.', [], [], ['dedupe on consume'], 'Assume retries; make them harmless.']
  ], 'DELIVERY');

  T(S, 'msg-backpressure', 'Back pressure: the consumer must be able to say stop', 'Producer 1000 msg/s, consumer 800 msg/s, queue limit 500.', 6, 4, function (t) {
    var q = 0;
    t.row(0, ['second', 'in', 'queue', 'rejected']);
    t.step('Faster in than out', 'An unbounded queue grows by 200 every second until memory runs out, and latency grows with it.', { note: ['+200 per second'] });
    for (var s = 1; s <= 4; s++) { var n = q + 1000 - 800, rej = Math.max(0, n - 500); q = Math.min(500, n); t.row(s, [s, 1000, q, rej]); t.step('Second ' + s + ': queue ' + q, rej ? 'The bounded queue is full: <b>' + rej + '</b> messages are pushed back to the producer.' : 'The buffer absorbs the difference for now.', { cur: cells(s, 0, 3), note: ['queue ' + q + '/500'] }); }
    t.set(5, 0, 'fix'); t.row(5, ['+consumers', '800→1200', 'drains'], 1); t.step('Scale the consumers', 'Add consumers (up to the partition count) or batch to raise throughput.', { cur: cells(5, 0, 3), note: ['autoscale on lag'] });
    t.step('The options', 'Block or slow the producer, reject with 429, shed low-priority work, drop old data (metrics), or spill to disk. Monitor consumer <b>lag</b>.', { used: col(3, 1, 4), note: ['bound every queue'], k: 'A buffer only buys time.' });
  }, { nt: 'OVERLOAD' });

  F(S, 'obs-tooling-profiling', 'An observability stack', 'Metrics, logs and traces from one instrumentation.', ['app|server|Services|sky', 'ot|chip|OpenTelemetry|gold', 'st|db|Prom, Loki, Tempo|lilac', 'gf|laptop|Grafana|sage', 'oc|person|On-call|sage'], [
    ['Instrument once', 'The OpenTelemetry SDK emits metrics, logs and traces.', ['app>ot|telemetry|sky'], [], ['vendor neutral']],
    ['Route by signal', 'Metrics to Prometheus, logs to Loki or ELK, traces to Tempo or Jaeger.', ['ot>st|export|gold'], ['st|3 stores|info'], ['metrics, logs, traces']],
    ['Dashboards', 'Grafana reads all three; a shared trace id links them.', ['st>gf|query|sage'], ['gf|p99 rising|terra'], ['one view']],
    ['Alert on symptoms', 'Page on error rate or latency against the SLO, not on every CPU blip.', ['st>oc|alert|terra'], ['oc|paged|terra'], ['Alertmanager, PagerDuty']],
    ['Drill down', 'Dashboard → slow trace → the logs of that request.', ['oc>gf|trace id|gold'], ['gf|slow: DB call|terra'], ['correlate by id']],
    ['Error tracking and profiling', 'Sentry groups exceptions; a continuous profiler shows which function burns CPU or memory.', [], ['app|flame graph|gold'], ['find the hot code'], 'Metrics say that, traces say where, logs say why.']
  ], 'OBSERVE');

  F(S, 'devops-iac', 'Infrastructure as code', 'Describe the desired state; a tool makes it true.', ['dev|person|Engineer|sky', 'git|db|Git repo|gold', 'ci|server|Plan and apply|lilac', 'cl|cloud|Cloud|sage'], [
    ['Write it down', 'Networks, clusters, databases and permissions as Terraform or CloudFormation files.', ['dev>git|pull request|sky'], [], ['declarative']],
    ['Plan', 'The tool compares desired state with what exists and lists the changes.', ['git>ci|run plan|gold', 'ci>cl|read current|gold'], ['ci|+2 ~1 -0|info'], ['diff before change']],
    ['Review', 'A teammate checks the plan, especially anything that will be destroyed.', ['ci>dev|plan output|gold'], ['dev|approved|sage'], ['code review']],
    ['Apply', 'Only the differences are made. Running again changes nothing: idempotent.', ['ci>cl|create resources|sage'], ['cl|matches code|sage'], ['idempotent']],
    ['Drift', 'Someone edits by hand in the console; the next plan shows the difference.', [], ['cl|changed by hand|terra'], ['detect drift']],
    ['Why it matters', 'Identical dev, staging and prod; history of every change; disaster recovery is a re-apply. Protect the state file and lock it.', [], [], ['state file is precious'], 'If it is not in code, you cannot rebuild it.']
  ], 'IaC');

  M(S, 'cloud-managed-edge-cost', 'Managed services, edge and cost', 'Buy operations, or run them yourself.', 'hub', [
    ['disc:cloud', 'The same blocks everywhere', 'Compute, storage, database, cache, queue, CDN, load balancer: AWS, GCP and Azure have equivalents.'],
    ['box:Managed', 'Managed services', 'RDS, DynamoDB, SQS: less operational work and faster start, higher unit price, some lock-in.', 'pay more'],
    ['server:Self-hosted', 'Run it yourself', 'More control and lower unit cost at scale, but you own upgrades, backups and pages.', 'work more'],
    ['cloud:Edge', 'Edge computing', 'Run caching and light logic near users: auth checks, redirects, images.', 'near users'],
    ['chip:Compute', 'Match the pricing model', 'Serverless for spiky load, reserved for a steady base, spot for interruptible batch.', 'shape'],
    ['lock:Cost', 'Watch the bill', 'Right-size, autoscale, use lifecycle rules, and remember data transfer out.', 'optimise']
  ], 'Start managed; move in-house only when the numbers say so.', 'CLOUD');

  F(S, 'sec-apikeys-passwords', 'API keys and passwords are stored differently', 'Random secrets need a fast hash; human ones need a slow one.', ['u|person|User|sky', 's|server|Server|gold', 'd|db|Database|sage'], [
    ['Make an API key', 'Secure random bytes with a prefix like <code>sk_live_</code>. Shown once.', ['s>u|sk_live_9f…|gold'], [], ['show once']],
    ['Store only its hash', 'SHA-256 is enough: the key is too random to guess.', ['s>d|sha256(key)|sage'], ['d|no plaintext|sage'], ['fast hash ok']],
    ['Use it', 'Sent in a header, never in the URL. The server hashes and looks it up.', ['u>s|Authorization|sky', 's>d|find hash|gold'], ['s|scopes, limits|info'], ['scope, expiry, rotate']],
    ['Passwords are weak secrets', 'Humans choose them, and GPUs try billions of fast hashes per second.', ['u>s|password|sky'], ['s|slow hash!|terra'], ['never plain SHA or MD5']],
    ['Salt and hash slowly', 'Argon2id, bcrypt or scrypt with a per-user salt. bcrypt cost 12 takes about 250 ms.', ['s>d|salt + argon2id|sage'], ['d|slow to crack|sage'], ['memory hard']],
    ['Guard the login', 'Rate limit and delay after failures (per account and IP), offer MFA, and give one generic error.', ['u>s|wrong ×5|terra', 's>u|try later|terra'], ['s|locked for a while|terra'], ['no account hints'], 'Hash so that a stolen table is useless.']
  ], 'SECRETS');
})();
